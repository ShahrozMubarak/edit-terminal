import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { MapLabelInput, resolveMapLabels } from '../../../geo/labels';
import { MapStyleTheme } from './MapStyleThemes';

export interface FloatingMapLabelProps {
  labels: readonly MapLabelInput[];
  theme: MapStyleTheme;
  zoom?: number;
  solverZoom?: number;
  viewportWidth?: number;
  viewportHeight?: number;
  defaultStartFrame?: number;
}

/**
 * Clean floating documentary typography without boxy UI pills.
 * Uses crisp paintOrder stroke halos and collision-avoidance placement.
 */
export const FloatingMapLabels: React.FC<FloatingMapLabelProps> = ({
  labels,
  theme,
  zoom = 1,
  solverZoom,
  viewportWidth = 1920,
  viewportHeight = 1080,
  defaultStartFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const layoutZoom = solverZoom ?? zoom;
  const placedLabels = useMemo(
    () =>
      resolveMapLabels(
        labels,
        { width: viewportWidth, height: viewportHeight },
        layoutZoom
      ),
    [labels, viewportWidth, viewportHeight, layoutZoom]
  );

  const labelScale = 1 / Math.pow(Math.max(1, zoom), 0.88);
  const isSerif = theme.id === 'historical-paper';

  return (
    <g>
      {placedLabels.map((lbl, idx) => {
        const start = lbl.startFrame ?? defaultStartFrame + idx * 4;
        const localFrame = frame - start;
        if (localFrame < 0) return null;

        const reveal = spring({
          frame: localFrame,
          fps,
          config: { damping: 200, stiffness: 165, mass: 0.85 },
        });

        const isChokepoint = lbl.role === 'chokepoint';
        const isHub = lbl.role === 'hub';
        const accent = isChokepoint
          ? theme.id === 'historical-paper'
            ? '#8B2622'
            : '#C85C5C'
          : isHub
            ? theme.accentColor
            : theme.labelColor;

        const driftY = interpolate(reveal, [0, 1], [5, 0]);
        const anchorOffsetX = lbl.offsetX * 0.72;
        const anchorOffsetY = lbl.offsetY * 0.72;

        const textAnchor =
          lbl.direction === 'NW' || lbl.direction === 'SW' || lbl.direction === 'W'
            ? 'end'
            : lbl.direction === 'N' || lbl.direction === 'S'
              ? 'middle'
              : 'start';

        return (
          <g
            key={lbl.id}
            transform={`translate(${lbl.x}, ${lbl.y}) scale(${labelScale})`}
            opacity={reveal}
          >
            {/* Subtle Hairline Tick */}
            <line
              x1={0}
              y1={0}
              x2={anchorOffsetX}
              y2={anchorOffsetY}
              stroke={accent}
              strokeWidth={1.15}
              strokeOpacity={0.75}
            />

            {/* Floating Typography with Contrast Halo */}
            <text
              x={anchorOffsetX + (textAnchor === 'start' ? 5 : textAnchor === 'end' ? -5 : 0)}
              y={anchorOffsetY + driftY + 4}
              textAnchor={textAnchor}
              fill={isChokepoint && theme.id !== 'historical-paper' ? '#FDE68A' : theme.labelColor}
              stroke={theme.labelHaloColor}
              strokeWidth={4.5}
              strokeLinejoin="round"
              paintOrder="stroke"
              fontFamily={theme.labelFont}
              fontStyle={isSerif && !isChokepoint ? 'italic' : 'normal'}
              fontSize={isChokepoint ? 16 : isHub ? 15 : 13.5}
              fontWeight={isChokepoint ? 700 : 600}
              letterSpacing={isSerif ? '0.03em' : '0.05em'}
            >
              {isChokepoint && !isSerif ? lbl.text.toUpperCase() : lbl.text}
            </text>
          </g>
        );
      })}
    </g>
  );
};

export interface RegionWaterLabelSpec {
  id: string;
  text: string;
  coordinates: [number, number];
  angleDeg?: number;
  fontSize?: number;
  startFrame?: number;
  kind?: 'water' | 'terrain';
}

export interface RegionWaterLabelsProps {
  items: readonly RegionWaterLabelSpec[];
  projectPoint: (lonLat: [number, number]) => [number, number] | null;
  theme: MapStyleTheme;
  zoom?: number;
}

/**
 * Wide-tracked italic/uppercase geographic basin & mountain range typography.
 */
export const RegionWaterLabels: React.FC<RegionWaterLabelsProps> = ({
  items,
  projectPoint,
  theme,
  zoom = 1,
}) => {
  const frame = useCurrentFrame();
  const labelScale = 1 / Math.pow(Math.max(1, zoom), 0.82);

  return (
    <g>
      {items.map((item) => {
        const pt = projectPoint(item.coordinates);
        if (!pt) return null;
        const start = item.startFrame ?? 10;
        const opacity = interpolate(frame, [start, start + 24], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        if (opacity <= 0.01) return null;

        return (
          <g
            key={item.id}
            transform={`translate(${pt[0]}, ${pt[1]}) rotate(${item.angleDeg ?? 0}) scale(${labelScale})`}
            opacity={opacity}
          >
            <text
              x={0}
              y={0}
              textAnchor="middle"
              fill={theme.waterLabelColor}
              stroke={theme.labelHaloColor}
              strokeWidth={3}
              paintOrder="stroke"
              fontFamily={theme.labelFont}
              fontStyle="italic"
              fontSize={item.fontSize ?? 15}
              fontWeight={600}
              letterSpacing="0.28em"
            >
              {item.text.toUpperCase()}
            </text>
          </g>
        );
      })}
    </g>
  );
};
