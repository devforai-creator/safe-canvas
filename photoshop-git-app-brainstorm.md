# 클립 스튜디오/Photoshop Git 버전관리 데스크톱 앱 프로젝트

## 📋 프로젝트 개요

### 목적
그림작가들을 위한 무료 오픈소스 Git 기반 **클립 스튜디오 + Photoshop** 버전관리 **독립 데스크톱 애플리케이션** 개발

### 주요 타겟
- **1순위**: 클립 스튜디오 (한국 디지털 작가 시장)
- **2순위**: Photoshop (글로벌 시장)
- 둘 다 기술적으로 동일하게 지원 (바이너리 파일 처리)

### 핵심 가치 제안
- 파일명 방식의 원시적 버전관리에서 벗어나기
- 간단한 "저장/복원" 워크플로우
- **백그라운드 파일 감시 - 자동 버전 저장 제안**
- 로컬 우선, 개인 사용 집중
- Git을 모르는 작가도 사용 가능

### 프로젝트 철학
> "포트폴리오 관점으로 접근 - 도움이 되면 좋고, 아님 말고"
- 기대치를 낮추고 시작
- 실패해도 학습 경험
- **1-2주 투자로 MVP 검증** (플러그인보다 빠름!)

---

## 🔍 시장 조사 결과

### 기존 솔루션

#### 서비스 종료된 제품들
- **PixelNovel Timeline**: SVN 기반, $60, 2016년 이후 소식 없음 (사실상 종료)
- **Abstract**: Sketch 전용, 2022년 종료 (월 $15-30)
- **Pixelapse**: Git 기반, Dropbox 인수 후 종료
- **LayerVault**: 보안 이슈로 종료
- **Adobe Version Cue**: Adobe 자체 솔루션, 종료

#### 현존하는 엔터프라이즈 솔루션
- **Perforce + Helix DAM**: AAA 게임 스튜디오용, 5인 이상 유료
- **Evolphin Zoom**: 엔터프라이즈 전용, 가격 비공개

#### 현재 작가들이 사용하는 방법
1. **파일명 버전관리** (가장 흔함)
   - `art_final.psd`, `art_final_v2.psd`, `art_REAL_final.psd`
   - 폴더로 구분 (WIP, Final, Archive)
   
2. **레이어 복사 방식**
   - 한 파일 내에서 레이어별로 백업
   - 파일 비대화 문제
   
3. **클라우드 히스토리**
   - Dropbox, Google Drive의 파일 히스토리 활용
   - 변경 이유 메모 불가

4. **수동 Git 사용**
   - 극소수, 터미널 사용 가능한 작가만
   - GUI 도구 없음

### 핵심 발견

**✅ 무료 Git 기반 디지털 아트 버전관리 앱은 존재하지 않음**
- 시장 공백 확인
- 개인 작가용 간단한 솔루션 부재
- 경쟁자는 엔터프라이즈급 솔루션뿐
- 클립 스튜디오/Photoshop 모두 지원하는 도구 없음

**🇰🇷 한국 시장 특성**
- 클립 스튜디오가 웹툰/일러스트 작가들의 주력 도구
- Photoshop보다 클립 스튜디오 사용자가 더 많음
- 버전 관리 솔루션은 전무

**❌ 기존 솔루션들의 실패 이유**
1. 비즈니스 모델 실패 (개인 작가들이 구독료 지불 안 함)
2. Git의 복잡도를 숨기지 못함
3. 바이너리 파일 용량 문제 미해결
4. 플랫폼 파편화 (여러 Adobe 앱 지원 부담)

---

## 🎯 타겟 사용자 분석

### 사용자 세그먼트

| 레벨 | 특징 | MVP 적합성 | 시장 크기 | 니즈 강도 |
|------|------|-----------|----------|----------|
| 완전 초보 | 레이어 5-10개, 버전관리 개념 없음 | ❌ 불필요 | 대 | 낮음 |
| **중급 작가** | **레이어 20-50개, 프리랜서 전환기** | **✅ 최적** | **중** | **높음** |
| 프로 | 레이어 50-200개+, 이미 시스템 있음 | △ 부족 | 소 | 중간 |

### 주 타겟: 중급 작가 (취미→프리랜서 전환기)

**워크플로우:**
- 레이어 20-50개 사용
- 파일명으로 버전 관리 시작
- 파일 크기: 50-200MB

