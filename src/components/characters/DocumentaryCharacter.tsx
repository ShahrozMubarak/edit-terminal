import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../theme/brand';

export type CharacterRole = 'analyst' | 'diplomat' | 'historian' | 'general';
export type DocumentaryExpression =
  | 'neutral'
  | 'speaking'
  | 'analytical'
  | 'concerned'
  | 'surprised';
export type CharacterPose = 'idle' | 'explaining' | 'pointing' | 'walking';
export type CharacterProp = 'none' | 'dossier' | 'pointer' | 'megaphone';

export interface DocumentaryCharacterProps {
  role?: CharacterRole;
  expression?: DocumentaryExpression;
  pose?: CharacterPose;
  prop?: CharacterProp;
  facing?: 'left' | 'right';
  glasses?: boolean;
  scale?: number;
  startFrame?: number;
}

const ROLE_STYLES: Record<
  CharacterRole,
  {
    coat: string;
    trim: string;
    tie: string;
    hair: string;
    skin: string;
    hat: 'none' | 'peaked' | 'glasses-accent';
  }
> = {
  analyst: {
    coat: '#101F33',
    trim: '#E5B75B',
    tie: '#E5B75B',
    hair: '#1B2A3D',
    skin: '#E2B99B',
    hat: 'none',
  },
  diplomat: {
    coat: '#1A2D46',
    trim: '#F1F5F9',
    tie: '#C85C5C',
    hair: '#323F4F',
    skin: '#D4A17E',
    hat: 'none',
  },
  historian: {
    coat: '#293849',
    trim: '#E5B75B',
    tie: '#94A3B8',
    hair: '#CBD5E1',
    skin: '#E6C2A8',
    hat: 'glasses-accent',
  },
  general: {
    coat: '#26383B',
    trim: '#E5B75B',
    tie: '#152224',
    hair: '#1F2937',
    skin: '#CFA07E',
    hat: 'peaked',
  },
};

/**
 * Reusable 2D geometric cutout character supporting roles, facial expressions,
 * gestures, props, facing direction, and deterministic walking cycles.
 */
