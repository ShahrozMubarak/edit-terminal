import { FlowPanels, neutral } from './components/Flow';
import {ReviewDesk} from './components/ReviewDesk';
import {readNotes} from './lib/review';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PlayerRef } from '@remotion/player';
import type { EpisodeManifest } from '../src/schemas/episode';
import type { ThemeId } from '../src/theme/themes';
import { clampSceneIndex, compileLiveProject } from './lib/liveCompiler';
import {
  pasteScenesAfter,
  reorderScenes,
  rippleDeleteScenes,
  splitSceneAtPlayhead,
  trimSceneFrames,
  type TimelineMarker,
  type TimelineRange,
} from './lib/timelineOps';
import {
  clampLayoutPrefs,
  filterScenes,
  INSPECTOR_TABS,
  loadLayoutPrefs,
  saveLayoutPrefs,
  WORKSPACE_MODES,
  type InspectorTabId,
  type SceneFilterCategory,
  type WorkspaceLayoutPrefs,
  type WorkspaceMode,
} from './lib/workspaceLayout';
import { AssetManagerPanel } from './components/AssetManagerPanel';
import { CanvasStage } from './components/CanvasStage';
import {
  AiIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  AssetsIcon,
  AudioIcon,
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  CopyIcon,
  ExportIcon,
  LockIcon,
  MergeIcon,
  MoonIcon,
  PlusIcon,
  RedoIcon,
  RefreshIcon,
  ScenesIcon,
  ScriptIcon,
  SearchIcon,
  SidebarToggleIcon,
  SplitIcon,
  SunIcon,
  TrashIcon,
  UndoIcon,
  UnlockIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from './components/Icons';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  NumericScrubber,
  PropertyGroup,
  ToastBanner,
} from './components/ui/Primitives';
import { RenderQueuePanel, TimelinePanel } from './components/TimelineAndQueuePanel';
import { ContextualSceneEditor } from './components/VisualEditors';
import type { StudioUiTheme } from './design/tokens';
import {
  AgentHandoffPanel,
  AudioAndCaptionsPanel,
  ScriptAndSourcesPanel,
  type SourceItem,
} from './components/WorkspacePanels';

interface ProjectSummary extends Record<string, unknown> {
  fps?: number;
  projectId: string;
  title: string;
  themeId: ThemeId;
  defaultRegion: string;
  revision: number;
  updatedAt: string;
  archived: boolean;
  sceneCount: number;
  totalDurationSeconds: number;
  valid: boolean;
}

interface StoryboardScene {
  id: string;
  label: string;
  durationSeconds: number;
  narrationExcerpt: string;
  visualInstructions: string;
  sceneType: string;
  cinematic?: { headline:string; template:string; [key:string]:unknown };
  locked: boolean;
  overlays: {
    kicker?: string;
    title: string;
    subtitle?: string;
    citation: string;
    accent: 'gold' | 'conflict';
    showSubtitles?: boolean;
  };
  [key: string]: unknown;
}

interface ProjectPayload {
  thumbnails?: Record<string,string>;
  meta: ProjectSummary;
  script: string;
  storyboard: { schemaVersion: string; scenes: StoryboardScene[] };
  narration: {
    voiceType?: string;
    timingSource?: string;
    [key: string]: unknown;
  };
  sources: { schemaVersion?: string; records: SourceItem[] };
  compiled: NonNullable<import('./lib/liveCompiler').LiveCompileInput['compiled']>;
  revisions: number[];
}

type ToolTab = 'scenes' | 'script' | 'audio' | 'assets' | 'ai';

const SCENE_TYPE_LABEL: Record<string, string> = {
  'cinematic-scene': 'Cinema',
  'graphics-scene': 'Graphics',
  'earth-globe': '3D Earth',
  'cinematic-map-v2': 'Map',
  'cartoon-scene': 'Cartoon',
  'archival-scene': 'Archival',
  'data-briefing': 'Data',
  'analyst-outro': 'Outro',
  'world-zoom': 'World Map',
};

