import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

const EDITORIAL_EASE = Easing.bezier(0.22, 1, 0.36, 1);

/**
 * Scene 1 Hero: Illuminated human torso silhouette with metabolic energy rings,
 * liver-to-brain fuel pathway, and 120-hour arc dial.
 */
export const FastingClockBodySvg: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const dialProgress = interpolate(frame, [6, Math.max(24, durationInFrames - 18)], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const breath = Math.sin((frame / 30) * Math.PI * 0.9) * 0.018;
  const arcCircumference = 2 * Math.PI * 310;
  const arcDashOffset = arcCircumference * (1 - dialProgress * 0.85);
  const pulseOpacity = interpolate(Math.sin((frame / 22) * Math.PI), [-1, 1], [0.35, 0.78]);

  return (
    <svg
      viewBox="0 0 960 860"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
      aria-label="Human metabolic 120-hour clock illustration"
    >
      <defs>
        <radialGradient id="bodyHalo" cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor="#E5B75B" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#1E3A5F" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#081423" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="torsoGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#263B54" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#0F1F33" stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id="liverWarm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E5B75B" />
          <stop offset="100%" stopColor="#C85C5C" />
        </linearGradient>
        <linearGradient id="ketoneStream" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#C85C5C" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#E5B75B" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Atmospheric radial backdrop */}
      <circle cx="480" cy="430" r="400" fill="url(#bodyHalo)" />

      {/* Outer 120-hour clock ring */}
      <circle
        cx="480"
        cy="430"
        r="310"
        fill="none"
        stroke="rgba(241,245,249,0.10)"
        strokeWidth="3"
        strokeDasharray="6 14"
      />
      <circle
        cx="480"
        cy="430"
        r="310"
        fill="none"
        stroke="#E5B75B"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={arcCircumference}
        strokeDashoffset={arcDashOffset}
        transform="rotate(-90 480 430)"
      />

      {/* Hour tick markers */}
      {[0, 24, 48, 72, 96, 120].map((hr, idx) => {
        const angle = (-90 + idx * 51) * (Math.PI / 180);
        const tx = 480 + Math.cos(angle) * 348;
        const ty = 430 + Math.sin(angle) * 348;
        return (
          <g key={hr} opacity={dialProgress > idx * 0.14 ? 0.9 : 0.25}>
            <circle
              cx={480 + Math.cos(angle) * 310}
              cy={430 + Math.sin(angle) * 310}
              r="6"
              fill={idx >= 3 ? '#C85C5C' : '#E5B75B'}
            />
            <text
              x={tx}
              y={ty + 5}
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize="18"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="600"
            >
              {hr}h
            </text>
          </g>
        );
      })}

      {/* Large Human Head + Torso Silhouette */}
      <g transform={`translate(480 440) scale(${1 + breath}) translate(-480 -440)`}>
        {/* Head */}
        <ellipse cx="480" cy="215" rx="64" ry="78" fill="url(#torsoGrad)" stroke="rgba(241,245,249,0.22)" strokeWidth="2.5" />
        {/* Brain highlight */}
        <path
          d="M442 204 C442 168, 518 168, 518 204 C518 228, 496 238, 480 238 C464 238, 442 228, 442 204 Z"
          fill="#E5B75B"
          opacity={pulseOpacity * 0.45}
        />
        {/* Shoulders & Torso */}
        <path
          d="M444 294 L516 294 L594 342 C622 360, 632 400, 622 456 L594 676 C590 704, 566 720, 536 720 L424 720 C394 720, 370 704, 366 676 L338 456 C328 400, 338 360, 366 342 Z"
          fill="url(#torsoGrad)"
          stroke="rgba(241,245,249,0.22)"
          strokeWidth="2.5"
        />

        {/* Anatomical Liver Silhouette (right upper quadrant of body = viewer's left) */}
        <path
          d="M398 446 C398 414, 466 404, 504 422 C522 430, 520 452, 496 462 C464 476, 420 492, 404 474 C398 466, 398 456, 398 446 Z"
          fill="url(#liverWarm)"
          opacity="0.88"
        />
        <text
          x="452"
          y="452"
          textAnchor="middle"
          fill="#081423"
          fontSize="15"
          fontWeight="700"
          fontFamily="Inter, sans-serif"
          letterSpacing="0.06em"
        >
          LIVER
        </text>

        {/* Metabolic Fuel Flow Pathway: Liver -> Heart/Circulation -> Brain */}
        <path
          d="M466 420 C474 360, 480 310, 480 238"
          fill="none"
          stroke="url(#ketoneStream)"
          strokeWidth="5"
          strokeDasharray="12 10"
          strokeDashoffset={-frame * 1.8}
          strokeLinecap="round"
        />
        {/* Adipose / Fat mobilization markers */}
        {[0, 1, 2].map((i) => {
          const yOff = 560 - ((frame * 1.6 + i * 48) % 140);
          return (
            <circle
              key={i}
              cx={518 + (i - 1) * 28}
              cy={yOff}
              r={7 - i * 1.2}
              fill="#E5B75B"
              opacity={interpolate(yOff, [420, 560], [0.85, 0.25])}
            />
          );
        })}
      </g>
    </svg>
  );
};