**Pain Points:**
- "2주 전 버전 찾기 힘듦"
- "어떤 게 최종본인지 헷갈림"
- "실수로 덮어쓴 경험 있음"
- "클라이언트 수정 요청 대응 어려움"

**특징:**
- 버전 관리의 중요성 인지
- 복잡한 솔루션은 부담
- 무료면 시도 의향 있음
- 피드백 제공 가능

---

## 💡 MVP 기능 정의

### 핵심 기능 (Phase 1)

#### 1. 프로젝트 폴더 감시
```
사용자 액션:
1. 앱 실행
2. 작업 폴더 선택 (한 번만)
3. 백그라운드에서 아트 파일 변경 감시

백엔드:
- chokidar로 *.{clip,psd} 파일 감시 (둘 다 지원)
- 저장 감지 시 알림/자동 커밋
- Git repo 확인 (없으면 git init)
```

#### 2. 버전 저장 (자동/수동)
```
자동 모드:
- 클립 스튜디오/Photoshop에서 Cmd+S
- 앱이 변경 감지
- 자동으로 Git commit
- 타임머신 스타일

수동 모드:
- 저장 감지 시 알림 표시
- [버전 저장] 클릭
- (선택) 커밋 메시지 입력

백엔드:
- git add + git commit
- 타임스탬프 자동 생성
```

#### 3. 버전 리스트 보기
```
UI:
- 날짜 순으로 정렬된 커밋 리스트
- 커밋 메시지
- 날짜/시간
- 파일 경로
- 검색/필터 기능
```

#### 4. 버전 복원 (with 자동 브랜치)
```
사용자 액션:
1. 앱에서 커밋 선택
2. [이 버전으로 복원] 클릭
3. 확인 메시지 (이후 버전이 있는 경우)
4. 아트 프로그램이 파일 리로드하도록 알림

백엔드:
- 현재 위치가 최신이 아니면 자동 백업 브랜치 생성
- git checkout <commit>
- 새 브랜치 생성 (다음 작업용)
- 시스템 알림 (클립 스튜디오/Photoshop에서 다시 열기)

자동 브랜치 전략:
- 복원 시 "이후 커밋들"을 자동으로 백업 브랜치에 보관
- 사용자는 "백업됨" 개념으로만 이해
- 실제로는 Git 브랜치 사용 (사용자 모름)
- 필요시 백업 탭에서 복원 가능
```

### 제외 기능 (MVP)
- ❌ 브랜치/머지 (단일 브랜치만)
- ❌ 원격 저장소 (로컬만)
- ❌ 협업 기능
- ❌ 썸네일 미리보기
- ❌ Diff 시각화
- ❌ Git LFS (용량 최적화)

### UI/UX 원칙
```
용어 변경:
❌ commit, checkout, hash, branch
✅ "버전 저장", "이 시점으로 복원", "버전 #"

앱 인터페이스:
┌─────────────────────────┐
│  📁 Project: artwork    │
│  ● 감시 중              │
├─────────────────────────┤
│ 자동 저장: [ON] [OFF]   │
├─────────────────────────┤
│ 📜 저장된 버전들         │
│ ☑ 최종 수정 (방금)       │
│ ○ 색 조정 (2시간 전)     │
│ ○ 초안 (어제)           │
├─────────────────────────┤
│ [선택한 버전으로 복원]   │
└─────────────────────────┘
```

---

## 🔧 기술 설계

### 아키텍처

```
┌─────────────────────┐
│   Electron/Tauri    │  (데스크톱 앱 프레임워크)
│   - React UI        │
│   - Menu Bar Icon   │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│  Application Logic  │  (Node.js/Rust)
│  - File Watcher     │  (chokidar)
│  - Git Manager      │  (simple-git)
│  - Notification     │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│   File System       │
│  - PSD 파일 감시     │
│  - 변경 감지         │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│   Git Backend       │  (simple-git)
│  - git init         │
│  - git commit       │
│  - git checkout     │
│  - git log          │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│  Local .git/        │  (Git Repository)
└─────────────────────┘
```

### 기술 스택

#### 프론트엔드 (앱 UI)
- **Tauri** (추천) - Rust 기반, 가볍고 빠름
  - 또는 **Electron** - 더 많은 레퍼런스
- **React** + TypeScript
- **Tailwind CSS**

#### 백엔드 (로직)
- **Node.js** (Electron) 또는 **Rust** (Tauri)
- **simple-git** - Git 작업
- **chokidar** - 파일 감시
- **node-notifier** - 시스템 알림

