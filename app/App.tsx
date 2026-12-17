import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { DocumentaryEpisode } from '../src/compositions/DocumentaryEpisode';
import type { EpisodeManifest } from '../src/schemas/episode';
import type { ThemeId } from '../src/theme/themes';
import { clampSceneIndex, compileLiveProject } from './lib/liveCompiler';
import { AssetManagerPanel } from './components/AssetManagerPanel';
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
  SafeFrameIcon,
  ScenesIcon,
  ScriptIcon,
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
  SegmentedTabs,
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

interface ProjectSummary {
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
  meta: ProjectSummary;
  script: string;
  storyboard: { schemaVersion: string; scenes: StoryboardScene[] };
  narration: {
    voiceType?: string;
    timingSource?: string;
    [key: string]: unknown;
  };
  sources: { schemaVersion?: string; records: SourceItem[] };
  compiled: {
    manifest: EpisodeManifest;
    totalFrames: number;
    totalDurationSeconds: number;
    sceneStarts: number[];
    captions?: Array<{ id: string; startSeconds: number; endSeconds: number; text: string }>;
    diagnostics: {
      valid: boolean;
      missingAssets: Array<{ assetId: string; reason: string }>;
      unsupportedFields: string[];
      unresolvedFacts: string[];
      incompleteAlignments: string[];
    };
  };
  revisions: number[];
}

type ToolTab = 'scenes' | 'script' | 'audio' | 'assets' | 'ai';

