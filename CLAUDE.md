# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Safe Canvas** is a free, open-source desktop application that provides Git-based version control for **Clip Studio Paint + Photoshop** files, targeted at digital artists who are transitioning from hobbyist to freelance work. The app watches art files in a folder and automatically suggests version saves, abstracting Git complexity behind a simple "save/restore" workflow.

### Primary Target
- **Priority 1**: Clip Studio Paint (Korean digital art market - webtoon/illustration artists)
- **Priority 2**: Photoshop (global market)
- Both formats supported equally from a technical standpoint (binary file handling)

### Core Value Proposition
- Eliminates primitive filename-based versioning (`art_final.clip`, `art_final_v2.psd`)
- Simple "save version/restore version" workflow with no Git knowledge required
- Background file watching with automatic save suggestions
- Local-first, individual use focus

### Target Users
Mid-level digital artists (hobby → freelance transition) who:
- Use 20-50 layers in their work
- Currently manage versions via filenames
- Work with 50-200MB art files (CLIP/PSD)
- Understand the importance of version control but find complex solutions burdensome
- Primarily Korean market (Clip Studio) with global expansion potential (Photoshop)

## Technology Stack

### Frontend (App UI)
- **Tauri** (recommended) or **Electron** - Desktop app framework
- **React** + TypeScript
- **Tailwind CSS**

### Backend (Logic)
- **Node.js** (Electron) or **Rust** (Tauri)
- **simple-git** - Git operations
- **chokidar** - File watching
- **node-notifier** - System notifications

### Deployment
- macOS: `.dmg` or `.app` (priority)
- Windows: `.exe` or installer (Phase 2)
- Linux: `.AppImage` (Phase 3)

## Architecture

The application follows this architecture:

```
Electron/Tauri Desktop App
  ↓
Application Logic (File Watcher + Git Manager)
  ↓
File System (PSD file monitoring)
  ↓
Git Backend (simple-git API)
  ↓
Local .git/ Repository
```

### Key Technical Decisions

1. **Binary Version Control**: Treat CLIP/PSD files as complete binary blobs - no layer-level tracking in MVP (same handling for both formats)
2. **Auto-branching Strategy**: When restoring to a past version, automatically create backup branches for "future" commits (hidden from user)
3. **File Watching with Debouncing**: Use 1-second debounce to prevent excessive save triggers
4. **Multi-format Support**: Watch for `*.{clip,psd}` patterns - both formats handled identically as binary files

## MVP Features (Phase 1)

### Core Functionality
1. **Project Folder Watching**: Monitor a folder for `*.{clip,psd}` file changes using chokidar
2. **Version Saving**: Auto/manual Git commits when art files are saved
3. **Version List View**: Display commit history with timestamps and messages
4. **Version Restore**: Checkout previous commits with automatic branch backup

### User-Facing Terminology
- ❌ Git terms: commit, checkout, branch, hash
- ✅ User terms: "버전 저장" (save version), "복원" (restore), "버전 #" (version)

### Excluded from MVP
- Branch/merge UI (single branch workflow)
- Remote repositories (local only)
- Thumbnail previews
- Visual diff
- Git LFS

## Development Commands

**Note**: This project is in the planning phase with no code written yet. Once implementation begins, standard Electron/Tauri commands will be:

```bash
# Development (to be added)
npm install          # Install dependencies
npm run dev          # Start development server
npm run build        # Build for production
npm test             # Run tests

# For Tauri specifically
cargo build          # Build Rust backend
cargo test           # Test Rust code
```

## Important Implementation Considerations

### File Watching Strategy
```javascript
// Use debouncing to prevent excessive triggers
let saveTimeout;
watcher.on('change', (path) => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    handleSave(path);
  }, 1000); // 1-second wait
});
```

### Auto-branching on Restore
When user restores to a past commit (C) while at a later commit (E):
1. Check if there are "future" commits (D, E)
2. Show confirmation dialog mentioning backup
3. Create backup branch with timestamp: `backup-${Date.now()}`
4. Checkout target commit (C)
5. Create new working branch: `work-${Date.now()}`
6. Notify user to reload file in Photoshop

### Edge Cases & Defensive Programming

**Priority**: Data protection > Feature completeness

1. **Art program file sync**: Notify users to close and reopen files in Clip Studio/Photoshop after Git operations (auto-reload in Phase 2)
2. **Large files (1GB+)**: Warn users about file size and disk space (Git LFS in Phase 2)
3. **Git conflicts**: Fail safely with clear error messages and automatic logging
4. **External Git operations**: Detect and warn if user manually runs Git commands
5. **Format differences**: While both CLIP and PSD are handled as binaries in Phase 1, Phase 2+ may require format-specific parsers for layer metadata

All Git operations should be wrapped in try-catch with:
- State validation before operation
- Result verification after operation
- Clear user notifications on failure
- Automatic error logging

## Development Philosophy

### MVP Approach
- **Timeline**: 1-2 weeks to working prototype
- **Scope**: Core save/restore workflow only
- **Quality**: 80% use cases + safe failure handling
- **Feedback**: Early alpha with 5 testers, iterate quickly

### Risk Management
- Expect 70% of edge cases will be discovered in real usage
- Focus on preventing data loss rather than handling every scenario
- Provide clear error messages when unexpected situations occur
- Log errors automatically for debugging

### Success Criteria (MVP)
- [ ] App runs on macOS
- [ ] File watching works
- [ ] Git commit functionality works
- [ ] Version list displays correctly
- [ ] Version restore works
- [ ] 5+ people test it

## Project Status

**Current Phase**: Phase 0 - Research & Planning (Complete)

**Next Steps**:
1. Set up Electron/Tauri Hello World (1 day)
2. Implement file watching with chokidar (1 day)
3. Integrate Git operations with simple-git (1 day)
4. Build basic React UI (3-4 days)
5. Implement version restore with auto-branching (2-3 days)

## Reference Documentation

The comprehensive project brainstorm document is located at `photoshop-git-app-brainstorm.md` (in Korean). It contains:
- Market research on failed competitors
- Detailed feature specifications
- Technical architecture diagrams
- Edge case analysis
- Development roadmap
- Rationale for targeting Clip Studio Paint as primary market (Korean digital art scene)

This document should be consulted for detailed context on any design decisions.

## Important Notes

- **Market Focus**: While both Clip Studio and Photoshop are supported, prioritize Clip Studio use cases and testing, as it's the primary target for the Korean market
- **File Format Handling**: In MVP (Phase 1), both `.clip` and `.psd` files are treated identically as binary blobs - no format-specific parsing
- **Future Phases**: Layer-level metadata extraction (Phase 2) will require format-specific parsers for CLIP vs PSD files
