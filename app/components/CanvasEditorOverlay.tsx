import React, { useRef, useState } from 'react';
import type { CanvasLayer } from '../../src/schemas/episode';
import {
  snapCanvasPosition,
  viewportToComposition,
  type SnapGuide,
} from '../lib/canvasMath';

export interface CartoonActorHandle {
  index: number;
  label: string;
  x: number;
  y: number;
}

export interface CanvasEditorOverlayProps {
  compWidth: number;
  compHeight: number;
  layers: CanvasLayer[];
  cartoonActors?: CartoonActorHandle[];
  selectedLayerIds: string[];
  onSelectLayerIds: (ids: string[]) => void;
  onCommitLayers: (nextLayers: CanvasLayer[]) => void;
  onCommitActorPos?: (actorIndex: number, x: number, y: number) => void;
}

type DragKind =
  | {
      mode: 'move-layer';
      layerId: string;
      startCompX: number;
      startCompY: number;
      origX: number;
      origY: number;
      w: number;
      h: number;
    }
  | {
      mode: 'resize-layer';
      layerId: string;
      startCompX: number;
      startCompY: number;
      origW: number;
      origH: number;
    }
  | {
      mode: 'rotate-layer';
      layerId: string;
      centerCompX: number;
      centerCompY: number;
    }
  | {
      mode: 'move-actor';
      actorIndex: number;
      startCompX: number;
      startCompY: number;
      origX: number;
      origY: number;
    };

