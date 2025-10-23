import simpleGit, { SimpleGit, LogResult, DefaultLogFields } from 'simple-git';
import * as path from 'path';
import * as fs from 'fs';

export interface CommitInfo {
  hash: string;
  message: string;
  date: string;
  author: string;
}

export class GitManager {
  private git: SimpleGit | null = null;
  private repoPath: string = '';

  constructor() {}

  /**
   * Git 저장소 초기화 또는 기존 저장소 열기
   */
  async initRepo(folderPath: string): Promise<{ success: boolean; error?: string }> {
    try {
      this.repoPath = folderPath;
      this.git = simpleGit(folderPath);

      // .git 폴더가 있는지 확인
      const gitDir = path.join(folderPath, '.git');
      const isRepo = fs.existsSync(gitDir);

      if (!isRepo) {
        // 새 Git 저장소 초기화
        await this.git.init();
        console.log('[GitManager] New Git repository initialized');

        // .gitignore 생성 (node_modules, .DS_Store 등)
        const gitignorePath = path.join(folderPath, '.gitignore');
        if (!fs.existsSync(gitignorePath)) {
          fs.writeFileSync(
            gitignorePath,
            `# Safe Canvas Git ignore\n.DS_Store\nThumbs.db\n*.tmp\n*.bak\n`
          );
        }
      } else {
        console.log('[GitManager] Opened existing Git repository');
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  /**
   * 파일을 스테이징하고 커밋
   */
  async commitFile(
    filePath: string,
    message?: string
  ): Promise<{ success: boolean; hash?: string; error?: string }> {
    if (!this.git) {
      return { success: false, error: 'Git not initialized' };
    }

    try {
      // 상대 경로로 변환
      const relativePath = path.relative(this.repoPath, filePath);

      // 파일 스테이징
      await this.git.add(relativePath);

      // 커밋 메시지 생성
      const fileName = path.basename(filePath);
      const timestamp = new Date().toLocaleString('ko-KR');
      const commitMessage =
        message || `자동 저장: ${fileName} - ${timestamp}`;

      // 커밋
      const result = await this.git.commit(commitMessage);
      const hash = result.commit;

      console.log(`[GitManager] Committed: ${hash} - ${commitMessage}`);

      return { success: true, hash };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  /**
   * 커밋 히스토리 가져오기
   */
  async getCommitHistory(limit: number = 50): Promise<{
    success: boolean;
    commits?: CommitInfo[];
    error?: string;
  }> {
    if (!this.git) {
      return { success: false, error: 'Git not initialized' };
    }

    try {
      const log: LogResult<DefaultLogFields> = await this.git.log({
        maxCount: limit,
      });

      const commits: CommitInfo[] = log.all.map((commit) => ({
        hash: commit.hash,
        message: commit.message,
        date: commit.date,
        author: commit.author_name,
      }));

      return { success: true, commits };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  /**
   * 특정 커밋으로 체크아웃
   */
  async checkoutCommit(commitHash: string): Promise<{
    success: boolean;
    error?: string;
  }> {
    if (!this.git) {
      return { success: false, error: 'Git not initialized' };
    }

    try {
      // 작업 디렉토리가 clean한지 확인
      const status = await this.git.status();
      if (status.modified.length > 0 || status.not_added.length > 0) {
        // 자동으로 변경사항 커밋
        console.log('[GitManager] Auto-committing changes before checkout...');
        await this.git.add('.');
        const timestamp = new Date().toLocaleString('ko-KR');
        await this.git.commit(`복원 전 자동 저장 - ${timestamp}`);
        console.log('[GitManager] Auto-commit completed');
      }

      // 커밋으로 체크아웃
      await this.git.checkout(commitHash);
      console.log(`[GitManager] Checked out to: ${commitHash}`);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  /**
   * 백업 브랜치 생성
   */
  async createBackupBranch(): Promise<{
    success: boolean;
    branchName?: string;
    error?: string;
  }> {
    if (!this.git) {
      return { success: false, error: 'Git not initialized' };
    }

    try {
      const timestamp = Date.now();
      const branchName = `backup-${timestamp}`;

      await this.git.checkoutLocalBranch(branchName);
      console.log(`[GitManager] Created backup branch: ${branchName}`);

      return { success: true, branchName };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  /**
   * 현재 HEAD 커밋 정보 가져오기
   */
  async getCurrentCommit(): Promise<{
    success: boolean;
    commit?: CommitInfo;
    error?: string;
  }> {
    if (!this.git) {
      return { success: false, error: 'Git not initialized' };
    }

    try {
      const log = await this.git.log({ maxCount: 1 });
      if (log.latest) {
        const commit: CommitInfo = {
          hash: log.latest.hash,
          message: log.latest.message,
          date: log.latest.date,
          author: log.latest.author_name,
        };
        return { success: true, commit };
      }
      return { success: false, error: 'No commits found' };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  /**
   * 저장소 상태 확인
   */
  async getStatus(): Promise<{
    success: boolean;
    clean?: boolean;
    error?: string;
  }> {
    if (!this.git) {
      return { success: false, error: 'Git not initialized' };
    }

    try {
      const status = await this.git.status();
      const clean =
        status.modified.length === 0 &&
        status.not_added.length === 0 &&
        status.deleted.length === 0;

      return { success: true, clean };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  /**
   * 저장소 경로 반환
   */
  getRepoPath(): string {
    return this.repoPath;
  }

  /**
   * Git이 초기화되었는지 확인
   */
  isInitialized(): boolean {
    return this.git !== null;
  }
}
