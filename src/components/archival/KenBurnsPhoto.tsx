import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  clampSafePan,
  type ArchivalAsset,
  type ArchivalGrade,
  type KenBurnsSpec,
  type MaskSpec,
} from '../../archival/archivalSchema';
import { BRAND } from '../../theme/brand';
import { ArchivalGradeOverlay, ArchivalImage } from './ArchivalImage';

export interface KenBurnsPhotoProps {
  asset: ArchivalAsset;
  kenBurns?: KenBurnsSpec;
  grade?: ArchivalGrade;
  mask?: MaskSpec;
  crop?: { x: number; y: number; width: number; height: number };
}

export const KenBurnsPhoto: React.FC<KenBurnsPhotoProps> = ({
  asset,
  kenBurns,
  grade,
  mask,
  crop,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const kb: KenBurnsSpec = kenBurns ?? {
    startScale: 1.06,
    endScale: 1.18,
    startX: 16,
    endX: -24,
    startY: 8,
    endY: -14,
    easing: 'cubicInOut',
  };

  const easingFn =
    kb.easing === 'linear'
      ? Easing.linear
      : kb.easing === 'editorialOut'
        ? BRAND.easing.editorialSettle
        : BRAND.easing.cameraGlide;

  const progress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: easingFn,
    }
  );

  const scale = interpolate(progress, [0, 1], [kb.startScale, kb.endScale]);
  const rawX = interpolate(progress, [0, 1], [kb.startX, kb.endX]);
  const rawY = interpolate(progress, [0, 1], [kb.startY, kb.endY]);
  const safePan = clampSafePan(rawX, rawY, scale, width, height);

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: BRAND.colors.background }}>
      <AbsoluteFill
        style={{
          transform: `translate(${safePan.x.toFixed(2)}px, ${safePan.y.toFixed(2)}px) scale(${scale.toFixed(4)})`,
          transformOrigin: '50% 50%',
        }}
      >
        <ArchivalImage
          asset={asset}
          crop={crop}
          grade={grade}
          mask={mask}
          objectFit="cover"
        />
      </AbsoluteFill>
      <ArchivalGradeOverlay grade={grade} />
    </AbsoluteFill>
  );
};

