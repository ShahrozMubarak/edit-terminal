import React, { useMemo } from 'react';
import { getLength, getPointAtLength } from '@remotion/paths';
import { interpolate, useCurrentFrame } from 'remotion';
import { sampleGeodesicRoute } from '../../geo/worldData';
import { BRAND } from '../../theme/brand';

export interface AnimatedTradeRouteProps {
  coordinates: readonly [number, number][];
  projectLine: (coords: readonly [number, number][]) => string;
  startFrame: number;
  drawFrames: number;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
  arrowCount?: number;
  showLeadMarker?: boolean;
  zoom?: number;
  stepsPerSegment?: number;
}

/**
 * Draws a curved geodesic trade route with progressive stroke reveal,
 * directional arrowheads aligned to curve tangents, and an optional lead marker.
 */
export const AnimatedTradeRoute: React.FC<AnimatedTradeRouteProps> = ({
  coordinates,
  projectLine,
  startFrame,
  drawFrames,
  color = BRAND.colors.goldAccent,
  strokeWidth = 3.2,
  dashed = false,
  arrowCount = 3,
  showLeadMarker = true,
  zoom = 1,
  stepsPerSegment = 18,
}) => {
  const frame = useCurrentFrame();
  const strokeScale = 1 / Math.sqrt(Math.max(1, zoom));
  const uiScale = 1 / Math.pow(Math.max(1, zoom), 0.78);

  const { d, totalLength } = useMemo(() => {
    const sampled = sampleGeodesicRoute(coordinates, stepsPerSegment);
    const pathStr = projectLine(sampled);
    const len = pathStr ? getLength(pathStr) : 0;
    return { d: pathStr, totalLength: Math.max(1, len) };
  }, [coordinates, projectLine, stepsPerSegment]);

  const progress = interpolate(
    frame,
    [startFrame, startFrame + drawFrames],
    [0, 1],
    {
      easing: BRAND.easing.routeDraw,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  if (!d || progress <= 0.005) return null;

  const currentLength = totalLength * progress;
  const leadPoint = getPointAtLength(d, Math.min(totalLength, currentLength));

  const arrows: Array<{ x: number; y: number; angleDeg: number }> = [];
  for (let i = 1; i <= arrowCount; i++) {
    const targetFrac = i / (arrowCount + 0.35);
    if (progress >= targetFrac) {
      const lenAt = Math.min(totalLength - 2, Math.max(2, totalLength * targetFrac));
      const p1 = getPointAtLength(d, Math.max(0, lenAt - 3));
      const p2 = getPointAtLength(d, Math.min(totalLength, lenAt + 3));
      if (p1 && p2) {
        const angleDeg = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
        arrows.push({ x: p2.x, y: p2.y, angleDeg });
      }
    }
  }

  return (
    <g>
      {/* Subtle Corridor Glow */}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeOpacity={0.22}
        strokeWidth={(strokeWidth + 4.5) * strokeScale}
        strokeLinecap="round"
        strokeDasharray={totalLength}
        strokeDashoffset={totalLength * (1 - progress)}
      />

      {/* Main Route Line */}
      {dashed ? (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * strokeScale}
          strokeLinecap="round"
          strokeDasharray={`${8 * strokeScale} ${6 * strokeScale}`}
          strokeOpacity={progress}
        />
      ) : (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * strokeScale}
          strokeLinecap="round"
          strokeDasharray={totalLength}
          strokeDashoffset={totalLength * (1 - progress)}
        />
      )}

      {/* Tangent-Aligned Directional Arrows */}
      {arrows.map((arrow, idx) => (
        <g
          key={`arrow-${idx}`}
          transform={`translate(${arrow.x}, ${arrow.y}) rotate(${arrow.angleDeg}) scale(${uiScale})`}
        >
          <polygon
            points="-6,-5 6,0 -6,5 -3,0"
            fill={BRAND.colors.primaryText}
            stroke={color}
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
        </g>
      ))}

      {/* Active Lead Beacon */}
      {showLeadMarker && leadPoint && progress < 0.995 ? (
        <circle
          cx={leadPoint.x}
          cy={leadPoint.y}
          r={5.2 * uiScale}
          fill={BRAND.colors.primaryText}
          stroke={color}
          strokeWidth={2.4 * uiScale}
        />
      ) : null}
    </g>
  );
};
