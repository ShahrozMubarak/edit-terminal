import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';

export const CARTOON_ENVIRONMENT_IDS = [
  'historical-village',
  'meeting-room',
  'desert-landscape',
  'medieval-castle',
  'modern-city',
  'maritime-port',
] as const;

export type CartoonEnvironmentId = (typeof CARTOON_ENVIRONMENT_IDS)[number];
export type CartoonTimeOfDay = 'day' | 'dusk' | 'night';

export interface EnvironmentLayerOverrides {
  fullBackdrop?: string;
  sky?: string;
  distant?: string;
  bgBuildings?: string;
  midground?: string;
  ground?: string;
  foreground?: string;
}

export interface CartoonEnvironmentProps {
  environment: CartoonEnvironmentId;
  timeOfDay?: CartoonTimeOfDay;
  panX?: number;
  panY?: number;
  zoom?: number;
  layerAssetOverrides?: EnvironmentLayerOverrides;
}

const SKY_PALETTES: Record<
  CartoonTimeOfDay,
  { top: string; bottom: string; celestial: string; horizonTint: string }
> = {
  day: {
    top: '#1E3A5F',
    bottom: '#6FA3C7',
    celestial: '#FDE68A',
    horizonTint: 'rgba(226, 238, 248, 0.14)',
  },
  dusk: {
    top: '#141B33',
    bottom: '#B85D43',
    celestial: '#F59E0B',
    horizonTint: 'rgba(229, 183, 91, 0.14)',
  },
  night: {
    top: '#050C17',
    bottom: '#132540',
    celestial: '#E2E8F0',
    horizonTint: 'rgba(56, 189, 248, 0.08)',
  },
};

/**
 * Six-layer parallax cartoon stage environment supporting interior & exterior scenes,
 * day/dusk/night palettes, and replaceable image overrides per layer.
 */
