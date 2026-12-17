import React, { useCallback, useEffect, useState } from 'react';
import { LockIcon, RefreshIcon } from './Icons';

interface RenderJob {
  jobId: string;
  projectId: string;
  profile: string;
  sceneId: string | null;
  revision: number;
  status: string;
  progress: number;
  eta: string;
  outputPath: string;
  error: string | null;
  createdAt: string;
}

export const TimelinePanel: React.FC<{
  fps: number;
  totalDurationSeconds: number;
  pxPerSec: number;
  scenes: Array<{
    id: string;
    label: string;
    sceneType: string;
    durationSeconds: number;
    locked?: boolean;
    audioClipPath?: string;
    transitionOut?: { type: string; durationInFrames: number };
  }>;
  sceneStarts: number[];
  captions: Array<{ id: string; startSeconds: number; endSeconds: number; text: string }>;
  selectedSceneIdx: number;
  onSelectScene: (idx: number) => void;
  onSeekFrame?: (frame: number) => void;
}> = ({
  fps,
  totalDurationSeconds,
  pxPerSec,
  scenes,
  sceneStarts,
  captions,
  selectedSceneIdx,
  onSelectScene,
  onSeekFrame,
}) => {
  const totalWidth = Math.max(760, Math.round(totalDurationSeconds * pxPerSec) + 40);

  // Detect caption overlaps cleanly
  const captionOverlaps: string[] = [];
  for (let i = 1; i < captions.length; i++) {
    if (captions[i].startSeconds < captions[i - 1].endSeconds) {
      captionOverlaps.push(`${captions[i - 1].id} overlaps ${captions[i].id}`);
    }
  }

  const stepSec = pxPerSec >= 34 ? 2 : pxPerSec >= 18 ? 5 : 10;
  const rulerMarks: number[] = [];
  for (let s = 0; s <= Math.ceil(totalDurationSeconds); s += stepSec) {
    rulerMarks.push(s);
  }

  const playheadSec = (sceneStarts[selectedSceneIdx] ?? 0) / Math.max(1, fps);
  const playheadX = playheadSec * pxPerSec;

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onSeekFrame) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.max(0, e.clientX - rect.left);
    const sec = Math.min(totalDurationSeconds, clickX / pxPerSec);
    onSeekFrame(Math.round(sec * fps));
  };

  return (
    <div className="gs-timeline-body">
      {/* Left Fixed Track Labels */}
      <div className="gs-timeline-labels">
        <div className="gs-track-label" style={{ height: 48 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: 99,
              background: 'var(--accent)',
              flexShrink: 0,
            }}
          />
          <span>V1</span>
        </div>
        <div className="gs-track-label" style={{ height: 32 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: 99,
              background: 'var(--track-audio-ink)',
              flexShrink: 0,
            }}
          />
          <span>A1</span>
        </div>
        <div className="gs-track-label" style={{ height: 28 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: 99,
              background: 'var(--track-caption-ink)',
              flexShrink: 0,
            }}
          />
          <span>T1</span>
        </div>
      </div>

      {/* Right Scrollable Tracks Canvas */}
      <div className="gs-timeline-scroll">
        {captionOverlaps.length > 0 ? (
          <div className="gs-banner-error" style={{ margin: '6px 0' }}>
            Caption overlap: {captionOverlaps.join(', ')}
          </div>
        ) : null}

        <div style={{ width: totalWidth, position: 'relative', minHeight: 158 }}>
          {/* Interactive Time Ruler */}
          <div
            onClick={handleRulerClick}
            title="Click ruler to seek preview"
            style={{
              position: 'relative',
              height: 24,
              borderBottom: '1px solid var(--border)',
              marginBottom: 8,
              cursor: onSeekFrame ? 'pointer' : 'default',
            }}
          >
            {rulerMarks.map((s) => (
              <div
                key={s}
                className="gs-mono"
                style={{
                  position: 'absolute',
                  left: s * pxPerSec,
                  top: 4,
                  color: 'var(--muted)',
                  fontSize: 10.5,
                  borderLeft: '1px solid var(--border-strong)',
                  paddingLeft: 4,
                  height: 16,
                  userSelect: 'none',
                }}
              >
                {s}s
              </div>
            ))}
          </div>

          {/* Vertical Playhead Line aligned with selected scene start */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: playheadX,
              top: 2,
              bottom: 4,
              width: 2,
              background: 'var(--accent)',
              zIndex: 4,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: 'var(--accent)',
                transform: 'translate(-4px, 0)',
              }}
            />
          </div>

          {/* V1 — Video / Scenes Track */}
          <div style={{ position: 'relative', height: 48, marginBottom: 6 }}>
            {scenes.map((scene, idx) => {
              const startSec = (sceneStarts[idx] ?? 0) / fps;
              const widthPx = Math.max(44, scene.durationSeconds * pxPerSec - 2);
              const active = idx === selectedSceneIdx;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => onSelectScene(idx)}
                  title={`${scene.label} (${scene.durationSeconds}s)`}
                  style={{
                    position: 'absolute',
                    left: startSec * pxPerSec,
                    width: widthPx,
                    height: 44,
                    background: active ? 'var(--track-video-active)' : 'var(--track-video-bg)',
                    border: `${active ? 1.5 : 1}px solid ${active ? 'var(--accent)' : 'var(--track-video-border)'}`,
                    borderRadius: 8,
                    color: 'var(--ink)',
                    textAlign: 'left',
                    padding: '4px 9px',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    cursor: 'pointer',
                    fontSize: 12,
                  }}
                >
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontWeight: active ? 650 : 550,
                    }}
                  >
                    {idx + 1}. {scene.label}
                  </span>
                  <span
                    className="gs-mono"
                    style={{
                      color: 'var(--muted)',
                      fontSize: 10.5,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                      flexShrink: 0,
                    }}
                  >
                    {scene.locked ? <LockIcon size={11} /> : null}
                    {scene.durationSeconds}s
                  </span>
                </button>
              );
            })}
          </div>

          {/* A1 — Audio / Voiceover Track */}
          <div style={{ position: 'relative', height: 32, marginBottom: 6 }}>
            {scenes.map((scene, idx) => {
              if (!scene.audioClipPath) return null;
              const startSec = (sceneStarts[idx] ?? 0) / fps;
              return (
                <div
                  key={`aud-${scene.id}`}
                  className="gs-mono"
                  title={scene.audioClipPath}
                  style={{
                    position: 'absolute',
                    left: startSec * pxPerSec,
                    width: Math.max(30, scene.durationSeconds * pxPerSec - 4),
                    height: 28,
                    background: 'var(--track-audio-bg)',
                    border: '1px solid var(--track-audio-border)',
                    color: 'var(--track-audio-ink)',
                    borderRadius: 7,
                    padding: '5px 8px',
                    fontSize: 10.5,
                    fontWeight: 600,
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                  }}
                >
                  VO · {scene.id}
                </div>
              );
            })}
          </div>

          {/* T1 — Captions Track */}
          <div style={{ position: 'relative', height: 28 }}>
            {captions.map((cue) => (
              <div
                key={cue.id}
                className="gs-mono"
                title={cue.text}
                style={{
                  position: 'absolute',
                  left: cue.startSeconds * pxPerSec,
                  width: Math.max(24, (cue.endSeconds - cue.startSeconds) * pxPerSec),
                  height: 24,
                  background: 'var(--track-caption-bg)',
                  border: '1px solid var(--track-caption-border)',
                  color: 'var(--track-caption-ink)',
                  borderRadius: 6,
                  padding: '3px 7px',
                  fontSize: 10.5,
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                }}
              >
                {cue.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const RenderQueuePanel: React.FC<{
  projectId: string;
  selectedSceneId?: string;
  isDirty?: boolean;
  onSaveBeforeExport?: () => Promise<void>;
}> = ({ projectId, selectedSceneId, isDirty = false, onSaveBeforeExport }) => {
  const [jobs, setJobs] = useState<RenderJob[]>([]);
  const [profile, setProfile] = useState<'still' | 'scene-720p' | '720p' | '1080p'>('still');
  const [msg, setMsg] = useState<string | null>(null);
  const [savingBeforeExport, setSavingBeforeExport] = useState(false);

  const loadJobs = useCallback(async () => {
    const res = await fetch('/api/render-queue');
    if (res.ok) {
      const data = await res.json();
      setJobs(data.jobs ?? []);
    }
  }, []);

  useEffect(() => {
    loadJobs();
    const timer = setInterval(loadJobs, 2500);
    return () => clearInterval(timer);
  }, [loadJobs]);

  const submit = async () => {
    setMsg(null);
    const res = await fetch('/api/render-queue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId,
        profile,
        sceneId: profile === 'still' || profile === 'scene-720p' ? selectedSceneId : null,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Queued ${data.job.jobId} (${profile}, snapshot rev ${data.job.revision}).`);
      await loadJobs();
    } else {
      setMsg(data.error ?? 'Failed to queue job.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {isDirty ? (
        <div
          className="gs-banner-error"
          style={{
            background: '#fffbeb',
            borderColor: '#fde68a',
            color: '#92400e',
          }}
        >
          <span>
            Unsaved storyboard edits are visible in preview only. Save &amp; recompile before exporting so the final video matches your timeline.
          </span>
          {onSaveBeforeExport ? (
            <button
              type="button"
              className="gs-btn gs-btn-pill gs-btn-ink"
              disabled={savingBeforeExport}
              onClick={async () => {
                setSavingBeforeExport(true);
                try {
                  await onSaveBeforeExport();
                } finally {
                  setSavingBeforeExport(false);
                }
              }}
            >
              {savingBeforeExport ? 'Saving…' : 'Save & recompile'}
            </button>
          ) : null}
        </div>
      ) : null}

      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: 12,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          gap: 10,
        }}
      >
        <div style={{ flex: '1 1 200px' }}>
          <label className="gs-label">Export format &amp; resolution</label>
          <select
            className="gs-select"
            value={profile}
            onChange={(e) => setProfile(e.target.value as any)}
          >
            <option value="still">Keyframe still (PNG)</option>
            <option value="scene-720p">Selected scene (720p MP4)</option>
            <option value="720p">Full review draft (720p MP4)</option>
            <option value="1080p">Final master (1080p MP4)</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="gs-btn gs-btn-pill gs-btn-accent" onClick={submit}>
            Start export
          </button>
          <button
            type="button"
            className="gs-btn gs-btn-ghost gs-btn-icon"
            onClick={loadJobs}
            title="Refresh queue"
          >
            <RefreshIcon size={16} />
          </button>
        </div>
      </div>

      {msg ? <div className="gs-banner-ok">{msg}</div> : null}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="gs-label" style={{ margin: 0 }}>
          Render queue ({jobs.length})
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
          {jobs.length === 0 ? (
            <div
              style={{
                padding: 18,
                textAlign: 'center',
                color: 'var(--muted)',
                background: 'var(--surface)',
                borderRadius: 10,
                border: '1px dashed var(--border)',
              }}
            >
              No exports queued yet. Choose a format above to render locally.
            </div>
          ) : (
            jobs.map((j) => {
              const statusPillClass =
                j.status === 'completed'
                  ? 'gs-pill-ok'
                  : j.status === 'failed' || j.status === 'cancelled' || j.status === 'interrupted'
                    ? 'gs-pill-danger'
                    : 'gs-pill-accent';
              return (
                <div
                  key={j.jobId}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{j.projectId}</span>
                      <span className={`gs-pill ${statusPillClass}`}>{j.status}</span>
                    </div>
                    <div className="gs-mono" style={{ color: 'var(--muted)' }}>
                      {j.profile} · rev {j.revision} · {j.progress}% · ETA {j.eta}
                      {j.error ? ` · ${j.error}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    {j.status === 'queued' || j.status === 'rendering' || j.status === 'preparing' ? (
                      <button
                        type="button"
                        className="gs-btn gs-btn-danger"
                        onClick={async () => {
                          await fetch(`/api/render-queue/${encodeURIComponent(j.jobId)}/cancel`, {
                            method: 'POST',
                          });
                          await loadJobs();
                        }}
                      >
                        Cancel
                      </button>
                    ) : null}
                    {j.status === 'failed' || j.status === 'cancelled' || j.status === 'interrupted' ? (
                      <button
                        type="button"
                        className="gs-btn"
                        onClick={async () => {
                          await fetch(`/api/render-queue/${encodeURIComponent(j.jobId)}/retry`, {
                            method: 'POST',
                          });
                          await loadJobs();
                        }}
                      >
                        Retry
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