export const DocumentaryCharacter: React.FC<DocumentaryCharacterProps> = ({
  role = 'analyst',
  expression = 'neutral',
  pose = 'idle',
  prop = 'none',
  facing = 'right',
  glasses = false,
  scale = 1,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - startFrame);
  const style = ROLE_STYLES[role];

  const entrance = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 130, mass: 1 },
  });

  const isWalking = pose === 'walking';
  const walkPhase = localFrame * 0.24;
  const walkLegSwing = isWalking ? Math.sin(walkPhase) * 20 : 0;
  const walkBob = isWalking ? Math.abs(Math.cos(walkPhase)) * -5 : 0;
  const breath = Math.sin(localFrame * 0.09) * 2 + walkBob;

  const headTilt =
    expression === 'analytical'
      ? -4 + Math.sin(localFrame * 0.06) * 1.4
      : expression === 'concerned'
        ? 3.5 + Math.sin(localFrame * 0.05) * 1.2
        : expression === 'surprised'
          ? -2
          : Math.sin(localFrame * 0.07) * 2.2;

  const blinkCycle = localFrame % 94;
  const eyeScaleY = blinkCycle >= 90 ? 0.12 : expression === 'surprised' ? 1.25 : 1;

  const mouthOpen =
    expression === 'speaking'
      ? 2.2 + Math.abs(Math.sin(localFrame * 0.44)) * 7.2
      : expression === 'surprised'
        ? 7.5
        : 0;

  let leftArmDeg = 6 + Math.sin(localFrame * 0.07) * 2;
  let rightShoulderDeg = -10;
  let rightForearmDeg = -10;

  if (pose === 'walking') {
    leftArmDeg = -walkLegSwing * 0.85;
    rightShoulderDeg = walkLegSwing * 0.85;
    rightForearmDeg = -12;
  } else if (pose === 'explaining') {
    leftArmDeg = 14 + Math.sin(localFrame * 0.11) * 6;
    rightShoulderDeg = -32;
    rightForearmDeg = -28 + Math.sin(localFrame * 0.16) * 10;
  } else if (pose === 'pointing') {
    leftArmDeg = 8;
    rightShoulderDeg = -74 + Math.sin(localFrame * 0.1) * 3;
    rightForearmDeg = -8;
  } else if (expression === 'speaking') {
    rightShoulderDeg = -16;
    rightForearmDeg = -18 + Math.sin(localFrame * 0.14) * 7;
  }

  const flipScaleX = facing === 'left' ? -1 : 1;

  return (
    <svg
      width={320 * scale}
      height={430 * scale}
      viewBox="0 0 320 430"
      style={{
        display: 'block',
        overflow: 'visible',
        opacity: entrance,
        transform: `translateY(${interpolate(entrance, [0, 1], [22, 0])}px)`,
      }}
    >
      {/* Ground Shadow */}
      <ellipse
        cx={160}
        cy={412}
        rx={isWalking ? 84 : 74}
        ry={10}
        fill="rgba(0, 0, 0, 0.36)"
      />

      <g transform={`translate(160, 0) scale(${flipScaleX}, 1) translate(-160, 0)`}>
        {/* Back / Left Leg */}
        <g transform={`translate(137, 326) rotate(${-walkLegSwing})`}>
          <rect x={-14} y={0} width={28} height={80} rx={10} fill="#091320" />
          <path d="M-18 74 Q0 68 18 76 L18 84 L-20 84 Z" fill="#16263A" />
        </g>

        {/* Front / Right Leg */}
        <g transform={`translate(183, 326) rotate(${walkLegSwing})`}>
          <rect x={-14} y={0} width={28} height={80} rx={10} fill="#0E1B2D" />
          <path d="M-16 76 Q4 68 22 76 L22 84 L-16 84 Z" fill="#1E334D" />
        </g>

        {/* Upper Body (Breathing + Walk Bob) */}
        <g transform={`translate(0, ${breath})`}>
          {/* Left / Rear Arm */}
          <g transform={`translate(106, 214) rotate(${leftArmDeg})`}>
            <rect
              x={-13}
              y={0}
              width={26}
              height={84}
              rx={13}
              fill={style.coat}
              stroke={BRAND.colors.borderSubtle}
              strokeWidth={1.5}
            />
            <circle cx={0} cy={88} r={10.5} fill={style.skin} />
            {prop === 'dossier' ? (
              <g transform="translate(-14, 72)">
                <rect
                  x={0}
                  y={0}
                  width={44}
                  height={32}
                  rx={4}
                  fill="#1D334D"
                  stroke={style.trim}
                  strokeWidth={1.6}
                />
                <line x1={8} y1={11} x2={34} y2={11} stroke={style.trim} strokeWidth={2} />
                <line
                  x1={8}
                  y1={20}
                  x2={26}
                  y2={20}
                  stroke={BRAND.colors.primaryText}
                  strokeOpacity={0.5}
                  strokeWidth={2}
                />
              </g>
            ) : null}
          </g>

          {/* Torso */}
          <path
            d="M104 208 Q160 194 216 208 L224 334 Q160 342 96 334 Z"
            fill={style.coat}
            stroke={BRAND.colors.borderSubtle}
            strokeWidth={2}
          />

          {/* Shirt & Tie / Epaulettes */}
          <polygon points="142,204 178,204 160,256" fill={BRAND.colors.primaryText} />
          <polygon points="155,214 165,214 168,266 160,280 152,266" fill={style.tie} />
          {role === 'general' ? (
            <>
              <rect x={102} y={202} width={28} height={8} rx={3} fill={style.trim} />
              <rect x={190} y={202} width={28} height={8} rx={3} fill={style.trim} />
              <rect x={182} y={244} width={24} height={8} rx={2} fill={BRAND.colors.conflictAccent} />
            </>
          ) : (
            <circle cx={194} cy={242} r={4.5} fill={style.trim} />
          )}

          {/* Right / Front Articulated Arm */}
          <g transform={`translate(214, 214) rotate(${rightShoulderDeg})`}>
            <rect
              x={-13}
              y={0}
              width={26}
              height={52}
              rx={13}
              fill={style.coat}
              stroke={BRAND.colors.borderSubtle}
              strokeWidth={1.5}
            />
            <g transform={`translate(0, 48) rotate(${rightForearmDeg})`}>
              <rect
                x={-11}
                y={0}
                width={22}
                height={46}
                rx={11}
                fill={style.coat}
                stroke={BRAND.colors.borderSubtle}
                strokeWidth={1.5}
              />
              <circle cx={0} cy={50} r={10.5} fill={style.skin} />

              {prop === 'pointer' ? (
                <line
                  x1={4}
                  y1={48}
                  x2={72}
                  y2={76}
                  stroke={BRAND.colors.goldAccent}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                />
              ) : null}

              {prop === 'megaphone' ? (
                <g transform="translate(8, 44) rotate(12)">
                  <polygon
                    points="0,-5 28,-16 28,16 0,5"
                    fill={BRAND.colors.goldAccent}
                    stroke={BRAND.colors.background}
                    strokeWidth={1.5}
                  />
                  <rect x={-6} y={4} width={8} height={14} rx={2} fill="#1D2D3E" />
                </g>
              ) : null}
            </g>
          </g>

          {/* Neck */}
          <rect x={146} y={174} width={28} height={32} rx={10} fill={style.skin} />

          {/* Articulated Head */}
          <g transform={`translate(160, 178) rotate(${headTilt}) translate(-160, -178)`}>
            <circle cx={116} cy={134} r={9} fill={style.skin} />
            <circle cx={204} cy={134} r={9} fill={style.skin} />
            <rect x={118} y={86} width={84} height={98} rx={38} fill={style.skin} />

            {/* Hair */}
            <path
              d="M116 126 C112 70, 208 70, 204 126 C196 104, 178 98, 160 100 C142 100, 124 106, 116 126 Z"
              fill={style.hair}
            />

            {/* Optional Officer Peaked Cap */}
            {style.hat === 'peaked' ? (
              <g>
                <path
                  d="M112 104 L126 70 L194 70 L208 104 Z"
                  fill="#1C2C2E"
                  stroke={style.trim}
                  strokeWidth={2}
                />
                <path d="M112 104 Q160 116 208 104 L202 96 Q160 106 118 96 Z" fill="#0B1316" />
                <circle cx={160} cy={84} r={5.5} fill={style.trim} />
              </g>
            ) : null}

            {/* Eyebrows */}
            <line
              x1={131}
              y1={expression === 'concerned' ? 122 : expression === 'surprised' ? 113 : 119}
              x2={150}
              y2={expression === 'concerned' ? 116 : expression === 'analytical' ? 117 : 119}
              stroke="#1B2A3D"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <line
              x1={170}
              y1={expression === 'concerned' ? 116 : expression === 'analytical' ? 115 : 119}
              x2={189}
              y2={expression === 'concerned' ? 122 : expression === 'surprised' ? 113 : 119}
              stroke="#1B2A3D"
              strokeWidth={3.2}
              strokeLinecap="round"
            />

            {/* Eyes */}
            <g transform={`translate(141, 132) scale(1, ${eyeScaleY})`}>
              <circle cx={0} cy={0} r={4.6} fill="#081423" />
              <circle cx={1.4} cy={-1.4} r={1.3} fill="#FFFFFF" />
            </g>
            <g transform={`translate(179, 132) scale(1, ${eyeScaleY})`}>
              <circle cx={0} cy={0} r={4.6} fill="#081423" />
              <circle cx={1.4} cy={-1.4} r={1.3} fill="#FFFFFF" />
            </g>

            {/* Glasses */}
            {glasses || style.hat === 'glasses-accent' ? (
              <g fill="none" stroke={style.trim} strokeWidth={2.2} strokeOpacity={0.9}>
                <rect x={128} y={123} width={26} height={18} rx={5} />
                <rect x={166} y={123} width={26} height={18} rx={5} />
                <line x1={154} y1={132} x2={166} y2={132} />
              </g>
            ) : null}

            {/* Nose */}
            <path
              d="M160 134 L157 148 L163 149"
              fill="none"
              stroke="rgba(120, 74, 52, 0.55)"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Mouth by Expression */}
            {expression === 'speaking' || expression === 'surprised' ? (
              <ellipse
                cx={160}
                cy={162}
                rx={expression === 'surprised' ? 7 : 9.5}
                ry={mouthOpen}
                fill="#5D2929"
                stroke="#B86B5E"
                strokeWidth={1.5}
              />
            ) : expression === 'concerned' ? (
              <path
                d="M148 165 Q160 158 172 165"
                fill="none"
                stroke="#7A443A"
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M148 161 Q160 166 172 161"
                fill="none"
                stroke="#7A443A"
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            )}
          </g>
        </g>
      </g>
    </svg>
  );
};
