import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { MapLabelInput, resolveMapLabels } from '../../geo/labels';
import { BRAND } from '../../theme/brand';

export interface IntelligentMapLabelsProps {
  labels: readonly MapLabelInput[];
  zoom?: number;
  viewportWidth?: number;
  viewportHeight?: number;
  defaultStartFrame?: number;
}

/**
 * Renders collision-free dark-navy pill labels positioned dynamically via resolveMapLabels().
 */
export const IntelligentMapLabels: React.FC<IntelligentMapLabelsProps> = ({
  labels,
  zoom = 1,
  viewportWidth = BRAND.layout.width,
  viewportHeight = BRAND.layout.height,
  defaultStartFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const placedLabels = useMemo(
    () =>
      resolveMapLabels(
        labels,
        { width: viewportWidth, height: viewportHeight },
        zoom
      ),
    [labels, viewportWidth, viewportHeight, zoom]
  );

  const labelScale = 1 / Math.pow(Math.max(1, zoom), 0.85);

  return (
    <g>
      {placedLabels.map((lbl, idx) => {
        const start = lbl.startFrame ?? defaultStartFrame + idx * 4;
        const localFrame = frame - start;
        if (localFrame < 0) return null;

        const reveal = spring({
          frame: localFrame,
          fps,
          config: { damping: 200, stiffness: 170, mass: 0.85 },
        });

        const accent =
          lbl.role === 'chokepoint'
            ? BRAND.colors.conflictAccent
            : lbl.role === 'hub'
              ? BRAND.colors.goldAccent
              : BRAND.colors.mutedText;

        const driftY = interpolate(reveal, [0, 1], [6, 0]);

        return (
          <g
            key={lbl.id}
            transform={`translate(${lbl.x}, ${lbl.y}) scale(${labelScale})`}
            opacity={reveal}
          >
            <line
              x1={0}
              y1={0}
              x2={lbl.offsetX}
              y2={lbl.offsetY}
              stroke={accent}
              strokeWidth={1.3}
              strokeOpacity={0.85}
            />
            <g transform={`translate(${lbl.offsetX + lbl.pillX}, ${lbl.offsetY + lbl.pillY + driftY})`}>
              <rect
                x={0}
                y={0}
                width={lbl.pillWidth}
                height={lbl.pillHeight}
                rx={4}
                fill={BRAND.colors.secondaryBackground}
                fillOpacity={0.94}
                stroke={accent}
                strokeWidth={1.1}
              />
              <text
                x={lbl.pillWidth / 2}
                y={17.5}
                textAnchor="middle"
                fill={BRAND.colors.primaryText}
                fontFamily={BRAND.fonts.uiSans}
                fontSize={12.5}
                fontWeight={600}
                letterSpacing="0.02em"
              >
                {lbl.text}
              </text>
            </g>
          </g>
        );
      })}
    </g>
  );
};
