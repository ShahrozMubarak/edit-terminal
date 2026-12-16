import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../theme/brand';

export type CartoonEffectKind =
  | 'surprise-lines'
  | 'dust-cloud'
  | 'motion-lines'
  | 'sweat-drop'
  | 'question-mark'
  | 'speech-bubble'
  | 'impact-burst';

export interface CartoonEffectSpec {
  id: string;
  kind: CartoonEffectKind;
  x: number;
  y: number;
  startFrame: number;
  durationFrames: number;
  text?: string;
  speakerLabel?: string;
  tailSide?: 'left' | 'right' | 'center';
  color?: string;
  scale?: number;
}

/**
 * Optional, restrained comedic & explanatory cartoon overlays (shock lines, dust puffs,
 * sweat drops, question marks, speech bubbles, and impact bursts).
 */
export const CartoonEffectOverlay: React.FC<{ effect: CartoonEffectSpec }> = ({
  effect,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const local = frame - effect.startFrame;
  if (local < 0 || local > effect.durationFrames) return null;

  const progress = local / Math.max(1, effect.durationFrames);
  const pop = spring({
    frame: local,
    fps,
    config: { damping: 180, stiffness: 180, mass: 0.9 },
  });
  const fadeOut = interpolate(progress, [0.9, 1], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s = (effect.scale ?? 1) * pop;

  if (effect.kind === 'speech-bubble') {
    const text = effect.text ?? '';
    const boxW = Math.min(460, Math.max(220, text.length * 10.5 + 48));
    const tailX =
      effect.tailSide === 'left' ? 48 : effect.tailSide === 'right' ? boxW - 48 : boxW / 2;

    return (
      <div
        style={{
          position: 'absolute',
          left: effect.x - tailX,
          bottom: 1080 - effect.y + 18,
          width: boxW,
          opacity: fadeOut,
          transform: `scale(${0.86 + 0.14 * pop})`,
          transformOrigin: `${tailX}px 100%`,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'relative',
            backgroundColor: '#F8FAFC',
            border: '3px solid #081423',
            borderRadius: 14,
            padding: '12px 18px',
            boxShadow: '0 8px 22px rgba(4, 10, 20, 0.28)',
          }}
        >
          {effect.speakerLabel ? (
            <div
              style={{
                fontFamily: BRAND.fonts.mono,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.1em',
                color: '#8B2622',
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              {effect.speakerLabel}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: BRAND.fonts.uiSans,
              fontSize: 19,
              fontWeight: 700,
              lineHeight: 1.32,
              color: '#081423',
            }}
          >
            {text}
          </div>
          <svg
            width={32}
            height={20}
            viewBox="0 0 32 20"
            style={{ position: 'absolute', left: tailX - 16, bottom: -19 }}
          >
            <polygon points="4,0 28,0 16,18" fill="#F8FAFC" stroke="#081423" strokeWidth={3} />
            <line x1={5} y1={0} x2={27} y2={0} stroke="#F8FAFC" strokeWidth={5} />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <svg
      width={180}
      height={180}
      viewBox="-90 -90 180 180"
      style={{
        position: 'absolute',
        left: effect.x - 90,
        top: effect.y - 90,
        opacity: fadeOut,
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      <g transform={`scale(${s})`}>
        {effect.kind === 'surprise-lines' ? (
          <g stroke={effect.color ?? '#E5B75B'} strokeWidth={4.5} strokeLinecap="round">
            {[-48, -22, 4, 28, 52].map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const r0 = 26;
              const r1 = 56 + (idx % 2) * 10;
              return (
                <line
                  key={deg}
                  x1={Math.sin(rad) * r0}
                  y1={-Math.cos(rad) * r0}
                  x2={Math.sin(rad) * r1}
                  y2={-Math.cos(rad) * r1}
                />
              );
            })}
          </g>
        ) : effect.kind === 'question-mark' ? (
          <text
            x={0}
            y={12}
            textAnchor="middle"
            fill={effect.color ?? '#E5B75B'}
            stroke="#081423"
            strokeWidth={4}
            paintOrder="stroke"
            fontFamily={BRAND.fonts.displaySerif}
            fontSize={52}
            fontWeight={700}
          >
            ?
          </text>
        ) : effect.kind === 'sweat-drop' ? (
          <path
            d={`M 0 ${-16 + progress * 22} C 12 ${2 + progress * 22} 14 ${18 + progress * 22} 0 ${18 + progress * 22} C -14 ${18 + progress * 22} -12 ${2 + progress * 22} 0 ${-16 + progress * 22} Z`}
            fill="#7DD3FC"
            stroke="#081423"
            strokeWidth={2.5}
          />
        ) : effect.kind === 'dust-cloud' ? (
          <g
            transform={`translate(${-progress * 38}, ${-progress * 10}) scale(${0.7 + progress * 0.7})`}
            opacity={0.75}
          >
            <circle cx={-14} cy={4} r={14} fill="#CBD5E1" />
            <circle cx={6} cy={-2} r={18} fill="#E2E8F0" />
            <circle cx={24} cy={6} r={12} fill="#CBD5E1" />
          </g>
        ) : effect.kind === 'motion-lines' ? (
          <g stroke={effect.color ?? '#F1F5F9'} strokeWidth={3.2} strokeLinecap="round" opacity={0.78}>
            <line x1={-70} y1={-18} x2={-16} y2={-18} />
            <line x1={-84} y1={0} x2={-24} y2={0} />
            <line x1={-62} y1={18} x2={-10} y2={18} />
          </g>
        ) : (
          <polygon
            points="0,-52 12,-18 46,-26 22,2 48,26 12,18 0,52 -12,18 -48,26 -22,2 -46,-26 -12,-18"
            fill={effect.color ?? '#E5B75B'}
            stroke="#081423"
            strokeWidth={3}
          />
        )}
      </g>
    </svg>
  );
};
