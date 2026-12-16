import React, { useCallback, useEffect, useState } from 'react';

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
  scenes: Array<{
    id: string;
    label: string;
    sceneType: string;
    durationSeconds: number;
    audioClipPath?: string;
    transitionOut?: { type: string; durationInFrames: number };
  }>;
  sceneStarts: number[];
  captions: Array<{ id: string; startSeconds: number; endSeconds: number; text: string }>;
  selectedSceneIdx: number;
  onSelectScene: (idx: number) => void;
}> = ({
  fps,
  totalDurationSeconds,
  scenes,
  sceneStarts,
  captions,
  selectedSceneIdx,
  onSelectScene,
}) => {
  const [pxPerSec, setPxPerSec] = useState(28);
  const totalWidth = Math.max(640, Math.round(totalDurationSeconds * pxPerSec));

  // Detect caption overlaps
  const captionOverlaps: string[] = [];
  for (let i = 1; i < captions.length; i++) {
    if (captions[i].startSeconds < captions[i - 1].endSeconds) {
      captionOverlaps.push(`${captions[i - 1].id} overlaps ${captions[i].id}`);
    }
  }

  const rulerMarks: number[] = [];
  const stepSec = pxPerSec >= 30 ? 2 : 5;
  for (let s = 0; s <= Math.ceil(totalDurationSeconds); s += stepSec) {
    rulerMarks.push(s);
  }

  return (
    <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="gs-label" style={{ margin: 0 }}>
          Multi-Track Timeline ({totalDurationSeconds}s · {fps} FPS)
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="gs-mono" style={{ color: 'var(--muted)' }}>
            Zoom
          </span>
          <input
            type="range"
            min={12}
            max={64}
            value={pxPerSec}
            onChange={(e) => setPxPerSec(Number(e.target.value))}
          />
        </div>
      </div>

      {captionOverlaps.length > 0 ? (
        <div className="gs-banner-error">
          Caption overlap warning: {captionOverlaps.join(', ')}
        </div>
      ) : null}

      <div style={{ overflowX: 'auto', background: 'var(--bg)', borderRadius: 6, padding: 10, border: '1px solid var(--border)' }}>
        <div style={{ width: totalWidth, position: 'relative' }}>
          {/* Ruler */}
          <div style={{ position: 'relative', height: 22, borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
            {rulerMarks.map((s) => (
              <div
                key={s}
                className="gs-mono"
                style={{
                  position: 'absolute',
                  left: s * pxPerSec,
                  top: 0,
                  color: 'var(--muted)',
                  fontSize: 10,
                }}
              >
                {s}s
              </div>
            ))}
          </div>

          {/* Video / Scene Track */}
          <div className="gs-mono" style={{ color: 'var(--muted)', marginBottom: 4 }}>
            VIDEO SCENES
          </div>
          <div style={{ position: 'relative', height: 44, marginBottom: 10 }}>
            {scenes.map((scene, idx) => {
              const startSec = (sceneStarts[idx] ?? 0) / fps;
              const widthPx = Math.max(40, scene.durationSeconds * pxPerSec);
              return (
                <button
                  key={scene.id}
                  onClick={() => onSelectScene(idx)}
                  style={{
                    position: 'absolute',
                    left: startSec * pxPerSec,
                    width: widthPx - 2,
                    height: 40,
                    background: idx === selectedSceneIdx ? 'rgba(229, 183, 91, 0.24)' : 'var(--surface)',
                    border: `1px solid ${idx === selectedSceneIdx ? 'var(--gold)' : 'var(--border)'}`,
                    borderRadius: 4,
                    color: 'var(--text)',
                    textAlign: 'left',
                    padding: '4px 8px',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    cursor: 'pointer',
                    fontSize: 11,
                  }}
                >
                  <strong>{scene.label}</strong> ({scene.durationSeconds}s)
                </button>
              );
            })}
          </div>

          {/* Audio Track */}
          <div className="gs-mono" style={{ color: 'var(--muted)', marginBottom: 4 }}>
            AUDIO / VOICEOVER TRACK
          </div>
          <div style={{ position: 'relative', height: 28, marginBottom: 10 }}>
            {scenes.map((scene, idx) => {
              if (!scene.audioClipPath) return null;
              const startSec = (sceneStarts[idx] ?? 0) / fps;
              return (
                <div
                  key={`aud-${scene.id}`}
                  className="gs-mono"
                  style={{
                    position: 'absolute',
                    left: startSec * pxPerSec,
                    width: Math.max(30, scene.durationSeconds * pxPerSec - 4),
                    height: 24,
                    background: 'rgba(56, 189, 248, 0.18)',
                    border: '1px solid rgba(56, 189, 248, 0.45)',
                    borderRadius: 4,
                    padding: '3px 6px',
                    fontSize: 10,
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                  }}
                >
                  VO: {scene.id}
                </div>
              );
            })}
          </div>

          {/* Captions Track */}
          <div className="gs-mono" style={{ color: 'var(--muted)', marginBottom: 4 }}>
            CAPTIONS ({captions.length} cues)
          </div>
          <div style={{ position: 'relative', height: 26 }}>
            {captions.map((cue) => (
              <div
                key={cue.id}
                className="gs-mono"
                title={cue.text}
                style={{
                  position: 'absolute',
                  left: cue.startSeconds * pxPerSec,
                  width: Math.max(24, (cue.endSeconds - cue.startSeconds) * pxPerSec),
                  height: 22,
                  background: 'rgba(229, 183, 91, 0.16)',
                  border: '1px solid rgba(229, 183, 91, 0.45)',
                  borderRadius: 3,
                  padding: '2px 5px',
                  fontSize: 10,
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
}> = ({ projectId, selectedSceneId }) => {
  const [jobs, setJobs] = useState<RenderJob[]>([]);
  const [profile, setProfile] = useState<'still' | 'scene-720p' | '720p' | '1080p'>('still');
  const [msg, setMsg] = useState<string | null>(null);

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
      setMsg(`Queued ${data.job.jobId} (${profile}, immutable snapshot rev ${data.job.revision}).`);
      await loadJobs();
    } else {
      setMsg(data.error ?? 'Failed to queue job.');
    }
  };

  return (
    <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <span className="gs-label" style={{ margin: 0 }}>
          Local Render Queue (Sequential · Immutable Snapshots)
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          <select
            className="gs-select"
            style={{ width: 170 }}
            value={profile}
            onChange={(e) => setProfile(e.target.value as any)}
          >
            <option value="still">Keyframe Still (PNG)</option>
            <option value="scene-720p">Selected Scene (720p)</option>
            <option value="720p">Full Review (720p)</option>
            <option value="1080p">Final Master (1080p)</option>
          </select>
          <button className="gs-btn gs-btn-primary" onClick={submit}>
            Queue Export
          </button>
          <button className="gs-btn" onClick={loadJobs}>
            Refresh
          </button>
        </div>
      </div>

      {msg ? <div className="gs-banner-ok">{msg}</div> : null}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 240, overflowY: 'auto' }}>
        {jobs.length === 0 ? (
          <div className="gs-mono" style={{ color: 'var(--muted)' }}>
            No render jobs queued yet.
          </div>
        ) : (
          jobs.map((j) => (
            <div
              key={j.jobId}
              style={{
                padding: '8px 10px',
                borderRadius: 6,
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div>
                <div className="gs-mono" style={{ fontWeight: 700 }}>
                  {j.jobId} · {j.projectId} ({j.profile}, rev {j.revision})
                </div>
                <div className="gs-mono" style={{ color: 'var(--muted)' }}>
                  status={j.status} · {j.progress}% · ETA: {j.eta}
                  {j.error ? ` · ${j.error}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {j.status === 'queued' || j.status === 'rendering' || j.status === 'preparing' ? (
                  <button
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
                    className="gs-btn"
                    onClick={async () => {
                      await fetch(`/api/render-queue/${encodeURIComponent(j.jobId)}/retry`, {
                        method: 'POST',
                      });
                      await loadJobs();
                    }}
                  >
                    Retry Snapshot
                  </button>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

