# GeoStudio Pro Editing Workspace Guide (`docs/WORKSPACE_GUIDE.md`)

## 1. Seven Dedicated Workspaces

| Mode | Purpose | Default Drawer | Default Inspector |
| --- | --- | --- | --- |
| `Media` | Asset discovery, packs, replacement | Assets | Meta |
| `Script` | Script drafting & source ledger citations | Script & Sources | Audio |
| `Editing` | Primary scene cutting, sequencing & preview | Scenes | Transform |
| `Animation` | Transitions, motion presets, character rigging | Scenes | Motion |
| `Audio` | Narration, voiceover delays, captions & waveforms | Audio | Audio |
| `Color` | Visual theme overlays, safe frames, preview scaling | Collapsed | Effects |
| `Delivery` | Dedicated local render queue, verification & export | Collapsed | Meta |

## 2. Top Toolbar & Inline Title Editing

- **Project Switcher**: Click the episode pill to switch projects or create a new documentary.
- **Inline Rename**: Double-click the project title or click `Rename` to edit the episode name directly in the topbar (`Enter`/`Esc` or blur commits).
- **Quick Controls**: `Undo` / `Redo`, Pro Dark / Light theme toggle, `Reload`, `Save` / `Save •` dirty indicator, and `Export`.

## 3. Cinema Canvas Stage (`app/components/CanvasStage.tsx`)

- **Zoom & Pan**: `Fit`, `50%`, `100%`, `150%`, `200%` with pointer drag-panning when zoomed and a one-click `Reset`.
- **Overlays**: `Safe` (5% action-safe & 10% title-safe frames) and `Guides` (rule-of-thirds grid + center crosshair).
- **Transport**: Step `-1f` / `+1f`, Play/Pause, `Loop`, live `MM:SS:FF` broadcast timecode + frame readout, and fullscreen toggle.
- **Preview Quality**: `Full`, `1/2`, or `1/4` proxy scale — strictly affects canvas preview, never final MP4 export settings.

## 4. Resizable 4-Panel Layout Persistence (`app/lib/workspaceLayout.ts`)

Drag the 6px splitters between the Left Drawer, Center Stage, Right Inspector, and Bottom Timeline Dock. Panel dimensions (`drawerWidth`, `inspectorWidth`, `timelineHeight`) and visibility states persist in `localStorage` (`geostudio.workspace.layout.v1`) and clamp safely for 13-inch (`1280×800`) and 15-inch screens.
