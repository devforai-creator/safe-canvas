import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import { FileWatcher } from './fileWatcher';
import { GitManager } from './gitManager';

let mainWindow: BrowserWindow | null = null;
let fileWatcher: FileWatcher | null = null;
let gitManager: GitManager | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '../public/index.html'));

  // 개발 중에는 DevTools 자동 열기
  mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => {
    mainWindow = null;

    // 창이 닫힐 때 파일 감시 중지
    if (fileWatcher) {
      fileWatcher.stopWatching();
    }
  });
}

// IPC 핸들러 설정
function setupIPC() {
  // 폴더 선택 대화상자
  ipcMain.handle('select-folder', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
      title: '감시할 프로젝트 폴더를 선택하세요',
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    return result.filePaths[0];
  });

  // 파일 감시 시작
  ipcMain.handle('start-watching', async (event, folderPath: string) => {
    if (!folderPath) {
      return { success: false, error: '폴더 경로가 필요합니다' };
    }

    try {
      // Git 저장소 초기화
      if (!gitManager) {
        gitManager = new GitManager();
      }

      const gitInit = await gitManager.initRepo(folderPath);
      if (!gitInit.success) {
        return { success: false, error: `Git 초기화 실패: ${gitInit.error}` };
      }

      // 파일 감시 시작
      if (!fileWatcher) {
        fileWatcher = new FileWatcher();
      } else {
        // 기존 감시 중지 후 다시 시작
        fileWatcher.stopWatching();
      }

      fileWatcher.startWatching(folderPath, async (filePath: string) => {
        // 파일 변경 이벤트를 renderer에 전송
        if (mainWindow) {
          mainWindow.webContents.send('file-changed', filePath);
        }

        // 자동으로 Git 커밋
        if (gitManager) {
          const commitResult = await gitManager.commitFile(filePath);
          if (commitResult.success) {
            console.log(`[Main] Auto-committed: ${commitResult.hash}`);
            // 커밋 성공 이벤트 전송
            if (mainWindow) {
              mainWindow.webContents.send('commit-created', {
                hash: commitResult.hash,
                filePath,
              });
            }
          } else {
            console.error(`[Main] Commit failed: ${commitResult.error}`);
          }
        }
      });

      return { success: true, path: folderPath };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  // 파일 감시 중지
  ipcMain.handle('stop-watching', async () => {
    if (fileWatcher) {
      fileWatcher.stopWatching();
      return { success: true };
    }
    return { success: false, error: '감시 중이 아닙니다' };
  });

  // 감시 상태 확인
  ipcMain.handle('get-watch-status', async () => {
    if (fileWatcher && fileWatcher.isWatching()) {
      return {
        isWatching: true,
        path: fileWatcher.getWatchPath(),
      };
    }
    return { isWatching: false, path: null };
  });

  // Git: 커밋 히스토리 가져오기
  ipcMain.handle('get-commit-history', async (event, limit?: number) => {
    if (!gitManager || !gitManager.isInitialized()) {
      return { success: false, error: 'Git이 초기화되지 않았습니다' };
    }

    return await gitManager.getCommitHistory(limit || 50);
  });

  // Git: 특정 커밋으로 체크아웃
  ipcMain.handle('checkout-commit', async (event, commitHash: string) => {
    if (!gitManager || !gitManager.isInitialized()) {
      return { success: false, error: 'Git이 초기화되지 않았습니다' };
    }

    // Checkout 중에는 FileWatcher 일시 중지 (Git의 파일 변경을 자동 커밋하지 않도록)
    if (fileWatcher && fileWatcher.isWatching()) {
      fileWatcher.pause();
    }

    const result = await gitManager.checkoutCommit(commitHash);

    // Checkout 완료 후 FileWatcher 재개 (약간의 지연 후)
    if (fileWatcher && fileWatcher.isWatching()) {
      setTimeout(() => {
        fileWatcher!.resume();
      }, 2000); // 2초 대기 후 재개
    }

    return result;
  });

  // Git: 현재 커밋 정보 가져오기
  ipcMain.handle('get-current-commit', async () => {
    if (!gitManager || !gitManager.isInitialized()) {
      return { success: false, error: 'Git이 초기화되지 않았습니다' };
    }

    return await gitManager.getCurrentCommit();
  });

  // Git: 저장소 상태 확인
  ipcMain.handle('get-git-status', async () => {
    if (!gitManager || !gitManager.isInitialized()) {
      return { success: false, error: 'Git이 초기화되지 않았습니다' };
    }

    return await gitManager.getStatus();
  });
}

app.whenReady().then(() => {
  setupIPC();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