/**
 * Scene 2: Large anatomical liver & glycogen granule depletion + falling insulin wave.
 */
export const LiverGlycogenDepletionSvg: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [8, Math.max(30, durationInFrames - 16)], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Deterministic glycogen granules that fade & shrink as hours pass 0 -> 36h
  const granules = [
    { x: 350, y: 310, r: 22, threshold: 0.15 },
    { x: 420, y: 270, r: 26, threshold: 0.28 },
    { x: 495, y: 295, r: 20, threshold: 0.42 },
    { x: 390, y: 375, r: 24, threshold: 0.55 },
    { x: 465, y: 355, r: 22, threshold: 0.68 },
    { x: 555, y: 265, r: 18, threshold: 0.78 },
    { x: 335, y: 430, r: 19, threshold: 0.86 },
    { x: 615, y: 255, r: 16, threshold: 0.92 },
  ];

  const storeLevel = Math.round((1 - progress * 0.9) * 100);

  return (
    <svg
      viewBox="0 0 920 760"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
      aria-label="Liver glycogen depletion over 0 to 36 hours"
    >
      <defs>
        <radialGradient id="liverGlow" cx="46%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#C85C5C" stopOpacity="0.32" />
          <stop offset="65%" stopColor="#101F33" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#081423" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="liverBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8F383E" />
          <stop offset="55%" stopColor="#6D2832" />
          <stop offset="100%" stopColor="#431922" />
        </linearGradient>
      </defs>

      <circle cx="460" cy="360" r="340" fill="url(#liverGlow)" />

      {/* Large Anatomical Liver (two-lobe silhouette) */}
      <path
        d="M210 380 C205 245, 340 165, 510 185 C625 198, 725 235, 738 275 C748 308, 695 340, 610 356 C535 370, 480 418, 415 478 C350 538, 228 532, 210 380 Z"
        fill="url(#liverBody)"
        stroke="rgba(241,245,249,0.28)"
        strokeWidth="3"
      />
      {/* Falciform ligament divider */}
      <path
        d="M472 182 C465 255, 455 320, 442 385"
        fill="none"
        stroke="rgba(241,245,249,0.25)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Glycogen Granules depleting */}
      {granules.map((g, i) => {
        const localAlpha = interpolate(progress, [g.threshold - 0.14, g.threshold], [1, 0.08], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const localScale = interpolate(progress, [g.threshold - 0.14, g.threshold], [1, 0.35], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return (
          <g
            key={i}
            transform={`translate(${g.x} ${g.y}) scale(${localScale})`}
            opacity={localAlpha}
          >
            <circle r={g.r} fill="#E5B75B" opacity="0.22" />
            <circle r={g.r * 0.65} fill="#E5B75B" />
            <circle cx={-g.r * 0.2} cy={-g.r * 0.2} r={g.r * 0.2} fill="#FFFBEB" opacity="0.7" />
          </g>
        );
      })}

      {/* Bottom integrated insulin & glycogen meter (clean vector, not a SaaS card) */}
      <g transform="translate(210 585)">
        <text x="0" y="0" fill="#94A3B8" fontSize="18" fontFamily="JetBrains Mono, monospace" letterSpacing="0.08em">
          LIVER GLYCOGEN RESERVE
        </text>
        <text x="520" y="0" textAnchor="end" fill="#E5B75B" fontSize="22" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {storeLevel}%
        </text>
        <rect x="0" y="18" width="520" height="10" rx="5" fill="rgba(241,245,249,0.12)" />
        <rect
          x="0"
          y="18"
          width={Math.max(12, 520 * (storeLevel / 100))}
          height="10"
          rx="5"
          fill={storeLevel > 35 ? '#E5B75B' : '#C85C5C'}
        />
        <text x="0" y="56" fill="#CBD5E1" fontSize="17" fontFamily="Inter, sans-serif">
          Insulin falls → glycogenolysis → hepatic glycogen depletes (~24–36h)
        </text>
      </g>
    </svg>
  );
};

/**
 * Scene 4: Continuous metabolic fuel-shift wave across Days 1–5 (no static boxed table).
 */
export const FuelShiftWaveSvg: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const reveal = interpolate(frame, [6, Math.max(30, durationInFrames - 18)], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Glucose/Glycogen curve drops; Ketone curve rises
  const glucosePath = 'M 80 140 C 260 150, 420 340, 620 400 C 820 440, 1080 455, 1360 460';
  const ketonePath = 'M 80 460 C 320 455, 500 370, 720 230 C 940 115, 1140 95, 1360 90';

  return (
    <svg
      viewBox="0 0 1440 540"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
      aria-label="Continuous 5-day metabolic fuel transition curve"
    >
      <defs>
        <linearGradient id="ketoneFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E5B75B" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#E5B75B" stopOpacity="0.0" />
        </linearGradient>
        <clipPath id="waveRevealClip">
          <rect x="0" y="0" width={1440 * reveal} height="540" />
        </clipPath>
      </defs>

      {/* Subtle horizon grid */}
      {[120, 240, 360, 460].map((y) => (
        <line
          key={y}
          x1="80"
          y1={y}
          x2="1360"
          y2={y}
          stroke="rgba(241,245,249,0.08)"
          strokeWidth="1.5"
        />
      ))}

      <g clipPath="url(#waveRevealClip)">
        {/* Ketone area fill */}
        <path
          d={`${ketonePath} L 1360 480 L 80 480 Z`}
          fill="url(#ketoneFill)"
        />
        {/* Glucose / Glycogen falling curve */}
        <path
          d={glucosePath}
          fill="none"
          stroke="#C85C5C"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Ketone rising curve */}
        <path
          d={ketonePath}
          fill="none"
          stroke="#E5B75B"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      {/* Legend */}
      <g transform="translate(80 40)">
        <circle cx="0" cy="0" r="7" fill="#C85C5C" />
        <text x="16" y="6" fill="#CBD5E1" fontSize="18" fontFamily="Inter, sans-serif" fontWeight="600">
          Liver Glycogen & Glucose
        </text>
        <circle cx="290" cy="0" r="7" fill="#E5B75B" />
        <text x="306" y="6" fill="#F1F5F9" fontSize="18" fontFamily="Inter, sans-serif" fontWeight="600">
          Fatty Acids & Ketone Bodies (0.5 → 3–6 mmol/L)
        </text>
      </g>
    </svg>
  );
};