#### 배포
- macOS: `.dmg` 또는 `.app`
- Windows: `.exe` 또는 인스톨러
- (선택) Linux: `.AppImage`

### 주요 API 사용

```javascript
// 파일 감시
const chokidar = require('chokidar');
const watcher = chokidar.watch('**/*.{clip,psd}', {  // 클립 스튜디오 + Photoshop 지원
  ignored: /(^|[\/\\])\../,
  persistent: true
});

watcher.on('change', async (path) => {
  console.log(`File changed: ${path}`);

  if (autoCommitEnabled) {
    await autoCommit(path);
  } else {
    showNotification('버전 저장하시겠어요?', path);
  }
});

// Git API (simple-git)
const git = require('simple-git');
await git.init();
await git.add('.');
await git.commit('자동 저장 - 2025-10-22 14:30');
await git.log(); // 커밋 리스트
await git.checkout('commit-hash');

// 시스템 알림
const notifier = require('node-notifier');
notifier.notify({
  title: 'Safe Canvas',
  message: '새 버전이 저장되었습니다',
  sound: true
});
```

### 독립 앱의 핵심 강점

```
✅ 파일 자동 감지
   - 클립 스튜디오/Photoshop 저장 시 즉시 반응
   - 사용자는 평소처럼 Cmd+S만

✅ 백그라운드 작동
   - 메뉴 바 아이콘으로 항상 접근
   - 아트 프로그램과 독립적

✅ 프로그램 제약 없음
   - 원하는 기능 자유롭게 구현
   - 버전 간 호환성 걱정 없음
   - 클립 스튜디오 + Photoshop 동시 지원

✅ 배포 간단
   - .dmg/.exe 파일 하나
   - 자동 업데이트 가능
```

---

## 🚧 레이어 통합 전략

### Phase 1: 레이어 무시 (MVP)
```
Git 관점:
- CLIP/PSD 파일 전체를 하나의 바이너리로 취급
- 레이어 변경 여부 무관, 전체 파일 커밋
- 파일 포맷 무관 (바이너리 처리는 동일)

작가 관점:
- "이 시점 전체" 저장
- "이 시점으로 전체" 복원
- 레이어 개별 관리 불가

장점:
✅ 구현 단순
✅ Git 그대로 사용
✅ 직관적 (파일명 버전 관리와 유사)
✅ 파일 감시 로직 간단
✅ 클립 스튜디오 + Photoshop 동일한 방식

단점:
❌ 용량 비효율 (레이어 1개만 바뀌어도 전체 저장)
❌ 레이어별 히스토리 없음
```

**결정:** 이게 맞습니다. 작가들은 "레이어 단위"가 아닌 "시점 단위"로 생각합니다.

### Phase 2: 레이어 메타데이터 추출 (v1.1)
```javascript
// 파일 포맷별 파싱 라이브러리 사용
if (filePath.endsWith('.psd')) {
  const PSD = require('psd');
  const psd = await PSD.open(filePath);

  // 레이어 정보 추출
  const layerInfo = psd.tree().descendants().map(node => ({
    name: node.name,
    visible: node.visible,
    opacity: node.opacity
  }));

  fs.writeFileSync(`${filePath}.meta`, JSON.stringify(layerInfo, null, 2));
} else if (filePath.endsWith('.clip')) {
  // CLIP 파일 파서 필요 (별도 리서치)
  // 포맷 분석 후 구현
}

// Git diff로 어떤 레이어가 바뀌었는지 추적 가능
```

**활용:**
- VLM 자동 커밋 메시지에 컨텍스트 제공
- 검색 기능 강화
- 여전히 전체 파일 복원 (포맷별)

### Phase 3: 레이어 파싱 및 분리 (v2.0, 야심찬 목표)
```
파일 분해 (포맷별):
art.clip / art.psd →
  ├─ layers/layer_1.png
  ├─ layers/layer_2.png
  ├─ metadata.json

Git에 각 레이어 개별 저장
→ 변경된 레이어만 커밋
→ 용량 효율적

복원 시:
→ 레이어들을 다시 합쳐서 원본 포맷으로 재구성

난이도: ★★★★★
필요 기술: CLIP/PSD 포맷 리버스 엔지니어링
```

**현실:** Phase 3는 별도 프로젝트 수준. MVP에서는 고려하지 않음.

---