function formatDurationClock(totalSeconds: number): string {
  const sec = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const App: React.FC = () => {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [project, setProject] = useState<ProjectPayload | null>(null);
  const [selectedSceneIdx, setSelectedSceneIdx] = useState(0);

  // Pro Editing Workspace navigation, resizable layout prefs & overlays
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('editing');
  const [activeTool, setActiveTool] = useState<ToolTab>('scenes');
  const [inspectorTab, setInspectorTab] = useState<InspectorTabId>('transform');
  const [layoutPrefs, setLayoutPrefs] = useState<WorkspaceLayoutPrefs>(() => loadLayoutPrefs());
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [editingTitleInline, setEditingTitleInline] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [sceneSearch, setSceneSearch] = useState('');
  const [sceneCategory, setSceneCategory] = useState<SceneFilterCategory>('all');
  const [pxPerSec, setPxPerSec] = useState(28);
  const [isDirty, setIsDirty] = useState(false);
  const [uiTheme, setUiTheme] = useState<StudioUiTheme>(() => {
    if (typeof window === 'undefined') return 'dark';
    return window.localStorage.getItem('geostudio.ui.theme') === 'dark' ? 'dark' : 'light';
  });

  const updateLayoutPrefs = useCallback(
    (updater: (prev: WorkspaceLayoutPrefs) => Partial<WorkspaceLayoutPrefs>) => {
      setLayoutPrefs((prev) => {
        const next = clampLayoutPrefs({ ...prev, ...updater(prev) });
        saveLayoutPrefs(next);
        return next;
      });
    },
    []
  );

  const drawerOpen = layoutPrefs.drawerOpen;
  const inspectorOpen = layoutPrefs.inspectorOpen;

  useEffect(() => {
    document.documentElement.dataset.theme = uiTheme;
    try {
      window.localStorage.setItem('geostudio.ui.theme', uiTheme);
    } catch {
      // ignore storage failure in private windows
    }
  }, [uiTheme]);

  const [undoStack, setUndoStack] = useState<StoryboardScene[][]>([]);
  const [redoStack, setRedoStack] = useState<StoryboardScene[][]>([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([0]);
  const [clipboardScenes, setClipboardScenes] = useState<StoryboardScene[]>([]);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [focused,setFocused]=useState(false);
  const [markers, setMarkers] = useState<TimelineMarker[]>([]);
  const [range, setRange] = useState<TimelineRange>({ inFrame: null, outFrame: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newId, setNewId] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newRegion, setNewRegion] = useState('hormuz');
  const [newTheme, setNewTheme] = useState<ThemeId>('dark-documentary');

  const playerRef = useRef<PlayerRef>(null);
  const projectMenuRef = useRef<HTMLDivElement>(null);

  const fetchProjects = useCallback(async () => {
    const res = await fetch('/api/projects');
    if (!res.ok) throw new Error('Failed to load project list.');
    const data = await res.json();
    setProjects(data.projects ?? []);
    return (data.projects ?? []) as ProjectSummary[];
  }, []);

  const openProject = useCallback(async (id: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(id)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `Failed to open "${id}"`);
      setActiveId(id);
      setProject(data);
      setSelectedSceneIdx(0);
      setSelectedIndices([0]);
      setCurrentFrame(0);
      setMarkers(readNotes(id));
      setRange({ inFrame: null, outFrame: null });
      setUndoStack([]);
      setRedoStack([]);
      setIsDirty(false);
      setProjectMenuOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error loading project.');
    } finally {
      setLoading(false);
    }
  }, []);

  const formatNetworkError = useCallback((err: unknown, fallback: string) => {
    const raw = err instanceof Error ? err.message : fallback;
    if (/failed to fetch|networkerror|load failed/i.test(raw)) {
      return 'Local Edit Terminal API server is unreachable. Confirm "npm run app" is running, then click Retry.';
    }
    return raw;
  }, []);

  const retryConnection = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await fetchProjects();
      const targetId = activeId ?? (list.find((p) => !p.archived) ?? list[0])?.projectId;
      if (targetId) {
        await openProject(targetId);
        return;
      }
      setLoading(false);
    } catch (err) {
      setErrorMsg(formatNetworkError(err, 'Server unreachable.'));
      setLoading(false);
    }
  }, [activeId, fetchProjects, formatNetworkError, openProject]);

  useEffect(() => {
    fetchProjects()
      .then((list) => {
        const first = list.find((p) => !p.archived) ?? list[0];
        if (first) return openProject(first.projectId);
        setLoading(false);
      })
      .catch((err) => {
        setErrorMsg(formatNetworkError(err, 'Server unreachable.'));
        setLoading(false);
      });
  }, [fetchProjects, formatNetworkError, openProject]);

  // Close Project Switcher / Export Modal cleanly on Escape or outside click
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProjectMenuOpen(false);
        setExportModalOpen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (
        projectMenuOpen &&
        projectMenuRef.current &&
        !projectMenuRef.current.contains(e.target as Node)
      ) {
        setProjectMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, [projectMenuOpen]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: newId.trim(),
          title: newTitle.trim() || newId.trim(),
          region: newRegion,
          themeId: newTheme,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Create failed.');
      await fetchProjects();
      setActiveId(data.meta.projectId);
      setMarkers(readNotes(data.meta.projectId));
      setCurrentFrame(0);
      setSelectedIndices([0]);
      setProject(data);
      setSelectedSceneIdx(0);
      setShowCreateForm(false);
      setProjectMenuOpen(false);
      setIsDirty(false);
      setNewId('');
      setNewTitle('');
      setStatusMsg(`Created "${data.meta.title}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Create failed.');
    }
  };

  const handleSaveProject = async () => {
    if (!project) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(project.meta.projectId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expectedRevision: project.meta.revision,
          meta: {
            title: project.meta.title,
            themeId: project.meta.themeId,
          },
          script: project.script,
          storyboard: project.storyboard,
          sources: project.sources,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Save failed.');
      setProject(data);
      setIsDirty(false);
      await fetchProjects();
      setStatusMsg(`Saved changes (rev ${data.meta.revision}).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async () => {
    if (!project) return;
    const targetId = `${project.meta.projectId}-copy-${Date.now().toString().slice(-4)}`;
    const res = await fetch(
      `/api/projects/${encodeURIComponent(project.meta.projectId)}/duplicate`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newProjectId: targetId }),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error ?? 'Duplicate failed.');
      return;
    }
    await fetchProjects();
    setActiveId(data.meta.projectId);
    setMarkers(readNotes(data.meta.projectId));
    setCurrentFrame(0);
    setSelectedSceneIdx(0);
    setSelectedIndices([0]);
    setProject(data);
    setIsDirty(false);
    setStatusMsg(`Duplicated to "${data.meta.projectId}".`);
  };

  const handleToggleArchive = async () => {
    if (!project) return;
    const res = await fetch(
      `/api/projects/${encodeURIComponent(project.meta.projectId)}/archive`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archived: !project.meta.archived }),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error ?? 'Archive toggle failed.');
      return;
    }
    setProject(data);
    await fetchProjects();
    setStatusMsg(data.meta.archived ? 'Project archived.' : 'Project restored.');
  };

  const handleRestoreRevision = async (rev: number) => {
    if (!project) return;
    const res = await fetch(
      `/api/projects/${encodeURIComponent(project.meta.projectId)}/revisions/${rev}/restore`,
      { method: 'POST' }
    );
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error ?? 'Restore failed.');
      return;
    }
    setProject(data);
    setIsDirty(false);
    await fetchProjects();
    setStatusMsg(`Restored revision ${rev}.`);
  };

  const commitStoryboardEdit = (nextScenes: StoryboardScene[]) => {
    if (!project) return;
    setUndoStack((u) => [...u.slice(-19), project.storyboard.scenes]);
    setRedoStack([]);
    setIsDirty(true);
    setProject({
      ...project,
      storyboard: { ...project.storyboard, scenes: nextScenes },
    });
  };

  const handleUndo = () => {
    if (!project || undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, project.storyboard.scenes]);
    setIsDirty(true);
    setProject({ ...project, storyboard: { ...project.storyboard, scenes: prev } });
  };

  const handleRedo = () => {
    if (!project || redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, project.storyboard.scenes]);
    setIsDirty(true);
    setProject({ ...project, storyboard: { ...project.storyboard, scenes: next } });
  };

  const handleAddScene = () => {
    if (!project) return;
    const id = `scene-${Date.now().toString().slice(-5)}`;
    const newScene: StoryboardScene = {
      id,
      label: 'New Graphics Scene',
      durationSeconds: 6,
      narrationExcerpt: '',
      visualInstructions: 'Editable graphics title scene.',
      sceneType: 'graphics-scene',
      locked: false,
      graphics: {
        mode: 'title-showcase',
        kicker: 'NEW SCENE',
        headline: 'New Documentary Beat',
        subtitle: 'Edit title, narration, and timing in the inspector.',
        keywords: [],
      },
      overlays: {
        title: 'New Documentary Beat',
        accent: 'gold',
        citation: project.meta.title,
        showSubtitles: true,
      },
      requiredAssets: ['geostudio-theme-tokens'],
      sourceIds: [],
    };
    const next = [...project.storyboard.scenes, newScene];
    commitStoryboardEdit(next);
    setSelectedSceneIdx(next.length - 1);
  };

  const handleDuplicateScene = () => {
    if (!project || !selectedScene) return;
    const clone: StoryboardScene = {
      ...structuredClone(selectedScene),
      id: `${selectedScene.id}-copy-${Date.now().toString().slice(-3)}`,
      label: `${selectedScene.label} (Copy)`,
      locked: false,
    };
    const next = [...project.storyboard.scenes];
    next.splice(selectedSceneIdx + 1, 0, clone);
    commitStoryboardEdit(next);
    setSelectedSceneIdx(selectedSceneIdx + 1);
  };

  const handleMoveScene = (delta: -1 | 1) => {
    if (!project) return;
    const target = selectedSceneIdx + delta;
    if (target < 0 || target >= project.storyboard.scenes.length) return;
    const next = [...project.storyboard.scenes];
    [next[selectedSceneIdx], next[target]] = [next[target], next[selectedSceneIdx]];
    commitStoryboardEdit(next);
    setSelectedSceneIdx(target);
  };

  const handleSplitScene = () => {
    if (!project || !selectedScene) return;
    const fps = liveCompiled?.manifest.fps ?? project.meta.fps ?? 30;
    const starts = liveCompiled?.sceneStarts ?? [0];
    const result = splitSceneAtPlayhead(
      project.storyboard.scenes as any,
      starts,
      currentFrame,
      fps,
      safeSelectedIdx
    );
    if (result.error) {
      setErrorMsg(result.error);
      return;
    }
    commitStoryboardEdit(result.scenes as StoryboardScene[]);
    setSelectedSceneIdx(result.splitIndex);
    setSelectedIndices([result.splitIndex]);
  };

  const handleReorderScenes = (fromIdx: number, toIdx: number) => {
    if (!project || fromIdx === toIdx) return;
    const next = reorderScenes(project.storyboard.scenes as any, fromIdx, toIdx);
    commitStoryboardEdit(next as StoryboardScene[]);
    setSelectedSceneIdx(toIdx);
    setSelectedIndices([toIdx]);
  };

  const handleTrimScene = (sceneIdx: number, nextFrames: number) => {
    if (!project) return;
    const fps = liveCompiled?.manifest.fps ?? project.meta.fps ?? 30;
    const res = trimSceneFrames(project.storyboard.scenes as any, sceneIdx, nextFrames, fps);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    commitStoryboardEdit(res.scenes as StoryboardScene[]);
  };

  const handleCopySelected = () => {
    if (!project) return;
    const indices = selectedIndices.length > 0 ? selectedIndices : [safeSelectedIdx];
    const copied = indices
      .filter((i) => i >= 0 && i < project.storyboard.scenes.length)
      .map((i) => structuredClone(project.storyboard.scenes[i]));
    if (copied.length > 0) {
      setClipboardScenes(copied);
      setStatusMsg(`Copied ${copied.length} scene${copied.length > 1 ? 's' : ''}.`);
    }
  };

  const handlePasteAfter = () => {
    if (!project || clipboardScenes.length === 0) return;
    const next = pasteScenesAfter(
      project.storyboard.scenes as any,
      clipboardScenes as any,
      safeSelectedIdx
    );
    commitStoryboardEdit(next as StoryboardScene[]);
    setStatusMsg(`Pasted ${clipboardScenes.length} scene${clipboardScenes.length > 1 ? 's' : ''}.`);
  };

  const handleAddMarker = (kind: 'marker' | 'chapter') => {
    const id = `${kind}-${Date.now().toString().slice(-4)}`;
    const label =
      kind === 'chapter'
        ? `Chapter ${markers.filter((m) => m.kind === 'chapter').length + 1}`
        : `Marker ${markers.filter((m) => m.kind === 'marker').length + 1}`;
    setMarkers((prev) => [...prev, { id, frame: currentFrame, label, kind }]);
    setStatusMsg(`Added ${label} at frame ${currentFrame}.`);
  };

  const handleMergeWithNext = () => {
    if (!project || !selectedScene || selectedScene.locked) return;
    const nextScene = project.storyboard.scenes[selectedSceneIdx + 1];
    if (!nextScene || nextScene.locked || nextScene.sceneType !== selectedScene.sceneType) {
      setErrorMsg('Merge requires an unlocked adjacent scene of the same type.');
      return;
    }
    const merged: StoryboardScene = {
      ...selectedScene,
      durationSeconds: Number((selectedScene.durationSeconds + nextScene.durationSeconds).toFixed(1)),
      narrationExcerpt: [selectedScene.narrationExcerpt, nextScene.narrationExcerpt]
        .filter(Boolean)
        .join(' '),
    };
    const next = [...project.storyboard.scenes];
    next.splice(selectedSceneIdx, 2, merged);
    commitStoryboardEdit(next);
  };

  const handleDeleteScene = () => {
    if (!project || !selectedScene) return;
    const targets = selectedIndices.length > 1 ? selectedIndices : [safeSelectedIdx];
    const res = rippleDeleteScenes(project.storyboard.scenes as any, targets);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    commitStoryboardEdit(res.scenes as StoryboardScene[]);
    const nextIdx = Math.max(0, Math.min(safeSelectedIdx, res.scenes.length - 1));
    setSelectedSceneIdx(nextIdx);
    setSelectedIndices([nextIdx]);
    if (res.skippedLocked > 0) {
      setStatusMsg(`Ripple deleted ${res.deletedCount} scene(s); skipped ${res.skippedLocked} locked.`);
    }
  };

  const safeSelectedIdx = clampSceneIndex(
    selectedSceneIdx,
    project?.storyboard.scenes.length ?? 0
  );

  useEffect(() => {
    if (project && safeSelectedIdx !== selectedSceneIdx) {
      setSelectedSceneIdx(safeSelectedIdx);
    }
  }, [project, safeSelectedIdx, selectedSceneIdx]);

  const liveCompilation = useMemo(() => {
    if (!project) return null;
    return compileLiveProject(project);
  }, [project]);

  const liveCompiled = liveCompilation?.bundle ?? project?.compiled ?? null;

  const preflight = project && liveCompiled && (
    <section className="delivery-summary" aria-label="Export preflight">
      <b>
        {liveCompiled.totalFrames} frames · {liveCompiled.manifest.fps} fps ·{' '}
        {formatDurationClock(liveCompiled.totalDurationSeconds)}
      </b>
      <span>
        {project.storyboard.scenes.filter((s) => s.audioClipPath).length} of{' '}
        {project.storyboard.scenes.length} scenes with voice clips
      </span>
      {liveCompilation?.error && <p role="alert">{liveCompilation.error}</p>}
      {[
        ...liveCompiled.diagnostics.missingAssets.map((asset) => asset.reason),
        ...liveCompiled.diagnostics.unsupportedFields,
        ...liveCompiled.diagnostics.unresolvedFacts,
        ...liveCompiled.diagnostics.incompleteAlignments,
      ].map((issue, i) => <div key={i} role="alert">{issue}</div>)}
    </section>
  );

  const updateSelectedScene = (updater: (scene: StoryboardScene) => StoryboardScene) => {
    if (!project) return;
    const nextScenes = project.storyboard.scenes.map((s, idx) =>
      idx === safeSelectedIdx ? updater(s) : s
    );
    commitStoryboardEdit(nextScenes);
  };

  const jumpToScene = (idx: number, opts?: { multi?: boolean; range?: boolean }) => {
    const count = project?.storyboard.scenes.length ?? 0;
    const clamped = clampSceneIndex(idx, count);
    if (opts?.multi) {
      setSelectedIndices((prev) => {
        const exists = prev.includes(clamped);
        const next = exists ? prev.filter((i) => i !== clamped) : [...prev, clamped];
        return next.length > 0 ? next : [clamped];
      });
      setSelectedSceneIdx(clamped);
      return;
    }
    if (opts?.range) {
      const start = Math.min(safeSelectedIdx, clamped);
      const end = Math.max(safeSelectedIdx, clamped);
      const next: number[] = [];
      for (let i = start; i <= end; i++) next.push(i);
      setSelectedIndices(next);
      setSelectedSceneIdx(clamped);
      return;
    }
    setSelectedSceneIdx(clamped);
    setSelectedIndices([clamped]);
    const startFrame = liveCompiled?.sceneStarts[clamped] ?? 0;
    setCurrentFrame(startFrame);
    playerRef.current?.seekTo(startFrame);
  };

  const handleSelectTool = (tool: ToolTab) => {
    if (activeTool === tool) {
      updateLayoutPrefs((p) => ({ drawerOpen: !p.drawerOpen }));
    } else {
      setActiveTool(tool);
      updateLayoutPrefs(() => ({ drawerOpen: true }));
    }
  };

  const handleSelectWorkspaceMode = (modeId: WorkspaceMode) => {
    const def = WORKSPACE_MODES.find((m) => m.id === modeId);
    setFlowMode(false);
    setWorkspaceMode(modeId);
    if (!def) return;
    setActiveTool(def.defaultTool);
    setInspectorTab(def.defaultInspectorTab);
    updateLayoutPrefs(() => ({
      drawerOpen: def.defaultDrawerOpen,
      timelineHeight: def.defaultTimelineHeight,
    }));
  };

  const startPanelResize = (
    kind: 'drawer' | 'inspector' | 'timeline',
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const initial = layoutPrefs;
    const onMove = (ev: PointerEvent) => {
      if (kind === 'drawer') {
        updateLayoutPrefs(() => ({ drawerWidth: initial.drawerWidth + (ev.clientX - startX) }));
      } else if (kind === 'inspector') {
        updateLayoutPrefs(() => ({ inspectorWidth: initial.inspectorWidth - (ev.clientX - startX) }));
      } else {
        updateLayoutPrefs(() => ({ timelineHeight: initial.timelineHeight - (ev.clientY - startY) }));
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const visibleProjects = projects.filter((p) => (showArchived ? true : !p.archived));
  const [flowMode,setFlowMode]=useState(false);
  const [look,setLook]=useState(neutral);
  const [cursors,setCursors]=useState(true);
  const flow=flowMode && !focused && workspaceMode!=='delivery' && !!liveCompiled && !!project;
  const selectedScene = project?.storyboard.scenes[safeSelectedIdx] ?? null;

  const toolItems: Array<{ id: ToolTab; label: string; icon: React.ReactNode }> = [
    { id: 'scenes', label: 'Scenes', icon: <ScenesIcon size={18} /> },
    { id: 'script', label: 'Script', icon: <ScriptIcon size={18} /> },
    { id: 'audio', label: 'Audio', icon: <AudioIcon size={18} /> },
    { id: 'assets', label: 'Assets', icon: <AssetsIcon size={18} /> },
    { id: 'ai', label: 'AI', icon: <AiIcon size={18} /> },
  ];

  const drawerTitles: Record<ToolTab, string> = {
    scenes: `Scenes (${project?.storyboard.scenes.length ?? 0})`,
    script: 'Script & Sources',
    audio: 'Audio & Captions',
    assets: 'Asset Library',
    ai: 'AI Assistant Handoff',
  };

  return (
    <div
      className={focused?"gs-shell director-focus":flow?"gs-shell flow":"gs-shell"}
      style={
        {
          '--flow-look': flow ? `brightness(${look[0]}%) contrast(${look[1]}%) saturate(${look[2]}%)` : 'none',
          '--drawer-w': `${layoutPrefs.drawerWidth}px`,
          '--inspector-w': `${layoutPrefs.inspectorWidth}px`,
          '--timeline-h': `${layoutPrefs.timelineHeight}px`,
        } as React.CSSProperties
      }
    >
      {/* 1. Pro Toolbar with Inline Title, 7-Mode Switcher, Theme & Export */}
      <header className="gs-topbar">
        <div className="gs-topbar-left" ref={projectMenuRef}>
          <div className="gs-brand">
            <span className="gs-brand-mark" aria-hidden="true">◩</span>
            <span>Edit Terminal</span>
          </div>

          <span className="gs-divider-v" />

          {editingTitleInline && project ? (
            <input
              aria-label="Edit project title"
              className="gs-title-inline"
              autoFocus
              value={project.meta.title}
              onChange={(e) => {
                setIsDirty(true);
                setProject({
                  ...project,
                  meta: { ...project.meta, title: e.target.value },
                });
              }}
              onBlur={() => setEditingTitleInline(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                  setEditingTitleInline(false);
                }
              }}
            />
          ) : (
            <button
              type="button"
              className="gs-project-trigger"
              onClick={() => setProjectMenuOpen((v) => !v)}
              onDoubleClick={() => project && setEditingTitleInline(true)}
              aria-expanded={projectMenuOpen}
              title="Switch project (or double-click to rename inline)"
            >
              <span className="gs-project-trigger-title">
                {project ? project.meta.title : 'Select project'}
              </span>
              {project && liveCompiled ? (
                <span className="gs-project-trigger-meta">
                  {formatDurationClock(liveCompiled.totalDurationSeconds)}
                </span>
              ) : null}
              <ChevronDownIcon size={14} />
            </button>
          )}

          {project ? (
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-sm"
              onClick={() => setEditingTitleInline((v) => !v)}
              title="Rename project inline"
              aria-label="Rename project"
            >
              Rename
            </button>
          ) : null}

          {/* Project Switcher Dropdown */}
          {projectMenuOpen ? (
            <div className="gs-popover" role="dialog" aria-label="Projects">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="gs-section-title">Projects ({visibleProjects.length})</span>
                <button
                  type="button"
                  className="gs-btn gs-btn-pill gs-btn-ink"
                  onClick={() => setShowCreateForm((v) => !v)}
                >
                  {showCreateForm ? 'Cancel' : '+ New'}
                </button>
              </div>

              {showCreateForm ? (
                <form
                  onSubmit={handleCreateProject}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    padding: 10,
                    background: 'var(--surface)',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <label className="gs-label">Project ID</label>
                    <input
                      className="gs-input"
                      placeholder="e.g. suez-canal-brief"
                      value={newId}
                      onChange={(e) => setNewId(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="gs-label">Title</label>
                    <input
                      className="gs-input"
                      placeholder="Documentary title"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <div>
                      <label className="gs-label">Region</label>
                      <select
                        className="gs-select"
                        value={newRegion}
                        onChange={(e) => setNewRegion(e.target.value)}
                      >
                        <option value="hormuz">Strait of Hormuz</option>
                        <option value="mediterranean">Mediterranean</option>
                        <option value="taiwan-strait">Taiwan Strait</option>
                        <option value="eastern-europe">Eastern Europe</option>
                      </select>
                    </div>
                    <div>
                      <label className="gs-label">Theme</label>
                      <select
                        className="gs-select"
                        value={newTheme}
                        onChange={(e) => setNewTheme(e.target.value as ThemeId)}
                      >
                        <option value="dark-documentary">Dark Documentary</option>
                        <option value="historical-paper">Historical Paper</option>
                        <option value="cartoon-editorial">Cartoon Editorial</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="gs-btn gs-btn-pill gs-btn-accent">
                    Create project
                  </button>
                </form>
              ) : null}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 280, overflowY: 'auto' }}>
                {visibleProjects.map((p) => (
                  <button
                    key={p.projectId}
                    type="button"
                    className={`gs-scene-row ${p.projectId === activeId ? 'active' : ''}`}
                    onClick={() => openProject(p.projectId)}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{p.title}</div>
                      <div className="gs-mono" style={{ color: 'var(--muted)', marginTop: 2 }}>
                        {p.sceneCount} scenes · {formatDurationClock(p.totalDurationSeconds)}
                      </div>
                    </div>
                    {p.projectId === activeId ? (
                      <span style={{ color: 'var(--accent)' }}>
                        <CheckIcon size={15} />
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  color: 'var(--muted)',
                  cursor: 'pointer',
                  paddingTop: 4,
                  borderTop: '1px solid var(--border)',
                }}
              >
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(e) => setShowArchived(e.target.checked)}
                />
                Show archived projects
              </label>
            </div>
          ) : null}
        </div>

        {/* 7 Dedicated Workspaces Switcher */}
        <nav className="gs-mode-bar" aria-label="Workspace modes">
          {WORKSPACE_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`gs-mode-btn ${workspaceMode === mode.id ? 'active' : ''}`}
              onClick={() => handleSelectWorkspaceMode(mode.id)}
              aria-pressed={workspaceMode === mode.id}
            >
              {mode.label}
            </button>
          ))}
        </nav>

        <div className="gs-topbar-right">
          {project && liveCompiled && <ReviewDesk key={project.meta.projectId} projectId={project.meta.projectId}
            scenes={project.storyboard.scenes} starts={liveCompiled.sceneStarts} frame={currentFrame}
            total={liveCompiled.totalFrames} fps={liveCompiled.manifest.fps} markers={markers} setMarkers={setMarkers}
            pause={()=>playerRef.current?.pause()} focus={focused} toggleFocus={()=>setFocused(v=>!v)}
            seek={f=>{
              const index=liveCompiled.sceneStarts.reduce((a,start,i)=>start<=f?i:a,0);
              setSelectedSceneIdx(index);
              setSelectedIndices([index]);
              setCurrentFrame(f);
              playerRef.current?.seekTo(f);
            }}/>}
          {project && liveCompiled ? (
            <>
              <span
                className={`gs-pill ${
                  liveCompiled.diagnostics.valid ? 'gs-pill-ok' : 'gs-pill-danger'
                }`}
              >
                {liveCompiled.diagnostics.valid
                  ? `${project.sources?.records?.filter((r) => r.verified).length ?? 0}/${project.sources?.records?.length ?? 0} verified`
                  : `${liveCompiled.diagnostics.missingAssets.length} missing`}
              </span>
              <button
                type="button"
                className="gs-btn gs-btn-ghost gs-btn-icon"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                title="Undo edit"
                aria-label="Undo edit"
              >
                <UndoIcon size={14} />
              </button>
              <button
                type="button"
                className="gs-btn gs-btn-ghost gs-btn-icon"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                title="Redo edit"
                aria-label="Redo edit"
              >
                <RedoIcon size={14} />
              </button>
              <button
                type="button"
                className="gs-btn gs-btn-ghost gs-btn-icon"
                onClick={() => setUiTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                title={uiTheme === 'dark' ? 'Switch to light studio theme' : 'Switch to pro dark theme'}
                aria-label={uiTheme === 'dark' ? 'Switch to light studio theme' : 'Switch to pro dark theme'}
              >
                {uiTheme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
              </button>
              <button
                type="button"
                className="gs-btn gs-btn-ghost gs-btn-icon"
                onClick={() => openProject(project.meta.projectId)}
                title="Reload from disk"
              >
                <RefreshIcon size={15} />
              </button>
              <button
                type="button"
                className="gs-btn gs-btn-pill gs-btn-ink"
                onClick={handleSaveProject}
                disabled={saving}
              >
                {saving ? 'Saving…' : isDirty ? 'Save •' : 'Save'}
              </button>
              <button
                type="button"
                className="gs-btn gs-btn-pill gs-btn-accent"
                onClick={() => setExportModalOpen(true)}
              >
                <ExportIcon size={14} />
                <span>Export</span>
              </button>
            </>
          ) : null}
        </div>
      </header>

      {/* 2. Middle Resizable Pro Workspace */}
      <div
        className={`gs-workspace ${drawerOpen ? '' : 'drawer-collapsed'} ${
          inspectorOpen ? '' : 'inspector-collapsed'
        }`}
      >
        {flow && project && liveCompiled && <FlowPanels cues={liveCompiled.captions??[]} seek={f=>{
            playerRef.current?.seekTo(f);
            setCurrentFrame(f);
            const idx=liveCompiled.sceneStarts.reduce((i,s,j)=>s<=f?j:i,0);
            setSelectedSceneIdx(idx);
            setSelectedIndices([idx]);
          }} scenes={project.storyboard.scenes}
          thumbnails={isDirty?undefined:project.thumbnails} starts={liveCompiled.sceneStarts}
          frame={currentFrame} fps={liveCompiled.manifest.fps} jump={jumpToScene}
          values={look} setValues={setLook} cursors={cursors} toggle={()=>setCursors(v=>!v)} />}
        {/* 2A. Vertical Icon Rail */}
        <nav className="gs-rail" aria-label="Studio tools">
          {toolItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`gs-rail-btn ${activeTool === item.id && drawerOpen ? 'active' : ''}`}
              onClick={() => handleSelectTool(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* 2B. Collapsible Resource Drawer */}
        <aside className="gs-drawer" aria-label="Tool drawer">
          <div className="gs-drawer-head">
            <span className="gs-drawer-title">{drawerTitles[activeTool]}</span>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={() => updateLayoutPrefs(() => ({ drawerOpen: false }))}
              title="Collapse sidebar"
            >
              <SidebarToggleIcon size={15} />
            </button>
          </div>

          <div className="gs-drawer-body">
            {project ? (
              <>
                {activeTool === 'scenes' ? (
                  <>
                    <button
                      type="button"
                      className="gs-btn gs-btn-pill gs-btn-ink"
                      onClick={handleAddScene}
                    >
                      <PlusIcon size={14} />
                      <span>Add scene</span>
                    </button>

                    <div className="gs-search-row">
                      <SearchIcon size={13} />
                      <input
                        className="gs-input"
                        placeholder="Search scenes or narration…"
                        aria-label="Search scenes"
                        value={sceneSearch}
                        onChange={(e) => setSceneSearch(e.target.value)}
                      />
                    </div>

                    <div className="gs-category-pills" role="group" aria-label="Filter scene categories">
                      {(
                        [
                          ['all', 'All'],
                          ['map', 'Map'],
                          ['earth', 'Earth'],
                          ['cartoon', 'Cartoon'],
                          ['graphics', 'Graphics'],
                          ['archival', 'Archival'],
                          ['cinema', 'Cinema'],
                        ] as const
                      ).map(([catId, label]) => (
                        <button
                          key={catId}
                          type="button"
                          className={`gs-btn gs-btn-sm ${
                            sceneCategory === catId ? 'gs-btn-accent' : ''
                          }`}
                          onClick={() => setSceneCategory(catId)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {filterScenes(project.storyboard.scenes, sceneSearch, sceneCategory).map(
                        (scene) => {
                          const idx = project.storyboard.scenes.findIndex((s) => s.id === scene.id);
                          return (
                            <button
                              key={scene.id}
                              type="button"
                              className={`gs-scene-row ${idx === safeSelectedIdx ? 'active' : ''}`}
                              onClick={() => jumpToScene(idx)}
                            >
                              {!isDirty && project.thumbnails?.[scene.id]?.startsWith('data:image/jpeg;base64,') ? (
                                <img className="shot-thumb" src={project.thumbnails[scene.id]} loading="lazy" alt="" />
                              ) : <span className="scene-order">{String(idx+1).padStart(2,'0')}</span>}
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                                  {scene.label}
                                </div>
                                <div
                                  className="gs-mono"
                                  style={{ color: 'var(--muted)', marginTop: 2 }}
                                >
                                  {SCENE_TYPE_LABEL[scene.sceneType] ?? scene.sceneType} ·{' '}
                                  {scene.durationSeconds}s
                                </div>
                              </div>
                              {scene.locked ? (
                                <span style={{ color: 'var(--muted)', flexShrink: 0 }}>
                                  <LockIcon size={13} />
                                </span>
                              ) : null}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </>
                ) : null}

                {activeTool === 'script' ? (
                  <ScriptAndSourcesPanel
                    projectId={project.meta.projectId}
                    script={project.script}
                    sources={project.sources?.records ?? []}
                    onScriptChange={(nextScript) => {
                      setIsDirty(true);
                      setProject({ ...project, script: nextScript });
                    }}
                    onSourcesChange={(nextRecords) => {
                      setIsDirty(true);
                      setProject({
                        ...project,
                        sources: { ...project.sources, records: nextRecords },
                      });
                    }}
                    onImportScriptFile={async (text) => {
                      const res = await fetch(
                        `/api/projects/${encodeURIComponent(project.meta.projectId)}/import-script`,
                        {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ text }),
                        }
                      );
                      const data = await res.json();
                      if (!res.ok) setErrorMsg(data.error ?? 'Script import failed.');
                      else {
                        setProject(data);
                        setIsDirty(false);
                        setStatusMsg('Imported script (original preserved).');
                      }
                    }}
                  />
                ) : null}

                {activeTool === 'audio' ? (
                  <AudioAndCaptionsPanel
                    projectId={project.meta.projectId}
                    voiceType={String(project.narration?.voiceType ?? 'none')}
                    timingSource={String(project.narration?.timingSource ?? 'manual')}
                    selectedAudioPath={
                      typeof selectedScene?.audioClipPath === 'string'
                        ? selectedScene.audioClipPath
                        : undefined
                    }
                    onImportSubtitles={async (content) => {
                      const res = await fetch(
                        `/api/projects/${encodeURIComponent(project.meta.projectId)}/import-subtitles`,
                        {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ content }),
                        }
                      );
                      const data = await res.json();
                      if (!res.ok) setErrorMsg(data.error ?? 'Subtitle import failed.');
                      else {
                        setProject(data);
                        setIsDirty(false);
                        setStatusMsg('Imported and synced captions.');
                      }
                    }}
                  />
                ) : null}

                {activeTool === 'assets' ? <AssetManagerPanel /> : null}

                {activeTool === 'ai' ? (
                  <AgentHandoffPanel
                    projectId={project.meta.projectId}
                    onProposalApplied={(updated) => {
                      setProject(updated as ProjectPayload);
                      setIsDirty(false);
                      fetchProjects();
                      setStatusMsg('Applied validated agent proposal.');
                    }}
                  />
                ) : null}
              </>
            ) : (
              <div style={{ color: 'var(--muted)' }}>No project loaded.</div>
            )}
          </div>
        </aside>

        {drawerOpen ? (
          <div
            className="gs-resize-handle-v"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize left drawer"
            onPointerDown={(e) => startPanelResize('drawer', e)}
          />
        ) : (
          <div style={{ width: 0 }} />
        )}

        {/* 2C. Center Cinema Player Stage (or Dedicated Delivery Workspace) */}
        <main className="gs-stage">
          {errorMsg || liveCompilation?.error ? (
            <ErrorState
              message={errorMsg ?? liveCompilation?.error ?? 'Unknown workspace error'}
              onRetry={retryConnection}
              retryLabel={activeId ? 'Reload' : 'Retry'}
              onDismiss={() => setErrorMsg(null)}
            />
          ) : null}

          {statusMsg ? (
            <div style={{ width: 'min(100%, 720px)' }}>
              <ToastBanner
                tone="ok"
                message={statusMsg}
                onClose={() => setStatusMsg(null)}
              />
            </div>
          ) : null}

          {loading ? (
            <LoadingState message="Loading studio workspace…" />
          ) : project && liveCompiled ? (
            workspaceMode === 'delivery' ? (
              <div
                className="gs-card"
                style={{
                  width: 'min(100%, 760px)',
                  maxHeight: '100%',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  padding: 18,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>
                      Delivery Workspace — {project.meta.title}
                    </div>
                    <div className="gs-mono" style={{ color: 'var(--muted)', marginTop: 3 }}>
                      {liveCompiled.manifest.width}×{liveCompiled.manifest.height} ·{' '}
                      {liveCompiled.manifest.fps} fps · {project.storyboard.scenes.length} scenes ·{' '}
                      {formatDurationClock(liveCompiled.totalDurationSeconds)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="gs-btn"
                    onClick={() => handleSelectWorkspaceMode('editing')}
                  >
                    Return to Editing
                  </button>
                </div>
                {preflight}
                <RenderQueuePanel
                  projectId={project.meta.projectId}
                  selectedSceneId={selectedScene?.id}
                  isDirty={isDirty}
                  onSaveBeforeExport={handleSaveProject}
                />
              </div>
            ) : (
              <CanvasStage
                playerRef={playerRef}
                manifest={liveCompiled.manifest}
                totalFrames={liveCompiled.totalFrames}
                totalDurationSeconds={liveCompiled.totalDurationSeconds}
                selectedSceneIdx={safeSelectedIdx}
                selectedSceneLabel={selectedScene?.label}
                drawerOpen={drawerOpen}
                inspectorOpen={inspectorOpen}
                onToggleDrawer={() => updateLayoutPrefs((p) => ({ drawerOpen: !p.drawerOpen }))}
                onToggleInspector={() =>
                  updateLayoutPrefs((p) => ({ inspectorOpen: !p.inspectorOpen }))
                }
                previewQuality={layoutPrefs.previewQuality}
                onChangePreviewQuality={(q) => updateLayoutPrefs(() => ({ previewQuality: q }))}
                onFrameChange={setCurrentFrame}
              />
            )
          ) : (
            <EmptyState
              title="No project loaded"
              hint="Select an existing documentary or create a new project from the topbar."
            />
          )}
        </main>

        {inspectorOpen ? (
          <div
            className="gs-resize-handle-v"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize right inspector"
            onPointerDown={(e) => startPanelResize('inspector', e)}
          />
        ) : (
          <div style={{ width: 0 }} />
        )}

        {/* 2D. Right 6-Tab Contextual Inspector */}
        <aside className="gs-inspector" aria-label="Inspector">
          <div
            className="gs-inspector-head"
            style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="gs-drawer-title">Inspector</span>
              <button
                type="button"
                className="gs-btn gs-btn-ghost gs-btn-icon"
                onClick={() => updateLayoutPrefs(() => ({ inspectorOpen: false }))}
                title="Collapse inspector"
              >
                <SidebarToggleIcon size={15} />
              </button>
            </div>
            <div className="gs-inspector-tabs" role="tablist" aria-label="Inspector tabs">
              {INSPECTOR_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={inspectorTab === t.id}
                  className={`gs-inspector-tab-btn ${inspectorTab === t.id ? 'active' : ''}`}
                  onClick={() => setInspectorTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="gs-inspector-body">
            {project ? (
              inspectorTab === 'transform' ? (
                selectedScene ? (
                  <>
                    <PropertyGroup
                      title="Timing & Identity"
                      badge={
                        <span className="gs-pill">
                          {SCENE_TYPE_LABEL[selectedScene.sceneType] ?? selectedScene.sceneType}
                        </span>
                      }
                    >
                      <div>
                        <label className="gs-label">Scene label</label>
                        <input
                          className="gs-input"
                          value={selectedScene.label}
                          onChange={(e) =>
                            updateSelectedScene((s) => ({ ...s, label: e.target.value }))
                          }
                        />
                      </div>

                      <NumericScrubber
                        label="Duration"
                        value={selectedScene.durationSeconds}
                        min={1}
                        max={120}
                        step={0.5}
                        suffix="s"
                        onChange={(nextVal) =>
                          updateSelectedScene((s) => ({
                            ...s,
                            durationSeconds: nextVal,
                          }))
                        }
                      />
                    </PropertyGroup>

                    <PropertyGroup title="Camera & Framing">
                      <ContextualSceneEditor
                        scene={selectedScene as any}
                        onChange={updateSelectedScene}
                        onSaveTemplate={async () => {
                          const res = await fetch('/api/templates', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              name: `${selectedScene.label} Template`,
                              scene: selectedScene,
                            }),
                          });
                          if (res.ok) {
                            setStatusMsg(`Saved template for "${selectedScene.label}".`);
                          } else {
                            setErrorMsg('Failed to save template.');
                          }
                        }}
                      />
                    </PropertyGroup>
                  </>
                ) : (
                  <EmptyState title="No scene selected" hint="Click any clip on the timeline." />
                )
              ) : inspectorTab === 'appearance' ? (
                selectedScene ? (
                  <>
                    <PropertyGroup title="Overlay & Typography">
                      <div>
                        <label className="gs-label">Overlay headline</label>
                        <input
                          className="gs-input"
                          value={selectedScene.overlays.title}
                          onChange={(e) =>
                            updateSelectedScene((s) => ({
                              ...s,
                              overlays: { ...s.overlays, title: e.target.value },
                              ...(s.cinematic ? {cinematic:{...s.cinematic,headline:e.target.value}} : {}),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="gs-label">Subtitle / kicker</label>
                        <input
                          className="gs-input"
                          value={selectedScene.overlays.subtitle ?? ''}
                          onChange={(e) =>
                            updateSelectedScene((s) => ({
                              ...s,
                              overlays: { ...s.overlays, subtitle: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="gs-label">Citation</label>
                        <input
                          className="gs-input"
                          value={selectedScene.overlays.citation}
                          onChange={(e) =>
                            updateSelectedScene((s) => ({
                              ...s,
                              overlays: { ...s.overlays, citation: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <div>
                          <label className="gs-label">Accent</label>
                          <select
                            className="gs-select"
                            value={selectedScene.overlays.accent}
                            onChange={(e) =>
                              updateSelectedScene((s) => ({
                                ...s,
                                overlays: {
                                  ...s.overlays,
                                  accent: e.target.value as 'gold' | 'conflict',
                                },
                              }))
                            }
                          >
                            <option value="gold">Gold (#E5B75B)</option>
                            <option value="conflict">Conflict (#C85C5C)</option>
                          </select>
                        </div>
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'flex-end',
                            gap: 6,
                            paddingBottom: 6,
                            fontSize: 12,
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedScene.overlays.showSubtitles !== false}
                            onChange={(e) =>
                              updateSelectedScene((s) => ({
                                ...s,
                                overlays: { ...s.overlays, showSubtitles: e.target.checked },
                              }))
                            }
                          />
                          Show subtitles
                        </label>
                      </div>
                    </PropertyGroup>
                    <PropertyGroup title="Documentary Theme">
                      <div>
                        <label className="gs-label">Episode visual theme</label>
                        <select
                          className="gs-select"
                          value={project.meta.themeId}
                          onChange={(e) => {
                            setIsDirty(true);
                            setProject({
                              ...project,
                              meta: { ...project.meta, themeId: e.target.value as ThemeId },
                            });
                          }}
                        >
                          <option value="dark-documentary">Dark Documentary</option>
                          <option value="historical-paper">Historical Paper</option>
                          <option value="cartoon-editorial">Cartoon Editorial</option>
                        </select>
                      </div>
                    </PropertyGroup>
                  </>
                ) : (
                  <EmptyState title="No scene selected" />
                )
              ) : inspectorTab === 'animation' ? (
                selectedScene ? (
                  <PropertyGroup title="Transitions & Scene Motion">
                    <ContextualSceneEditor
                      scene={selectedScene as any}
                      onChange={updateSelectedScene}
                      onSaveTemplate={async () => {
                        const res = await fetch('/api/templates', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            name: `${selectedScene.label} Template`,
                            scene: selectedScene,
                          }),
                        });
                        if (res.ok) {
                          setStatusMsg(`Saved template for "${selectedScene.label}".`);
                        } else {
                          setErrorMsg('Failed to save template.');
                        }
                      }}
                    />
                  </PropertyGroup>
                ) : (
                  <EmptyState title="No scene selected" />
                )
              ) : inspectorTab === 'effects' ? (
                selectedScene ? (
                  <PropertyGroup title="Preview Scaling & Templates">
                    <div>
                      <label className="gs-label">Stage preview resolution</label>
                      <select
                        className="gs-select"
                        value={layoutPrefs.previewQuality}
                        onChange={(e) =>
                          updateLayoutPrefs(() => ({ previewQuality: e.target.value as any }))
                        }
                      >
                        <option value="full">Full (1080p scale)</option>
                        <option value="half">Half (1/2 proxy scale)</option>
                        <option value="quarter">Quarter (1/4 fast scale)</option>
                      </select>
                    </div>
                    <div className="gs-mono" style={{ color: 'var(--muted)' }}>
                      Preview scaling never alters final 720p/1080p MP4 export resolution.
                    </div>
                    <button
                      type="button"
                      className="gs-btn"
                      onClick={async () => {
                        const res = await fetch('/api/templates', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            name: `${selectedScene.label} Template`,
                            scene: selectedScene,
                          }),
                        });
                        if (res.ok) setStatusMsg(`Saved template for "${selectedScene.label}".`);
                        else setErrorMsg('Failed to save template.');
                      }}
                    >
                      Save scene as reusable template
                    </button>
                  </PropertyGroup>
                ) : (
                  <EmptyState title="No scene selected" />
                )
              ) : inspectorTab === 'audio' ? (
                selectedScene ? (
                  <PropertyGroup title="Scene Audio & Narration">
                    <div>
                      <label className="gs-label">Narration excerpt</label>
                      <textarea
                        className="gs-textarea"
                        rows={4}
                        value={selectedScene.narrationExcerpt}
                        onChange={(e) =>
                          updateSelectedScene((s) => ({
                            ...s,
                            narrationExcerpt: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="gs-label">Voiceover clip path</label>
                      <input
                        className="gs-input"
                        placeholder="e.g. /audio/projects/.../clip.m4a"
                        value={String(selectedScene.audioClipPath ?? '')}
                        onChange={(e) =>
                          updateSelectedScene((s) => ({
                            ...s,
                            audioClipPath: e.target.value || undefined,
                          }))
                        }
                      />
                    </div>
                    <NumericScrubber
                      label="Audio delay"
                      value={Number(selectedScene.audioDelayFrames ?? 8)}
                      min={0}
                      max={180}
                      step={1}
                      suffix="f"
                      onChange={(nextVal) =>
                        updateSelectedScene((s) => ({
                          ...s,
                          audioDelayFrames: nextVal,
                        }))
                      }
                    />
                  </PropertyGroup>
                ) : (
                  <EmptyState title="No scene selected" />
                )
              ) : (
                <div className="gs-section">
                  {selectedScene ? (
                    <PropertyGroup title="Scene Notes & Protection">
                      <div>
                        <label className="gs-label">Visual notes</label>
                        <textarea
                          className="gs-textarea"
                          rows={3}
                          value={selectedScene.visualInstructions}
                          onChange={(e) =>
                            updateSelectedScene((s) => ({
                              ...s,
                              visualInstructions: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <button
                        type="button"
                        className="gs-btn"
                        onClick={() =>
                          updateSelectedScene((s) => ({ ...s, locked: !s.locked }))
                        }
                      >
                        {selectedScene.locked ? 'Unlock scene' : 'Lock scene against AI overwrites'}
                      </button>
                    </PropertyGroup>
                  ) : null}

                  <PropertyGroup title="Project Metadata">
                    <div>
                      <label className="gs-label">Episode title</label>
                      <input
                        className="gs-input"
                        value={project.meta.title}
                        onChange={(e) => {
                          setIsDirty(true);
                          setProject({
                            ...project,
                            meta: { ...project.meta, title: e.target.value },
                          });
                        }}
                      />
                    </div>
                    {project.revisions.length > 0 ? (
                      <div>
                        <label className="gs-label">Restore revision</label>
                        <select
                          className="gs-select"
                          defaultValue=""
                          onChange={(e) => {
                            if (e.target.value) handleRestoreRevision(Number(e.target.value));
                          }}
                        >
                          <option value="">Choose revision snapshot…</option>
                          {project.revisions.map((r) => (
                            <option key={r} value={r}>
                              Revision {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null}
                    <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
                      <button
                        type="button"
                        className="gs-btn"
                        onClick={handleDuplicate}
                        style={{ flex: 1 }}
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        className="gs-btn gs-btn-danger"
                        onClick={handleToggleArchive}
                        style={{ flex: 1 }}
                      >
                        {project.meta.archived ? 'Restore' : 'Archive'}
                      </button>
                    </div>
                  </PropertyGroup>
                </div>
              )
            ) : null}
          </div>
        </aside>
      </div>

      <div
        className="gs-resize-handle-h"
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize timeline height"
        onPointerDown={(e) => startPanelResize('timeline', e)}
      />

      {/* 3. Persistent Bottom CapCut Multi-Track Timeline */}
      <section className="gs-timeline-dock" aria-label="Timeline">
        <div className="gs-timeline-toolbar">
          <button type="button" className="flow-trigger" aria-pressed={flow} disabled={!project||!liveCompiled}
            title="Toggle Flow preview with simulated timeline cursors"
            onClick={()=>{if(workspaceMode==='delivery')handleSelectWorkspaceMode('editing');setFlowMode(!flow);}}>
            <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true"><path stroke="currentColor" strokeWidth="2" fill="none" d="M1 12L6 4H10L5 12ZM9 12L14 4H17L12 12Z"/></svg>
            {flow?'Exit Flow':'Flow'}
          </button>
          <div className="gs-toolbar-group">
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              title={`Undo (${undoStack.length})`}
            >
              <UndoIcon size={15} />
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              title={`Redo (${redoStack.length})`}
            >
              <RedoIcon size={15} />
            </button>

            <span className="gs-divider-v" style={{ margin: '0 4px' }} />

            <button
              type="button"
              className="gs-btn gs-btn-ghost"
              onClick={handleSplitScene}
              disabled={!selectedScene || selectedScene.locked}
              title="Split selected scene"
            >
              <SplitIcon size={14} />
              <span>Split</span>
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost"
              onClick={handleDuplicateScene}
              disabled={!selectedScene}
              title="Duplicate selected scene"
            >
              <CopyIcon size={14} />
              <span>Duplicate</span>
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={() => handleMoveScene(-1)}
              disabled={!project || selectedSceneIdx === 0}
              title="Move scene left"
            >
              <ArrowLeftIcon size={14} />
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={() => handleMoveScene(1)}
              disabled={!project || selectedSceneIdx >= project.storyboard.scenes.length - 1}
              title="Move scene right"
            >
              <ArrowRightIcon size={14} />
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost"
              onClick={handleMergeWithNext}
              disabled={!selectedScene || selectedScene.locked}
              title="Merge with next scene"
            >
              <MergeIcon size={14} />
              <span>Merge</span>
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={() =>
                updateSelectedScene((s) => ({ ...s, locked: !s.locked }))
              }
              disabled={!selectedScene}
              title={selectedScene?.locked ? 'Unlock scene' : 'Lock scene'}
            >
              {selectedScene?.locked ? <UnlockIcon size={14} /> : <LockIcon size={14} />}
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost"
              onClick={handleCopySelected}
              disabled={!selectedScene}
              title="Copy selected scene(s)"
            >
              <CopyIcon size={14} />
              <span>Copy</span>
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost"
              onClick={handlePasteAfter}
              disabled={!project || clipboardScenes.length === 0}
              title="Paste copied scene(s) after selection"
            >
              <span>Paste</span>
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={handleDeleteScene}
              disabled={!selectedScene}
              title="Ripple delete selected scene(s)"
              style={{ color: 'var(--danger-text)' }}
            >
              <TrashIcon size={14} />
            </button>

            <span className="gs-divider-v" style={{ margin: '0 4px' }} />

            <button
              type="button"
              className={`gs-btn gs-btn-sm ${snapEnabled ? 'gs-btn-accent' : 'gs-btn-ghost'}`}
              onClick={() => setSnapEnabled((v) => !v)}
              title="Toggle clip & marker snapping"
            >
              Snap
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-sm"
              onClick={() => handleAddMarker('marker')}
              disabled={!project}
              title="Add timeline marker at playhead"
            >
              + Marker
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-sm"
              onClick={() => handleAddMarker('chapter')}
              disabled={!project}
              title="Add chapter marker at playhead"
            >
              + Chapter
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-sm"
              onClick={() => setRange((r) => ({ ...r, inFrame: currentFrame }))}
              disabled={!project}
              title="Set In point at playhead"
            >
              In
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-sm"
              onClick={() => setRange((r) => ({ ...r, outFrame: currentFrame }))}
              disabled={!project}
              title="Set Out point at playhead"
            >
              Out
            </button>
            {range.inFrame !== null || range.outFrame !== null ? (
              <button
                type="button"
                className="gs-btn gs-btn-ghost gs-btn-sm"
                onClick={() => setRange({ inFrame: null, outFrame: null })}
                title="Clear In/Out range"
              >
                Clear I/O
              </button>
            ) : null}

            <span className="gs-divider-v" style={{ margin: '0 4px' }} />

            <button
              type="button"
              className="gs-btn gs-btn-pill"
              onClick={handleAddScene}
              disabled={!project}
            >
              <PlusIcon size={13} />
              <span>Add scene</span>
            </button>
          </div>

          <div className="gs-toolbar-group">
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={() => setPxPerSec((z) => Math.max(10, z - 4))}
              title="Zoom out timeline"
            >
              <ZoomOutIcon size={15} />
            </button>
            <input
              type="range"
              aria-label="Timeline zoom"
              min={10}
              max={64}
              value={pxPerSec}
              onChange={(e) => setPxPerSec(Number(e.target.value))}
              style={{ width: 96, accentColor: 'var(--accent)' }}
            />
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={() => setPxPerSec((z) => Math.min(64, z + 4))}
              title="Zoom in timeline"
            >
              <ZoomInIcon size={15} />
            </button>
          </div>
        </div>

        {project && liveCompiled ? (
          <TimelinePanel
            flow={flow && cursors}
            projectId={project.meta.projectId}
            fps={liveCompiled.manifest.fps}
            totalDurationSeconds={liveCompiled.totalDurationSeconds}
            totalFrames={liveCompiled.totalFrames}
            currentFrame={currentFrame}
            pxPerSec={pxPerSec}
            snapEnabled={snapEnabled}
            scenes={project.storyboard.scenes as any}
            sceneStarts={liveCompiled.sceneStarts}
            captions={liveCompiled.captions ?? []}
            musicTrackPath={
              typeof project.narration?.musicTrackPath === 'string'
                ? project.narration.musicTrackPath
                : undefined
            }
            selectedSceneIdx={safeSelectedIdx}
            selectedIndices={selectedIndices}
            markers={markers}
            range={range}
            onSelectScene={jumpToScene}
            onSeekFrame={(f) => {
              setCurrentFrame(f);
              playerRef.current?.seekTo(f);
            }}
            onReorderScenes={handleReorderScenes}
            onTrimScene={handleTrimScene}
          />
        ) : (
          <div style={{ padding: 24, color: 'var(--muted)' }}>No timeline loaded.</div>
        )}
      </section>

      {/* 4. CapCut-Style Export Modal */}
      {exportModalOpen && project ? (
        <div
          className="gs-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Export video"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExportModalOpen(false);
          }}
        >
          <div className="gs-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.02em' }}>
                  Export — {project.meta.title}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>
                  Local sequential render queue with immutable project snapshots
                </div>
              </div>
              <button
                type="button"
                className="gs-btn gs-btn-ghost gs-btn-icon"
                onClick={() => setExportModalOpen(false)}
                title="Close export dialog"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            {preflight}
            <RenderQueuePanel
              projectId={project.meta.projectId}
              selectedSceneId={selectedScene?.id}
              isDirty={isDirty}
              onSaveBeforeExport={handleSaveProject}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
};
