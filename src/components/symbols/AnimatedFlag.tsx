import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { BRAND } from '../../theme/brand';

export type SupportedFlagCode =
  | 'NL'
  | 'EG'
  | 'IN'
  | 'ID'
  | 'SG'
  | 'FR'
  | 'DE'
  | 'JP'
  | 'EU'
  | 'CN'
  | 'KR';

export const SUPPORTED_FLAGS: readonly SupportedFlagCode[] = [
  'NL',
  'EG',
  'IN',
  'ID',
  'SG',
  'FR',
  'DE',
  'JP',
  'EU',
  'CN',
  'KR',
] as const;

export interface AnimatedFlagProps {
  code: SupportedFlagCode;
  width?: number;
  height?: number;
  waveAmplitude?: number;
  waveSpeed?: number;
  showPole?: boolean;
}

const FLAG_ARTWORK: Record<SupportedFlagCode, React.ReactNode> = {
  NL: (
    <>
      <rect width={180} height={40} y={0} fill="#AE1C28" />
      <rect width={180} height={40} y={40} fill="#FFFFFF" />
      <rect width={180} height={40} y={80} fill="#21468B" />
    </>
  ),
  EG: (
    <>
      <rect width={180} height={40} y={0} fill="#CE1126" />
      <rect width={180} height={40} y={40} fill="#FFFFFF" />
      <rect width={180} height={40} y={80} fill="#000000" />
      {/* Simplified geometric Eagle of Saladin emblem */}
      <polygon points="90,47 83,64 90,73 97,64" fill="#C09300" />
      <polygon points="81,53 90,57 99,53 96,61 84,61" fill="#C09300" />
    </>
  ),
  IN: (
    <>
      <rect width={180} height={40} y={0} fill="#FF9933" />
      <rect width={180} height={40} y={40} fill="#FFFFFF" />
      <rect width={180} height={40} y={80} fill="#138808" />
      <circle cx={90} cy={60} r={14} fill="none" stroke="#000080" strokeWidth={2.2} />
      <circle cx={90} cy={60} r={3} fill="#000080" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <line
            key={i}
            x1={90 - Math.cos(a) * 14}
            y1={60 - Math.sin(a) * 14}
            x2={90 + Math.cos(a) * 14}
            y2={60 + Math.sin(a) * 14}
            stroke="#000080"
            strokeWidth={1.1}
          />
        );
      })}
    </>
  ),
  ID: (
    <>
      <rect width={180} height={60} y={0} fill="#CE1126" />
      <rect width={180} height={60} y={60} fill="#FFFFFF" />
    </>
  ),
  SG: (
    <>
      <rect width={180} height={60} y={0} fill="#EF3340" />
      <rect width={180} height={60} y={60} fill="#FFFFFF" />
      <circle cx={38} cy={30} r={18} fill="#FFFFFF" />
      <circle cx={44} cy={30} r={15.5} fill="#EF3340" />
      {[
        [52, 20],
        [62, 27],
        [58, 39],
        [46, 39],
        [42, 27],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r={2.6} fill="#FFFFFF" />
      ))}
    </>
  ),
  FR: (
    <>
      <rect width={60} height={120} x={0} fill="#002395" />
      <rect width={60} height={120} x={60} fill="#FFFFFF" />
      <rect width={60} height={120} x={120} fill="#ED2939" />
    </>
  ),
  DE: (
    <>
      <rect width={180} height={40} y={0} fill="#000000" />
      <rect width={180} height={40} y={40} fill="#DD0000" />
      <rect width={180} height={40} y={80} fill="#FFCE00" />
    </>
  ),
  JP: (
    <>
      <rect width={180} height={120} fill="#FFFFFF" />
      <circle cx={90} cy={60} r={34} fill="#BC002D" />
    </>
  ),
  EU: (
    <>
      <rect width={180} height={120} fill="#003399" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6 - Math.PI / 2;
        const cx = 90 + Math.cos(a) * 38;
        const cy = 60 + Math.sin(a) * 38;
        return <circle key={i} cx={cx} cy={cy} r={4.2} fill="#FFCC00" />;
      })}
    </>
  ),
  CN: (
    <>
      <rect width={180} height={120} fill="#DE2910" />
      <circle cx={34} cy={34} r={11} fill="#FFDE00" />
      {[
        [54, 18],
        [62, 28],
        [62, 42],
        [54, 52],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r={3.6} fill="#FFDE00" />
      ))}
    </>
  ),
  KR: (
    <>
      <rect width={180} height={120} fill="#FFFFFF" />
      <circle cx={90} cy={60} r={24} fill="#CD2E3A" />
      <path d="M 66 60 A 24 24 0 0 0 114 60 A 12 12 0 0 1 90 60 A 12 12 0 0 0 66 60 Z" fill="#0047A0" />
      {/* Simplified Taegukgi corner trigrams */}
      <g stroke="#111111" strokeWidth={3.5} strokeLinecap="butt">
        <line x1={38} y1={26} x2={54} y2={16} />
        <line x1={42} y1={32} x2={58} y2={22} />
        <line x1={126} y1={16} x2={142} y2={26} />
        <line x1={122} y1={22} x2={138} y2={32} />
        <line x1={38} y1={94} x2={54} y2={104} />
        <line x1={42} y1={88} x2={58} y2={98} />
        <line x1={126} y1={104} x2={142} y2={94} />
        <line x1={122} y1={98} x2={138} y2={88} />
      </g>
    </>
  ),
};

/**
 * Pure deterministic SVG waving flag driven by multi-strip displacement + cloth shading.
 */
export const AnimatedFlag: React.FC<AnimatedFlagProps> = ({
  code,
  width = 180,
  height = 120,
  waveAmplitude = 5.5,
  waveSpeed = 0.16,
  showPole = true,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const strips = 18;
  const baseW = 180;
  const baseH = 120;
  const stripW = baseW / strips;

  return (
    <svg
      width={width + (showPole ? 16 : 0)}
      height={height + 24}
      viewBox={`-12 -10 ${baseW + 24} ${baseH + 26}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <g id={`flag-art-${uid}`}>{FLAG_ARTWORK[code]}</g>
        {Array.from({ length: strips }).map((_, i) => (
          <clipPath key={i} id={`strip-${uid}-${i}`}>
            <rect x={i * stripW} y={0} width={stripW + 0.8} height={baseH} />
          </clipPath>
        ))}
      </defs>

      {showPole ? (
        <g>
          <rect x={-6} y={-6} width={5} height={baseH + 22} rx={2.5} fill="#94A3B8" />
          <circle cx={-3.5} cy={-7} r={4.5} fill={BRAND.colors.goldAccent} />
        </g>
      ) : null}

      <g>
        {Array.from({ length: strips }).map((_, i) => {
          const normX = i / (strips - 1);
          const phase = frame * waveSpeed - normX * 4.2;
          const dy = Math.sin(phase) * waveAmplitude * normX;
          const shade = Math.cos(phase) * 0.14 * normX;
          return (
            <g
              key={i}
              transform={`translate(0, ${dy})`}
              clipPath={`url(#strip-${uid}-${i})`}
            >
              <use href={`#flag-art-${uid}`} />
              {shade > 0 ? (
                <rect
                  x={i * stripW}
                  y={0}
                  width={stripW + 0.8}
                  height={baseH}
                  fill="#FFFFFF"
                  fillOpacity={shade}
                />
              ) : (
                <rect
                  x={i * stripW}
                  y={0}
                  width={stripW + 0.8}
                  height={baseH}
                  fill="#000000"
                  fillOpacity={Math.abs(shade) * 1.25}
                />
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
};