## 🤖 선택 기능: VLM 자동 커밋 메시지

### 개념
```
CLIP/PSD 파일 저장 감지
↓
이전 버전 PNG ←→ 현재 버전 PNG
↓
로컬 VLM (Qwen2-VL-7B)
↓
"배경을 파란색으로 변경, 머리카락 디테일 추가"
↓
자동 생성된 메시지 (사용자 수정 가능)
↓
Git commit
```

### 기술 스택
- **Ollama** + **Qwen2-VL-7B** (8GB 모델)
- 속도: M1 Mac에서 5-10초
- 대안: MiniCPM-V 2.6 (4GB, 더 가벼움)

### MVP 결정
```
Phase 1: ❌ VLM 제외
- 규칙 기반 자동 메시지만
  예: "2025-10-22 14:30 저장", "레이어 변경 감지", "미세한 수정"
- 수동 메시지 입력 옵션

Phase 2: ✅ VLM 선택 기능
- opt-in (사용자가 원할 때만)
- "고사양 시스템 권장" 표시
- 파워 유저용
```

### 이유
- 16GB RAM 맥북 사용자 고려 (이미 아트 프로그램으로 메모리 부족)
- 8초 대기 시간은 일상 사용에 부담
- 규칙 기반도 80% 케이스 커버 가능

---

## 🎯 난이도 및 병목 지점 분석

### 기술적 난이도

| 항목 | 난이도 | 예상 시간 | 비고 |
|------|--------|-----------|------|
| Electron/Tauri 기본 설정 | 하 | 1일 | 많은 레퍼런스 |
| 파일 감시 구현 | 하 | 1일 | chokidar 사용 |
| Git 통합 | 하 | 1일 | simple-git 사용 |
| Commit 기능 구현 | 하 | 1-2일 | 파일 경로 처리 |
| 버전 복원 기능 | 중 | 2-3일 | 알림 처리 |
| UI 구현 | 중 | 3-4일 | React + Tailwind |
| 시스템 알림/메뉴바 | 하 | 1일 | 기본 API 사용 |
| 테스트 & 디버깅 | 하 | 2-3일 | Chrome DevTools |
| **총합** | | **1-2주** | AI 활용 시 |

### 플러그인 대비 장점

| 측면 | Adobe 플러그인 | 독립 앱 |
|------|---------------|---------|
| 학습 곡선 | CEP/UXP API (2-3일) | Electron/Node.js (1일) |
| 파일 감시 | ❌ 불가능 | ✅ 핵심 기능 |
| 디버깅 | 복잡함 | Chrome DevTools |
| 배포 | .ccx 패키징 | .dmg/.exe |
| 업데이트 | 재설치 필요 | 자동 업데이트 |
| Adobe 종속 | 높음 | 없음 |
| 기능 제약 | API 제한 | 자유로움 |

### 주요 병목 지점

#### 1. 파일 감시 정확도
```javascript
// 문제: 너무 빈번한 저장 감지
// 해결: Debouncing

let saveTimeout;
watcher.on('change', (path) => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    handleSave(path);
  }, 1000); // 1초 대기
});
```

#### 2. Git 저장소 크기
```
500MB PSD × 10 버전 = 5GB
→ MVP에서는 "용량 많이 차요" 경고만
→ Phase 2에서 용량 관리 도구
→ Phase 3에서 Git LFS 고려
```

#### 3. 크로스 플랫폼 호환성
```
- macOS: 우선 개발
- Windows: 테스트 필요
- Linux: Phase 2 고려
```

---

## 📈 개발 로드맵

### Phase 0: 리서치 및 준비 (완료)
- [x] 기존 솔루션 조사
- [x] 작가 워크플로우 분석
- [x] 기술 스택 결정 (독립 앱)
- [x] **플러그인 vs 앱 비교 분석**
- [x] **클립 스튜디오 vs Photoshop 타겟팅 결정**
- [ ] Electron/Tauri 기초 학습
- [ ] 클립 스튜디오 기본 사용법 익히기

### Phase 1: MVP 개발 (1-2주)
**목표: 작동하는 프로토타입**

**Week 1:**
- Day 1: Electron/Tauri Hello World
- Day 2: 파일 감시 구현 (chokidar)
- Day 3-4: Git 통합 (commit, log, checkout)
- Day 5-7: 기본 UI 구현 (React)

