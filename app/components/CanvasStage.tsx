import React, { useEffect, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { DocumentaryEpisode } from '../../src/compositions/DocumentaryEpisode';
import type { CanvasLayer, EpisodeManifest } from '../../src/schemas/episode';
import {
  formatTimecode,
  PREVIEW_QUALITY_SCALE,
  type PreviewQuality,
} from '../lib/workspaceLayout';
import { CanvasEditorOverlay, type CartoonActorHandle } from './CanvasEditorOverlay';
import {
  LayersIcon,
  MaximizeIcon,
  PauseIcon,
  PlayIcon,
  SafeFrameIcon,
  SidebarToggleIcon,
  SlidersIcon,
  StepBackIcon,
  StepForwardIcon,
} from './Icons';

export interface CanvasStageProps {
  playerRef: React.RefObject<PlayerRef | null>;
  manifest: EpisodeManifest;
  totalFrames: number;
  totalDurationSeconds: number;
  selectedSceneIdx: number;
  selectedSceneLabel?: string;
  drawerOpen: boolean;
  inspectorOpen: boolean;
  onToggleDrawer: () => void;
  onToggleInspector: () => void;
  previewQuality: PreviewQuality;
  onChangePreviewQuality: (q: PreviewQuality) => void;
  onSeekToFrame?: (frame: number) => void;
  onFrameChange?: (frame: number) => void;
  canvasLayers?: CanvasLayer[];
  cartoonActors?: CartoonActorHandle[];
  selectedLayerIds?: string[];
  onSelectLayerIds?: (ids: string[]) => void;
  onCommitLayers?: (nextLayers: CanvasLayer[]) => void;
  onCommitActorPos?: (actorIndex: number, x: number, y: number) => void;
}

type CanvasZoom = 'fit' | '0.5' | '1' | '1.5' | '2';

export const CanvasStage: React.FC<CanvasStageProps> = ({
  playerRef,
  manifest,
  totalFrames,
  totalDurationSeconds,
  selectedSceneIdx,
  selectedSceneLabel,
  drawerOpen,
  inspectorOpen,
  onToggleDrawer,
  onToggleInspector,
  previewQuality,
  onChangePreviewQuality,
  onSeekToFrame,
  onFrameChange,
  canvasLayers = [],
  cartoonActors = [],
  selectedLayerIds = [],
  onSelectLayerIds,
  onCommitLayers,
  onCommitActorPos,
}) => {
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [showSafeMargins, setShowSafeMargins] = useState(false);
  const [showGuides, setShowGuides] = useState(false);
  const [editCanvasMode, setEditCanvasMode] = useState(false);
  const [zoom, setZoom] = useState<CanvasZoom>('fit');
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragPanRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  const safeTotalFrames = Math.max(1, totalFrames);
  const fps = manifest.fps || 30;
  const zoomScale = zoom === 'fit' ? 1 : Number(zoom);

  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const onFrame = (e: { detail: { frame: number } }) => {
      setCurrentFrame(e.detail.frame);
      onFrameChange?.(e.detail.frame);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    p.addEventListener('frameupdate', onFrame);
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);
    return () => {
      p.removeEventListener('frameupdate', onFrame);
      p.removeEventListener('play', onPlay);
      p.removeEventListener('pause', onPause);
    };
  }, [playerRef, manifest.episodeId, onFrameChange]);

  const stepFrames = (delta: number) => {
    const p = playerRef.current;
    if (!p) return;
    const cur = p.getCurrentFrame?.() ?? currentFrame;
    const target = Math.max(0, Math.min(safeTotalFrames - 1, cur + delta));
    p.seekTo(target);
    setCurrentFrame(target);
    onFrameChange?.(target);
    onSeekToFrame?.(target);
  };

  const togglePlay = () => {
    playerRef.current?.toggle();
  };

  const toggleFullscreen = () => {
    const el = stageContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  };

  const qualitySpec = PREVIEW_QUALITY_SCALE[previewQuality];

  return (
    <div ref={stageContainerRef} className="gs-canvas-stage" data-preview-quality={previewQuality}>
      {/* Viewer Frame with Zoom/Pan + Alignment Guides */}
      <div
        className="gs-player-wrap"
        onPointerDown={(e) => {
          if (zoom === 'fit') return;
          if (e.target instanceof HTMLElement && e.target.closest('button, input')) return;
          dragPanRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            origX: pan.x,
            origY: pan.y,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragPanRef.current) return;
          setPan({
            x: dragPanRef.current.origX + (e.clientX - dragPanRef.current.startX),
            y: dragPanRef.current.origY + (e.clientY - dragPanRef.current.startY),
          });
        }}
        onPointerUp={(e) => {
          if (dragPanRef.current) {
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {
              // ignore
            }
            dragPanRef.current = null;
          }
        }}
        style={{ cursor: zoom === 'fit' ? 'default' : 'grab' }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomScale})`,
            transformOrigin: 'center center',
            transition: dragPanRef.current ? 'none' : 'transform 120ms var(--ease)',
            imageRendering: previewQuality === 'quarter' ? 'pixelated' : 'auto',
          }}
        >
          <Player
            ref={playerRef}
            component={DocumentaryEpisode}
            inputProps={{ manifest }}
            durationInFrames={safeTotalFrames}
            fps={fps}
            compositionWidth={manifest.width}
            compositionHeight={manifest.height}
            loop={isLooping}
            controls
            style={{ width: '100%', height: '100%' }}
          />
          {editCanvasMode && onCommitLayers && onSelectLayerIds ? (
            <CanvasEditorOverlay
              compWidth={manifest.width}
              compHeight={manifest.height}
              layers={canvasLayers}
              cartoonActors={cartoonActors}
              selectedLayerIds={selectedLayerIds}
              onSelectLayerIds={onSelectLayerIds}
              onCommitLayers={onCommitLayers}
              onCommitActorPos={onCommitActorPos}
            />
          ) : null}
        </div>

        {/* Rule-of-Thirds & Center Alignment Guides */}
        {showGuides ? (
          <div className="gs-guides-overlay" aria-hidden="true">
            <div className="gs-guide-v" style={{ left: '33.333%' }} />
            <div className="gs-guide-v" style={{ left: '66.666%' }} />
            <div className="gs-guide-h" style={{ top: '33.333%' }} />
            <div className="gs-guide-h" style={{ top: '66.666%' }} />
            <div className="gs-guide-crosshair" />
          </div>
        ) : null}

        {/* Broadcast Action (5%) & Title (10%) Safe Margins */}
        {showSafeMargins ? (
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <div
              style={{
                position: 'absolute',
                left: '4.17%',
                right: '4.17%',
                top: '5.93%',
                bottom: '5.93%',
                border: '1.5px dashed rgba(101, 120, 232, 0.9)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '8.33%',
                right: '8.33%',
                top: '10%',
                bottom: '10%',
                border: '1px dotted rgba(229, 183, 91, 0.85)',
              }}
            />
          </div>
        ) : null}
      </div>

      {/* Pro Transport, Frame Stepper, Timecode & Canvas Controls */}
      <div className="gs-stage-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {!drawerOpen ? (
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-sm"
              onClick={onToggleDrawer}
              title="Show left drawer"
            >
              <SidebarToggleIcon size={14} />
              <span>Panel</span>
            </button>
          ) : null}

          <div className="gs-transport-group" role="group" aria-label="Playback transport">
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={() => stepFrames(-1)}
              title="Step back 1 frame"
              aria-label="Step back 1 frame"
            >
              <StepBackIcon size={14} />
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={togglePlay}
              title={isPlaying ? 'Pause' : 'Play'}
              aria-label={isPlaying ? 'Pause playback' : 'Start playback'}
            >
              {isPlaying ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-icon"
              onClick={() => stepFrames(1)}
              title="Step forward 1 frame"
              aria-label="Step forward 1 frame"
            >
              <StepForwardIcon size={14} />
            </button>
          </div>

          <span className="gs-pill gs-mono" title="Current frame / total frames">
            {formatTimecode(currentFrame, fps)} · f{currentFrame}
          </span>

          <button
            type="button"
            className={`gs-btn gs-btn-sm ${isLooping ? 'gs-btn-accent' : 'gs-btn-ghost'}`}
            onClick={() => setIsLooping((v) => !v)}
            title="Toggle loop playback"
          >
            Loop
          </button>

          <button
            type="button"
            className={`gs-btn gs-btn-sm ${showSafeMargins ? 'gs-btn-accent' : 'gs-btn-ghost'}`}
            onClick={() => setShowSafeMargins((v) => !v)}
            title="Toggle broadcast safe frames"
          >
            <SafeFrameIcon size={14} />
            <span>Safe</span>
          </button>

          <button
            type="button"
            className={`gs-btn gs-btn-sm ${showGuides ? 'gs-btn-accent' : 'gs-btn-ghost'}`}
            onClick={() => setShowGuides((v) => !v)}
            title="Toggle rule-of-thirds alignment guides"
          >
            <LayersIcon size={14} />
            <span>Guides</span>
          </button>

          <button
            type="button"
            className={`gs-btn gs-btn-sm ${editCanvasMode ? 'gs-btn-accent' : 'gs-btn-ghost'}`}
            onClick={() => setEditCanvasMode((v) => !v)}
            title="Toggle direct canvas object handles (drag, resize, rotate)"
          >
            <span>Edit Canvas</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {selectedSceneLabel ? (
            <span className="gs-pill">
              Scene {selectedSceneIdx + 1} · {selectedSceneLabel}
            </span>
          ) : null}

          <select
            aria-label="Canvas zoom"
            className="gs-select gs-select-compact"
            value={zoom}
            onChange={(e) => {
              const next = e.target.value as CanvasZoom;
              setZoom(next);
              if (next === 'fit') setPan({ x: 0, y: 0 });
            }}
          >
            <option value="fit">Fit</option>
            <option value="0.5">50%</option>
            <option value="1">100%</option>
            <option value="1.5">150%</option>
            <option value="2">200%</option>
          </select>

          {zoom !== 'fit' || pan.x !== 0 || pan.y !== 0 ? (
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-sm"
              onClick={() => {
                setZoom('fit');
                setPan({ x: 0, y: 0 });
              }}
            >
              Reset
            </button>
          ) : null}

          <select
            aria-label="Preview quality"
            className="gs-select gs-select-compact"
            value={previewQuality}
            onChange={(e) => onChangePreviewQuality(e.target.value as PreviewQuality)}
            title="Preview quality scaling (never alters final export quality)"
          >
            <option value="full">Preview: Full</option>
            <option value="half">Preview: 1/2</option>
            <option value="quarter">Preview: 1/4</option>
          </select>

          <span className="gs-mono" style={{ color: 'var(--muted)' }}>
            {Math.round(manifest.width * qualitySpec.factor)}×
            {Math.round(manifest.height * qualitySpec.factor)} · {fps}fps ·{' '}
            {Math.round(totalDurationSeconds)}s
          </span>

          <button
            type="button"
            className="gs-btn gs-btn-ghost gs-btn-icon"
            onClick={toggleFullscreen}
            title="Toggle fullscreen stage"
            aria-label="Toggle fullscreen stage"
          >
            <MaximizeIcon size={14} />
          </button>

          {!inspectorOpen ? (
            <button
              type="button"
              className="gs-btn gs-btn-ghost gs-btn-sm"
              onClick={onToggleInspector}
              title="Show inspector"
            >
              <SlidersIcon size={14} />
              <span>Inspector</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
