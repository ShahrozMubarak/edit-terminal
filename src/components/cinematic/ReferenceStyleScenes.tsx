import React, { useMemo } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { CinematicSceneSpec } from '../../cinematic/cinematicSchema';
import { loadWorldCountries } from '../../geo/worldData';
import { useGeoStudioTheme } from '../../theme/ThemeProvider';

const EDITORIAL_EASE = Easing.bezier(0.22, 1, 0.36, 1);

const useCountries50m = () =>
  useMemo(() => loadWorldCountries('50m').features, []);

const OctagonFlagIcon: React.FC<{
  type: 'russia' | 'qajar-iran' | 'uk' | 'ottoman';
  size?: number;
}> = ({ type, size = 76 }) => {
  const clipId = `oct-flag-${type}`;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs>
        <clipPath id={clipId}>
          <polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {type === 'russia' ? (
          <>
            <rect x="0" y="0" width="100" height="34" fill="#F8FAFC" />
            <rect x="0" y="34" width="100" height="33" fill="#1D4ED8" />
            <rect x="0" y="67" width="100" height="33" fill="#DC2626" />
          </>
        ) : null}
        {type === 'qajar-iran' ? (
          <>
            <rect x="0" y="0" width="100" height="33" fill="#15803D" />
            <rect x="0" y="33" width="100" height="34" fill="#F8FAFC" />
            <rect x="0" y="67" width="100" height="33" fill="#DC2626" />
            <circle cx="50" cy="50" r="11" fill="#EAB308" />
          </>
        ) : null}
        {type === 'uk' ? (
          <>
            <rect x="0" y="0" width="100" height="100" fill="#1E3A8A" />
            <path d="M0,0 L100,100 M100,0 L0,100" stroke="#F8FAFC" strokeWidth="18" />
            <path d="M0,0 L100,100 M100,0 L0,100" stroke="#DC2626" strokeWidth="8" />
            <path d="M50,0 V100 M0,50 H100" stroke="#F8FAFC" strokeWidth="26" />
            <path d="M50,0 V100 M0,50 H100" stroke="#DC2626" strokeWidth="14" />
          </>
        ) : null}
        {type === 'ottoman' ? (
          <>
            <rect x="0" y="0" width="100" height="100" fill="#991B1B" />
            <circle cx="46" cy="50" r="20" fill="#F8FAFC" />
            <circle cx="53" cy="50" r="16" fill="#991B1B" />
            <polygon points="68,42 71,48 78,48 72,52 74,58 68,54 62,58 64,52 58,48 65,48" fill="#F8FAFC" />
          </>
        ) : null}
      </g>
      <polygon
        points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30"
        fill="none"
        stroke="#0F172A"
        strokeWidth="4.5"
      />
    </svg>
  );
};

/**
 * Ref 01: Sepia parchment relief map with glowing focal territory border
 * and embedded glowing serif country title — zero side boxes or text cards.
 */