**Week 2:**
- Day 1-2: 버전 리스트 표시
- Day 3-4: 버전 복원 기능
- Day 5-6: 시스템 알림 & 메뉴바 아이콘
- Day 7: 테스트 및 버그 수정

**결과물:**
- macOS 앱 (.dmg)
- (선택) Windows 앱 (.exe)
- GitHub 저장소
- 기본 README

### Phase 2: 공개 및 피드백 (1주)
- Reddit r/photoshop 포스팅
- Reddit r/digitalpainting 포스팅
- ProductHunt 런칭 고려
- 5-10명 테스터 모집
- 피드백 수집 및 분석

### Phase 3: 결정 및 다음 단계
```
Case A: 반응 좋음
→ v1.1 개발 (썸네일, 규칙 기반 자동 메시지, 다중 프로젝트)

Case B: 반응 미지근
→ 포트폴리오 정리, 프로젝트 종료

Case C: 반응 없음
→ 경험 정리, 다른 프로젝트 고려
```

---

## 🔀 버전 복원 시 브랜치 처리

### 문제: 과거로 돌아가서 새 작업 시작

```
Timeline:
A → B → C → D → E (현재)

사용자: "C로 되돌리기"
그리고 C에서 새 작업 F 시작

A → B → C → F (새 방향)
         |
         D → E는 어떻게?
```

### 해결: 자동 브랜치 생성 (사용자는 모름)

```javascript
async function restoreVersion(commitHash) {
  const log = await git.log();
  const currentCommit = await git.revparse(['HEAD']);
  const commits = log.all;
  
  // 1. 과거 커밋으로 가는지 확인
  const currentIndex = commits.findIndex(c => c.hash === currentCommit);
  const targetIndex = commits.findIndex(c => c.hash === commitHash);
  
  if (targetIndex > currentIndex) {
    // 2. 이후 커밋들이 있음 → 백업 필요
    const futureCommits = commits.slice(currentIndex, targetIndex);
    
    // 3. 사용자 확인
    const confirmed = await showDialog({
      title: '버전 복원',
      message: `이 버전으로 복원하면, 이후 ${futureCommits.length}개 버전이 "백업됨"에 보관됩니다.`,
      buttons: ['복원', '취소']
    });
    
    if (!confirmed) return;
    
    // 4. 현재 위치를 백업 브랜치로 저장
    const backupName = `backup-${Date.now()}`;
    await git.branch([backupName]);
    
    showNotification(
      '이전 타임라인 백업 완료',
      '필요하면 "백업된 버전" 탭에서 찾을 수 있어요'
    );
  }
  
  // 5. 목표 커밋으로 이동
  await git.checkout(commitHash);
  
  // 6. 새 브랜치 생성 (다음 커밋용)
  const workBranchName = `work-${Date.now()}`;
  await git.checkout(['-b', workBranchName]);
  
  // 7. Photoshop 리로드
  notifyReloadFile();
}
```

### UI 개념

#### 일반 뷰 (메인 타임라인)
```
┌─────────────────────┐
│ 📜 버전 타임라인     │
│ ☑ F (방금)          │
│ ○ C (3시간 전) ←여기서 분기
│ ○ B (4시간 전)      │
│ ○ A (5시간 전)      │
└─────────────────────┘
```

#### 백업 뷰 (고급 탭)
```
┌─────────────────────┐
│ 📦 백업된 타임라인   │
│ 2025-10-22 14:30   │
│  • E: 최종 수정     │
│  • D: 색 조정       │
│  [이 타임라인 복원] │
│  [삭제]             │
└─────────────────────┘
```

### 사용자 경험

```
시나리오 1: 단순 복원
1. "C로 복원" 클릭
2. 확인: "이후 2개 버전이 백업됩니다"
3. [복원] 클릭
→ D, E는 백업 탭으로
→ C에서 작업 계속

시나리오 2: 나중에 후회
다음날: "어제 백업된 E 버전이 더 나았는데"
1. [백업된 버전] 탭 열기
2. 2025-10-22 14:30 백업 찾기
3. E 버전 복원
→ 다시 살아남!
```

### Phase 1 구현 범위
```
✅ 자동 백업 브랜치 생성
✅ 확인 다이얼로그
✅ 백업 알림
❌ 백업 뷰 UI (Phase 2)
❌ 백업 관리 (Phase 2)

→ 브랜치는 생성되지만 UI는 나중에
→ 필요하면 git 명령어로 수동 복구
→ 데이터 손실은 없음
```

---

