import React, { useMemo } from 'react';
import { getLength, getPointAtLength } from '@remotion/paths';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { sampleGeodesicRoute } from '../../geo/worldData';
import { BRAND } from '../../theme/brand';

export interface AnimatedVesselProps {
  kind: 'tanker' | 'lng';
  routeCoordinates: readonly [number, number][];
  projectLine: (coords: readonly [number, number][]) => string;
  startFrame: number;
  travelFrames: number;
  scale?: number;
  zoom?: number;
}

/**
 * Animated oil tanker or spherical-tank LNG carrier moving deterministically
 * along a projected geodesic corridor with wake trails.
 */
export const AnimatedVessel: React.FC<AnimatedVesselProps> = ({
  kind,
  routeCoordinates,
  projectLine,
  startFrame,
  travelFrames,
  scale = 1,
  zoom = 1,
}) => {
  const frame = useCurrentFrame();

  const { d, totalLength } = useMemo(() => {
    const sampled = sampleGeodesicRoute(routeCoordinates, 14);
    const pathStr = projectLine(sampled);
    const len = pathStr ? getLength(pathStr) : 1;
    return { d: pathStr, totalLength: Math.max(1, len) };
  }, [routeCoordinates, projectLine]);

  if (!d || frame < startFrame) return null;

  const progress = interpolate(
    frame,
    [startFrame, startFrame + travelFrames],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const lenAt = totalLength * progress;
  const pt = getPointAtLength(d, Math.min(totalLength, lenAt));
  const pBack = getPointAtLength(d, Math.max(0, lenAt - 4));
  const pFwd = getPointAtLength(d, Math.min(totalLength, lenAt + 4));
  if (!pt || !pBack || !pFwd) return null;

  const angleDeg = (Math.atan2(pFwd.y - pBack.y, pFwd.x - pBack.x) * 180) / Math.PI;
  const uiScale = (scale / Math.pow(Math.max(1, zoom), 0.72)) * 1.15;
  const fade = interpolate(progress, [0, 0.08, 0.92, 1], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const hullColor = kind === 'lng' ? '#E5B75B' : '#C85C5C';

  return (
    <g
      transform={`translate(${pt.x}, ${pt.y}) rotate(${angleDeg}) scale(${uiScale})`}
      opacity={fade}
    >
      {/* Subtle V-Wake */}
      <path
        d="M -14 0 L -34 -8 M -14 0 L -34 8"
        fill="none"
        stroke="rgba(241, 245, 249, 0.4)"
        strokeWidth={1.3}
        strokeLinecap="round"
      />

      {/* Hull */}
      <path
        d="M -16 -5.5 L 10 -5.5 L 18 0 L 10 5.5 L -16 5.5 Z"
        fill={hullColor}
        stroke={BRAND.colors.background}
        strokeWidth={1.3}
      />

      {/* Bridge Superstructure */}
      <rect x={-13} y={-4} width={5} height={8} rx={1} fill={BRAND.colors.primaryText} />

      {/* Deck Cargo Detail */}
      {kind === 'lng' ? (
        <>
          <circle cx={-3} cy={0} r={2.6} fill={BRAND.colors.primaryText} fillOpacity={0.92} />
          <circle cx={3.5} cy={0} r={2.6} fill={BRAND.colors.primaryText} fillOpacity={0.92} />
          <circle cx={9.5} cy={0} r={2.1} fill={BRAND.colors.primaryText} fillOpacity={0.92} />
        </>
      ) : (
        <>
          <rect x={-5} y={-3} width={15} height={6} rx={1} fill="#101F33" fillOpacity={0.75} />
          <line x1={-3} y1={0} x2={8} y2={0} stroke={BRAND.colors.primaryText} strokeWidth={1.1} />
        </>
      )}
    </g>
  );
};

export interface OilInfrastructureMarkerProps {
  x: number;
  y: number;
  kind: 'terminal' | 'lng' | 'rig' | 'pipeline';
  startFrame: number;
  accent?: 'gold' | 'conflict';
  zoom?: number;
}

/**
 * Clean geometric documentary icons for terminals, LNG facilities, rigs, and pipeline stations.
 */
export const OilInfrastructureMarker: React.FC<OilInfrastructureMarkerProps> = ({
  x,
  y,
  kind,
  startFrame,
  accent = 'gold',
  zoom = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - startFrame;
  if (localFrame < 0) return null;

  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 180, mass: 0.85 },
  });

  const uiScale = 1 / Math.pow(Math.max(1, zoom), 0.72);
  const accentHex =
    accent === 'conflict' ? BRAND.colors.conflictAccent : BRAND.colors.goldAccent;

  return (
    <g transform={`translate(${x}, ${y}) scale(${uiScale * pop})`}>
      <circle
        cx={0}
        cy={0}
        r={14}
        fill={BRAND.colors.secondaryBackground}
        fillOpacity={0.94}
        stroke={accentHex}
        strokeWidth={1.6}
      />

      {kind === 'terminal' ? (
        <g fill={accentHex}>
          <rect x={-7} y={-3} width={6} height={8} rx={1.5} />
          <rect x={1} y={-5} width={6} height={10} rx={1.5} />
        </g>
      ) : kind === 'lng' ? (
        <g fill={BRAND.colors.primaryText} stroke={accentHex} strokeWidth={1}>
          <circle cx={-4} cy={1} r={3.5} />
          <circle cx={4} cy={1} r={3.5} />
          <circle cx={0} cy={-4} r={3} />
        </g>
      ) : kind === 'rig' ? (
        <g stroke={accentHex} strokeWidth={1.6} fill="none" strokeLinecap="round">
          <line x1={-6} y1={5} x2={6} y2={5} />
          <line x1={-4} y1={5} x2={-4} y2={1} />
          <line x1={4} y1={5} x2={4} y2={1} />
          <polygon points="-3,1 0,-7 3,1" fill={accentHex} />
        </g>
      ) : (
        <g stroke={accentHex} strokeWidth={2} fill="none" strokeLinecap="round">
          <line x1={-7} y1={0} x2={7} y2={0} />
          <circle cx={0} cy={0} r={3.5} fill={BRAND.colors.background} />
        </g>
      )}
    </g>
  );
};
