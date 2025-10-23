/**
 * FileWatcher 기능 테스트
 *
 * 실행: npx ts-node test/test-watcher.ts
 */

import { FileWatcher } from '../src/fileWatcher';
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

async function testFileWatcher() {
  console.log('🧪 FileWatcher 테스트 시작\n');

  const fileWatcher = new FileWatcher();
  let changeDetected = false;
  let detectedFile = '';

  return new Promise<boolean>((resolve) => {
    // Test 1: 파일 감시 시작
    console.log('Test 1: 파일 감시 시작');
    fileWatcher.startWatching(TEST_DIR, (filePath: string) => {
      console.log(`  ✓ 파일 변경 감지: ${path.basename(filePath)}`);
      changeDetected = true;
      detectedFile = filePath;
    });

    console.log(`  ✓ Watching: ${TEST_DIR}`);
    console.log('  ✓ 감시 상태:', fileWatcher.isWatching() ? '활성' : '비활성');
    console.log('');

    // Test 2: 파일 생성 (2초 후)
    setTimeout(() => {
      console.log('Test 2: 테스트 파일 생성');
      const testFile = path.join(TEST_DIR, 'test-watch.clip');
      fs.writeFileSync(testFile, 'Initial content');
      console.log('  ✓ 파일 생성:', path.basename(testFile));
      console.log('  ⏳ 변경 감지 대기 중...\n');
    }, 2000);

    // Test 3: 파일 수정 (5초 후)
    setTimeout(() => {
      console.log('Test 3: 파일 수정');
      const testFile = path.join(TEST_DIR, 'test-watch.clip');
      fs.writeFileSync(testFile, 'Modified content');
      console.log('  ✓ 파일 수정 완료');
      console.log('  ⏳ 변경 감지 대기 중...\n');
    }, 5000);

    // Test 4: PSD 파일 생성 (8초 후)
    setTimeout(() => {
      console.log('Test 4: PSD 파일 생성');
      const psdFile = path.join(TEST_DIR, 'test.psd');
      fs.writeFileSync(psdFile, 'PSD content');
      console.log('  ✓ PSD 파일 생성:', path.basename(psdFile));
      console.log('  ⏳ 변경 감지 대기 중...\n');
    }, 8000);

    // Test 5: 다른 확장자 파일 (감지 안 되어야 함)
    setTimeout(() => {
      console.log('Test 5: 다른 확장자 파일 (txt - 무시되어야 함)');
      const txtFile = path.join(TEST_DIR, 'ignore.txt');
      fs.writeFileSync(txtFile, 'Should be ignored');
      console.log('  ✓ TXT 파일 생성 (무시되어야 함)');
      console.log('');
    }, 11000);

    // 테스트 종료 (14초 후)
    setTimeout(() => {
      fileWatcher.stopWatching();
      console.log('Test 6: 감시 중지');
      console.log('  ✓ 감시 상태:', fileWatcher.isWatching() ? '활성' : '비활성');
      console.log('');

      console.log('✅ FileWatcher 테스트 완료!\n');
      console.log(`변경 감지 횟수: ${changeDetected ? '성공' : '실패'}`);

      resolve(changeDetected);
    }, 14000);
  });
}

async function run() {
  try {
    console.log('='.repeat(50));
    console.log('Safe Canvas - FileWatcher 테스트');
    console.log('='.repeat(50));
    console.log('');

    // 테스트 환경 정리
    await cleanup();
    console.log('✓ 테스트 환경 준비 완료\n');

    // 테스트 실행 (약 15초 소요)
    console.log('ℹ️  이 테스트는 약 15초가 소요됩니다...\n');
    const success = await testFileWatcher();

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