## ⚠️ Edge Cases 및 대응 전략

### MVP 철학: 완벽보다 실용

```
목표: 모든 edge case 해결 ❌
목표: 80% 케이스 + 안전한 실패 ✅

예상 못한 상황 → 명확한 에러 메시지
                → 데이터 보호
                → 사용자에게 리포트 요청
```

### 알려진 Edge Cases

#### 1. 아트 프로그램에서 파일 열린 상태로 Git 작업
```
문제:
- Git checkout 실행
- 클립 스튜디오/Photoshop은 파일 변경 즉시 감지 못함
- 사용자가 저장하면 충돌

대응:
Phase 1:
- 명확한 알림: "프로그램에서 파일을 닫고 다시 여세요"
- 자동 리로드는 Phase 2

Phase 2:
- 각 프로그램 API 연구 (가능하면 자동 리로드)
- 또는 파일 닫기 강제
```

#### 2. 다중 파일 동시 작업
```
문제:
- art1.clip, art2.psd 동시 작업
- 어떤 파일의 변경을 감지해야?

대응:
Phase 1:
- 폴더 단위 감시
- 모든 아트 파일 변경 → 하나의 커밋
- "project_name 폴더 변경됨"

Phase 2:
- 파일별 개별 커밋 옵션
```

#### 3. 매우 큰 아트 파일 (1GB+)
```
문제:
- Git commit 느림
- 디스크 공간 빠르게 소진

대응:
Phase 1:
- 경고 메시지: "500MB 이상 파일은 주의"
- 용량 모니터링 표시

Phase 2:
- Git LFS 도입
- 또는 버전 개수 제한
```

#### 4. Git 충돌 (merge conflict)
```
문제:
- 백업 브랜치 복원 시 충돌 가능성

대응:
Phase 1:
- 충돌 발생 시 작업 중단
- 에러 메시지: "예상치 못한 Git 충돌. 개발자에게 문의하세요"
- 자동 리포트 (로그 파일)

Phase 2:
- 충돌 해결 UI
- 또는 "최신 버전 선택" 옵션
```

#### 5. 앱 실행 중 수동 Git 작업
```
문제:
- 사용자가 터미널에서 git 명령 실행
- 앱의 Git 상태와 불일치

대응:
- Git 작업 전 상태 검증
- 불일치 감지 시 경고
- "외부에서 Git 작업이 감지되었습니다. 앱을 재시작하세요"
```

### 방어적 프로그래밍 패턴

```javascript
// 모든 Git 작업을 try-catch로 감싸기
async function safeGitOperation(operation, fallback) {
  try {
    // Git 상태 검증
    await validateGitState();
    
    // 작업 실행
    const result = await operation();
    
    // 결과 검증
    await validateResult(result);
    
    return result;
  } catch (error) {
    // 로깅
    logError(error, context);
    
    // 사용자 알림
    showError(
      '예상치 못한 문제가 발생했습니다',
      '데이터는 안전합니다. 개발자에게 리포트해주세요'
    );
    
    // Fallback
    if (fallback) return fallback();
    
    return null;
  }
}

// 데이터 보호 우선
async function restoreVersion(commitHash) {
  // 1. 저장 안 된 변경사항 확인
  const hasUnsaved = await checkUnsavedChanges();
  if (hasUnsaved) {
    const save = await askToSave();
    if (!save) return; // 취소
  }
  
  // 2. 현재 상태 백업
  await createBackup();
  
  // 3. 복원 시도
  const success = await safeGitOperation(
    () => git.checkout(commitHash),
    () => restoreFromBackup() // 실패 시 롤백
  );
  
  if (!success) {
    showError('복원 실패, 이전 상태로 되돌렸습니다');
  }
}
```

### 점진적 출시 전략

```
Week 1: 알파 버전 (5명 테스터)
- 기본 기능만
- 적극적 로깅
- 매일 피드백

Week 2: 베타 버전 (20명)
- 발견된 edge case 수정
- 더 많은 검증

Week 3: 공개 베타
- "실험적 프로젝트" 명시
- 중요 파일 백업 권장
- 이슈 리포팅 독려

Week 4+: 안정화
- 실제 사용 패턴 분석
- 예상 못한 edge case 수정
```

### 사용자 기대 관리

