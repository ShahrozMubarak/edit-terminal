import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { DocumentaryEpisode } from '../src/compositions/DocumentaryEpisode';
import type { EpisodeManifest } from '../src/schemas/episode';
import type { ThemeId } from '../src/theme/themes';
import { AssetManagerPanel } from './components/AssetManagerPanel';
import { RenderQueuePanel, TimelinePanel } from './components/TimelineAndQueuePanel';
import { ContextualSceneEditor } from './components/VisualEditors';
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

export const App: React.FC = () => {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [project, setProject] = useState<ProjectPayload | null>(null);
  const [selectedSceneIdx, setSelectedSceneIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'storyboard' | 'timeline' | 'script' | 'audio' | 'assets' | 'render' | 'agent'>('storyboard');
  const [showSafeMargins, setShowSafeMargins] = useState(false);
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
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error loading project.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects()
      .then((list) => {
        const first = list.find((p) => !p.archived) ?? list[0];
        if (first) return openProject(first.projectId);
        setLoading(false);
      })
      .catch((err) => {
        setErrorMsg(err instanceof Error ? err.message : 'Server unreachable.');
        setLoading(false);
      });
  }, [fetchProjects, openProject]);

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
      setNewId('');
      setNewTitle('');
      setStatusMsg(`Created project "${data.meta.projectId}".`);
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
      await fetchProjects();
      setStatusMsg(`Saved & recompiled rev ${data.meta.revision}.`);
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
    setStatusMsg(data.meta.archived ? 'Project archived.' : 'Project restored from archive.');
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
    await fetchProjects();
    setStatusMsg(`Restored revision ${rev} as rev ${data.meta.revision}.`);
  };

  const commitStoryboardEdit = (nextScenes: StoryboardScene[]) => {
    if (!project) return;
    setUndoStack((u) => [...u.slice(-19), project.storyboard.scenes]);
    setRedoStack([]);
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
    setProject({ ...project, storyboard: { ...project.storyboard, scenes: prev } });
  };

  const handleRedo = () => {
    if (!project || redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, project.storyboard.scenes]);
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
      setErrorMsg('Merge requires an unlocked adjacent scene of the same sceneType.');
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
      setErrorMsg('Cannot delete a locked scene. Unlock it first.');
      return;
    }
    if (project.storyboard.scenes.length <= 1) {
      setErrorMsg('Project must retain at least one scene.');
      return;
    }
    const next = project.storyboard.scenes.filter((_, idx) => idx !== selectedSceneIdx);
    commitStoryboardEdit(next);
    setSelectedSceneIdx(Math.max(0, selectedSceneIdx - 1));
  };

  const updateSelectedScene = (updater: (scene: StoryboardScene) => StoryboardScene) => {
    if (!project) return;
    const nextScenes = project.storyboard.scenes.map((s, idx) =>
      idx === selectedSceneIdx ? updater(s) : s
    );
    commitStoryboardEdit(nextScenes);
  };

  const jumpToScene = (idx: number) => {
    setSelectedSceneIdx(idx);
    const startFrame = project?.compiled.sceneStarts[idx] ?? 0;
    playerRef.current?.seekTo(startFrame);
  };

  const visibleProjects = projects.filter((p) => (showArchived ? true : !p.archived));
  const selectedScene = project?.storyboard.scenes[selectedSceneIdx] ?? null;

  return (
    <div className="gs-shell">
      {/* Top Bar */}
      <header className="gs-topbar">
        <div className="gs-brand">
          <span className="gs-brand-dot" />
          <span>GEOSTUDIO</span>
          <span className="gs-mono" style={{ color: 'var(--muted)' }}>
            LOCAL APP · PHASE 6D
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {project ? (
            <>
              <span className="gs-mono" style={{ color: 'var(--muted)' }}>
                {project.meta.projectId} · rev {project.meta.revision} ·{' '}
                {project.compiled.totalDurationSeconds}s ({project.compiled.totalFrames}f)
              </span>
              <button className="gs-btn" onClick={() => openProject(project.meta.projectId)}>
                Reload Disk
              </button>
              <button
                className="gs-btn gs-btn-primary"
                onClick={handleSaveProject}
                disabled={saving}
              >
                {saving ? 'Saving…' : 'Save & Recompile'}
              </button>
            </>
          ) : null}
        </div>
      </header>

      {/* Left Sidebar: Project Navigation */}
      <aside className="gs-sidebar">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="gs-label" style={{ margin: 0 }}>
            Projects ({visibleProjects.length})
          </span>
          <button
            className="gs-btn gs-btn-primary"
            onClick={() => setShowCreateForm((v) => !v)}
          >
            {showCreateForm ? 'Cancel' : '+ New'}
          </button>
        </div>

        {showCreateForm ? (
          <form className="gs-card" onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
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
            <button type="submit" className="gs-btn gs-btn-primary">
              Create Project
            </button>
          </form>
        ) : null}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {visibleProjects.map((p) => (
            <button
              key={p.projectId}
              className="gs-card"
              onClick={() => openProject(p.projectId)}
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                color: 'var(--text)',
                borderColor: p.projectId === activeId ? 'var(--gold)' : 'var(--border)',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>
                {p.title}
              </div>
              <div className="gs-mono" style={{ color: 'var(--muted)' }}>
                {p.projectId} · {p.sceneCount} scenes · {p.totalDurationSeconds}s
              </div>
            </button>
          ))}
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--muted)', marginTop: 'auto' }}>
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          />
          Show archived projects
        </label>
      </aside>

      {/* Center Stage: Live Remotion Player + Scene Strip */}
      <main className="gs-stage">
        {errorMsg ? (
          <div className="gs-banner-error">
            <span>{errorMsg}</span>
            {activeId ? (
              <button className="gs-btn" onClick={() => openProject(activeId)}>
                Reload Latest
              </button>
            ) : null}
          </div>
        ) : null}
        {statusMsg ? <div className="gs-banner-ok">{statusMsg}</div> : null}

        {loading ? (
          <div className="gs-card">Loading project…</div>
        ) : project ? (
          <>
            <div className="gs-player-wrap" style={{ position: 'relative' }}>
              <Player
                ref={playerRef}
                component={DocumentaryEpisode}
                inputProps={{ manifest: project.compiled.manifest }}
                durationInFrames={Math.max(1, project.compiled.totalFrames)}
                fps={project.compiled.manifest.fps}
                compositionWidth={project.compiled.manifest.width}
                compositionHeight={project.compiled.manifest.height}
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
                    border: '1px dashed rgba(229, 183, 91, 0.75)',
                    pointerEvents: 'none',
                  }}
                />
              ) : null}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(['storyboard', 'timeline', 'script', 'audio', 'assets', 'render', 'agent'] as const).map((tab) => (
                  <button
                    key={tab}
                    className={`gs-btn ${activeTab === tab ? 'gs-btn-primary' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab === 'storyboard'
                      ? `Storyboard (${project.storyboard.scenes.length})`
                      : tab === 'timeline'
                        ? 'Timeline'
                        : tab === 'script'
                          ? 'Script & Sources'
                          : tab === 'audio'
                            ? 'Audio & Captions'
                            : tab === 'assets'
                              ? 'Assets & Packs'
                              : tab === 'render'
                                ? 'Render Queue'
                                : 'Agent Handoff'}
                  </button>
                ))}
                <button
                  className={`gs-btn ${showSafeMargins ? 'gs-btn-primary' : ''}`}
                  onClick={() => setShowSafeMargins((v) => !v)}
                >
                  Safe Margins
                </button>
              </div>
              <span className="gs-mono" style={{ color: project.compiled.diagnostics.valid ? 'var(--gold)' : 'var(--conflict)' }}>
                {project.compiled.diagnostics.valid
                  ? `VALID · ${project.sources?.records?.filter((r) => r.verified).length ?? 0}/${project.sources?.records?.length ?? 0} sources verified`
                  : `DIAGNOSTICS: ${project.compiled.diagnostics.missingAssets.length} missing assets`}
              </span>
            </div>

            {activeTab === 'storyboard' ? (
              <>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button className="gs-btn gs-btn-primary" onClick={handleAddScene}>
                    + Add Scene
                  </button>
                  <button className="gs-btn" onClick={handleDuplicateScene}>
                    Duplicate
                  </button>
                  <button className="gs-btn" onClick={() => handleMoveScene(-1)}>
                    ← Left
                  </button>
                  <button className="gs-btn" onClick={() => handleMoveScene(1)}>
                    Right →
                  </button>
                  <button className="gs-btn" onClick={handleSplitScene}>
                    Split
                  </button>
                  <button className="gs-btn" onClick={handleMergeWithNext}>
                    Merge Next
                  </button>
                  <button
                    className="gs-btn"
                    onClick={() =>
                      updateSelectedScene((s) => ({ ...s, locked: !s.locked }))
                    }
                  >
                    {selectedScene?.locked ? 'Unlock' : 'Lock'}
                  </button>
                  <button className="gs-btn gs-btn-danger" onClick={handleDeleteScene}>
                    Delete
                  </button>
                  <button className="gs-btn" onClick={handleUndo} disabled={undoStack.length === 0}>
                    Undo ({undoStack.length})
                  </button>
                  <button className="gs-btn" onClick={handleRedo} disabled={redoStack.length === 0}>
                    Redo ({redoStack.length})
                  </button>
                </div>

                <div className="gs-scene-strip">
                  {project.storyboard.scenes.map((scene, idx) => (
                    <button
                      key={scene.id}
                      className={`gs-scene-card ${idx === selectedSceneIdx ? 'active' : ''}`}
                      onClick={() => jumpToScene(idx)}
                    >
                      <div className="gs-mono" style={{ color: 'var(--gold)', marginBottom: 4 }}>
                        #{idx + 1} · {scene.sceneType} {scene.locked ? '· LOCKED' : ''}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
                        {scene.label}
                      </div>
                      <div className="gs-mono" style={{ color: 'var(--muted)' }}>
                        {scene.durationSeconds}s · start f{project.compiled.sceneStarts[idx] ?? 0}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            {activeTab === 'timeline' ? (
              <TimelinePanel
                fps={project.compiled.manifest.fps}
                totalDurationSeconds={project.compiled.totalDurationSeconds}
                scenes={project.storyboard.scenes as any}
                sceneStarts={project.compiled.sceneStarts}
                captions={project.compiled.captions ?? []}
                selectedSceneIdx={selectedSceneIdx}
                onSelectScene={jumpToScene}
              />
            ) : null}

            {activeTab === 'render' ? (
              <RenderQueuePanel
                projectId={project.meta.projectId}
                selectedSceneId={selectedScene?.id}
              />
            ) : null}

            {activeTab === 'script' ? (
              <ScriptAndSourcesPanel
                projectId={project.meta.projectId}
                script={project.script}
                sources={project.sources?.records ?? []}
                onScriptChange={(nextScript) =>
                  setProject({ ...project, script: nextScript })
                }
                onSourcesChange={(nextRecords) =>
                  setProject({
                    ...project,
                    sources: { ...project.sources, records: nextRecords },
                  })
                }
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
                    setStatusMsg('Imported script (original preserved in script.original.md).');
                  }
                }}
              />
            ) : null}

            {activeTab === 'audio' ? (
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
                    setStatusMsg('Imported SRT/VTT captions and recompiled timeline.');
                  }
                }}
              />
            ) : null}

            {activeTab === 'assets' ? <AssetManagerPanel /> : null}

            {activeTab === 'agent' ? (
              <AgentHandoffPanel
                projectId={project.meta.projectId}
                onProposalApplied={(updated) => {
                  setProject(updated as ProjectPayload);
                  fetchProjects();
                  setStatusMsg('Applied validated agent proposal.');
                }}
              />
            ) : null}
          </>
        ) : (
          <div className="gs-card">No project open. Create one from the left sidebar.</div>
        )}
      </main>

      {/* Right Inspector */}
      <aside className="gs-inspector">
        {project ? (
          <>
            <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="gs-label" style={{ margin: 0 }}>
                Project Settings
              </span>
              <div>
                <label className="gs-label">Episode Title</label>
                <input
                  className="gs-input"
                  value={project.meta.title}
                  onChange={(e) =>
                    setProject({
                      ...project,
                      meta: { ...project.meta, title: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className="gs-label">Unified Theme</label>
                <select
                  className="gs-select"
                  value={project.meta.themeId}
                  onChange={(e) =>
                    setProject({
                      ...project,
                      meta: { ...project.meta, themeId: e.target.value as ThemeId },
                    })
                  }
                >
                  <option value="dark-documentary">Dark Documentary</option>
                  <option value="historical-paper">Historical Paper</option>
                  <option value="cartoon-editorial">Cartoon Editorial</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="gs-btn" onClick={handleDuplicate} style={{ flex: 1 }}>
                  Duplicate
                </button>
                <button className="gs-btn gs-btn-danger" onClick={handleToggleArchive} style={{ flex: 1 }}>
                  {project.meta.archived ? 'Unarchive' : 'Archive'}
                </button>
              </div>
              {project.revisions.length > 0 ? (
                <div>
                  <label className="gs-label">Recoverable Revisions</label>
                  <select
                    className="gs-select"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) handleRestoreRevision(Number(e.target.value));
                    }}
                  >
                    <option value="">Restore previous revision…</option>
                    {project.revisions.map((r) => (
                      <option key={r} value={r}>
                        Revision {r}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>

            {selectedScene ? (
              <>
              <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="gs-label" style={{ margin: 0 }}>
                  Scene Inspector · {selectedScene.id}
                </span>
                <div>
                  <label className="gs-label">Scene Label</label>
                  <input
                    className="gs-input"
                    value={selectedScene.label}
                    onChange={(e) =>
                      updateSelectedScene((s) => ({ ...s, label: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="gs-label">Overlay Headline</label>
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
                <div>
                  <label className="gs-label">Duration (seconds)</label>
                  <input
                    className="gs-input"
                    type="number"
                    min={1}
                    max={120}
                    step={0.5}
                    value={selectedScene.durationSeconds}
                    onChange={(e) =>
                      updateSelectedScene((s) => ({
                        ...s,
                        durationSeconds: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="gs-label">Narration Excerpt</label>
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
                  <label className="gs-label">Visual Instructions</label>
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
              </div>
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
                  if (res.ok) setStatusMsg(`Saved reusable template for "${selectedScene.label}".`);
                  else setErrorMsg('Failed to save template.');
                }}
              />
              </>
            ) : null}
          </>
        ) : null}
      </aside>
    </div>
  );
};

