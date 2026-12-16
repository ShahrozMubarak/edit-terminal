import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  clampSafePan,
  type ArchivalGrade,
  type ArchivalLayer,
} from '../../archival/archivalSchema';
import { BRAND } from '../../theme/brand';
import { ArchivalGradeOverlay, ArchivalImage } from './ArchivalImage';

export interface CutoutLayerStackProps {
  layers: ArchivalLayer[];
  cameraPanX?: number;
  cameraPanY?: number;
  sceneGrade?: ArchivalGrade;
  backgroundColor?: string;
}

function evaluateEntrance(
  layer: ArchivalLayer,
  frame: number
): { opacity: number; dx: number; dy: number; scaleMul: number; rotOffset: number } {
  if (layer.entrance === 'none') {
    return { opacity: 1, dx: 0, dy: 0, scaleMul: 1, rotOffset: 0 };
  }

  const p = interpolate(
    frame,
    [layer.entranceStartFrame, layer.entranceStartFrame + layer.entranceDurationFrames],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: BRAND.easing.editorialSettle,
    }
  );

  switch (layer.entrance) {
    case 'slide-up':
      return { opacity: p, dx: 0, dy: interpolate(p, [0, 1], [72, 0]), scaleMul: 1, rotOffset: 0 };
    case 'slide-left':
      return { opacity: p, dx: interpolate(p, [0, 1], [110, 0]), dy: 0, scaleMul: 1, rotOffset: 0 };
    case 'slide-right':
      return { opacity: p, dx: interpolate(p, [0, 1], [-110, 0]), dy: 0, scaleMul: 1, rotOffset: 0 };
    case 'scale-pop':
      return {
        opacity: p,
        dx: 0,
        dy: interpolate(p, [0, 1], [16, 0]),
        scaleMul: interpolate(p, [0, 1], [0.88, 1]),
        rotOffset: 0,
      };
    case 'paper-drop':
      return {
        opacity: p,
        dx: 0,
        dy: interpolate(p, [0, 1], [-58, 0]),
        scaleMul: interpolate(p, [0, 1], [1.06, 1]),
        rotOffset: interpolate(p, [0, 1], [-3.2, 0]),
      };
    case 'fade':
    default:
      return { opacity: p, dx: 0, dy: 0, scaleMul: 1, rotOffset: 0 };
  }
}

export const CutoutLayerStack: React.FC<CutoutLayerStackProps> = ({
  layers,
  cameraPanX = 0,
  cameraPanY = 0,
  sceneGrade,
  backgroundColor,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const camProgress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [-0.5, 0.5],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: BRAND.easing.cameraGlide,
    }
  );

  const sorted = [...layers].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: backgroundColor ?? BRAND.colors.background,
        overflow: 'hidden',
      }}
    >
      {sorted.map((layer) => {
        const ent = evaluateEntrance(layer, frame);
        const px = cameraPanX * layer.parallaxDepth * camProgress;
        const py = cameraPanY * layer.parallaxDepth * camProgress;

        if (layer.fullBleed) {
          const kbScale = layer.kenBurns
            ? interpolate(
                frame,
                [0, Math.max(1, durationInFrames - 1)],
                [layer.kenBurns.startScale, layer.kenBurns.endScale],
                {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: BRAND.easing.cameraGlide,
                }
              )
            : Math.max(1.06, layer.transform.scale);
          const safe = clampSafePan(px, py, kbScale, width, height);

          return (
            <AbsoluteFill
              key={layer.id}
              style={{
                zIndex: layer.zIndex,
                opacity: layer.transform.opacity * ent.opacity,
                transform: `translate(${safe.x.toFixed(2)}px, ${safe.y.toFixed(2)}px) scale(${kbScale.toFixed(4)})`,
                transformOrigin: '50% 50%',
              }}
            >
              <ArchivalImage
                asset={layer.asset}
                crop={layer.crop}
                grade={layer.grade}
                mask={layer.mask}
                objectFit="cover"
              />
            </AbsoluteFill>
          );
        }

        const displayW = layer.displayWidth ?? layer.asset.width;
        const displayH = layer.displayHeight ?? layer.asset.height;
        const anchorX = layer.anchor?.x ?? 0.5;
        const anchorY = layer.anchor?.y ?? 0.5;
        const finalX = layer.transform.x + px + ent.dx;
        const finalY = layer.transform.y + py + ent.dy;
        const finalScale = layer.transform.scale * ent.scaleMul;
        const finalRot = layer.transform.rotationDeg + ent.rotOffset;

        return (
          <div
            key={layer.id}
            style={{
              position: 'absolute',
              left: finalX - displayW * anchorX,
              top: finalY - displayH * anchorY,
              width: displayW,
              height: displayH,
              zIndex: layer.zIndex,
              opacity: layer.transform.opacity * ent.opacity,
              transform: `scale(${finalScale.toFixed(4)}) rotate(${finalRot.toFixed(2)}deg)`,
              transformOrigin: `${(anchorX * 100).toFixed(1)}% ${(anchorY * 100).toFixed(1)}%`,
            }}
          >
            <ArchivalImage
              asset={layer.asset}
              width={displayW}
              height={displayH}
              objectFit="contain"
              crop={layer.crop}
              grade={layer.grade}
              cutoutStyle={layer.cutoutStyle}
              mask={layer.mask}
            />
          </div>
        );
      })}
      <ArchivalGradeOverlay grade={sceneGrade} />
    </AbsoluteFill>
  );
};