```
README에 명시:
⚠️ 이 앱은 알파 단계입니다
- 버그가 있을 수 있습니다
- 중요한 파일은 별도로 백업하세요
- 이슈를 발견하면 GitHub에 리포트해주세요

앱 첫 실행 시:
┌────────────────────────────────┐
│ 🚧 실험적 프로젝트입니다        │
│                                │
│ 이 앱은 개발 초기 단계입니다.  │
│ 중요한 파일은 별도로 백업하는   │
│ 것을 권장합니다.                │
│                                │
│ [ ] 이해했습니다               │
│ [시작하기]                     │
└────────────────────────────────┘
```

### 현실적 접근

```
진실:
- 모든 edge case를 예측할 수 없음
- 실제 사용에서만 발견됨
- 완벽한 첫 버전은 없음

전략:
✅ 데이터 손실 방지 (최우선)
✅ 명확한 에러 메시지
✅ 빠른 피드백 루프
✅ 적극적 커뮤니케이션
❌ 완벽한 첫 출시 추구

결과:
- 2주 만에 실제 사용자에게 도달
- 진짜 edge case 발견
- 빠르게 개선
```

---

## ⚠️ 위험 요소 및 대응

### 기술적 위험

**1. 파일 감시 오버헤드**
```
위험: 백그라운드 프로세스가 시스템 리소스 과다 사용
대응: 
- 효율적인 파일 감시 패턴
- 사용자가 끄고 켤 수 있게
- 리소스 사용량 모니터링
```

**2. 아트 프로그램과의 동기화**
```
위험: 클립 스튜디오/Photoshop이 파일 변경을 즉시 감지 못할 수도
대응:
- 명확한 알림 메시지
- "프로그램에서 파일을 다시 열어주세요"
- 사용자 기대 관리
```

**3. 용량 문제**
```
위험: 사용자들이 용량 폭증으로 불만
대응: 
- 초기 경고 메시지
- 작은 파일로 테스트 권장
- v1.1에서 용량 관리 도구
- Phase 2에서 Git LFS 고려
```

### 프로젝트 위험

**1. 도메인 지식 부족**
```
위험: 작가가 아니라서 진짜 니즈 모를 수 있음
대응: 
- 빠른 프로토타입 + 얼리 피드백
- 테스터 2-3명과 긴밀 소통
- 피봇 각오
```

**2. 사용자 부재**
```
위험: 아무도 안 쓸 수도 있음
대응: 
- 포트폴리오 관점으로 기대치 조정
- "실패해도 학습 경험"
- 1-2주만 투자
```

**3. 경쟁 제품 출현**
```
위험: 개발 중 유사한 제품 출시
대응: 
- 빠른 MVP로 선점
- 오픈소스 커뮤니티 구축
- 독특한 기능 (자동 감지)
```

---

## 💭 열린 질문들

### 답해야 할 질문들
1. **자동 커밋이 정말 필요한가?**
   - 수동만으로 충분할 수도
   - 사용자 테스트로 검증 필요

2. **멀티 프로젝트 지원?**
   - MVP는 단일 폴더만
   - 니즈 있으면 v1.1에서

3. **Windows 동시 지원?**
   - macOS 우선 개발
   - 반응 좋으면 Windows

4. **클라우드 동기화가 필요한가?**
   - MVP는 로컬만
   - 니즈 있으면 Phase 3 고려

---

## 🎬 다음 단계

### 즉시 (내일부터)

**1. Electron/Tauri Hello World (1일)**
```
목표: 데스크톱 앱 띄우기
학습:
- 프로젝트 구조
- package.json 설정
- 빌드 방법
- 디버깅 방법

리소스:
- Electron 공식 문서
- Tauri 공식 문서
- GitHub 예제 앱
```

**2. 파일 감시 테스트 (1일)**
```
목표: PSD 파일 변경 감지
테스트:
- chokidar 설정
- 파일 변경 이벤트
- Debouncing 구현

코드:
const watcher = chokidar.watch('*.psd');
watcher.on('change', path => {
  console.log('Changed:', path);
});
```

**3. Git 통합 실험 (1일)**
```
목표: Node.js에서 Git 명령 실행
테스트:
- git init
- git add .
- git commit -m "test"
- git log
- git checkout

simple-git 라이브러리 사용
```

### 1주차 목표
- [ ] 앱이 실행되고 메뉴바 아이콘 표시
- [ ] 폴더 선택 기능
- [ ] PSD 파일 저장 감지
- [ ] Git commit 기능 작동

### 2주차 목표
- [ ] 커밋 리스트 UI
- [ ] 버전 복원 기능
- [ ] 시스템 알림
- [ ] 기본 에러 처리

