import * as chokidar from 'chokidar';
import * as path from 'path';

export class FileWatcher {
  private watcher: chokidar.FSWatcher | null = null;
  private watchPath: string = '';
  private changeTimeout: NodeJS.Timeout | null = null;
  private isReady: boolean = false;
  private isPaused: boolean = false;

  constructor() {}

  /**
   * 폴더 감시 시작
   * @param folderPath 감시할 폴더 경로
   * @param onFileChange 파일 변경 시 호출될 콜백
   */
  startWatching(
    folderPath: string,
    onFileChange: (filePath: string) => void
  ): void {
    this.watchPath = folderPath;
    this.isReady = false;

    console.log(`[FileWatcher] Starting watch on: ${folderPath}`);

    // 디버깅: 폴더 내 파일 목록 확인
    const fs = require('fs');
    try {
      const files = fs.readdirSync(folderPath);
      console.log(`[FileWatcher] Files in directory:`, files);
    } catch (error) {
      console.error(`[FileWatcher] Failed to read directory:`, error);
    }

    console.log(`[FileWatcher] Watching directory: ${folderPath}`);
    console.log('[FileWatcher] Monitoring: *.clip, *.psd files');

    // Watch the entire directory instead of specific glob patterns
    // This is more reliable in WSL and with chokidar v4
    this.watcher = chokidar.watch(folderPath, {
      ignored: /(^|[\/\\])\../, // 숨김 파일 무시
      persistent: true,
      ignoreInitial: false, // 초기 스캔도 로그로 확인
      usePolling: true, // WSL/Docker 등의 환경에서 필수
      interval: 500, // 폴링 간격 (500ms마다 체크)
      awaitWriteFinish: {
        stabilityThreshold: 1000, // 1초간 변경 없으면 완료로 간주 (debouncing)
        pollInterval: 100,
      },
    });

    this.watcher
      .on('all', (eventName: string, filePath: string) => {
        console.log(`[FileWatcher] Event: ${eventName} | File: ${filePath}`);
      })
      .on('change', (filePath: string) => {
        // 일시 중지 상태면 무시
        if (this.isPaused) {
          console.log(`[FileWatcher] Event ignored (paused): change ${filePath}`);
          return;
        }

        // Filter for .clip and .psd files only
        const ext = path.extname(filePath).toLowerCase();
        if (ext !== '.clip' && ext !== '.psd') {
          return;
        }

        console.log(`[FileWatcher] File changed: ${filePath}`);

        // Debouncing: 1초간 추가 변경 없으면 콜백 실행
        if (this.changeTimeout) {
          clearTimeout(this.changeTimeout);
        }

        this.changeTimeout = setTimeout(() => {
          onFileChange(filePath);
        }, 1000);
      })
      .on('add', (filePath: string) => {
        // 일시 중지 상태면 무시
        if (this.isPaused) {
          console.log(`[FileWatcher] Event ignored (paused): add ${filePath}`);
          return;
        }

        // Filter for .clip and .psd files only
        const ext = path.extname(filePath).toLowerCase();
        if (ext !== '.clip' && ext !== '.psd') {
          return;
        }

        console.log(`[FileWatcher] New file added: ${filePath}`);

        // 새 파일도 변경으로 처리 (자동 커밋 대상)
        if (this.changeTimeout) {
          clearTimeout(this.changeTimeout);
        }

        this.changeTimeout = setTimeout(() => {
          onFileChange(filePath);
        }, 1000);
      })
      .on('error', (error: unknown) => {
        console.error(`[FileWatcher] Error:`, error);
      })
      .on('ready', () => {
        if (!this.isReady) {
          this.isReady = true;
          console.log(`[FileWatcher] Watching folder: ${folderPath}`);
          console.log('[FileWatcher] Ready for *.clip and *.psd files');
        }
      });
  }

  /**
   * 감시 중지
   */
  stopWatching(): void {
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
      this.isReady = false;
      console.log('[FileWatcher] Stopped watching');
    }

    if (this.changeTimeout) {
      clearTimeout(this.changeTimeout);
      this.changeTimeout = null;
    }
  }

  /**
   * 현재 감시 중인 경로 반환
   */
  getWatchPath(): string {
    return this.watchPath;
  }

  /**
   * 감시 중인지 확인
   */
  isWatching(): boolean {
    return this.watcher !== null;
  }

  /**
   * 파일 감시 일시 중지 (Git checkout 등 작업 중 사용)
   */
  pause(): void {
    this.isPaused = true;
    console.log('[FileWatcher] Paused (events will be ignored)');
  }

  /**
   * 파일 감시 재개
   */
  resume(): void {
    this.isPaused = false;
    console.log('[FileWatcher] Resumed');
  }
}
