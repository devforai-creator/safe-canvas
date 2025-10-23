// Renderer 프로세스 - UI 로직
console.log('Safe Canvas renderer loaded!');

// 타입 정의
interface CommitInfo {
  hash: string;
  message: string;
  date: string;
  author: string;
}

// ElectronAPI 타입 정의
declare global {
  interface Window {
    electronAPI: {
      selectFolder: () => Promise<string | null>;
      startWatching: (folderPath: string) => Promise<{
        success: boolean;
        path?: string;
        error?: string;
      }>;
      stopWatching: () => Promise<{ success: boolean; error?: string }>;
      getWatchStatus: () => Promise<{
        isWatching: boolean;
        path: string | null;
      }>;
      onFileChanged: (callback: (filePath: string) => void) => () => void;
      onCommitCreated: (
        callback: (data: { hash: string; filePath: string }) => void
      ) => () => void;
      getCommitHistory: (limit?: number) => Promise<{
        success: boolean;
        commits?: CommitInfo[];
        error?: string;
      }>;
      checkoutCommit: (commitHash: string) => Promise<{
        success: boolean;
        error?: string;
      }>;
      getCurrentCommit: () => Promise<{
        success: boolean;
        commit?: CommitInfo;
        error?: string;
      }>;
      getGitStatus: () => Promise<{
        success: boolean;
        clean?: boolean;
        error?: string;
      }>;
    };
  }
}

// 이 파일을 모듈로 만들기 위한 export
export {};

// 상태 관리
let watchingPath: string | null = null;
let fileChangeRemover: (() => void) | null = null;
let commitCreatedRemover: (() => void) | null = null;
const changedFiles: string[] = [];
let commits: CommitInfo[] = [];

// DOM 업데이트 함수들
function updateStatus(isWatching: boolean, path: string | null) {
  const statusEl = document.getElementById('watch-status');
  if (statusEl) {
    if (isWatching && path) {
      statusEl.innerHTML = `
        <p><strong>상태:</strong> <span style="color: #4caf50;">● 감시 중</span></p>
        <p><strong>경로:</strong> ${path}</p>
      `;
    } else {
      statusEl.innerHTML = `
        <p><strong>상태:</strong> <span style="color: #999;">○ 대기 중</span></p>
        <p>프로젝트 폴더를 선택하세요</p>
      `;
    }
  }
}

function addFileChangeLog(filePath: string) {
  changedFiles.unshift(filePath);
  if (changedFiles.length > 10) {
    changedFiles.pop();
  }

  const logEl = document.getElementById('file-log');
  if (logEl) {
    logEl.innerHTML = changedFiles
      .map(
        (file) =>
          `<div style="padding: 8px; background: #2d2d2d; border-radius: 3px; margin: 5px 0; font-size: 12px;">
          <strong>변경 감지:</strong> ${file.split('/').pop() || file.split('\\').pop()}
          <br><span style="color: #999; font-size: 11px;">${file}</span>
        </div>`
      )
      .join('');
  }
}

async function updateCommitHistory() {
  const result = await window.electronAPI.getCommitHistory(20);
  if (result.success && result.commits) {
    commits = result.commits;
    renderCommitList();
  }
}

function renderCommitList() {
  const listEl = document.getElementById('commit-list');
  if (!listEl) return;

  if (commits.length === 0) {
    listEl.innerHTML = '<p style="color: #999; padding: 10px;">아직 커밋이 없습니다. 파일을 수정하면 자동으로 버전이 저장됩니다.</p>';
    return;
  }

  listEl.innerHTML = commits
    .map((commit) => {
      const shortHash = commit.hash.substring(0, 7);
      const date = new Date(commit.date);
      const timeStr = date.toLocaleString('ko-KR');

      return `
      <div class="commit-item" style="padding: 12px; background: #2d2d2d; border-radius: 5px; margin: 8px 0; cursor: pointer; transition: background 0.2s;" data-hash="${commit.hash}">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div style="flex: 1;">
            <div style="font-weight: bold; color: #61dafb; margin-bottom: 4px;">${commit.message}</div>
            <div style="font-size: 11px; color: #999;">${shortHash} • ${timeStr}</div>
          </div>
          <button class="restore-btn" data-hash="${commit.hash}" style="padding: 6px 12px; background: #4caf50; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 11px;">
            복원
          </button>
        </div>
      </div>
    `;
    })
    .join('');

  // 복원 버튼 이벤트 리스너 추가
  const restoreBtns = document.querySelectorAll('.restore-btn');
  restoreBtns.forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const hash = (btn as HTMLElement).getAttribute('data-hash');
      if (hash) {
        if (confirm(`이 버전으로 복원하시겠습니까?\n\n커밋: ${hash.substring(0, 7)}`)) {
          const result = await window.electronAPI.checkoutCommit(hash);
          if (result.success) {
            alert('복원 완료! 프로그램에서 파일을 다시 열어주세요.');
            await updateCommitHistory();
          } else {
            alert(`복원 실패: ${result.error}`);
          }
        }
      }
    });
  });
}

