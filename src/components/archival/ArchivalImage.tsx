import React, { useState } from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import type {
  ArchivalAsset,
  ArchivalGrade,
  MaskSpec,
} from '../../archival/archivalSchema';
import { BRAND } from '../../theme/brand';

export function resolveArchivalSrc(src: string): string {
  if (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('data:') ||
    src.startsWith('/')
  ) {
    return src;
  }
  return staticFile(src);
}

export function buildArchivalFilterCss(
  grade?: ArchivalGrade,
  cutoutStyle?: {
    outlineColor?: string;
    outlineWidth?: number;
    shadowBlur?: number;
    shadowOffsetY?: number;
    shadowOpacity?: number;
  }
): string {
  const parts: string[] = [];
  if (grade) {
    if (grade.sepia > 0) parts.push(`sepia(${grade.sepia.toFixed(3)})`);
    if (grade.contrast !== 1) parts.push(`contrast(${grade.contrast.toFixed(3)})`);
    if (grade.saturation !== 1) parts.push(`saturate(${grade.saturation.toFixed(3)})`);
  }
  if (cutoutStyle) {
    const ow = cutoutStyle.outlineWidth ?? 0;
    const oc = cutoutStyle.outlineColor ?? '#F1F5F9';
    if (ow > 0) {
      parts.push(`drop-shadow(${ow}px 0 0 ${oc})`);
      parts.push(`drop-shadow(${-ow}px 0 0 ${oc})`);
      parts.push(`drop-shadow(0 ${ow}px 0 ${oc})`);
      parts.push(`drop-shadow(0 ${-ow}px 0 ${oc})`);
    }
    if ((cutoutStyle.shadowOpacity ?? 0) > 0 && (cutoutStyle.shadowBlur ?? 0) > 0) {
      parts.push(
        `drop-shadow(0px ${cutoutStyle.shadowOffsetY ?? 14}px ${cutoutStyle.shadowBlur ?? 24}px rgba(4, 10, 20, ${cutoutStyle.shadowOpacity ?? 0.45}))`
      );
    }
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

export function buildMaskStyle(
  mask: MaskSpec | undefined,
  frame: number
): React.CSSProperties {
  if (!mask || mask.kind === 'none') return {};

  const rawProgress = interpolate(
    frame,
    [mask.startFrame, mask.startFrame + mask.durationFrames],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: BRAND.easing.editorialSettle,
    }
  );
  const progress = mask.reverse ? 1 - rawProgress : rawProgress;

  if (mask.kind === 'inset') {
    const insetRight = (1 - progress) * 100;
    return {
      clipPath: `inset(0% ${insetRight.toFixed(2)}% 0% 0%)`,
    };
  }

  if (mask.kind === 'radial') {
    const radius = progress * 115;
    const featherPct = mask.feather * 40;
    const inner = Math.max(0, radius - featherPct);
    const maskImage = `radial-gradient(circle at 50% 50%, black ${inner.toFixed(1)}%, transparent ${radius.toFixed(1)}%)`;
    return {
      WebkitMaskImage: maskImage,
      maskImage,
    };
  }

  // Linear gradient mask reveal
  const featherPct = Math.max(1, mask.feather * 100);
  const stop = progress * (100 + featherPct);
  const start = Math.max(0, stop - featherPct);
  const maskImage = `linear-gradient(${mask.angleDeg}deg, black ${start.toFixed(1)}%, transparent ${stop.toFixed(1)}%)`;
  return {
    WebkitMaskImage: maskImage,
    maskImage,
  };
}

export const ArchivalGradeOverlay: React.FC<{ grade?: ArchivalGrade }> = ({
  grade,
}) => {
  if (!grade) return null;
  const hasGrain = grade.grain > 0.005;
  const hasVignette = grade.vignette > 0.005;
  const hasPaper = grade.paperOverlay > 0.005;
  if (!hasGrain && !hasVignette && !hasPaper) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {hasPaper ? (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(244, 232, 206, 0.24), rgba(196, 174, 134, 0.14) 65%, rgba(120, 96, 62, 0.2) 100%)',
            mixBlendMode: 'multiply',
            opacity: grade.paperOverlay,
          }}
        />
      ) : null}
      {hasGrain ? (
        <AbsoluteFill
          style={{
            backgroundImage: `url(${staticFile('maps/v2/film-grain-tile.png')})`,
            backgroundRepeat: 'repeat',
            backgroundSize: '256px 256px',
            mixBlendMode: 'overlay',
            opacity: Math.min(0.45, grade.grain * 0.45),
          }}
        />
      ) : null}
      {hasVignette ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at center, rgba(8, 20, 35, 0) 46%, rgba(8, 20, 35, ${(0.72 * grade.vignette).toFixed(3)}) 100%)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export interface ArchivalImageProps {
  asset: ArchivalAsset;
  width?: number | string;
  height?: number | string;
  objectFit?: 'cover' | 'contain';
  crop?: { x: number; y: number; width: number; height: number };
  grade?: ArchivalGrade;
  cutoutStyle?: {
    outlineColor?: string;
    outlineWidth?: number;
    shadowBlur?: number;
    shadowOffsetY?: number;
    shadowOpacity?: number;
  };
  mask?: MaskSpec;
  style?: React.CSSProperties;
}

export const ArchivalImage: React.FC<ArchivalImageProps> = ({
  asset,
  width = '100%',
  height = '100%',
  objectFit = 'cover',
  crop,
  grade,
  cutoutStyle,
  mask,
  style,
}) => {
  const frame = useCurrentFrame();
  const [hasError, setHasError] = useState(false);

  const filterCss = buildArchivalFilterCss(grade, cutoutStyle);
  const maskCss = buildMaskStyle(mask, frame);

  const objectPosition = crop
    ? `${((crop.x + crop.width / 2) * 100).toFixed(1)}% ${((crop.y + crop.height / 2) * 100).toFixed(1)}%`
    : '50% 50%';

  if (hasError) {
    return (
      <div
        style={{
          width,
          height,
          backgroundColor: BRAND.colors.secondaryBackground,
          border: `2px dashed ${BRAND.colors.conflictAccent}`,
          borderRadius: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          color: BRAND.colors.primaryText,
          fontFamily: BRAND.fonts.mono,
          fontSize: 15,
          textAlign: 'center',
          ...style,
        }}
      >
        <div style={{ color: BRAND.colors.conflictAccent, fontWeight: 700, marginBottom: 8 }}>
          MISSING ARCHIVAL ASSET
        </div>
        <div>{asset.id}</div>
        <div style={{ color: BRAND.colors.mutedText, fontSize: 12, marginTop: 4 }}>
          {asset.src}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: objectFit === 'cover' ? 'hidden' : 'visible',
        ...maskCss,
        ...style,
      }}
    >
      <Img
        src={resolveArchivalSrc(asset.src)}
        onError={() => setHasError(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit,
          objectPosition,
          filter: filterCss,
          display: 'block',
        }}
      />
    </div>
  );
};

