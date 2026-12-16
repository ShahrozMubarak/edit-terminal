# GeoStudio — User Guide (Phase 6B)

## Starting the Local Application
```bash
npm run app
```
Open `http://127.0.0.1:4173` (dev) or build once and run the single server:
```bash
npm run app:build && npm run app:server
# Open http://127.0.0.1:4174
```

## Core Workflows
1. **Projects Sidebar**: Create new projects, switch between recent projects, duplicate, archive/unarchive, or reload from disk if an external agent edited the project files.
2. **Storyboard Tab**:
   - Click any scene card to seek the live Remotion `<Player>` to that scene's start frame.
   - Use **+ Add Scene**, **Duplicate**, **← Left / Right →**, **Split**, **Merge Next** (same `sceneType`, both unlocked), **Lock / Unlock**, **Delete**, and **Undo / Redo**.
   - Click **Save & Recompile** in the top bar to atomically save, snapshot a recoverable revision, and recompile the live manifest.
3. **Script & Sources Tab**:
   - Edit Markdown scripts or import `.md` / `.txt` files (the first import preserves `script.original.md` untouched).
   - Track factual claims, source citations, verification flags, and `Demo data` flags in the Sources Ledger.
4. **Audio & Captions Tab**:
   - Play scene narration clips directly, inspect cached 96-bin FFmpeg peak waveforms, and import SRT/WebVTT subtitles (marking timing provenance as `supplied`).
5. **Agent Handoff Tab**:
   - Export a compact JSON handoff package (`handoff-storyboard.json`) to share with Antigravity, Codex, or ChatGPT, then paste returned JSON proposals to validate, inspect diffs, and apply safely (preserving `locked: true` scenes and creating a recoverable revision).

## Remaining Manual Steps
- Recording or supplying final human voiceovers (local macOS synthesis is clearly marked `local-provisional`).
- Final editorial fact-checking and marking sources `verified` before production export.
- Exporting final MP4 via CLI (`npm run geostudio -- render <project-id> --profile=1080p`) until the Phase 6D render queue UI is added.