// 초기화 코드
document.addEventListener('DOMContentLoaded', async () => {
  console.log('DOM loaded, Safe Canvas is ready!');

  const appDiv = document.getElementById('app');
  if (appDiv) {
    appDiv.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px;">
        <!-- 왼쪽: 폴더 감시 및 로그 -->
        <div style="padding: 20px; background: #2d2d2d; border-radius: 5px;">
          <h2>📁 프로젝트 폴더 감시</h2>
          <div id="watch-status" style="margin: 15px 0;">
            <p><strong>상태:</strong> <span style="color: #999;">○ 대기 중</span></p>
            <p>프로젝트 폴더를 선택하세요</p>
          </div>
          <div style="margin-top: 15px;">
            <button id="select-folder-btn" style="padding: 10px 20px; background: #61dafb; border: none; border-radius: 5px; cursor: pointer; margin-right: 10px;">
              폴더 선택
            </button>
            <button id="stop-watch-btn" style="padding: 10px 20px; background: #f44336; border: none; border-radius: 5px; cursor: pointer;" disabled>
              감시 중지
            </button>
          </div>
          <div style="margin-top: 20px;">
            <h3>📝 파일 변경 로그</h3>
            <div id="file-log" style="max-height: 250px; overflow-y: auto;">
              <p style="color: #999;">변경된 파일이 여기에 표시됩니다...</p>
            </div>
          </div>
        </div>

        <!-- 오른쪽: 버전 히스토리 -->
        <div style="padding: 20px; background: #2d2d2d; border-radius: 5px;">
          <h2>📚 버전 히스토리</h2>
          <p style="color: #999; font-size: 13px; margin-bottom: 15px;">저장된 버전을 확인하고 복원할 수 있습니다</p>
          <div id="commit-list" style="max-height: 500px; overflow-y: auto;">
            <p style="color: #999; padding: 10px;">아직 커밋이 없습니다</p>
          </div>
        </div>
      </div>
    `;
  }

  // 버튼 이벤트 리스너
  const selectBtn = document.getElementById('select-folder-btn');
  const stopBtn = document.getElementById('stop-watch-btn');

  if (selectBtn) {
    selectBtn.addEventListener('click', async () => {
      const folderPath = await window.electronAPI.selectFolder();
      if (folderPath) {
        const result = await window.electronAPI.startWatching(folderPath);
        if (result.success && result.path) {
          watchingPath = result.path;
          updateStatus(true, result.path);
          if (selectBtn) selectBtn.setAttribute('disabled', 'true');
          if (stopBtn) stopBtn.removeAttribute('disabled');

          // 파일 변경 이벤트 리스너 등록
          fileChangeRemover = window.electronAPI.onFileChanged((filePath) => {
            console.log('File changed:', filePath);
            addFileChangeLog(filePath);
          });

          // 커밋 생성 이벤트 리스너 등록
          commitCreatedRemover = window.electronAPI.onCommitCreated(
            (data) => {
              console.log('Commit created:', data.hash);
              // 커밋 히스토리 새로고침
              updateCommitHistory();
            }
          );

          // 초기 커밋 히스토리 로드
          await updateCommitHistory();
        } else {
          alert('감시 시작 실패: ' + (result.error || '알 수 없는 오류'));
        }
      }
    });
  }

  if (stopBtn) {
    stopBtn.addEventListener('click', async () => {
      const result = await window.electronAPI.stopWatching();
      if (result.success) {
        watchingPath = null;
        updateStatus(false, null);
        if (selectBtn) selectBtn.removeAttribute('disabled');
        if (stopBtn) stopBtn.setAttribute('disabled', 'true');

        // 파일 변경 이벤트 리스너 제거
        if (fileChangeRemover) {
          fileChangeRemover();
          fileChangeRemover = null;
        }

        // 커밋 생성 이벤트 리스너 제거
        if (commitCreatedRemover) {
          commitCreatedRemover();
          commitCreatedRemover = null;
        }
      }
    });
  }

  // 초기 상태 확인
  const status = await window.electronAPI.getWatchStatus();
  if (status.isWatching && status.path) {
    watchingPath = status.path;
    updateStatus(true, status.path);
    if (selectBtn) selectBtn.setAttribute('disabled', 'true');
    if (stopBtn) stopBtn.removeAttribute('disabled');
  }
});