---

## 📚 참고 자료

### 데스크톱 앱 개발
- [Electron 공식 문서](https://www.electronjs.org/docs)
- [Tauri 공식 문서](https://tauri.app/)
- [GitHub: Electron Samples](https://github.com/electron/electron-quick-start)

### 파일 감시
- [chokidar 라이브러리](https://github.com/paulmillr/chokidar)
- [Node.js fs.watch](https://nodejs.org/api/fs.html#fswatchfilename-options-listener)

### Git
- [simple-git 라이브러리](https://github.com/steveukx/git-js)
- [Git LFS 문서](https://git-lfs.com/)

### 커뮤니티
- Reddit: r/photoshop, r/digitalpainting, r/learnart
- ProductHunt: 런칭 플랫폼
- Discord: Indie Maker 커뮤니티

---

## 🎯 성공 지표

### MVP 성공 기준
- [ ] 앱이 macOS에서 작동
- [ ] 파일 감시 기능 작동
- [ ] Git commit 기능 작동
- [ ] 버전 리스트 표시됨
- [ ] 버전 복원 기능 작동
- [ ] 5명 이상이 테스트해봄

### v1.0 성공 기준
- [ ] 50명 이상 다운로드
- [ ] 10명 이상 실제 사용
- [ ] 긍정적 피드백 3개 이상
- [ ] GitHub Star 10개 이상

### 장기 목표 (선택)
- [ ] 100명+ 사용자
- [ ] 커뮤니티 기여자 1명 이상
- [ ] Windows 버전 출시
- [ ] (선택) Illustrator 지원

---

## 🤔 최종 정리

### 핵심 인사이트
1. **시장 공백 확인**: 무료 Git 기반 앱 없음
2. **타겟 명확**: 중급 작가 (프리랜서 전환기)
3. **MVP 범위 적절**: 감시 + commit + 복원만
4. **독립 앱 선택**: 플러그인보다 빠르고 자유로움
5. **기대치 조정**: 포트폴리오 관점, 실패 OK
6. **Edge case 대응**: 완벽보다 안전한 실패 + 빠른 반복

### Edge Case의 현실
```
예상할 수 있는 것: 30%
실제 사용에서 발견되는 것: 70%

→ 모든 걸 예측하려 하지 말 것
→ 빠르게 출시하고 피드백 받기
→ 데이터 보호만 확실히
```

### 독립 앱의 결정적 장점
✅ **파일 자동 감시** - 핵심 차별점  
✅ **개발 속도** - 1-2주 vs 플러그인 2-3주  
✅ **기술 리스크 낮음** - Adobe API 종속 없음  
✅ **배포 간단** - .dmg 파일 하나  
✅ **확장성** - 원하는 기능 자유롭게

### 시작 전 체크리스트
- [x] 문제 정의 명확함
- [x] 기존 솔루션 조사 완료
- [x] MVP 기능 정의됨
- [x] 기술 스택 결정됨 (독립 앱)
- [x] 위험 요소 파악됨
- [x] **플러그인 vs 앱 선택 완료**
- [x] **Edge case 대응 전략 수립**
- [x] **자동 브랜치 전략 설계**
- [x] **클립 스튜디오 우선순위 결정**
- [ ] Electron/Tauri 기초 학습
- [ ] 클립 스튜디오 기본 사용법 익히기

### 시작하기 좋은 이유
✅ 명확한 시장 공백
✅ 1-2주면 MVP 가능 (플러그인보다 빠름!)
✅ 기술 스택 검증됨
✅ 파일 자동 감지 - 강력한 차별점
✅ 프로그램 제약 없음 (클립 스튜디오 + Photoshop 동시 지원)
✅ 실패해도 학습 가치
✅ AI Native 강점 활용 가능
✅ **Edge case는 실제 사용으로 발견 - 빠른 반복 가능**

### 다음 액션
```
1. Electron 또는 Tauri 튜토리얼 찾기
2. Hello World 앱 만들기
3. chokidar로 파일 감시 실험
4. simple-git 통합 테스트
5. 1주일 후 진행 상황 점검
```

---

**문서 작성일**: 2025-10-22
**마지막 수정**: 2025-10-23 (클립 스튜디오 우선순위로 타겟 변경, 둘 다 지원)
**다음 업데이트**: MVP 완성 후 또는 주요 결정 변경 시
