import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

// Renderer 프로세스에 안전하게 API 노출
contextBridge.exposeInMainWorld('electronAPI', {
  // 폴더 선택
  selectFolder: () => ipcRenderer.invoke('select-folder'),

  // 파일 감시 시작
  startWatching: (folderPath: string) =>
    ipcRenderer.invoke('start-watching', folderPath),

  // 파일 감시 중지
  stopWatching: () => ipcRenderer.invoke('stop-watching'),

  // 감시 상태 확인
  getWatchStatus: () => ipcRenderer.invoke('get-watch-status'),

  // 파일 변경 이벤트 리스너
  onFileChanged: (callback: (filePath: string) => void) => {
    const listener = (_event: IpcRendererEvent, filePath: string) => {
      callback(filePath);
    };
    ipcRenderer.on('file-changed', listener);

    // 리스너 제거 함수 반환
    return () => {
      ipcRenderer.removeListener('file-changed', listener);
    };
  },

  // 커밋 생성 이벤트 리스너
  onCommitCreated: (
    callback: (data: { hash: string; filePath: string }) => void
  ) => {
    const listener = (
      _event: IpcRendererEvent,
      data: { hash: string; filePath: string }
    ) => {
      callback(data);
    };
    ipcRenderer.on('commit-created', listener);

    return () => {
      ipcRenderer.removeListener('commit-created', listener);
    };
  },

  // Git: 커밋 히스토리 가져오기
  getCommitHistory: (limit?: number) =>
    ipcRenderer.invoke('get-commit-history', limit),

  // Git: 특정 커밋으로 체크아웃
  checkoutCommit: (commitHash: string) =>
    ipcRenderer.invoke('checkout-commit', commitHash),

  // Git: 현재 커밋 정보 가져오기
  getCurrentCommit: () => ipcRenderer.invoke('get-current-commit'),

  // Git: 저장소 상태 확인
  getGitStatus: () => ipcRenderer.invoke('get-git-status'),
});