export const CartoonEnvironment: React.FC<CartoonEnvironmentProps> = ({
  environment,
  timeOfDay = 'day',
  panX = 0,
  panY = 0,
  zoom = 1,
  layerAssetOverrides,
}) => {
  const frame = useCurrentFrame();
  const sky = SKY_PALETTES[timeOfDay];
  const isNight = timeOfDay === 'night';
  const isInterior = environment === 'meeting-room';
  const windowGlow = isNight ? '#F5C45E' : '#93C5FD';
  const cloudDrift = (frame * 0.35) % 1920;

  const layerTransform = (factor: number) => ({
    transform: `translate(${panX * factor}px, ${panY * factor}px) scale(${1 + (zoom - 1) * factor})`,
    transformOrigin: 'center center' as const,
  });

  const renderOverride = (src?: string, factor = 0.4) =>
    src ? (
      <img
        src={staticFile(src)}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          ...layerTransform(factor),
        }}
      />
    ) : null;

  if (layerAssetOverrides?.fullBackdrop) {
    return (
      <AbsoluteFill style={{ backgroundColor: sky.top, overflow: 'hidden' }}>
        <img
          src={staticFile(layerAssetOverrides.fullBackdrop)}
          alt=""
          style={{
            position: 'absolute',
            left: '-7.5%',
            top: '-7.5%',
            width: '115%',
            height: '115%',
            objectFit: 'cover',
            ...layerTransform(0.35),
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(to bottom, transparent 58%, ${sky.horizonTint} 100%)`,
            pointerEvents: 'none',
          }}
        />
      </AbsoluteFill>
    );
  }

  if (isInterior) {
    return (
      <AbsoluteFill style={{ backgroundColor: '#132238', overflow: 'hidden' }}>
        {layerAssetOverrides?.sky ? (
          renderOverride(layerAssetOverrides.sky, 0.25)
        ) : (
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: 'absolute', inset: 0, ...layerTransform(0.45) }}
          >
            {/* Interior Wall Panels */}
            <rect width={1920} height={820} fill="#162942" />
            <rect y={480} width={1920} height={340} fill="#101F33" />
            <line x1={0} y1={480} x2={1920} y2={480} stroke="#E5B75B" strokeOpacity={0.35} strokeWidth={4} />

            {/* Tall Briefing Windows showing outside sky */}
            {[240, 1400].map((wx) => (
              <g key={wx} transform={`translate(${wx}, 140)`}>
                <rect width={280} height={300} rx={6} fill={sky.top} stroke="#081423" strokeWidth={6} />
                <rect y={160} width={280} height={140} fill={sky.bottom} fillOpacity={0.7} />
                <line x1={140} y1={0} x2={140} y2={300} stroke="#0F2036" strokeWidth={8} />
                <line x1={0} y1={150} x2={280} y2={150} stroke="#0F2036" strokeWidth={8} />
              </g>
            ))}

            {/* Central Strategic Wall Map Frame */}
            <g transform="translate(650, 130)">
              <rect width={620} height={310} rx={8} fill="#081423" stroke="#E5B75B" strokeWidth={5} />
              <path d="M 80 120 Q 170 70 280 110 T 480 95 L 540 190 Q 420 245 280 210 T 90 220 Z" fill="#34495E" stroke="#64748B" strokeWidth={2} />
              <path d="M 140 185 Q 300 130 470 165" fill="none" stroke="#C85C5C" strokeWidth={4} strokeDasharray="10 6" />
              <circle cx={470} cy={165} r={8} fill="#E5B75B" />
            </g>

            {/* Wood Floor + Rug */}
            <rect y={820} width={1920} height={260} fill="#2A1F18" />
            <rect x={280} y={850} width={1360} height={170} rx={12} fill="#4E2326" stroke="#E5B75B" strokeOpacity={0.4} strokeWidth={3} />
          </svg>
        )}

        {/* Conference Table Midground */}
        {layerAssetOverrides?.midground ? (
          renderOverride(layerAssetOverrides.midground, 0.85)
        ) : (
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: 'absolute', inset: 0, ...layerTransform(0.88) }}
          >
            <rect x={540} y={730} width={840} height={34} rx={8} fill="#5C3B28" stroke="#081423" strokeWidth={4} />
            <rect x={610} y={764} width={34} height={116} fill="#3E271A" stroke="#081423" strokeWidth={3} />
            <rect x={1276} y={764} width={34} height={116} fill="#3E271A" stroke="#081423" strokeWidth={3} />
          </svg>
        )}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: sky.top, overflow: 'hidden' }}>
      {/* Layer 1: Sky & Celestial Body */}
      {layerAssetOverrides?.sky ? (
        renderOverride(layerAssetOverrides.sky, 0.15)
      ) : (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0 }}
        >
          <defs>
            <linearGradient id={`sky-${environment}-${timeOfDay}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sky.top} />
              <stop offset="78%" stopColor={sky.bottom} />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill={`url(#sky-${environment}-${timeOfDay})`} />
          <circle cx={1540} cy={170} r={54} fill={sky.celestial} fillOpacity={0.9} />
          {!isNight ? (
            <g fill="#FFFFFF" fillOpacity={0.22} transform={`translate(${cloudDrift * 0.25}, 0)`}>
              <ellipse cx={320} cy={190} rx={120} ry={34} />
              <ellipse cx={380} cy={176} rx={78} ry={30} />
              <ellipse cx={1040} cy={140} rx={140} ry={32} />
            </g>
          ) : (
            <g fill="#F8FAFC" fillOpacity={0.55}>
              {[180, 420, 690, 910, 1180, 1390, 1740].map((sx, i) => (
                <circle key={sx} cx={sx} cy={90 + (i % 3) * 65} r={2.2} />
              ))}
            </g>
          )}
        </svg>
      )}

      {/* Layer 2: Distant Scenery (Mountains / Dunes / Horizon) */}
      {layerAssetOverrides?.distant ? (
        renderOverride(layerAssetOverrides.distant, 0.35)
      ) : (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0, ...layerTransform(0.35) }}
        >
          {environment === 'desert-landscape' ? (
            <path
              d="M -100 840 Q 260 610 620 750 Q 980 560 1380 740 Q 1720 620 2020 820 L 2020 1080 L -100 1080 Z"
              fill={isNight ? '#282019' : '#B58958'}
            />
          ) : environment === 'maritime-port' ? (
            <>
              <path
                d="M -100 660 L 280 540 L 640 640 L 1060 560 L 1460 650 L 2020 570 L 2020 760 L -100 760 Z"
                fill={isNight ? '#112238' : '#3E5B78'}
              />
              <rect y={680} width={1920} height={190} fill={isNight ? '#08182C' : '#1B4965'} />
            </>
          ) : (
            <path
              d="M -100 800 L 180 540 L 490 710 L 820 490 L 1160 690 L 1540 520 L 2020 770 L 2020 1080 L -100 1080 Z"
              fill={isNight ? '#101C2E' : '#30475E'}
            />
          )}
        </svg>
      )}

      {/* Layer 3: Background Buildings / Architecture */}
      {layerAssetOverrides?.bgBuildings ? (
        renderOverride(layerAssetOverrides.bgBuildings, 0.55)
      ) : (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0, ...layerTransform(0.55) }}
        >
          {environment === 'modern-city' ? (
            <g>
              {[
                { x: 60, w: 170, h: 380 },
                { x: 260, w: 210, h: 480 },
                { x: 510, w: 160, h: 340 },
                { x: 740, w: 220, h: 520 },
                { x: 1020, w: 180, h: 410 },
                { x: 1250, w: 230, h: 500 },
                { x: 1530, w: 190, h: 390 },
                { x: 1740, w: 160, h: 440 },
              ].map((b, idx) => (
                <g key={b.x}>
                  <rect
                    x={b.x}
                    y={820 - b.h}
                    width={b.w}
                    height={b.h}
                    fill={isNight ? '#0B1626' : '#1E3148'}
                    stroke="#081423"
                    strokeWidth={3}
                  />
                  {[0, 1, 2, 3].map((row) => (
                    <rect
                      key={row}
                      x={b.x + 24 + ((idx + row) % 2) * 32}
                      y={820 - b.h + 36 + row * 68}
                      width={b.w * 0.45}
                      height={20}
                      rx={2}
                      fill={windowGlow}
                      fillOpacity={0.62}
                    />
                  ))}
                </g>
              ))}
            </g>
          ) : environment === 'medieval-castle' ? (
            <g>
              <rect x={420} y={440} width={1080} height={380} fill="#4B5563" stroke="#111827" strokeWidth={4} />
              {[400, 740, 1140, 1460].map((tx) => (
                <g key={tx}>
                  <rect x={tx} y={360} width={110} height={460} fill="#64748B" stroke="#111827" strokeWidth={4} />
                  <polygon points={`${tx - 10},360 ${tx + 55},280 ${tx + 120},360`} fill="#8B2622" stroke="#111827" strokeWidth={4} />
                </g>
              ))}
              {/* Battlements */}
              {Array.from({ length: 12 }).map((_, i) => (
                <rect
                  key={i}
                  x={520 + i * 78}
                  y={412}
                  width={44}
                  height={32}
                  fill="#64748B"
                  stroke="#111827"
                  strokeWidth={3}
                />
              ))}
              {/* Castle Gate Arch */}
              <path d="M 880 820 L 880 620 Q 960 550 1040 620 L 1040 820 Z" fill="#1F1610" stroke="#111827" strokeWidth={4} />
            </g>
          ) : environment === 'historical-village' ? (
            <g>
              {[180, 560, 1180, 1520].map((hx, idx) => (
                <g key={hx} transform={`translate(${hx}, ${600 + (idx % 2) * 20})`}>
                  <rect width={200} height={220} fill="#D4BE98" stroke="#2D2218" strokeWidth={4} />
                  <polygon points="-18,0 100,-90 218,0" fill="#8C3B32" stroke="#2D2218" strokeWidth={4} />
                  <rect x={76} y={120} width={48} height={100} fill="#5C3B28" stroke="#2D2218" strokeWidth={3} />
                  <rect x={28} y={48} width={44} height={44} fill={windowGlow} stroke="#2D2218" strokeWidth={3} />
                  <rect x={128} y={48} width={44} height={44} fill={windowGlow} stroke="#2D2218" strokeWidth={3} />
                </g>
              ))}
            </g>
          ) : environment === 'maritime-port' ? (
            <g>
              {/* Harbor Gantry Cranes */}
              {[280, 1340].map((cx) => (
                <g key={cx} stroke="#081423" strokeWidth={4}>
                  <polygon points={`${cx},820 ${cx + 35},420 ${cx + 70},820`} fill="#C85C5C" />
                  <line x1={cx - 80} y1={440} x2={cx + 220} y2={420} stroke="#E5B75B" strokeWidth={12} />
                </g>
              ))}
              {/* Port Warehouse */}
              <rect x={680} y={620} width={420} height={200} fill="#334155" stroke="#081423" strokeWidth={4} />
            </g>
          ) : null}
        </svg>
      )}

      {/* Layer 4 & 5: Ground & Midground Objects */}
      {layerAssetOverrides?.ground ? (
        renderOverride(layerAssetOverrides.ground, 0.85)
      ) : (
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0, ...layerTransform(0.88) }}
        >
          <rect
            y={820}
            width={1920}
            height={280}
            fill={
              environment === 'desert-landscape'
                ? isNight
                  ? '#3A2D1E'
                  : '#C99E67'
                : environment === 'modern-city'
                  ? '#1E293B'
                  : environment === 'maritime-port'
                    ? '#475569'
                    : isNight
                      ? '#1C2E26'
                      : '#476A4E'
            }
          />
          <line x1={0} y1={820} x2={1920} y2={820} stroke="#081423" strokeWidth={4} />
          {environment === 'modern-city' ? (
            <line x1={0} y1={930} x2={1920} y2={930} stroke="#E5B75B" strokeWidth={5} strokeDasharray="38 28" />
          ) : null}
        </svg>
      )}

      {/* Layer 6: Subtle Foreground Framing Edge */}
      {layerAssetOverrides?.foreground
        ? renderOverride(layerAssetOverrides.foreground, 1.2)
        : null}
    </AbsoluteFill>
  );
};
