/**
 * 통합 테스트: FileWatcher + GitManager
 *
 * 실제 워크플로우 시뮬레이션:
 * 1. 폴더 감시 시작
 * 2. 파일 생성/수정
 * 3. 자동 커밋
 * 4. 커밋 히스토리 확인
 *
 * 실행: npx ts-node test/test-integration.ts
 */

import { FileWatcher } from '../src/fileWatcher';
import { GitManager } from '../src/gitManager';
import * as fs from 'fs';
import * as path from 'path';

const TEST_DIR = path.join(__dirname, '../../safe-canvas-test');

async function cleanup() {
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(TEST_DIR, { recursive: true });
}

async function testIntegration() {
  console.log('🧪 통합 테스트 시작\n');

  const gitManager = new GitManager();
  const fileWatcher = new FileWatcher();

  let commitCount = 0;
  const detectedFiles: string[] = [];

  // Git 초기화
  console.log('Step 1: Git 저장소 초기화');
  const initResult = await gitManager.initRepo(TEST_DIR);
  if (!initResult.success) {
    console.error('  ✗ Git 초기화 실패:', initResult.error);
    return false;
  }
  console.log('  ✓ Git 초기화 성공');
  console.log('');

  return new Promise<boolean>((resolve) => {
    // 파일 감시 시작 + 자동 커밋
    console.log('Step 2: 파일 감시 시작 (자동 커밋 활성화)');
    fileWatcher.startWatching(TEST_DIR, async (filePath: string) => {
      console.log(`  📁 파일 변경 감지: ${path.basename(filePath)}`);
      detectedFiles.push(filePath);

      // 자동 커밋 (실제 앱과 동일한 로직)
      const commitResult = await gitManager.commitFile(filePath);
      if (commitResult.success) {
        commitCount++;
        console.log(`  ✓ 자동 커밋 #${commitCount}: ${commitResult.hash?.substring(0, 7)}`);
      } else {
        console.log(`  ✗ 커밋 실패: ${commitResult.error}`);
      }
      console.log('');
    });
    console.log('  ✓ 감시 시작');
    console.log('');

    // Scenario 1: CLIP 파일 생성
    setTimeout(() => {
      console.log('Scenario 1: 첫 번째 CLIP 파일 생성');
      const file1 = path.join(TEST_DIR, 'artwork1.clip');
      fs.writeFileSync(file1, 'Layer 1\nLayer 2\nBackground');
      console.log('  ✓ artwork1.clip 생성');
      console.log('  ⏳ 자동 커밋 대기 중...\n');
    }, 2000);

    // Scenario 2: PSD 파일 생성
    setTimeout(() => {
      console.log('Scenario 2: PSD 파일 생성');
      const file2 = path.join(TEST_DIR, 'design.psd');
      fs.writeFileSync(file2, 'Photoshop Document');
      console.log('  ✓ design.psd 생성');
      console.log('  ⏳ 자동 커밋 대기 중...\n');
    }, 6000);

    // Scenario 3: 파일 수정
    setTimeout(() => {
      console.log('Scenario 3: artwork1.clip 수정');
      const file1 = path.join(TEST_DIR, 'artwork1.clip');
      fs.writeFileSync(file1, 'Layer 1\nLayer 2\nLayer 3\nBackground');
      console.log('  ✓ artwork1.clip 수정 (레이어 추가)');
      console.log('  ⏳ 자동 커밋 대기 중...\n');
    }, 10000);

    // Scenario 4: 커밋 히스토리 확인
    setTimeout(async () => {
      console.log('Scenario 4: 커밋 히스토리 확인');
      const history = await gitManager.getCommitHistory(10);

      if (history.success && history.commits) {
        console.log(`  ✓ 총 커밋 수: ${history.commits.length}`);
        console.log('  📜 커밋 히스토리:');
        history.commits.forEach((commit, idx) => {
          console.log(`    ${idx + 1}. [${commit.hash.substring(0, 7)}] ${commit.message}`);
        });
      }
      console.log('');

      // Scenario 5: 체크아웃 테스트
      console.log('Scenario 5: 첫 번째 커밋으로 복원 테스트');
      if (history.success && history.commits && history.commits.length >= 2) {
        const firstCommit = history.commits[history.commits.length - 1];
        console.log(`  ℹ️  복원할 커밋: ${firstCommit.hash.substring(0, 7)}`);
        console.log(`  ℹ️  메시지: ${firstCommit.message}`);

        const checkoutResult = await gitManager.checkoutCommit(firstCommit.hash);
        if (checkoutResult.success) {
          console.log('  ✓ 복원 성공');
        } else {
          console.log(`  ℹ️  복원 정보: ${checkoutResult.error}`);
        }
      }
      console.log('');

      // 테스트 종료
      fileWatcher.stopWatching();

      console.log('='.repeat(50));
      console.log('📊 테스트 결과 요약');
      console.log('='.repeat(50));
      console.log(`변경 감지 파일 수: ${detectedFiles.length}`);
      console.log(`자동 생성된 커밋 수: ${commitCount}`);
      console.log(`예상 커밋 수: 3 (생성 2개 + 수정 1개)`);

      const success = commitCount === 3 && detectedFiles.length === 3;
      console.log('');
      console.log(success ? '✅ 통합 테스트 성공!' : '⚠️  일부 테스트 실패');
      console.log('='.repeat(50));

      resolve(success);
    }, 16000);
  });
}

async function run() {
  try {
    console.log('='.repeat(50));
    console.log('Safe Canvas - 통합 테스트');
    console.log('FileWatcher + GitManager + 자동 커밋');
    console.log('='.repeat(50));
    console.log('');

    await cleanup();
    console.log('✓ 테스트 환경 준비 완료\n');
    console.log('ℹ️  이 테스트는 약 17초가 소요됩니다...\n');

    const success = await testIntegration();

    process.exit(success ? 0 : 1);
  } catch (error) {
    console.error('❌ 테스트 중 오류 발생:', error);
    process.exit(1);
  }
}

run();