export const SepiaTerritoryMapScene: React.FC<{ spec: CinematicSceneSpec }> = ({
  spec,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useGeoStudioTheme();
  const features = useCountries50m();

  const cfg = spec.mapConfig ?? {
    center: [53.5, 32.5],
    scale: 880,
    endScale: 1020,
    territories: [{ isoId: '364', label: 'IRAN', fill: '#B99B78', glowColor: '#FDE68A', showTitleInside: true }],
  };

  const t = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const curScale = interpolate(t, [0, 1], [cfg.scale, cfg.endScale ?? cfg.scale * 1.14]);
  const curLon = interpolate(t, [0, 1], [cfg.center[0], cfg.endCenter?.[0] ?? cfg.center[0]]);
  const curLat = interpolate(t, [0, 1], [cfg.center[1], cfg.endCenter?.[1] ?? cfg.center[1]]);

  const projection = useMemo(
    () => geoMercator().center([curLon, curLat]).scale(curScale).translate([960, 540]),
    [curLon, curLat, curScale]
  );
  const pathGen = useMemo(() => geoPath(projection), [projection]);
  const territoryMap = useMemo(
    () => new Map(cfg.territories.map((item) => [String(item.isoId), item])),
    [cfg.territories]
  );

  const labelAlpha = interpolate(frame, [10, 32], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#131A1D', overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <filter id="sepiaTerrainRelief" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="4" result="noise" seed="7" />
            <feDiffuseLighting in="noise" lightingColor="#B99C7C" surfaceScale="2.6" result="relief">
              <feDistantLight azimuth="45" elevation="52" />
            </feDiffuseLighting>
            <feBlend in="SourceGraphic" in2="relief" mode="multiply" />
          </filter>
          <filter id="territoryAmberGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="11" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base countries in warm sepia relief */}
        <g filter="url(#sepiaTerrainRelief)">
          {features.map((f, idx) => {
            const d = pathGen(f);
            if (!d) return null;
            return (
              <path
                key={String(f.id ?? idx)}
                d={d}
                fill="#A78B6B"
                stroke="#4B3C2B"
                strokeWidth={0.85}
              />
            );
          })}
        </g>

        {/* Glowing focal territories */}
        {features.map((f, idx) => {
          const specItem = territoryMap.get(String(f.id ?? ''));
          if (!specItem) return null;
          const d = pathGen(f);
          if (!d) return null;
          const centroid = pathGen.centroid(f);
          return (
            <g key={`glow-${String(f.id ?? idx)}`}>
              <path
                d={d}
                fill={specItem.fill}
                fillOpacity={0.9}
                stroke={specItem.glowColor ?? '#FDE68A'}
                strokeWidth={2.4}
                filter="url(#territoryAmberGlow)"
              />
              {specItem.showTitleInside && specItem.label && Number.isFinite(centroid[0]) ? (
                <text
                  x={centroid[0]}
                  y={centroid[1] + 10}
                  textAnchor="middle"
                  fill="#FFF8EB"
                  fontFamily={theme.fonts.display}
                  fontSize={44}
                  fontWeight={700}
                  letterSpacing="0.22em"
                  opacity={labelAlpha}
                  style={{
                    textShadow: '0 0 18px rgba(254, 240, 199, 0.78)',
                  }}
                >
                  {specItem.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      {/* Heavy cinematic edge vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at center, transparent 42%, rgba(8, 10, 12, 0.78) 100%)',
        }}
      />
      {/* Subtle top/bottom film letterbox bars */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 22, backgroundColor: '#06080A' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 22, backgroundColor: '#06080A' }} />
    </AbsoluteFill>
  );
};

/**
 * Refs 02–03: Historical empires map with top-center date pill,
 * halftone-shaded empire overlays, tilted water labels, and octagonal flag emblems.
 */
export const EmpiresHalftoneMapScene: React.FC<{ spec: CinematicSceneSpec }> = ({
  spec,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useGeoStudioTheme();
  const features = useCountries50m();

  const cfg = spec.mapConfig ?? {
    center: [52, 34],
    scale: 680,
    endScale: 840,
    territories: [],
  };

  const t = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const curScale = interpolate(t, [0, 1], [cfg.scale, cfg.endScale ?? cfg.scale * 1.2]);
  const curLon = interpolate(t, [0, 1], [cfg.center[0], cfg.endCenter?.[0] ?? cfg.center[0]]);
  const curLat = interpolate(t, [0, 1], [cfg.center[1], cfg.endCenter?.[1] ?? cfg.center[1]]);

  const projection = useMemo(
    () => geoMercator().center([curLon, curLat]).scale(curScale).translate([960, 540]),
    [curLon, curLat, curScale]
  );
  const pathGen = useMemo(() => geoPath(projection), [projection]);
  const territoryMap = useMemo(
    () => new Map(cfg.territories.map((item) => [String(item.isoId), item])),
    [cfg.territories]
  );

  const badgeAlpha = interpolate(frame, [10, 28], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#131A1D', overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <pattern id="empireHalftone" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <circle cx="3" cy="3" r="1.7" fill="rgba(15, 23, 42, 0.28)" />
          </pattern>
          <filter id="empireOuterGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base warm sepia landforms */}
        {features.map((f, idx) => {
          const d = pathGen(f);
          if (!d) return null;
          return (
            <path
              key={String(f.id ?? idx)}
              d={d}
              fill="#977D60"
              stroke="#463829"
              strokeWidth={0.8}
            />
          );
        })}

        {/* Shaded & halftone empires */}
        {features.map((f, idx) => {
          const specItem = territoryMap.get(String(f.id ?? ''));
          if (!specItem) return null;
          const d = pathGen(f);
          if (!d) return null;
          return (
            <g key={`emp-${String(f.id ?? idx)}`}>
              <path
                d={d}
                fill={specItem.fill}
                fillOpacity={0.58}
                stroke={specItem.glowColor ?? specItem.fill}
                strokeWidth={2}
                filter="url(#empireOuterGlow)"
              />
              {specItem.halftone !== false ? (
                <path d={d} fill="url(#empireHalftone)" />
              ) : null}
            </g>
          );
        })}

        {/* Tilted translucent serif water labels */}
        {(cfg.waterLabels ?? []).map((wl) => {
          const pt = projection(wl.lonLat);
          if (!pt) return null;
          return (
            <text
              key={wl.text}
              x={pt[0]}
              y={pt[1]}
              textAnchor="middle"
              fill="rgba(226, 232, 240, 0.34)"
              fontFamily={theme.fonts.display}
              fontSize={22}
              letterSpacing="0.22em"
              transform={`rotate(${wl.rotateDeg ?? 0} ${pt[0]} ${pt[1]})`}
            >
              {wl.text}
            </text>
          );
        })}
      </svg>

      {/* Octagonal Flag Badges anchored at coordinates/centroids */}
      {cfg.territories.map((tItem) => {
        if (!tItem.flagType) return null;
        const feat = features.find((f) => String(f.id) === String(tItem.isoId));
        const pt = tItem.badgeLonLat
          ? projection(tItem.badgeLonLat)
          : feat
            ? pathGen.centroid(feat)
            : null;
        if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return null;
        return (
          <div
            key={`flag-${tItem.isoId}`}
            style={{
              position: 'absolute',
              left: pt[0],
              top: pt[1],
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              opacity: badgeAlpha,
              pointerEvents: 'none',
            }}
          >
            <OctagonFlagIcon type={tItem.flagType} size={78} />
            {tItem.label ? (
              <div
                style={{
                  backgroundColor: 'rgba(12, 16, 22, 0.88)',
                  color: '#F8FAFC',
                  fontFamily: theme.fonts.sans,
                  fontSize: 16,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  padding: '3px 10px',
                  borderRadius: 4,
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                }}
              >
                {tItem.label}
              </div>
            ) : null}
          </div>
        );
      })}

      {/* Edge vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at center, transparent 48%, rgba(8, 10, 12, 0.72) 100%)',
        }}
      />

      {/* Top-center dark chapter pill (1800 • BETWEEN TWO EMPIRES) */}
      {spec.topPill ? (
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            backgroundColor: 'rgba(15, 18, 22, 0.88)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderRadius: 6,
            padding: '8px 18px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
          }}
        >
          {spec.topPill.date ? (
            <>
              <span
                style={{
                  fontFamily: theme.fonts.sans,
                  fontSize: 17,
                  fontWeight: 600,
                  color: '#E2E8F0',
                  letterSpacing: '0.06em',
                }}
              >
                {spec.topPill.date}
              </span>
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  backgroundColor: '#EF4444',
                }}
              />
            </>
          ) : null}
          <span
            style={{
              fontFamily: theme.fonts.sans,
              fontSize: 17,
              fontWeight: 700,
              color: '#F8FAFC',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {spec.topPill.text}
          </span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Refs 12–13: Macro printed article with shallow depth-of-field tilt blur,
 * animated yellow highlighter strokes, and animated hand-drawn red ink circle.
 */
export const ArticleDofHighlightScene: React.FC<{ spec: CinematicSceneSpec }> = ({
  spec,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useGeoStudioTheme();

  const article = spec.articleConfig ?? {
    leadParagraph:
      'In August 1907, Britain and Russia signed a convention dividing Persia into rival spheres of influence across the north and southeast.',
    highlightedPhrases: ['dividing Persia into rival spheres', '1907'],
    circledWord: '1907',
    bodyParagraph:
      'Though framed as a diplomatic settlement, the agreement sidelined Tehran and underscored how geographic position made control of Persian corridors central to imperial strategy.',
  };

  const zoom = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [1.0, 1.07], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const highlight1 = interpolate(frame, [14, 42], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const circleDraw = interpolate(frame, [46, 78], [1, 0], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const highlight2 = interpolate(frame, [62, 92], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderMarkedText = (text: string, prog: number, circleTarget?: string) => {
    const phrase = article.highlightedPhrases.find((p) => text.includes(p));
    if (!phrase) return text;
    const idx = text.indexOf(phrase);
    const before = text.slice(0, idx);
    const after = text.slice(idx + phrase.length);

    const hasCircle = circleTarget && phrase.includes(circleTarget);

    return (
      <>
        {before}
        <span style={{ position: 'relative', display: 'inline-block', padding: '0 4px' }}>
          <span
            style={{
              position: 'absolute',
              left: -2,
              top: '12%',
              height: '78%',
              width: `${prog * 102}%`,
              backgroundColor: '#FACC15',
              opacity: 0.78,
              borderRadius: 4,
              transform: 'rotate(-0.4deg)',
              zIndex: 0,
            }}
          />
          <span style={{ position: 'relative', zIndex: 1 }}>
            {hasCircle && circleTarget ? (
              <>
                {phrase.split(circleTarget)[0]}
                <span style={{ position: 'relative', display: 'inline-block', padding: '0 6px' }}>
                  {circleTarget}
                  <svg
                    viewBox="0 0 180 80"
                    style={{
                      position: 'absolute',
                      left: -22,
                      top: -16,
                      width: 'calc(100% + 44px)',
                      height: 'calc(100% + 32px)',
                      overflow: 'visible',
                      pointerEvents: 'none',
                    }}
                  >
                    <path
                      d="M 18 42 C 14 14, 162 8, 166 38 C 170 68, 22 72, 14 44 C 12 32, 46 18, 96 16"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      strokeDasharray={460}
                      strokeDashoffset={460 * circleDraw}
                    />
                  </svg>
                </span>
                {phrase.split(circleTarget)[1]}
              </>
            ) : (
              phrase
            )}
          </span>
        </span>
        {after}
      </>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#DDD9D0', overflow: 'hidden' }}>
      {/* Macro Zoom Paper Content */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '90px 220px 150px 220px',
          transform: `scale(${zoom})`,
        }}
      >
        <div
          style={{
            maxWidth: 1220,
            fontFamily: theme.fonts.display,
            fontSize: 38,
            lineHeight: 1.56,
            color: '#1C1917',
          }}
        >
          <p style={{ margin: '0 0 28px 0', fontWeight: 700 }}>
            {renderMarkedText(article.leadParagraph, highlight1, article.circledWord)}
          </p>
          <p style={{ margin: 0, fontWeight: 400 }}>
            {renderMarkedText(article.bodyParagraph, highlight2)}
          </p>
        </div>
      </AbsoluteFill>

      {/* Shallow Depth-of-Field Blur Masks (Top & Bottom) */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          backdropFilter: 'blur(4.5px)',
          WebkitBackdropFilter: 'blur(4.5px)',
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.95) 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.95) 100%)',
        }}
      />

      {/* Heavy dark editorial edge vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at center, transparent 48%, rgba(12, 12, 12, 0.58) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Refs 07–11: Matte dark-charcoal land + cool gray sea + vivid glowing
 * territories + bold geometric sans pill badges (zero paragraphs).
 */
export const PoliticalGlowMapScene: React.FC<{ spec: CinematicSceneSpec }> = ({
  spec,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useGeoStudioTheme();
  const features = useCountries50m();

  const cfg = spec.mapConfig ?? {
    center: [56, 26.5],
    scale: 1500,
    endScale: 1750,
    territories: [],
  };

  const t = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const curScale = interpolate(t, [0, 1], [cfg.scale, cfg.endScale ?? cfg.scale * 1.16]);
  const curLon = interpolate(t, [0, 1], [cfg.center[0], cfg.endCenter?.[0] ?? cfg.center[0]]);
  const curLat = interpolate(t, [0, 1], [cfg.center[1], cfg.endCenter?.[1] ?? cfg.center[1]]);

  const projection = useMemo(
    () => geoMercator().center([curLon, curLat]).scale(curScale).translate([960, 540]),
    [curLon, curLat, curScale]
  );
  const pathGen = useMemo(() => geoPath(projection), [projection]);
  const territoryMap = useMemo(
    () => new Map(cfg.territories.map((item) => [String(item.isoId), item])),
    [cfg.territories]
  );

  const pillAlpha = interpolate(frame, [10, 26], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#A1A8B0', overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <filter id="politicalNeonGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base matte dark-gray continents */}
        {features.map((f, idx) => {
          const d = pathGen(f);
          if (!d) return null;
          return (
            <path
              key={String(f.id ?? idx)}
              d={d}
              fill="#3A3D42"
              stroke="#52565E"
              strokeWidth={0.9}
            />
          );
        })}

        {/* Vivid glowing highlighted countries */}
        {features.map((f, idx) => {
          const specItem = territoryMap.get(String(f.id ?? ''));
          if (!specItem) return null;
          const d = pathGen(f);
          if (!d) return null;
          return (
            <path
              key={`pol-${String(f.id ?? idx)}`}
              d={d}
              fill={specItem.fill}
              fillOpacity={0.9}
              stroke={specItem.glowColor ?? '#FFFFFF'}
              strokeWidth={2.2}
              filter="url(#politicalNeonGlow)"
            />
          );
        })}
      </svg>

      {/* Bold geometric sans pill badges */}
      {cfg.territories.map((tItem) => {
        if (!tItem.label) return null;
        const feat = features.find((f) => String(f.id) === String(tItem.isoId));
        const pt = tItem.badgeLonLat
          ? projection(tItem.badgeLonLat)
          : feat
            ? pathGen.centroid(feat)
            : null;
        if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return null;
        return (
          <div
            key={`pill-${tItem.isoId}`}
            style={{
              position: 'absolute',
              left: pt[0],
              top: pt[1],
              transform: 'translate(-50%, -50%)',
              backgroundColor: tItem.pillColor ?? '#111318',
              color: tItem.pillTextColor ?? '#FFFFFF',
              fontFamily: theme.fonts.sans,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: '0.05em',
              padding: '10px 26px',
              borderRadius: 10,
              boxShadow: '0 12px 30px rgba(0, 0, 0, 0.45)',
              opacity: pillAlpha,
              whiteSpace: 'nowrap',
            }}
          >
            {tItem.label}
          </div>
        );
      })}

      {/* Edge vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at center, transparent 45%, rgba(15, 18, 24, 0.55) 100%)',
        }}
      />

      {/* Top-left date/context pill (like "8 SEPT 1939") */}
      {spec.topPill ? (
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 72,
            backgroundColor: '#111318',
            color: '#FFFFFF',
            fontFamily: theme.fonts.sans,
            fontSize: 32,
            fontWeight: 800,
            letterSpacing: '0.04em',
            padding: '10px 24px',
            borderBottom: '3px solid rgba(255,255,255,0.65)',
            boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
          }}
        >
          {spec.topPill.text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Ref 05: Dark textured micro-grid canvas with overhead radial spotlight
 * and 3 frosted vertical numbered plates (1. 2. 3.) with minimal glowing diagrams.
 */
export const InvestigativeThreePlatesScene: React.FC<{ spec: CinematicSceneSpec }> = ({
  spec,
}) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();

  const items = spec.platesConfig?.items ?? [
    { num: '1.', label: 'Narrow Corridor', diagram: 'corridor' as const },
    { num: '2.', label: 'Supply Split', diagram: 'split' as const },
    { num: '3.', label: 'Global Shockwave', diagram: 'pulse' as const },
  ];

  const pulsePos = (frame % 75) / 75;

  return (
    <AbsoluteFill style={{ backgroundColor: '#141B23', overflow: 'hidden' }}>
      {/* Micro-grid + overhead radial spotlight */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id="microGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
          <radialGradient id="topSpot" cx="50%" cy="22%" r="65%">
            <stop offset="0%" stopColor="rgba(148, 163, 184, 0.22)" />
            <stop offset="55%" stopColor="rgba(30, 41, 59, 0.08)" />
            <stop offset="100%" stopColor="rgba(10, 14, 20, 0.65)" />
          </radialGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#microGrid)" />
        <rect width="1920" height="1080" fill="url(#topSpot)" />
      </svg>

      {/* 3 Numbered Frosted Plates */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBottom: 95,
        }}
      >
        <div style={{ display: 'flex', gap: 110, alignItems: 'center' }}>
          {items.map((item, idx) => {
            const enter = interpolate(frame, [6 + idx * 14, 26 + idx * 14], [0, 1], {
              easing: EDITORIAL_EASE,
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const ySlide = interpolate(enter, [0, 1], [20, 0]);
            return (
              <div
                key={item.num}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 18,
                  opacity: enter,
                  transform: `translateY(${ySlide}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fonts.sans,
                    fontSize: 34,
                    fontWeight: 300,
                    color: '#E2E8F0',
                  }}
                >
                  {item.num}
                </div>

                {/* Frosted Glass Vertical Plate */}
                <div
                  style={{
                    width: 340,
                    height: 460,
                    borderRadius: 14,
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {item.diagram === 'corridor' ? (
                    <svg width="340" height="460" viewBox="0 0 340 460">
                      <path
                        d="M 40 460 C 40 240, 110 150, 340 150"
                        fill="none"
                        stroke="rgba(148,163,184,0.28)"
                        strokeWidth="62"
                      />
                      <path
                        d="M 40 460 C 40 240, 110 150, 340 150"
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="3"
                        strokeDasharray="18 240"
                        strokeDashoffset={-pulsePos * 420}
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : null}
                  {item.diagram === 'split' ? (
                    <svg width="340" height="460" viewBox="0 0 340 460">
                      <line x1="0" y1="230" x2="105" y2="230" stroke="#38BDF8" strokeWidth="4" />
                      <line x1="235" y1="180" x2="340" y2="180" stroke="#E2E8F0" strokeWidth="3.5" />
                      <line x1="235" y1="280" x2="340" y2="280" stroke="#E2E8F0" strokeWidth="3.5" />
                      <rect
                        x="105"
                        y="120"
                        width="130"
                        height="220"
                        rx="16"
                        fill="rgba(148, 163, 184, 0.25)"
                        stroke="rgba(255,255,255,0.22)"
                      />
                      <polygon
                        points="170,180 198,230 170,280 142,230"
                        fill="none"
                        stroke="#F8FAFC"
                        strokeWidth="3"
                      />
                    </svg>
                  ) : null}
                  {item.diagram === 'pulse' ? (
                    <svg width="340" height="460" viewBox="0 0 340 460">
                      {[-80, -45, -15, 15, 45, 80].map((dx, i) => (
                        <path
                          key={i}
                          d={`M ${170 + dx} 40 Q ${170 + dx * 1.6} 230 ${170 + dx} 420`}
                          fill="none"
                          stroke="rgba(241, 245, 249, 0.55)"
                          strokeWidth="2"
                        />
                      ))}
                      <circle cx="170" cy="230" r="54" fill="#DC2626" stroke="#F8FAFC" strokeWidth="3" />
                      <circle
                        cx="170"
                        cy="230"
                        r={54 + pulsePos * 34}
                        fill="none"
                        stroke="rgba(220, 38, 38, 0.6)"
                        strokeWidth="2"
                        opacity={1 - pulsePos}
                      />
                    </svg>
                  ) : null}
                </div>

                <div
                  style={{
                    fontFamily: theme.fonts.sans,
                    fontSize: 28,
                    fontWeight: 300,
                    color: '#CBD5E1',
                  }}
                >
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
