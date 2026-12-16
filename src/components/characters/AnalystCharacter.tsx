import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../theme/brand';

export type CharacterExpression = 'neutral' | 'speaking' | 'analytical';

export interface AnalystCharacterProps {
  expression?: CharacterExpression;
  glasses?: boolean;
  accentColor?: string;
  scale?: number;
}

export const AnalystCharacter: React.FC<AnalystCharacterProps> = ({
  expression = 'speaking',
  glasses = true,
  accentColor = BRAND.colors.goldAccent,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 120, mass: 1 },
  });

  const translateY = interpolate(entrance, [0, 1], [28, 0]);
  const breath = Math.sin(frame * 0.09) * 2.2;
  const headTilt =
    expression === 'analytical'
      ? -3.5 + Math.sin(frame * 0.06) * 1.5
      : Math.sin(frame * 0.07) * 2.4;

  // Deterministic eye blink every 92 frames
  const blinkCycle = frame % 92;
  const eyeScaleY = blinkCycle >= 88 ? 0.12 : 1;

  // Deterministic mouth aperture during speaking
  const mouthOpen =
    expression === 'speaking'
      ? 2 + Math.abs(Math.sin(frame * 0.42)) * 7.5
      : 1.5;

  // Articulated forearm gesture
  const rightArmDeg =
    expression === 'speaking'
      ? -18 + Math.sin(frame * 0.14) * 7
      : -8 + Math.sin(frame * 0.07) * 2;

  return (
    <svg
      width={320 * scale}
      height={420 * scale}
      viewBox="0 0 320 420"
      style={{
        display: 'block',
        overflow: 'visible',
        transform: `translateY(${translateY}px)`,
        opacity: entrance,
      }}
    >
      {/* Subtle Ground Shadow */}
      <ellipse
        cx={160}
        cy={404}
        rx={76}
        ry={10}
        fill="rgba(0, 0, 0, 0.35)"
      />

      {/* Legs */}
      <rect x={122} y={322} width={30} height={78} rx={10} fill="#0B1624" />
      <rect x={168} y={322} width={30} height={78} rx={10} fill="#0B1624" />
      {/* Shoes */}
      <path d="M116 394 Q137 386 154 398 L154 404 L114 404 Z" fill="#182B42" />
      <path d="M166 398 Q183 386 204 394 L206 404 L166 404 Z" fill="#182B42" />

      {/* Upper Body Group (breathing) */}
      <g transform={`translate(0, ${breath})`}>
        {/* Left Arm (resting with briefing folder) */}
        <g transform="translate(106, 212) rotate(8)">
          <rect
            x={-13}
            y={0}
            width={26}
            height={84}
            rx={13}
            fill={BRAND.colors.secondaryBackground}
            stroke={BRAND.colors.borderSubtle}
            strokeWidth={1.5}
          />
          <circle cx={0} cy={88} r={11} fill="#E2B99B" />
          {/* Briefing Dossier */}
          <rect
            x={-18}
            y={72}
            width={46}
            height={34}
            rx={4}
            fill="#1D334D"
            stroke={accentColor}
            strokeWidth={1.6}
          />
          <line
            x1={-10}
            y1={84}
            x2={18}
            y2={84}
            stroke={accentColor}
            strokeWidth={2}
          />
          <line
            x1={-10}
            y1={93}
            x2={10}
            y2={93}
            stroke={BRAND.colors.primaryText}
            strokeOpacity={0.5}
            strokeWidth={2}
          />
        </g>

        {/* Torso / Documentary Blazer */}
        <path
          d="M104 206 Q160 192 216 206 L224 332 Q160 340 96 332 Z"
          fill={BRAND.colors.secondaryBackground}
          stroke={BRAND.colors.borderSubtle}
          strokeWidth={2}
        />

        {/* Shirt V-neck & Tie */}
        <polygon points="142,202 178,202 160,256" fill={BRAND.colors.primaryText} />
        <polygon points="155,212 165,212 168,266 160,280 152,266" fill={accentColor} />
        {/* Lapel Pin */}
        <circle cx={194} cy={240} r={4.5} fill={accentColor} />

        {/* Right Arm (gesturing shoulder + forearm) */}
        <g transform="translate(214, 212) rotate(-14)">
          <rect
            x={-13}
            y={0}
            width={26}
            height={52}
            rx={13}
            fill={BRAND.colors.secondaryBackground}
            stroke={BRAND.colors.borderSubtle}
            strokeWidth={1.5}
          />
          <g transform={`translate(0, 48) rotate(${rightArmDeg})`}>
            <rect
              x={-11}
              y={0}
              width={22}
              height={46}
              rx={11}
              fill={BRAND.colors.secondaryBackground}
              stroke={BRAND.colors.borderSubtle}
              strokeWidth={1.5}
            />
            <circle cx={0} cy={50} r={10.5} fill="#E2B99B" />
          </g>
        </g>

        {/* Neck */}
        <rect x={146} y={172} width={28} height={32} rx={10} fill="#D5A687" />

        {/* Articulated Head */}
        <g transform={`translate(160, 176) rotate(${headTilt}) translate(-160, -176)`}>
          {/* Ears */}
          <circle cx={116} cy={132} r={9} fill="#D5A687" />
          <circle cx={204} cy={132} r={9} fill="#D5A687" />

          {/* Head Silhouette */}
          <rect
            x={118}
            y={84}
            width={84}
            height={98}
            rx={38}
            fill="#E2B99B"
          />

          {/* Hair */}
          <path
            d="M116 124 C112 68, 208 68, 204 124 C196 102, 178 96, 160 98 C142 98, 124 104, 116 124 Z"
            fill="#1B2A3D"
          />

          {/* Eyebrows */}
          <line
            x1={132}
            y1={118}
            x2={150}
            y2={expression === 'analytical' ? 116 : 118}
            stroke="#1B2A3D"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <line
            x1={170}
            y1={expression === 'analytical' ? 115 : 118}
            x2={188}
            y2={118}
            stroke="#1B2A3D"
            strokeWidth={3.2}
            strokeLinecap="round"
          />

          {/* Eyes */}
          <g transform={`translate(141, 130) scale(1, ${eyeScaleY})`}>
            <circle cx={0} cy={0} r={4.5} fill="#081423" />
            <circle cx={1.4} cy={-1.4} r={1.3} fill="#FFFFFF" />
          </g>
          <g transform={`translate(179, 130) scale(1, ${eyeScaleY})`}>
            <circle cx={0} cy={0} r={4.5} fill="#081423" />
            <circle cx={1.4} cy={-1.4} r={1.3} fill="#FFFFFF" />
          </g>

          {/* Optional Glasses */}
          {glasses ? (
            <g
              fill="none"
              stroke={accentColor}
              strokeWidth={2.2}
              strokeOpacity={0.9}
            >
              <rect x={128} y={121} width={26} height={18} rx={5} />
              <rect x={166} y={121} width={26} height={18} rx={5} />
              <line x1={154} y1={130} x2={166} y2={130} />
            </g>
          ) : null}

          {/* Nose */}
          <path
            d="M160 132 L157 146 L163 147"
            fill="none"
            stroke="#B98768"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Mouth */}
          {expression === 'speaking' ? (
            <ellipse
              cx={160}
              cy={160}
              rx={9.5}
              ry={mouthOpen}
              fill="#5D2929"
              stroke="#B86B5E"
              strokeWidth={1.5}
            />
          ) : (
            <path
              d="M148 160 Q160 165 172 160"
              fill="none"
              stroke="#7A443A"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          )}
        </g>
      </g>
    </svg>
  );
};
