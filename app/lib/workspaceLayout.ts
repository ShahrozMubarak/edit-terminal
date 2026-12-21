export type WorkspaceMode =
  | 'media'
  | 'script'
  | 'editing'
  | 'animation'
  | 'audio'
  | 'color'
  | 'delivery';

export type WorkspaceToolTab = 'scenes' | 'script' | 'audio' | 'assets' | 'ai';

export type InspectorTabId =
  | 'transform'
  | 'appearance'
  | 'animation'
  | 'effects'
  | 'audio'
  | 'metadata';

export type PreviewQuality = 'full' | 'half' | 'quarter';

export type SceneFilterCategory = 'all' | 'map' | 'earth' | 'cartoon' | 'graphics' | 'archival' | 'cinema';

export interface WorkspaceModeDef {
  id: WorkspaceMode;
  label: string;
  defaultTool: WorkspaceToolTab;
  defaultInspectorTab: InspectorTabId;
  defaultDrawerOpen: boolean;
  defaultTimelineHeight: number;
}

export const WORKSPACE_MODES: readonly WorkspaceModeDef[] = [
  {
    id: 'media',
    label: 'Media',
    defaultTool: 'assets',
    defaultInspectorTab: 'metadata',
    defaultDrawerOpen: true,
    defaultTimelineHeight: 220,
  },
  {
    id: 'script',
    label: 'Script',
    defaultTool: 'script',
    defaultInspectorTab: 'audio',
    defaultDrawerOpen: true,
    defaultTimelineHeight: 220,
  },
  {
    id: 'editing',
    label: 'Editing',
    defaultTool: 'scenes',
    defaultInspectorTab: 'transform',
    defaultDrawerOpen: true,
    defaultTimelineHeight: 252,
  },
  {
    id: 'animation',
    label: 'Animation',
    defaultTool: 'scenes',
    defaultInspectorTab: 'animation',
    defaultDrawerOpen: true,
    defaultTimelineHeight: 268,
  },
  {
    id: 'audio',
    label: 'Audio',
    defaultTool: 'audio',
    defaultInspectorTab: 'audio',
    defaultDrawerOpen: true,
    defaultTimelineHeight: 268,
  },
  {
    id: 'color',
    label: 'Color',
    defaultTool: 'scenes',
    defaultInspectorTab: 'effects',
    defaultDrawerOpen: false,
    defaultTimelineHeight: 228,
  },
  {
    id: 'delivery',
    label: 'Delivery',
    defaultTool: 'scenes',
    defaultInspectorTab: 'metadata',
    defaultDrawerOpen: false,
    defaultTimelineHeight: 196,
  },
];

export const INSPECTOR_TABS: readonly { id: InspectorTabId; label: string }[] = [
  { id: 'transform', label: 'Transform' },
  { id: 'appearance', label: 'Look' },
  { id: 'animation', label: 'Motion' },
  { id: 'effects', label: 'Effects' },
  { id: 'audio', label: 'Audio' },
  { id: 'metadata', label: 'Meta' },
];

export const PREVIEW_QUALITY_SCALE: Record<PreviewQuality, { label: string; factor: number }> = {
  full: { label: 'Full', factor: 1 },
  half: { label: '1/2', factor: 0.5 },
  quarter: { label: '1/4', factor: 0.25 },
};

export interface WorkspaceLayoutPrefs {
  drawerWidth: number;
  inspectorWidth: number;
  timelineHeight: number;
  drawerOpen: boolean;
  inspectorOpen: boolean;
  previewQuality: PreviewQuality;
}

export const DEFAULT_LAYOUT_PREFS: WorkspaceLayoutPrefs = {
  drawerWidth: 268,
  inspectorWidth: 300,
  timelineHeight: 252,
  drawerOpen: true,
  inspectorOpen: true,
  previewQuality: 'full',
};

const LAYOUT_STORAGE_KEY = 'geostudio.workspace.layout.v1';

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.round(Math.min(max, Math.max(min, num)));
}

/** Clamp workspace panel dimensions and defaults for 13-inch and desktop viewports. */
export function clampLayoutPrefs(prefs: Partial<WorkspaceLayoutPrefs>): WorkspaceLayoutPrefs {
  const previewQuality: PreviewQuality =
    prefs.previewQuality === 'half' || prefs.previewQuality === 'quarter'
      ? prefs.previewQuality
      : 'full';
  return {
    drawerWidth: clampInt(prefs.drawerWidth, DEFAULT_LAYOUT_PREFS.drawerWidth, 210, 400),
    inspectorWidth: clampInt(prefs.inspectorWidth, DEFAULT_LAYOUT_PREFS.inspectorWidth, 250, 420),
    timelineHeight: clampInt(prefs.timelineHeight, DEFAULT_LAYOUT_PREFS.timelineHeight, 180, 380),
    drawerOpen: typeof prefs.drawerOpen === 'boolean' ? prefs.drawerOpen : DEFAULT_LAYOUT_PREFS.drawerOpen,
    inspectorOpen:
      typeof prefs.inspectorOpen === 'boolean' ? prefs.inspectorOpen : DEFAULT_LAYOUT_PREFS.inspectorOpen,
    previewQuality,
  };
}

export function loadLayoutPrefs(): WorkspaceLayoutPrefs {
  if (typeof window === 'undefined') return DEFAULT_LAYOUT_PREFS;
  try {
    const raw = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (!raw) return DEFAULT_LAYOUT_PREFS;
    return clampLayoutPrefs(JSON.parse(raw) as Partial<WorkspaceLayoutPrefs>);
  } catch {
    return DEFAULT_LAYOUT_PREFS;
  }
}

export function saveLayoutPrefs(prefs: WorkspaceLayoutPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(clampLayoutPrefs(prefs)));
  } catch {
    // ignore storage quota or privacy mode restrictions
  }
}

/** Format an integer frame index into deterministic MM:SS:FF broadcast timecode. */
export function formatTimecode(frame: number, fps: number): string {
  const safeFps = fps > 0 && Number.isFinite(fps) ? Math.round(fps) : 30;
  const safeFrame = Math.max(0, Math.round(Number.isFinite(frame) ? frame : 0));
  const totalSeconds = Math.floor(safeFrame / safeFps);
  const remFrames = safeFrame % safeFps;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}:${String(remFrames).padStart(2, '0')}`;
}

export function getSceneCategory(sceneType: string): Exclude<SceneFilterCategory, 'all'> {
  if (sceneType === 'cinematic-map-v2' || sceneType === 'world-zoom') return 'map';
  if (sceneType === 'cinematic-scene') return 'cinema';
  if (sceneType === 'earth-globe') return 'earth';
  if (sceneType === 'cartoon-scene') return 'cartoon';
  if (sceneType === 'archival-scene') return 'archival';
  return 'graphics';
}

/** Filter storyboard scenes by search query and scene-type category. */
export function filterScenes<
  T extends { id: string; label: string; sceneType: string; narrationExcerpt?: string },
>(scenes: readonly T[], query: string, category: SceneFilterCategory): T[] {
  const q = query.trim().toLowerCase();
  return scenes.filter((scene) => {
    if (category !== 'all' && getSceneCategory(scene.sceneType) !== category) {
      return false;
    }
    if (!q) return true;
    return (
      scene.label.toLowerCase().includes(q) ||
      scene.sceneType.toLowerCase().includes(q) ||
      (scene.narrationExcerpt ?? '').toLowerCase().includes(q)
    );
  });
}
