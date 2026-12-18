import {FlowCursors} from './Flow';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  framesToSeconds,
  getSceneTrackCategory,
  secondsToFrames,
  snapFrame,
  type TimelineMarker,
  type TimelineRange,
} from '../lib/timelineOps';
import { LockIcon, RefreshIcon } from './Icons';
import { EmptyState, ProgressBar } from './ui/Primitives';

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

type TrackId = 'v1' | 'g1' | 't1' | 'a1' | 'a2';

interface TrackState {
  locked: boolean;
  muted: boolean;
}

const DEFAULT_TRACK_STATES: Record<TrackId, TrackState> = {
  v1: { locked: false, muted: false },
  g1: { locked: false, muted: false },
  t1: { locked: false, muted: false },
  a1: { locked: false, muted: false },
  a2: { locked: false, muted: false },
};

const CATEGORY_CLIP_ACCENT: Record<string, string> = {
  map: '#38BDF8',
  earth: '#818CF8',
  cartoon: '#F59E0B',
  graphics: '#6578E8',
  archival: '#EC4899',
};

// Module-level waveform peak & in-flight promise cache per project + clip path
const waveformCache = new Map<string, number[]>();
const waveformPending = new Map<string, Promise<number[] | null>>();

export const TimelinePanel: React.FC<{
  flow?: boolean;
  projectId?: string;
  fps: number;
  totalDurationSeconds: number;
  totalFrames?: number;
  currentFrame?: number;
  pxPerSec: number;
  snapEnabled?: boolean;
  scenes: Array<{
    id: string;
    label: string;
    sceneType: string;
    durationSeconds: number;
    locked?: boolean;
    audioClipPath?: string;
    sfxPath?: string;
    cartoon?: { actors?: unknown[] };
    overlays?: { title?: string };
    transitionOut?: { type: string; durationInFrames: number };
  }>;
  sceneStarts: number[];
  captions: Array<{ id: string; startSeconds: number; endSeconds: number; text: string }>;
  musicTrackPath?: string;
  selectedSceneIdx: number;
  selectedIndices?: number[];
  markers?: TimelineMarker[];
  range?: TimelineRange;
  onSelectScene: (idx: number, opts?: { multi?: boolean; range?: boolean }) => void;
  onSeekFrame?: (frame: number) => void;
  onReorderScenes?: (fromIdx: number, toIdx: number) => void;
  onTrimScene?: (sceneIdx: number, nextFrames: number) => void;
}> = ({
  flow,
  projectId,
  fps,
  totalDurationSeconds,
  totalFrames,
  currentFrame,
  pxPerSec,
  snapEnabled = true,
  scenes,
  sceneStarts,
  captions,
  musicTrackPath,
  selectedSceneIdx,
  selectedIndices,
  markers = [],
  range = { inFrame: null, outFrame: null },
  onSelectScene,
  onSeekFrame,
  onReorderScenes,
  onTrimScene,
}) => {
  const safeFps = Math.max(1, fps || 30);
  const totalWidth = Math.max(760, Math.round(totalDurationSeconds * pxPerSec) + 64);
  const [trackStates, setTrackStates] = useState<Record<TrackId, TrackState>>(DEFAULT_TRACK_STATES);
  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [trimPreview, setTrimPreview] = useState<{ idx: number; frames: number } | null>(null);
  const trimRef = useRef<{ idx: number; startX: number; origFrames: number; curFrames: number } | null>(
    null
  );
  const [waveforms, setWaveforms] = useState<Record<string, number[]>>({});

  const selectedSet = useMemo(
    () => new Set(selectedIndices && selectedIndices.length > 0 ? selectedIndices : [selectedSceneIdx]),
    [selectedIndices, selectedSceneIdx]
  );

  const clipPathKey = useMemo(
    () =>
      Array.from(
        new Set(scenes.map((s) => s.audioClipPath).filter((p): p is string => Boolean(p)))
      ).join('|'),
    [scenes]
  );

  // Fetch and deduplicate real FFmpeg waveform peaks for A1 audio clips
  useEffect(() => {
    if (!projectId || !clipPathKey) return;
    let cancelled = false;
    const clipPaths = clipPathKey.split('|').filter(Boolean);
    for (const clipPath of clipPaths) {
      const cacheKey = `${projectId}::${clipPath}`;
      if (waveformCache.has(cacheKey)) {
        const cached = waveformCache.get(cacheKey)!;
        setWaveforms((prev) => (prev[clipPath] ? prev : { ...prev, [clipPath]: cached }));
        continue;
      }
      let req = waveformPending.get(cacheKey);
      if (!req) {
        req = fetch(
          `/api/projects/${encodeURIComponent(projectId)}/waveform?path=${encodeURIComponent(clipPath)}`
        )
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            const peaks = Array.isArray(data?.peaks) ? (data.peaks as number[]) : null;
            if (peaks) waveformCache.set(cacheKey, peaks);
            return peaks;
          })
          .catch(() => null)
          .finally(() => {
            waveformPending.delete(cacheKey);
          });
        waveformPending.set(cacheKey, req);
      }
      req.then((peaks) => {
        if (!cancelled && peaks) {
          setWaveforms((prev) => (prev[clipPath] ? prev : { ...prev, [clipPath]: peaks }));
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [projectId, clipPathKey]);

  // Snap targets: scene starts, scene ends, markers, and In/Out points
  const snapTargets = useMemo(() => {
    const pts: number[] = [0];
    scenes.forEach((scene, idx) => {
      const st = sceneStarts[idx] ?? 0;
      pts.push(st, st + secondsToFrames(scene.durationSeconds, safeFps));
    });
    markers.forEach((m) => pts.push(m.frame));
    if (range.inFrame !== null) pts.push(range.inFrame);
    if (range.outFrame !== null) pts.push(range.outFrame);
    return pts;
  }, [scenes, sceneStarts, safeFps, markers, range]);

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

  const activeFrame =
    typeof currentFrame === 'number' ? currentFrame : (sceneStarts[selectedSceneIdx] ?? 0);
  const playheadX = (activeFrame / safeFps) * pxPerSec;

  const viewport=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=viewport.current;
    if(!flow||!el||!el.clientWidth)return;
    if(playheadX<el.scrollLeft||playheadX>el.scrollLeft+el.clientWidth-105)
      el.scrollLeft=Math.max(0,playheadX-el.clientWidth*.3);
  },[flow,playheadX]);

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onSeekFrame) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.max(0, e.clientX - rect.left);
    const sec = Math.min(totalDurationSeconds, clickX / pxPerSec);
    const rawFrame = Math.min(
      Math.max(0, (totalFrames ?? Math.round(totalDurationSeconds * safeFps)) - 1),
      Math.round(sec * safeFps)
    );
    const target = snapEnabled ? snapFrame(rawFrame, snapTargets, 6) : rawFrame;
    onSeekFrame(target);
  };

  const toggleTrackProp = (track: TrackId, key: 'locked' | 'muted') => {
    setTrackStates((prev) => ({
      ...prev,
      [track]: { ...prev[track], [key]: !prev[track][key] },
    }));
  };

  const renderTrackHeader = (
    id: TrackId,
    label: string,
    dotColor: string,
    height: number
  ) => {
    const st = trackStates[id];
    return (
      <div className="gs-track-label" style={{ height }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: 99,
              background: dotColor,
              flexShrink: 0,
            }}
          />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {label}
          </span>
        </div>
        <div className="gs-track-controls">
          <button
            type="button"
            className={`gs-track-mini-btn ${st.locked ? 'active' : ''}`}
            onClick={() => toggleTrackProp(id, 'locked')}
            title={st.locked ? `Unlock ${label}` : `Lock ${label}`}
            aria-label={st.locked ? `Unlock ${label}` : `Lock ${label}`}
          >
            L
          </button>
          <button
            type="button"
            className={`gs-track-mini-btn ${st.muted ? 'active' : ''}`}
            onClick={() => toggleTrackProp(id, 'muted')}
            title={st.muted ? `Show/unmute ${label}` : `Hide/mute ${label}`}
            aria-label={st.muted ? `Show/unmute ${label}` : `Hide/mute ${label}`}
          >
            M
          </button>
        </div>
      </div>
    );
  };

  const inX = range.inFrame !== null ? (range.inFrame / safeFps) * pxPerSec : null;
  const outX = range.outFrame !== null ? (range.outFrame / safeFps) * pxPerSec : null;
  const rangeLeft =
    inX !== null && outX !== null ? Math.min(inX, outX) : inX !== null ? inX : null;
  const rangeWidth =
    inX !== null && outX !== null ? Math.max(4, Math.abs(outX - inX)) : null;

  return (
    <div className="gs-timeline-body">
      {/* Left Fixed Multi-Track Headers */}
      <div className="gs-timeline-labels">
        {renderTrackHeader('v1', 'V1 Scenes', 'var(--accent)', 44)}
        {renderTrackHeader('g1', 'G1 Layers', '#818CF8', 26)}
        {renderTrackHeader('t1', 'T1 Subtitles', 'var(--track-caption-ink)', 26)}
        {renderTrackHeader('a1', 'A1 Voice', 'var(--track-audio-ink)', 34)}
        {renderTrackHeader('a2', 'A2 Music', '#38BDF8', 24)}
      </div>

      {/* Right Scrollable Multi-Track Canvas */}
      <div ref={viewport} className="gs-timeline-scroll">
        {captionOverlaps.length > 0 ? (
          <div className="gs-banner-error" style={{ margin: '6px 0' }}>
            Caption overlap: {captionOverlaps.join(', ')}
          </div>
        ) : null}

        <div style={{ width: totalWidth, position: 'relative', minHeight: 196 }}>
          {flow && <FlowCursors x={playheadX} seconds={activeFrame/safeFps} scale={pxPerSec} end={totalDurationSeconds*pxPerSec}/>}
          {/* In / Out Selection Band */}
          {rangeLeft !== null && rangeWidth !== null ? (
            <div
              aria-label="In/Out range highlight"
              style={{
                position: 'absolute',
                left: rangeLeft,
                width: rangeWidth,
                top: 0,
                bottom: 4,
                background: 'rgba(101, 120, 232, 0.14)',
                borderLeft: '1.5px solid var(--accent)',
                borderRight: '1.5px solid var(--accent)',
                pointerEvents: 'none',
                zIndex: 1,
              }}
            />
          ) : null}

          {/* Interactive Time Ruler + Marker & Chapter Pins */}
          <div
            onClick={handleRulerClick}
            title="Click ruler to scrub playhead (auto-snaps to clip edges & markers)"
            style={{
              position: 'relative',
              height: 24,
              borderBottom: '1px solid var(--border)',
              marginBottom: 6,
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

            {markers.map((marker) => (
              <button
                key={marker.id}
                type="button"
                className={`gs-marker-pin ${marker.kind}`}
                style={{ left: (marker.frame / safeFps) * pxPerSec }}
                title={`${marker.kind === 'chapter' ? 'Chapter' : 'Marker'}: ${marker.label} (f${marker.frame})`}
                onClick={(ev) => {
                  ev.stopPropagation();
                  onSeekFrame?.(marker.frame);
                }}
              />
            ))}
          </div>

          {/* Live Playhead Line */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: playheadX,
              top: 2,
              bottom: 4,
              width: 2,
              background: 'var(--accent)',
              zIndex: 5,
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

          {/* V1 — Scenes Track (Drag Reorder, Trim Handle, Multi-Select, Transition Badge) */}
          <div
            style={{
              position: 'relative',
              height: 44,
              marginBottom: 5,
              opacity: trackStates.v1.muted ? 0.35 : 1,
            }}
          >
            {scenes.map((scene, idx) => {
              const startSec = (sceneStarts[idx] ?? 0) / safeFps;
              const effectiveDuration =
                trimPreview && trimPreview.idx === idx
                  ? framesToSeconds(trimPreview.frames, safeFps)
                  : scene.durationSeconds;
              const widthPx = Math.max(48, effectiveDuration * pxPerSec - 2);
              const active = selectedSet.has(idx);
              const category = getSceneTrackCategory(scene.sceneType);
              const catColor = CATEGORY_CLIP_ACCENT[category] ?? 'var(--accent)';
              const isLocked = trackStates.v1.locked || Boolean(scene.locked);
              const hasTransition =
                scene.transitionOut &&
                scene.transitionOut.type !== 'cut' &&
                scene.transitionOut.durationInFrames > 0;

              return (
                <div
                  key={scene.id}
                  draggable={!isLocked && Boolean(onReorderScenes)}
                  onDragStart={() => setDragFromIdx(idx)}
                  onDragOver={(ev) => {
                    if (dragFromIdx !== null && dragFromIdx !== idx && !trackStates.v1.locked) {
                      ev.preventDefault();
                      setDragOverIdx(idx);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragOverIdx === idx) setDragOverIdx(null);
                  }}
                  onDrop={(ev) => {
                    ev.preventDefault();
                    if (dragFromIdx !== null && dragFromIdx !== idx && onReorderScenes) {
                      onReorderScenes(dragFromIdx, idx);
                    }
                    setDragFromIdx(null);
                    setDragOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragFromIdx(null);
                    setDragOverIdx(null);
                  }}
                  onClick={(ev) =>
                    onSelectScene(idx, {
                      multi: ev.metaKey || ev.ctrlKey,
                      range: ev.shiftKey,
                    })
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      onSelectScene(idx);
                    }
                  }}
                  title={`${scene.label} (${effectiveDuration}s)`}
                  style={{
                    position: 'absolute',
                    left: startSec * pxPerSec,
                    width: widthPx,
                    height: 40,
                    background: active ? 'var(--track-video-active)' : 'var(--track-video-bg)',
                    border: `${active ? 1.5 : 1}px solid ${
                      dragOverIdx === idx
                        ? 'var(--warn-text)'
                        : active
                          ? 'var(--accent)'
                          : 'var(--track-video-border)'
                    }`,
                    borderLeft: `3.5px solid ${catColor}`,
                    borderRadius: 7,
                    color: 'var(--ink)',
                    textAlign: 'left',
                    padding: '4px 12px 4px 8px',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    cursor: isLocked ? 'pointer' : 'grab',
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
                      gap: 4,
                      flexShrink: 0,
                    }}
                  >
                    {hasTransition ? (
                      <span
                        style={{
                          padding: '1px 4px',
                          borderRadius: 4,
                          background: 'var(--accent-soft)',
                          color: 'var(--accent-text)',
                          fontSize: 9.5,
                        }}
                      >
                        {scene.transitionOut!.type} {scene.transitionOut!.durationInFrames}f
                      </span>
                    ) : null}
                    {scene.locked ? <LockIcon size={11} /> : null}
                    {effectiveDuration}s
                  </span>

                  {/* Right-Edge Integer Frame Trim Handle */}
                  {onTrimScene && !isLocked ? (
                    <div
                      className="gs-trim-handle"
                      title="Drag to trim clip duration"
                      onClick={(ev) => ev.stopPropagation()}
                      onPointerDown={(ev) => {
                        ev.stopPropagation();
                        ev.currentTarget.setPointerCapture(ev.pointerId);
                        const origFrames = secondsToFrames(scene.durationSeconds, safeFps);
                        trimRef.current = {
                          idx,
                          startX: ev.clientX,
                          origFrames,
                          curFrames: origFrames,
                        };
                        setTrimPreview({ idx, frames: origFrames });
                      }}
                      onPointerMove={(ev) => {
                        if (!trimRef.current) return;
                        const deltaPx = ev.clientX - trimRef.current.startX;
                        const deltaFrames = Math.round((deltaPx / pxPerSec) * safeFps);
                        const nextFrames = Math.max(
                          safeFps,
                          Math.min(120 * safeFps, trimRef.current.origFrames + deltaFrames)
                        );
                        trimRef.current.curFrames = nextFrames;
                        setTrimPreview({ idx: trimRef.current.idx, frames: nextFrames });
                      }}
                      onPointerUp={(ev) => {
                        if (!trimRef.current) return;
                        try {
                          ev.currentTarget.releasePointerCapture(ev.pointerId);
                        } catch {
                          // ignore
                        }
                        const { idx: targetIdx, origFrames, curFrames } = trimRef.current;
                        trimRef.current = null;
                        setTrimPreview(null);
                        if (curFrames !== origFrames) {
                          onTrimScene(targetIdx, curFrames);
                        }
                      }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* G1 — Overlay & Cartoon Layer Track */}
          <div
            style={{
              position: 'relative',
              height: 26,
              marginBottom: 4,
              opacity: trackStates.g1.muted ? 0.35 : 1,
            }}
          >
            {scenes.map((scene, idx) => {
              const startSec = (sceneStarts[idx] ?? 0) / safeFps;
              const actorCount = scene.cartoon?.actors?.length ?? 0;
              const labelText =
                actorCount > 0
                  ? `${actorCount} actor${actorCount > 1 ? 's' : ''} · ${scene.overlays?.title ?? scene.label}`
                  : scene.overlays?.title || scene.label;
              return (
                <div
                  key={`g1-${scene.id}`}
                  className="gs-mono"
                  title={labelText}
                  style={{
                    position: 'absolute',
                    left: startSec * pxPerSec,
                    width: Math.max(30, scene.durationSeconds * pxPerSec - 3),
                    height: 22,
                    background: 'var(--surface-elevated)',
                    border: '1px solid var(--border)',
                    color: 'var(--muted)',
                    borderRadius: 5,
                    padding: '2px 7px',
                    fontSize: 10,
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {labelText}
                </div>
              );
            })}
          </div>

          {/* T1 — Subtitles / Captions Track */}
          <div
            style={{
              position: 'relative',
              height: 26,
              marginBottom: 4,
              opacity: trackStates.t1.muted ? 0.35 : 1,
            }}
          >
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
                  background: 'var(--track-caption-bg)',
                  border: '1px solid var(--track-caption-border)',
                  color: 'var(--track-caption-ink)',
                  borderRadius: 5,
                  padding: '2px 7px',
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

          {/* A1 — Voiceover Track with Real FFmpeg Waveform SVG Bars */}
          <div
            style={{
              position: 'relative',
              height: 34,
              marginBottom: 4,
              opacity: trackStates.a1.muted ? 0.35 : 1,
            }}
          >
            {scenes.map((scene, idx) => {
              if (!scene.audioClipPath) return null;
              const startSec = (sceneStarts[idx] ?? 0) / safeFps;
              const widthPx = Math.max(36, scene.durationSeconds * pxPerSec - 4);
              const peaks = waveforms[scene.audioClipPath];
              return (
                <div
                  key={`aud-${scene.id}`}
                  className="gs-mono"
                  title={scene.audioClipPath}
                  style={{
                    position: 'absolute',
                    left: startSec * pxPerSec,
                    width: widthPx,
                    height: 30,
                    background: 'var(--track-audio-bg)',
                    border: '1px solid var(--track-audio-border)',
                    color: 'var(--track-audio-ink)',
                    borderRadius: 6,
                    padding: '2px 7px',
                    fontSize: 10,
                    fontWeight: 600,
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', zIndex: 1 }}>
                    VO · {scene.id}
                  </span>
                  {peaks && peaks.length > 0 ? (
                    <svg
                      aria-hidden="true"
                      width="100%"
                      height="22"
                      viewBox={`0 0 ${peaks.length * 3} 22`}
                      preserveAspectRatio="none"
                      style={{
                        position: 'absolute',
                        inset: '4px 4px',
                        opacity: 0.45,
                        pointerEvents: 'none',
                      }}
                    >
                      {peaks.map((pk, pIdx) => {
                        const h = Math.max(2, Math.round(pk * 20));
                        const y = Math.round((22 - h) / 2);
                        return (
                          <rect
                            key={pIdx}
                            x={pIdx * 3}
                            y={y}
                            width={1.8}
                            height={h}
                            rx={0.8}
                            fill="currentColor"
                          />
                        );
                      })}
                    </svg>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* A2 — Music Bed & Scene SFX Track */}
          <div
            style={{
              position: 'relative',
              height: 24,
              opacity: trackStates.a2.muted ? 0.35 : 1,
            }}
          >
            {musicTrackPath ? (
              <div
                className="gs-mono"
                title={`Music bed: ${musicTrackPath}`}
                style={{
                  position: 'absolute',
                  left: 0,
                  width: Math.max(48, totalDurationSeconds * pxPerSec - 2),
                  height: 20,
                  background: 'rgba(56, 189, 248, 0.14)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  color: '#7DD3FC',
                  borderRadius: 5,
                  padding: '2px 8px',
                  fontSize: 10,
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                }}
              >
                Music · {musicTrackPath}
              </div>
            ) : null}
            {scenes.map((scene, idx) => {
              if (!scene.sfxPath) return null;
              const startSec = (sceneStarts[idx] ?? 0) / safeFps;
              return (
                <div
                  key={`sfx-${scene.id}`}
                  className="gs-mono"
                  title={`SFX: ${scene.sfxPath}`}
                  style={{
                    position: 'absolute',
                    left: startSec * pxPerSec,
                    width: Math.max(32, Math.min(3, scene.durationSeconds) * pxPerSec),
                    height: 20,
                    background: 'rgba(245, 158, 11, 0.2)',
                    border: '1px solid rgba(245, 158, 11, 0.5)',
                    color: '#FCD34D',
                    borderRadius: 5,
                    padding: '2px 6px',
                    fontSize: 9.5,
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                  }}
                >
                  SFX · {scene.id}
                </div>
              );
            })}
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
        <div className="gs-banner-warn">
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
            <EmptyState
              title="No exports queued yet"
              hint="Choose a resolution or still preset above to render locally."
            />
          ) : (
            jobs.map((j) => {
              const statusPillClass =
                j.status === 'complete'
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
                    background: 'var(--surface-elevated)',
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
                    <div className="gs-mono" style={{ color: 'var(--muted)', marginBottom: 6 }}>
                      {j.profile} · rev {j.revision} · {j.progress}% · ETA {j.eta}
                      {j.error ? ` · ${j.error}` : ''}
                    </div>
                    <ProgressBar value={j.progress} label={`${j.projectId} ${j.profile} progress`} />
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
