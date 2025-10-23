import * as chokidar from 'chokidar';
import * as path from 'path';

export class FileWatcher {
  private watcher: chokidar.FSWatcher | null = null;
  private watchPath: string = '';
  private changeTimeout: NodeJS.Timeout | null = null;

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

    // chokidar로 *.clip, *.psd 파일 감시
    this.watcher = chokidar.watch(['**/*.clip', '**/*.psd'], {
      cwd: folderPath,
      ignored: /(^|[\/\\])\../, // 숨김 파일 무시
      persistent: true,
      ignoreInitial: true, // 초기 스캔 시 이벤트 발생 안 함
      awaitWriteFinish: {
        stabilityThreshold: 1000, // 1초간 변경 없으면 완료로 간주 (debouncing)
        pollInterval: 100,
      },
    });

    this.watcher
      .on('change', (relativePath: string) => {
        const fullPath = path.join(folderPath, relativePath);
        console.log(`[FileWatcher] File changed: ${fullPath}`);

        // Debouncing: 1초간 추가 변경 없으면 콜백 실행
        if (this.changeTimeout) {
          clearTimeout(this.changeTimeout);
        }

        this.changeTimeout = setTimeout(() => {
          onFileChange(fullPath);
        }, 1000);
      })
      .on('add', (relativePath: string) => {
        const fullPath = path.join(folderPath, relativePath);
        console.log(`[FileWatcher] New file added: ${fullPath}`);

        // 새 파일도 변경으로 처리 (자동 커밋 대상)
        if (this.changeTimeout) {
          clearTimeout(this.changeTimeout);
        }

        this.changeTimeout = setTimeout(() => {
          onFileChange(fullPath);
        }, 1000);
      })
      .on('error', (error: unknown) => {
        console.error(`[FileWatcher] Error:`, error);
      })
      .on('ready', () => {
        console.log(`[FileWatcher] Watching folder: ${folderPath}`);
        console.log('[FileWatcher] Ready for *.clip and *.psd files');
      });
  }

  /**
   * 감시 중지
   */
  stopWatching(): void {
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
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
}