const SCENE_TYPE_LABEL: Record<string, string> = {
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

  // CapCut-style workspace navigation & overlays
  const [activeTool, setActiveTool] = useState<ToolTab>('scenes');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<'scene' | 'project'>('scene');
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [showSafeMargins, setShowSafeMargins] = useState(false);
  const [pxPerSec, setPxPerSec] = useState(28);
  const [isDirty, setIsDirty] = useState(false);
  const [uiTheme, setUiTheme] = useState<StudioUiTheme>(() => {
    if (typeof window === 'undefined') return 'dark';
    return window.localStorage.getItem('geostudio.ui.theme') === 'light' ? 'light' : 'dark';
  });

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
      return 'Local GeoStudio API server is unreachable. Confirm "npm run app" is running, then click Retry.';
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
    if (!project || !selectedScene || selectedScene.locked) return;
    const half = Math.max(1, Number((selectedScene.durationSeconds / 2).toFixed(1)));
    const first: StoryboardScene = { ...selectedScene, durationSeconds: half };
    const second: StoryboardScene = {
      ...structuredClone(selectedScene),
      id: `${selectedScene.id}-part2-${Date.now().toString().slice(-3)}`,
      label: `${selectedScene.label} (Part 2)`,
      durationSeconds: Math.max(1, Number((selectedScene.durationSeconds - half).toFixed(1))),
      locked: false,
    };
    const next = [...project.storyboard.scenes];
    next.splice(selectedSceneIdx, 1, first, second);
    commitStoryboardEdit(next);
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
    if (selectedScene.locked) {
      setErrorMsg('Unlock the scene before deleting it.');
      return;
    }
    if (project.storyboard.scenes.length <= 1) {
      setErrorMsg('At least one scene is required.');
      return;
    }
    const next = project.storyboard.scenes.filter((_, idx) => idx !== selectedSceneIdx);
    commitStoryboardEdit(next);
    setSelectedSceneIdx(Math.max(0, selectedSceneIdx - 1));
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

  const updateSelectedScene = (updater: (scene: StoryboardScene) => StoryboardScene) => {
    if (!project) return;
    const nextScenes = project.storyboard.scenes.map((s, idx) =>
      idx === safeSelectedIdx ? updater(s) : s
    );
    commitStoryboardEdit(nextScenes);
  };

  const jumpToScene = (idx: number) => {
    const clamped = clampSceneIndex(idx, project?.storyboard.scenes.length ?? 0);
    setSelectedSceneIdx(clamped);
    const startFrame = liveCompiled?.sceneStarts[clamped] ?? 0;
    playerRef.current?.seekTo(startFrame);
  };

  const handleSelectTool = (tool: ToolTab) => {
    if (activeTool === tool) {
      setDrawerOpen((open) => !open);
    } else {
      setActiveTool(tool);
      setDrawerOpen(true);
    }
  };

  const visibleProjects = projects.filter((p) => (showArchived ? true : !p.archived));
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
    <div className="gs-shell">
      {/* 1. Minimalist Top Bar */}
      <header className="gs-topbar">
        <div className="gs-topbar-left" ref={projectMenuRef}>
          <div className="gs-brand">
            <span className="gs-brand-mark">G</span>
            <span>GeoStudio</span>
          </div>

          <span className="gs-divider-v" />

          <button
            type="button"
            className="gs-project-trigger"
            onClick={() => setProjectMenuOpen((v) => !v)}
            aria-expanded={projectMenuOpen}
            title="Switch or create documentary project"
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

        <div className="gs-topbar-right">
          {project && liveCompiled ? (
            <>
              <span
                className={`gs-pill ${
                  liveCompiled.diagnostics.valid ? 'gs-pill-ok' : 'gs-pill-danger'
                }`}
              >
                {liveCompiled.diagnostics.valid
                  ? `Ready · ${project.sources?.records?.filter((r) => r.verified).length ?? 0}/${project.sources?.records?.length ?? 0} verified`
                  : `${liveCompiled.diagnostics.missingAssets.length} missing`}
              </span>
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

      {/* 2. Middle 3-Pane CapCut Workspace */}
      <div className={`gs-workspace ${drawerOpen ? '' : 'drawer-collapsed'}`}>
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
              onClick={() => setDrawerOpen(false)}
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
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {project.storyboard.scenes.map((scene, idx) => (
                        <button
                          key={scene.id}
                          type="button"
                          className={`gs-scene-row ${idx === safeSelectedIdx ? 'active' : ''}`}
                          onClick={() => jumpToScene(idx)}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                              {idx + 1}. {scene.label}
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
                      ))}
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

        {/* 2C. Center Cinema Player Stage */}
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
            <>
              <div className="gs-player-wrap">
                <Player
                  ref={playerRef}
                  component={DocumentaryEpisode}
                  inputProps={{ manifest: liveCompiled.manifest }}
                  durationInFrames={Math.max(1, liveCompiled.totalFrames)}
                  fps={liveCompiled.manifest.fps}
                  compositionWidth={liveCompiled.manifest.width}
                  compositionHeight={liveCompiled.manifest.height}
                  controls
                  style={{ width: '100%', height: '100%' }}
                />
                {showSafeMargins ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: '4.17%',
                      right: '4.17%',
                      top: '5.93%',
                      bottom: '5.93%',
                      border: '1.5px dashed rgba(37, 99, 235, 0.85)',
                      pointerEvents: 'none',
                    }}
                  />
                ) : null}
              </div>

              <div className="gs-stage-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {!drawerOpen ? (
                    <button
                      type="button"
                      className="gs-btn gs-btn-ghost"
                      onClick={() => setDrawerOpen(true)}
                      title="Show sidebar"
                    >
                      <SidebarToggleIcon size={14} />
                      <span>Panel</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={`gs-btn ${showSafeMargins ? 'gs-btn-accent' : 'gs-btn-ghost'}`}
                    onClick={() => setShowSafeMargins((v) => !v)}
                  >
                    <SafeFrameIcon size={14} />
                    <span>Safe frame</span>
                  </button>
                  {selectedScene ? (
                    <span className="gs-pill">
                      Scene {safeSelectedIdx + 1} · {selectedScene.label}
                    </span>
                  ) : null}
                </div>

                <span className="gs-mono" style={{ color: 'var(--muted)' }}>
                  {liveCompiled.manifest.width}×{liveCompiled.manifest.height} ·{' '}
                  {liveCompiled.manifest.fps} fps ·{' '}
                  {formatDurationClock(liveCompiled.totalDurationSeconds)}
                </span>
              </div>
            </>
          ) : (
            <EmptyState
              title="No project loaded"
              hint="Select an existing documentary or create a new project from the topbar."
            />
          )}
        </main>

        {/* 2D. Right Inspector */}
        <aside className="gs-inspector" aria-label="Inspector">
          <div className="gs-inspector-head">
            <SegmentedTabs
              value={inspectorTab}
              options={[
                { value: 'scene', label: 'Scene' },
                { value: 'project', label: 'Project' },
              ]}
              onChange={setInspectorTab}
            />
          </div>

          <div className="gs-inspector-body">
            {project ? (
              inspectorTab === 'scene' ? (
                selectedScene ? (
                  <>
                    <PropertyGroup
                      title="Scene properties"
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

                      <div>
                        <label className="gs-label">Overlay headline</label>
                        <input
                          className="gs-input"
                          value={selectedScene.overlays.title}
                          onChange={(e) =>
                            updateSelectedScene((s) => ({
                              ...s,
                              overlays: { ...s.overlays, title: e.target.value },
                            }))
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

                    <PropertyGroup title="Narration & notes" defaultOpen={true}>
                      <div>
                        <label className="gs-label">Narration</label>
                        <textarea
                          className="gs-textarea"
                          rows={3}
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
                        <label className="gs-label">Visual notes</label>
                        <textarea
                          className="gs-textarea"
                          rows={2}
                          value={selectedScene.visualInstructions}
                          onChange={(e) =>
                            updateSelectedScene((s) => ({
                              ...s,
                              visualInstructions: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </PropertyGroup>

                    <PropertyGroup title="Visual & transition controls" defaultOpen={true}>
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
                  <div style={{ color: 'var(--muted)' }}>Select a scene to edit its settings.</div>
                )
              ) : (
                <div className="gs-section">
                  <span className="gs-section-title">Episode settings</span>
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
                  <div>
                    <label className="gs-label">Documentary theme</label>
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
                  <div style={{ display: 'flex', gap: 8, paddingTop: 6 }}>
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
                </div>
              )
            ) : null}
          </div>
        </aside>
      </div>

      {/* 3. Persistent Bottom CapCut Multi-Track Timeline */}
      <section className="gs-timeline-dock" aria-label="Timeline">
        <div className="gs-timeline-toolbar">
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
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={handleDeleteScene}
              disabled={!selectedScene || selectedScene.locked}
              title="Delete selected scene"
              style={{ color: 'var(--danger-text)' }}
            >
              <TrashIcon size={14} />
            </button>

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
            fps={liveCompiled.manifest.fps}
            totalDurationSeconds={liveCompiled.totalDurationSeconds}
            pxPerSec={pxPerSec}
            scenes={project.storyboard.scenes as any}
            sceneStarts={liveCompiled.sceneStarts}
            captions={liveCompiled.captions ?? []}
            selectedSceneIdx={safeSelectedIdx}
            onSelectScene={jumpToScene}
            onSeekFrame={(f) => playerRef.current?.seekTo(f)}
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