export const CanvasEditorOverlay: React.FC<CanvasEditorOverlayProps> = ({
  compWidth,
  compHeight,
  layers,
  cartoonActors = [],
  selectedLayerIds,
  onSelectLayerIds,
  onCommitLayers,
  onCommitActorPos,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragKind | null>(null);
  const [draftLayers, setDraftLayers] = useState<CanvasLayer[] | null>(null);
  const [draftActor, setDraftActor] = useState<{ index: number; x: number; y: number } | null>(null);
  const [snapGuides, setSnapGuides] = useState<SnapGuide[]>([]);

  const renderedLayers = draftLayers ?? layers;
  const selectedSet = new Set(selectedLayerIds);

  const getCompPt = (e: React.PointerEvent) => {
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return viewportToComposition(e.clientX, e.clientY, rect, compWidth, compHeight);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const pt = getCompPt(e);

    if (drag.mode === 'move-layer') {
      const rawX = drag.origX + (pt.x - drag.startCompX);
      const rawY = drag.origY + (pt.y - drag.startCompY);
      const snapped = snapCanvasPosition(rawX, rawY, drag.w, drag.h, compWidth, compHeight, 16);
      setSnapGuides(snapped.guides);
      setDraftLayers(
        (draftLayers ?? layers).map((l) =>
          l.id === drag.layerId ? { ...l, x: snapped.x, y: snapped.y } : l
        )
      );
    } else if (drag.mode === 'resize-layer') {
      const nextW = Math.max(48, Math.round(drag.origW + (pt.x - drag.startCompX)));
      const nextH = Math.max(36, Math.round(drag.origH + (pt.y - drag.startCompY)));
      setDraftLayers(
        (draftLayers ?? layers).map((l) =>
          l.id === drag.layerId ? { ...l, width: nextW, height: nextH } : l
        )
      );
    } else if (drag.mode === 'rotate-layer') {
      const rad = Math.atan2(pt.y - drag.centerCompY, pt.x - drag.centerCompX);
      const deg = Math.round((rad * 180) / Math.PI + 90);
      setDraftLayers(
        (draftLayers ?? layers).map((l) =>
          l.id === drag.layerId ? { ...l, rotationDeg: deg } : l
        )
      );
    } else if (drag.mode === 'move-actor') {
      const nextX = Math.max(60, Math.min(compWidth - 60, Math.round(drag.origX + (pt.x - drag.startCompX))));
      const nextY = Math.max(120, Math.min(compHeight - 40, Math.round(drag.origY + (pt.y - drag.startCompY))));
      setDraftActor({ index: drag.actorIndex, x: nextX, y: nextY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
    dragRef.current = null;
    setSnapGuides([]);

    if (drag.mode === 'move-actor' && draftActor && onCommitActorPos) {
      const { index, x, y } = draftActor;
      setDraftActor(null);
      onCommitActorPos(index, x, y);
      return;
    }

    if (draftLayers) {
      const committed = draftLayers;
      setDraftLayers(null);
      onCommitLayers(committed);
    }
  };

  return (
    <div
      ref={overlayRef}
      className="gs-canvas-editor-overlay"
      aria-label="Direct canvas editor"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          onSelectLayerIds([]);
        }
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Active Snap Guide Lines */}
      {snapGuides.map((g, i) =>
        g.axis === 'x' ? (
          <div
            key={`gx-${i}`}
            className="gs-snap-line-v"
            style={{ left: `${(g.pos / compWidth) * 100}%` }}
          />
        ) : (
          <div
            key={`gy-${i}`}
            className="gs-snap-line-h"
            style={{ top: `${(g.pos / compHeight) * 100}%` }}
          />
        )
      )}

      {/* Draggable Cartoon Actors (when active scene is cartoon-scene) */}
      {cartoonActors.map((actor) => {
        const ax = draftActor?.index === actor.index ? draftActor.x : actor.x;
        const ay = draftActor?.index === actor.index ? draftActor.y : actor.y;
        const boxW = 160;
        const boxH = 260;
        return (
          <div
            key={`actor-${actor.index}`}
            title={`Drag actor: ${actor.label} (${ax}, ${ay})`}
            className="gs-canvas-box actor"
            style={{
              left: `${((ax - boxW / 2) / compWidth) * 100}%`,
              top: `${((ay - boxH / 2) / compHeight) * 100}%`,
              width: `${(boxW / compWidth) * 100}%`,
              height: `${(boxH / compHeight) * 100}%`,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              overlayRef.current?.setPointerCapture(e.pointerId);
              const pt = getCompPt(e);
              dragRef.current = {
                mode: 'move-actor',
                actorIndex: actor.index,
                startCompX: pt.x,
                startCompY: pt.y,
                origX: actor.x,
                origY: actor.y,
              };
            }}
          >
            <span className="gs-canvas-box-tag">
              Actor: {actor.label} ({Math.round(ax)}, {Math.round(ay)})
            </span>
          </div>
        );
      })}

      {/* Selectable, Draggable, Resizable, Rotatable Canvas Layers */}
      {renderedLayers
        .filter((l) => l.visible !== false)
        .map((layer) => {
          const isSelected = selectedSet.has(layer.id);
          return (
            <div
              key={layer.id}
              data-layer-id={layer.id}
              className={`gs-canvas-box ${isSelected ? 'selected' : ''}`}
              style={{
                left: `${(layer.x / compWidth) * 100}%`,
                top: `${(layer.y / compHeight) * 100}%`,
                width: `${(layer.width / compWidth) * 100}%`,
                height: `${(layer.height / compHeight) * 100}%`,
                transformOrigin: `${Math.round((layer.anchorX ?? 0.5) * 100)}% ${Math.round(
                  (layer.anchorY ?? 0.5) * 100
                )}%`,
                transform: `rotate(${layer.rotationDeg ?? 0}deg)`,
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (e.shiftKey || e.metaKey || e.ctrlKey) {
                  const next = selectedSet.has(layer.id)
                    ? selectedLayerIds.filter((id) => id !== layer.id)
                    : [...selectedLayerIds, layer.id];
                  onSelectLayerIds(next);
                  return;
                }
                onSelectLayerIds([layer.id]);
                if (layer.locked) return;
                overlayRef.current?.setPointerCapture(e.pointerId);
                const pt = getCompPt(e);
                dragRef.current = {
                  mode: 'move-layer',
                  layerId: layer.id,
                  startCompX: pt.x,
                  startCompY: pt.y,
                  origX: layer.x,
                  origY: layer.y,
                  w: layer.width,
                  h: layer.height,
                };
              }}
            >
              <span className="gs-canvas-box-tag">{layer.label}</span>

              {isSelected && !layer.locked ? (
                <>
                  {/* Anchor Point Crosshair */}
                  <div
                    className="gs-canvas-anchor"
                    style={{
                      left: `${Math.round((layer.anchorX ?? 0.5) * 100)}%`,
                      top: `${Math.round((layer.anchorY ?? 0.5) * 100)}%`,
                    }}
                    title="Anchor point"
                  />

                  {/* Top Rotation Handle */}
                  <div
                    className="gs-canvas-rotate-handle"
                    title="Drag to rotate"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      overlayRef.current?.setPointerCapture(e.pointerId);
                      dragRef.current = {
                        mode: 'rotate-layer',
                        layerId: layer.id,
                        centerCompX: layer.x + layer.width * (layer.anchorX ?? 0.5),
                        centerCompY: layer.y + layer.height * (layer.anchorY ?? 0.5),
                      };
                    }}
                  />

                  {/* Bottom-Right Resize Handle */}
                  <div
                    className="gs-canvas-resize-handle"
                    title="Drag to resize"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      overlayRef.current?.setPointerCapture(e.pointerId);
                      const pt = getCompPt(e);
                      dragRef.current = {
                        mode: 'resize-layer',
                        layerId: layer.id,
                        startCompX: pt.x,
                        startCompY: pt.y,
                        origW: layer.width,
                        origH: layer.height,
                      };
                    }}
                  />
                </>
              ) : null}
            </div>
          );
        })}
    </div>
  );
};
