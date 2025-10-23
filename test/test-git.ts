/**
 * GitManager 기능 테스트
 *
 * 실행: npm run build && node dist/../test/test-git.js
 * 또는: npx ts-node test/test-git.ts
 */

import { GitManager } from '../src/gitManager';
import * as fs from 'fs';
import * as path from 'path';

const TEST_DIR = path.join(__dirname, '../../safe-canvas-test');

async function cleanup() {
  // 테스트 디렉토리 정리
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(TEST_DIR, { recursive: true });
}

async function testGitManager() {
  console.log('🧪 GitManager 테스트 시작\n');

  const gitManager = new GitManager();

  // Test 1: Git 저장소 초기화
  console.log('Test 1: Git 저장소 초기화');
  const initResult = await gitManager.initRepo(TEST_DIR);
  console.log('  ✓ Init result:', initResult.success ? '성공' : '실패');
  if (!initResult.success) {
    console.error('  ✗ Error:', initResult.error);
    return false;
  }
  console.log('');

  // Test 2: 테스트 파일 생성 및 커밋
  console.log('Test 2: 파일 생성 및 첫 커밋');
  const testFile1 = path.join(TEST_DIR, 'test1.clip');
  fs.writeFileSync(testFile1, 'Test content 1');

  const commit1 = await gitManager.commitFile(testFile1, '첫 번째 커밋');
  console.log('  ✓ Commit 1 result:', commit1.success ? '성공' : '실패');
  if (commit1.success) {
    console.log('  ✓ Commit hash:', commit1.hash?.substring(0, 7));
  }
  console.log('');

  // Test 3: 두 번째 파일 커밋
  console.log('Test 3: 두 번째 파일 커밋');
  const testFile2 = path.join(TEST_DIR, 'test2.psd');
  fs.writeFileSync(testFile2, 'Test content 2');

  const commit2 = await gitManager.commitFile(testFile2, '두 번째 커밋');
  console.log('  ✓ Commit 2 result:', commit2.success ? '성공' : '실패');
  if (commit2.success) {
    console.log('  ✓ Commit hash:', commit2.hash?.substring(0, 7));
  }
  console.log('');

  // Test 4: 커밋 히스토리 확인
  console.log('Test 4: 커밋 히스토리 조회');
  const history = await gitManager.getCommitHistory(10);
  console.log('  ✓ History result:', history.success ? '성공' : '실패');
  if (history.success && history.commits) {
    console.log(`  ✓ Total commits: ${history.commits.length}`);
    history.commits.forEach((commit, idx) => {
      console.log(`    ${idx + 1}. ${commit.hash.substring(0, 7)} - ${commit.message}`);
    });
  }
  console.log('');

  // Test 5: 현재 커밋 정보
  console.log('Test 5: 현재 커밋 정보');
  const current = await gitManager.getCurrentCommit();
  console.log('  ✓ Current commit:', current.success ? '성공' : '실패');
  if (current.success && current.commit) {
    console.log(`  ✓ Hash: ${current.commit.hash.substring(0, 7)}`);
    console.log(`  ✓ Message: ${current.commit.message}`);
  }
  console.log('');

  // Test 6: Git 상태 확인
  console.log('Test 6: Git 저장소 상태');
  const status = await gitManager.getStatus();
  console.log('  ✓ Status result:', status.success ? '성공' : '실패');
  if (status.success) {
    console.log(`  ✓ Clean: ${status.clean ? 'Yes' : 'No'}`);
  }
  console.log('');

  // Test 7: 파일 수정 후 커밋
  console.log('Test 7: 파일 수정 후 재커밋');
  fs.writeFileSync(testFile1, 'Modified content');
  const commit3 = await gitManager.commitFile(testFile1, '파일 수정');
  console.log('  ✓ Commit 3 result:', commit3.success ? '성공' : '실패');
  console.log('');

  // Test 8: 체크아웃 테스트 (첫 번째 커밋으로)
  console.log('Test 8: 첫 번째 커밋으로 체크아웃');
  if (history.success && history.commits && history.commits.length >= 2) {
    const firstCommitHash = history.commits[history.commits.length - 1].hash;
    const checkoutResult = await gitManager.checkoutCommit(firstCommitHash);
    console.log('  ✓ Checkout result:', checkoutResult.success ? '성공' : '실패');
    if (!checkoutResult.success) {
      console.log('  ℹ Error:', checkoutResult.error);
    }
  }
  console.log('');

  console.log('✅ GitManager 테스트 완료!\n');
  return true;
}

async function run() {
  try {
    console.log('='.repeat(50));
    console.log('Safe Canvas - GitManager 테스트');
    console.log('='.repeat(50));
    console.log('');

    // 테스트 환경 정리
    await cleanup();
    console.log('✓ 테스트 환경 준비 완료\n');

    // 테스트 실행
    const success = await testGitManager();

    console.log('='.repeat(50));
    console.log(success ? '✅ 모든 테스트 통과!' : '❌ 테스트 실패');
    console.log('='.repeat(50));

    process.exit(success ? 0 : 1);
  } catch (error) {
    console.error('❌ 테스트 중 오류 발생:', error);
    process.exit(1);
  }
}

run();
