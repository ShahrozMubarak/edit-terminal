import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../../../theme/brand';

export interface HistoricalMapChromeProps {
  width?: number;
  height?: number;
  inkColor?: string;
  paperColor?: string;
}

/**
 * Antique cartographic neatline border, degree ticks, and geometric Compass Rose
 * for the historical-paper documentary map style.
 */
export const HistoricalMapChrome: React.FC<HistoricalMapChromeProps> = ({
  width = 1920,
  height = 1080,
  inkColor = '#3A2A1B',
  paperColor = '#E7D7BA',
}) => {
  const frame = useCurrentFrame();
  const compassRot = interpolate(frame, [0, 150], [-4, 0], {
    easing: BRAND.easing.editorialSettle,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const m = 24;
  const inner = m + 10;
  const hSegs = 24;
  const vSegs = 12;
  const segW = (width - inner * 2) / hSegs;
  const segH = (height - inner * 2) / vSegs;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {/* Parchment Outer Mat so map vectors never bleed outside the engraved neatline */}
      <path
        d={`M 0 0 H ${width} V ${height} H 0 Z M ${m} ${m} V ${height - m} H ${width - m} V ${m} Z`}
        fill={paperColor}
        fillRule="evenodd"
      />

      {/* Outer & Inner Neatline Rules */}
      <rect
        x={m}
        y={m}
        width={width - m * 2}
        height={height - m * 2}
        fill="none"
        stroke={inkColor}
        strokeWidth={2.2}
      />
      <rect
        x={inner}
        y={inner}
        width={width - inner * 2}
        height={height - inner * 2}
        fill="none"
        stroke={inkColor}
        strokeWidth={1.2}
      />

      {/* Alternating Black/Parchment Degree Bars along Top & Bottom */}
      {Array.from({ length: hSegs }).map((_, i) => (
        <React.Fragment key={`h-${i}`}>
          <rect
            x={inner + i * segW}
            y={m + 2}
            width={segW}
            height={6}
            fill={i % 2 === 0 ? inkColor : paperColor}
            fillOpacity={0.78}
            stroke={inkColor}
            strokeWidth={0.6}
          />
          <rect
            x={inner + i * segW}
            y={height - inner + 2}
            width={segW}
            height={6}
            fill={i % 2 === 1 ? inkColor : paperColor}
            fillOpacity={0.78}
            stroke={inkColor}
            strokeWidth={0.6}
          />
        </React.Fragment>
      ))}

      {/* Alternating Degree Bars along Left & Right */}
      {Array.from({ length: vSegs }).map((_, i) => (
        <React.Fragment key={`v-${i}`}>
          <rect
            x={m + 2}
            y={inner + i * segH}
            width={6}
            height={segH}
            fill={i % 2 === 0 ? inkColor : paperColor}
            fillOpacity={0.78}
            stroke={inkColor}
            strokeWidth={0.6}
          />
          <rect
            x={width - inner + 2}
            y={inner + i * segH}
            width={6}
            height={segH}
            fill={i % 2 === 1 ? inkColor : paperColor}
            fillOpacity={0.78}
            stroke={inkColor}
            strokeWidth={0.6}
          />
        </React.Fragment>
      ))}

      {/* Geometric Compass Rose (Bottom-Right Quadrant) */}
      <g transform={`translate(${width - 138}, ${height - 138}) rotate(${compassRot})`}>
        <circle
          cx={0}
          cy={0}
          r={56}
          fill={paperColor}
          fillOpacity={0.78}
          stroke={inkColor}
          strokeWidth={1.6}
        />
        <circle
          cx={0}
          cy={0}
          r={48}
          fill="none"
          stroke={inkColor}
          strokeWidth={0.8}
          strokeDasharray="3 3"
        />

        {/* Minor Intercardinal Points */}
        {[45, 135, 225, 315].map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <polygon points="0,-38 6,0 0,0" fill={inkColor} fillOpacity={0.72} />
            <polygon points="0,-38 -6,0 0,0" fill={paperColor} stroke={inkColor} strokeWidth={0.8} />
          </g>
        ))}

        {/* Major Cardinal Points */}
        {[0, 90, 180, 270].map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <polygon
              points="0,-50 8,0 0,0"
              fill={deg === 0 ? '#8B2622' : inkColor}
            />
            <polygon
              points="0,-50 -8,0 0,0"
              fill={paperColor}
              stroke={inkColor}
              strokeWidth={1}
            />
          </g>
        ))}

        <circle cx={0} cy={0} r={5} fill={paperColor} stroke={inkColor} strokeWidth={1.4} />

        {/* Cardinal Letters */}
        <text x={0} y={-60} textAnchor="middle" fill="#8B2622" fontFamily={BRAND.fonts.displaySerif} fontSize={16} fontWeight={700}>N</text>
        <text x={0} y={73} textAnchor="middle" fill={inkColor} fontFamily={BRAND.fonts.displaySerif} fontSize={14} fontWeight={700}>S</text>
        <text x={66} y={5} textAnchor="middle" fill={inkColor} fontFamily={BRAND.fonts.displaySerif} fontSize={14} fontWeight={700}>E</text>
        <text x={-66} y={5} textAnchor="middle" fill={inkColor} fontFamily={BRAND.fonts.displaySerif} fontSize={14} fontWeight={700}>W</text>
      </g>
    </svg>
  );
};
