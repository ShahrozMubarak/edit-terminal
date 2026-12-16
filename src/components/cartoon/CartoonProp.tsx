import React from 'react';
import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';

export const CARTOON_PROP_TYPES = [
  'ship',
  'car',
  'truck',
  'train',
  'aircraft',
  'historical-carriage',
  'flag',
  'document',
  'furniture',
  'building',
  'tool',
  'historical-object',
] as const;

export type CartoonPropType = (typeof CARTOON_PROP_TYPES)[number];

export interface CartoonPropSpec {
  id: string;
  type: CartoonPropType;
  x: number;
  y: number;
  endX?: number;
  endY?: number;
  startFrame?: number;
  moveFrames?: number;
  scale?: number;
  facing?: 'left' | 'right';
  color?: string;
  accentColor?: string;
  label?: string;
  /** Optional replaceable PNG/SVG asset path under public/. */
  assetSrc?: string;
  width?: number;
  height?: number;
}

/**
 * Reusable articulated prop and vehicle renderer supporting moving wheels, spinning propellers,
 * waving flags, water bobbing, and replaceable SVG/PNG assets.
 */
export const CartoonProp: React.FC<{ prop: CartoonPropSpec }> = ({ prop }) => {
  const frame = useCurrentFrame();
  const start = prop.startFrame ?? 0;
  const moveDur = Math.max(1, prop.moveFrames ?? 90);
  const progress = interpolate(frame, [start, start + moveDur], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const curX = prop.endX !== undefined ? prop.x + (prop.endX - prop.x) * progress : prop.x;
  const curY = prop.endY !== undefined ? prop.y + (prop.endY - prop.y) * progress : prop.y;
  const deltaX = curX - prop.x;
  const wheelRot = deltaX * 1.45;
  const propSpin = (frame * 28) % 360;
  const shipBob = prop.type === 'ship' ? Math.sin(frame * 0.14) * 5 : 0;
  const primary = prop.color ?? '#2B425B';
  const accent = prop.accentColor ?? '#E5B75B';
  const facingSign = prop.facing === 'left' ? -1 : 1;
  const scale = prop.scale ?? 1;

  const renderWheel = (wx: number, wy: number, r = 16) => (
    <g key={wx} transform={`translate(${wx}, ${wy}) rotate(${wheelRot})`}>
      <circle r={r} fill="#111827" stroke="#081423" strokeWidth={3} />
      <circle r={r * 0.45} fill="#CBD5E1" />
      <line x1={-r + 3} y1={0} x2={r - 3} y2={0} stroke="#64748B" strokeWidth={2.5} />
      <line x1={0} y1={-r + 3} x2={0} y2={r - 3} stroke="#64748B" strokeWidth={2.5} />
    </g>
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: curX,
        top: curY + shipBob,
        transform: `translate(-50%, -50%) scale(${scale * facingSign}, ${scale})`,
        pointerEvents: 'none',
      }}
    >
      {prop.assetSrc ? (
        <img
          src={staticFile(prop.assetSrc)}
          alt=""
          style={{
            width:
              prop.width ??
              (['ship', 'aircraft', 'train', 'building'].includes(prop.type) ? 320 : 200),
            height:
              prop.height ??
              (['ship', 'aircraft', 'train', 'building'].includes(prop.type) ? 180 : 140),
            objectFit: 'contain',
          }}
        />
      ) : (
        <svg width={240} height={150} viewBox="-120 -75 240 150" style={{ overflow: 'visible' }}>
          {prop.type === 'ship' ? (
            <g>
              <polygon points="-98,10 92,10 72,44 -82,44" fill="#1E293B" stroke="#081423" strokeWidth={3.5} />
              <rect x={-70} y={2} width={132} height={10} fill="#C85C5C" />
              <rect x={-56} y={-24} width={44} height={26} fill={accent} stroke="#081423" strokeWidth={2.5} />
              <rect x={-8} y={-24} width={44} height={26} fill="#38BDF8" stroke="#081423" strokeWidth={2.5} />
              <rect x={42} y={-36} width={30} height={46} fill="#F1F5F9" stroke="#081423" strokeWidth={3} />
            </g>
          ) : prop.type === 'car' ? (
            <g>
              <path d="M -78 24 L -72 -4 L -38 -8 L -18 -34 L 36 -34 L 58 -8 L 80 0 L 82 24 Z" fill={primary} stroke="#081423" strokeWidth={3.5} strokeLinejoin="round" />
              <polygon points="-14,-28 32,-28 48,-8 -28,-8" fill="#BAE6FD" stroke="#081423" strokeWidth={2.2} />
              {renderWheel(-48, 28, 16)}
              {renderWheel(50, 28, 16)}
            </g>
          ) : prop.type === 'truck' ? (
            <g>
              <rect x={-96} y={-36} width={128} height={64} rx={5} fill="#E2E8F0" stroke="#081423" strokeWidth={3.5} />
              <path d="M 32 -16 L 74 -16 L 90 4 L 90 28 L 32 28 Z" fill={primary} stroke="#081423" strokeWidth={3.5} />
              <rect x={44} y={-10} width={30} height={18} rx={2} fill="#BAE6FD" stroke="#081423" strokeWidth={2} />
              {renderWheel(-62, 32, 17)}
              {renderWheel(-14, 32, 17)}
              {renderWheel(62, 32, 17)}
            </g>
          ) : prop.type === 'train' ? (
            <g>
              <rect x={-104} y={-34} width={208} height={60} rx={10} fill={primary} stroke="#081423" strokeWidth={3.5} />
              <rect x={-96} y={4} width={196} height={10} fill={accent} />
              {[-76, -32, 12, 56].map((wx) => (
                <rect key={wx} x={wx} y={-22} width={28} height={20} rx={3} fill="#BAE6FD" stroke="#081423" strokeWidth={2} />
              ))}
              {renderWheel(-72, 32, 13)}
              {renderWheel(-24, 32, 13)}
              {renderWheel(28, 32, 13)}
              {renderWheel(76, 32, 13)}
            </g>
          ) : prop.type === 'aircraft' ? (
            <g>
              <path d="M -86 0 Q -20 -18 76 -6 L 92 2 L -68 14 Z" fill="#F1F5F9" stroke="#081423" strokeWidth={3} />
              <polygon points="-74,0 -92,-28 -68,-28 -52,0" fill="#C85C5C" stroke="#081423" strokeWidth={2.5} />
              <ellipse cx={10} cy={-2} rx={28} ry={6} fill="#94A3B8" stroke="#081423" strokeWidth={2.2} />
              {/* Articulated Nose Propeller */}
              <g transform={`translate(94, 0) scale(1, ${0.25 + 0.75 * Math.abs(Math.cos((propSpin * Math.PI) / 180))})`}>
                <line x1={0} y1={-28} x2={0} y2={28} stroke={accent} strokeWidth={5} strokeLinecap="round" />
              </g>
            </g>
          ) : prop.type === 'historical-carriage' ? (
            <g>
              <path d="M -60 -34 Q 0 -46 60 -34 L 54 16 L -54 16 Z" fill="#6D442B" stroke="#22150D" strokeWidth={3.5} />
              <rect x={-26} y={-22} width={52} height={22} rx={3} fill="#FDE68A" stroke="#22150D" strokeWidth={2.2} />
              {renderWheel(-42, 24, 22)}
              {renderWheel(42, 24, 22)}
            </g>
          ) : prop.type === 'flag' ? (
            <g>
              <line x1={-40} y1={62} x2={-40} y2={-62} stroke="#CBD5E1" strokeWidth={5} strokeLinecap="round" />
              <path
                d={`M -38 -56 Q 0 ${-64 + Math.sin(frame * 0.22) * 8} 42 -52 L 42 -8 Q 0 ${-20 + Math.sin(frame * 0.22) * 8} -38 -12 Z`}
                fill={primary}
                stroke="#081423"
                strokeWidth={2.6}
              />
              <circle cx={4} cy={-34 + Math.sin(frame * 0.22) * 4} r={8} fill={accent} />
            </g>
          ) : prop.type === 'document' ? (
            <g>
              <rect x={-28} y={-36} width={56} height={72} rx={4} fill="#E9DAC0" stroke="#3A2A1B" strokeWidth={3} />
              <line x1={-16} y1={-16} x2={16} y2={-16} stroke="#3A2A1B" strokeWidth={3} />
              <line x1={-16} y1={0} x2={14} y2={0} stroke="#3A2A1B" strokeWidth={3} />
              <circle cx={10} cy={18} r={8} fill="#C85C5C" />
            </g>
          ) : prop.type === 'furniture' ? (
            <g>
              <rect x={-70} y={-10} width={140} height={18} rx={4} fill="#5C3B28" stroke="#081423" strokeWidth={3} />
              <rect x={-56} y={8} width={14} height={46} fill="#3E271A" stroke="#081423" strokeWidth={2.5} />
              <rect x={42} y={8} width={14} height={46} fill="#3E271A" stroke="#081423" strokeWidth={2.5} />
            </g>
          ) : (
            <g>
              <rect x={-32} y={-32} width={64} height={64} rx={8} fill={primary} stroke="#081423" strokeWidth={3} />
              <circle cx={0} cy={0} r={14} fill={accent} />
            </g>
          )}
        </svg>
      )}
    </div>
  );
};