/**
 * Scene 5: Clinical warning spotlight for prolonged fasting risks (electrolytes, hypoglycemia, refeeding).
 */
export const FastingRisksClinicalSvg: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = interpolate(Math.sin((frame / 18) * Math.PI), [-1, 1], [0.45, 0.9]);

  return (
    <svg
      viewBox="0 0 820 760"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
      aria-label="Clinical risks of prolonged fasting"
    >
      <defs>
        <radialGradient id="riskSpotlight" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#C85C5C" stopOpacity="0.34" />
          <stop offset="60%" stopColor="#E5B75B" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#081423" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="410" cy="380" r="350" fill="url(#riskSpotlight)" />

      {/* Outer clinical shield / cardiac monitor ring */}
      <circle
        cx="410"
        cy="380"
        r="245"
        fill="rgba(16,31,51,0.72)"
        stroke="rgba(200,92,92,0.55)"
        strokeWidth="3"
      />
      <circle
        cx="410"
        cy="380"
        r="210"
        fill="none"
        stroke="rgba(241,245,249,0.12)"
        strokeWidth="1.5"
        strokeDasharray="6 10"
      />

      {/* ECG / Heart rhythm line across center */}
      <path
        d="M 195 380 L 305 380 L 335 330 L 368 445 L 406 275 L 442 435 L 470 360 L 500 380 L 625 380"
        fill="none"
        stroke="#C85C5C"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={pulse}
      />

      {/* Electrolyte ion nodes orbiting */}
      {[
        { label: 'Na⁺', x: 255, y: 215, color: '#E5B75B' },
        { label: 'K⁺', x: 565, y: 215, color: '#C85C5C' },
        { label: 'Mg²⁺', x: 255, y: 545, color: '#C85C5C' },
        { label: 'PO₄³⁻', x: 565, y: 545, color: '#E5B75B' },
      ].map((ion) => (
        <g key={ion.label} transform={`translate(${ion.x} ${ion.y})`}>
          <circle r="38" fill="#101F33" stroke={ion.color} strokeWidth="2.5" />
          <text
            x="0"
            y="7"
            textAnchor="middle"
            fill="#F1F5F9"
            fontSize="22"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            {ion.label}
          </text>
        </g>
      ))}
    </svg>
  );
};
