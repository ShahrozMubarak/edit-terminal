import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../theme/brand';

export type CityMarkerVariant = 'capital' | 'port' | 'chokepoint' | 'strategic';

export interface CityMarkerProps {
  x: number;
  y: number;
  variant?: CityMarkerVariant;
  startFrame?: number;
  zoom?: number;
  color?: string;
}

/**
 * Deterministic location indicator with variant shapes and concentric pulse rings.
 */
export const CityMarker: React.FC<CityMarkerProps> = ({
  x,
  y,
  variant = 'port',
  startFrame = 0,
  zoom = 1,
  color,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - startFrame;
  if (localFrame < 0) return null;

  const uiScale = 1 / Math.pow(Math.max(1, zoom), 0.78);
  const entrance = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 180, mass: 0.8 },
  });

  const resolvedColor =
    color ??
    (variant === 'chokepoint'
      ? BRAND.colors.conflictAccent
      : variant === 'strategic'
        ? BRAND.colors.primaryText
        : BRAND.colors.goldAccent);

  const pulseA = (localFrame % 48) / 48;
  const pulseB = ((localFrame + 24) % 48) / 48;

  const rA = interpolate(pulseA, [0, 1], [4, 20]);
  const opA = interpolate(pulseA, [0, 1], [0.75, 0]);
  const rB = interpolate(pulseB, [0, 1], [4, 20]);
  const opB = interpolate(pulseB, [0, 1], [0.55, 0]);

  return (
    <g transform={`translate(${x}, ${y}) scale(${uiScale * entrance})`}>
      {/* Concentric Pulse Rings */}
      {(variant === 'chokepoint' || variant === 'strategic') ? (
        <>
          <circle
            cx={0}
            cy={0}
            r={rA}
            fill="none"
            stroke={resolvedColor}
            strokeWidth={1.6}
            opacity={opA}
          />
          <circle
            cx={0}
            cy={0}
            r={rB}
            fill="none"
            stroke={resolvedColor}
            strokeWidth={1.2}
            opacity={opB}
          />
        </>
      ) : (
        <circle
          cx={0}
          cy={0}
          r={rA * 0.75}
          fill="none"
          stroke={resolvedColor}
          strokeWidth={1.2}
          opacity={opA * 0.65}
        />
      )}

      {/* Chokepoint Crosshair Ticks */}
      {variant === 'chokepoint' ? (
        <g stroke={resolvedColor} strokeWidth={1.4} strokeOpacity={0.85}>
          <line x1={-10} y1={0} x2={-6} y2={0} />
          <line x1={6} y1={0} x2={10} y2={0} />
          <line x1={0} y1={-10} x2={0} y2={-6} />
          <line x1={0} y1={6} x2={0} y2={10} />
        </g>
      ) : null}

      {/* Core Marker Shape */}
      {variant === 'capital' ? (
        <rect
          x={-4.2}
          y={-4.2}
          width={8.4}
          height={8.4}
          transform="rotate(45)"
          fill={resolvedColor}
          stroke={BRAND.colors.background}
          strokeWidth={1.6}
        />
      ) : (
        <circle
          cx={0}
          cy={0}
          r={variant === 'chokepoint' ? 4.8 : 4.2}
          fill={resolvedColor}
          stroke={BRAND.colors.background}
          strokeWidth={1.6}
        />
      )}
    </g>
  );
};
