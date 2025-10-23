# Safe Canvas

🎨 Git-based version control for digital artists using **Clip Studio Paint** and **Photoshop**.

A free, open-source desktop application that automatically tracks your artwork versions with Git, making version management as simple as hitting Cmd+S.

## 🌟 Features

### ✅ Implemented (MVP 85%)

- **📁 Automatic File Watching** - Monitors `.clip` and `.psd` files in real-time
- **💾 Auto-commit on Save** - Creates Git commits automatically when you save
- **📚 Version History Viewer** - Browse all saved versions with timestamps
- **⏮️ One-click Restore** - Instantly revert to any previous version
- **🔍 Clean UI** - 2-column layout showing file changes and version history
- **✅ Tested** - Core Git operations verified with automated tests

### 🚧 In Progress (MVP 15%)

- **🌿 Auto-backup Branching** - Automatic branch creation when restoring old versions
- **🔔 System Notifications** - Desktop alerts for auto-commits
- **📍 Menu Bar Icon** - Always-accessible tray icon

## 🎯 Target Users

Mid-level digital artists (hobby → freelance transition) who:
- Use Clip Studio Paint or Photoshop
- Currently manage versions with filenames (`art_final.psd`, `art_final_v2.psd`)
- Want automatic version control without learning Git
- Work with 50-200MB art files

## 🛠️ Tech Stack

- **Electron** - Desktop app framework
- **TypeScript** - Type-safe development
- **simple-git** - Git operations
- **chokidar** - File system watching
- **Node.js** - Backend runtime

## 📦 Installation

### Prerequisites

- Node.js 18+ and npm
- Git installed on your system

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd safe-canvas

# Install dependencies
npm install

# Build TypeScript
npm run build
```

## 🚀 Running the App

```bash
# Development mode (with DevTools)
npm run dev

# Production mode
npm start
```

### First-time Setup

1. Launch the app
2. Click "폴더 선택" (Select Folder)
3. Choose your artwork project folder
4. The app will:
   - Initialize a Git repository (if not exists)
   - Start watching `.clip` and `.psd` files
   - Auto-commit changes when you save

## 🧪 Testing

The project includes comprehensive test scripts for automated validation:

```bash
# Run all tests
npm test

# Individual tests
npm run test:git          # GitManager tests (5 seconds) ✅
npm run test:watcher      # FileWatcher tests (15 seconds)
npm run test:integration  # Full workflow test (17 seconds)
npm run test:quick        # Quick validation
```

### Test Results

- **GitManager**: 8/8 tests passing ✅
  - Git init, commit, log, checkout
  - Commit history retrieval
  - Repository status checks

## 📂 Project Structure

```
safe-canvas/
├── src/
│   ├── main.ts           # Electron main process + IPC
│   ├── preload.ts        # Security bridge
│   ├── renderer.ts       # UI logic
│   ├── fileWatcher.ts    # File monitoring (chokidar)
│   └── gitManager.ts     # Git operations (simple-git)
├── test/
│   ├── test-git.ts       # GitManager unit tests
│   ├── test-watcher.ts   # FileWatcher tests
│   ├── test-integration.ts # Full workflow tests
│   └── test-simple.ts    # Manual testing helper
├── public/
│   └── index.html        # App UI layout
├── CLAUDE.md             # AI development guide
└── photoshop-git-app-brainstorm.md  # Project design (Korean)
```

## 🎨 How It Works

1. **Watch** - App monitors your project folder for `.clip` and `.psd` changes
2. **Detect** - File modifications trigger after 1-second debounce
3. **Commit** - Changes are automatically committed to local Git repo
4. **Browse** - View all versions in the right panel
5. **Restore** - Click any version to revert your files

### User-Facing Terminology

We abstract Git complexity:
- ❌ "commit, checkout, hash, branch"
- ✅ "버전 저장 (save version)", "복원 (restore)", "버전 # (version)"

## 🌏 Language Support

- **UI**: Korean (primary for Korean digital art market)
- **Code**: English
- **Docs**: Bilingual (English README, Korean brainstorming)

> **Note**: Korean fonts may not display correctly in WSL environment. On Windows/macOS, the system fonts will render properly.

## 🔒 Data Safety

- **Local-only**: All data stays on your machine
- **Non-destructive**: Original files are never deleted
- **Git-backed**: Industry-standard version control
- **Backup branches**: Automatic backups when restoring old versions (planned)

## 📝 Development

Built with AI assistance using Claude Code. See `CLAUDE.md` for AI development guidelines.

### Development Status

- **Phase**: MVP Development (Week 1-2)
- **Target**: 1-2 week rapid prototype
- **Progress**: 85% core features complete
- **Philosophy**: "Portfolio approach - helpful if it works, learning if it doesn't"

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- Brainstorming document: `photoshop-git-app-brainstorm.md` (comprehensive Korean design doc)
- Built for the Korean digital art community
- Supports both Clip Studio Paint (priority) and Photoshop

## 🚨 Known Issues

- WSL environment may have Korean font rendering issues (Windows/macOS are fine)
- Integration tests have timing issues (core functionality verified)
- Auto-backup branching not yet integrated (function exists)

## 🎯 Roadmap

### MVP (Current)
- [x] File watching
- [x] Auto-commit
- [x] Version history UI
- [x] Restore functionality
- [x] Test suite
- [ ] Backup branching
- [ ] System notifications
- [ ] Tray icon

### v1.0 (Future)
- [ ] Layer metadata extraction
- [ ] Rule-based auto-commit messages
- [ ] Multiple project support
- [ ] Settings panel
- [ ] Windows .exe installer
- [ ] macOS .dmg package

### v2.0 (Ambitious)
- [ ] VLM-powered commit messages (Ollama + Qwen2-VL)
- [ ] Layer-level version control
- [ ] Cloud sync (optional)
- [ ] Illustrator support

---

**Status**: Active Development | **Contact**: GitHub Issues

Built with ❤️ for digital artists who deserve better version control.
