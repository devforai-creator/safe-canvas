/**
 * 간단한 수동 테스트
 * 파일 감시가 제대로 작동하는지 빠르게 확인
 */

import { FileWatcher } from '../src/fileWatcher';
import { GitManager } from '../src/gitManager';
import * as fs from 'fs';
import * as path from 'path';

const TEST_DIR = path.join(__dirname, '../../safe-canvas-test');

async function simpleTest() {
  // 정리
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(TEST_DIR, { recursive: true });

  console.log('Safe Canvas - 간단한 테스트\n');

  // Git 초기화
  const gitManager = new GitManager();
  await gitManager.initRepo(TEST_DIR);
  console.log('✓ Git 초기화 완료\n');

  // 테스트 파일 직접 생성 및 커밋
  console.log('Test 1: 파일 생성 후 직접 커밋');
  const file1 = path.join(TEST_DIR, 'test1.clip');
  fs.writeFileSync(file1, 'Content 1');

  const commit1 = await gitManager.commitFile(file1, 'Test commit 1');
  console.log(`  ✓ Commit 1: ${commit1.success ? commit1.hash?.substring(0, 7) : 'Failed'}\n`);

  const file2 = path.join(TEST_DIR, 'test2.psd');
  fs.writeFileSync(file2, 'Content 2');

  const commit2 = await gitManager.commitFile(file2, 'Test commit 2');
  console.log(`  ✓ Commit 2: ${commit2.success ? commit2.hash?.substring(0, 7) : 'Failed'}\n`);

  // 히스토리 확인
  console.log('Test 2: 커밋 히스토리');
  const history = await gitManager.getCommitHistory(10);
  if (history.success && history.commits) {
    console.log(`  ✓ 총 ${history.commits.length}개 커밋:`);
    history.commits.forEach((c, i) => {
      console.log(`    ${i+1}. [${c.hash.substring(0, 7)}] ${c.message}`);
    });
  }
  console.log('');

  // FileWatcher 간단한 테스트
  console.log('Test 3: FileWatcher (수동 대기)');
  console.log('  파일 감시를 30초간 시작합니다.');
  console.log('  테스트 중에 safe-canvas-test 폴더에 .clip 또는 .psd 파일을 생성/수정해보세요.\n');

  const watcher = new FileWatcher();
  let detectedCount = 0;

  watcher.startWatching(TEST_DIR, async (filePath) => {
    detectedCount++;
    console.log(`  [${detectedCount}] 감지됨: ${path.basename(filePath)}`);

    // 자동 커밋
    const result = await gitManager.commitFile(filePath);
    if (result.success) {
      console.log(`      → 커밋 완료: ${result.hash?.substring(0, 7)}`);
    }
  });

  // 30초 대기
  await new Promise(resolve => setTimeout(resolve, 30000));

  watcher.stopWatching();
  console.log(`\n✓ 감시 중지. 총 ${detectedCount}개 파일 감지됨\n`);

  // 최종 히스토리
  const finalHistory = await gitManager.getCommitHistory(10);
  if (finalHistory.success && finalHistory.commits) {
    console.log(`최종 커밋 수: ${finalHistory.commits.length}`);
  }

  console.log('\n✅ 테스트 완료!');
}

simpleTest().catch(console.error);
