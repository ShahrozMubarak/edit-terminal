import React, { useMemo } from 'react';
import { geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry, LineString } from 'geojson';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import countries110m from 'world-atlas/countries-110m.json';
import land110m from 'world-atlas/land-110m.json';
import { EvaluatedEarthCamera } from '../../geo/earthCamera';
import { CountryHighlightSpec } from '../map/CountryHighlightLayer';
import { EarthMarkerSpec, EarthRouteSpec } from './EarthRoutesAndMarkers';
import { EarthBorderMode, EARTH_THEMES, EarthThemeId } from './EarthThemes';

export interface EarthFallback2DProps {
  themeId: EarthThemeId;
  camera: EvaluatedEarthCamera;
  borderMode: EarthBorderMode;
  highlights: readonly CountryHighlightSpec[];
  routes: readonly EarthRouteSpec[];
  markers: readonly EarthMarkerSpec[];
  kicker?: string;
  headline?: string;
  subtitle?: string;
  captionSource?: string;
}

/**
 * Zero-WebGL 2D orthographic globe fallback using d3-geo geoOrthographic().clipAngle(90).
 * Ensures deterministic rendering on systems without WebGL acceleration.
 */
export const EarthFallback2D: React.FC<EarthFallback2DProps> = ({
  themeId,
  camera,
  borderMode,
  highlights,
  routes,
  markers,
  kicker,
  headline,
  subtitle,
  captionSource,
}) => {
  const frame = useCurrentFrame();
  const theme = EARTH_THEMES[themeId];

  const { countries, landGeo, graticule } = useMemo(() => {
    const cTopo = countries110m as unknown as Topology;
    const lTopo = land110m as unknown as Topology;
    return {
      countries: feature(
        cTopo,
        cTopo.objects.countries as Parameters<typeof feature>[1]
      ) as unknown as FeatureCollection<Geometry>,
      landGeo: feature(
        lTopo,
        lTopo.objects.land as Parameters<typeof feature>[1]
      ) as unknown as FeatureCollection<Geometry>,
      graticule: geoGraticule10(),
    };
  }, []);

  const radiusPx = Math.max(260, Math.min(820, (5.5 / camera.distance) * 380));
  const projection = useMemo(() => {
    const viewLon = camera.lon - camera.earthRotationDeg;
    return geoOrthographic()
      .translate([960, 540])
      .scale(radiusPx)
      .clipAngle(90)
      .rotate([-viewLon, -camera.lat, camera.rollDeg]);
  }, [camera.lon, camera.earthRotationDeg, camera.lat, camera.rollDeg, radiusPx]);

  const pathGen = useMemo(() => geoPath(projection), [projection]);
  const hlMap = useMemo(() => {
    const m = new Map<string, CountryHighlightSpec>();
    for (const h of highlights) m.set(h.isoId, h);
    return m;
  }, [highlights]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backdropColor }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <radialGradient id="earth2d-atmo" cx="50%" cy="50%" r="50%">
            <stop offset="82%" stopColor={theme.atmosphereColor} stopOpacity={0} />
            <stop offset="100%" stopColor={theme.atmosphereColor} stopOpacity={0.35} />
          </radialGradient>
        </defs>

        <circle
          cx={960}
          cy={540}
          r={radiusPx * 1.07}
          fill="url(#earth2d-atmo)"
        />
        <circle
          cx={960}
          cy={540}
          r={radiusPx}
          fill={themeId === 'historical-paper' ? '#8C9B92' : '#08172B'}
          stroke={theme.atmosphereColor}
          strokeOpacity={0.38}
          strokeWidth={2}
        />

        <path
          d={pathGen(graticule) ?? ''}
          fill="none"
          stroke={theme.baseBorderColor}
          strokeOpacity={0.14}
          strokeWidth={0.8}
        />

        {borderMode === 'coastline-only' ? (
          <path
            d={pathGen(landGeo) ?? ''}
            fill={themeId === 'historical-paper' ? '#D6C29D' : '#1E3147'}
            stroke={theme.baseBorderColor}
            strokeOpacity={theme.baseBorderOpacity}
            strokeWidth={1.1}
          />
        ) : borderMode === 'modern' ? (
          countries.features.map((feat, idx) => {
            const id = String((feat as Feature & { id?: string | number }).id ?? '');
            const hl = hlMap.get(id);
            return (
              <path
                key={`${id}-${idx}`}
                d={pathGen(feat) ?? ''}
                fill={
                  hl
                    ? hl.color
                    : themeId === 'historical-paper'
                      ? '#D6C29D'
                      : '#22364C'
                }
                fillOpacity={hl ? (hl.fillOpacity ?? 0.36) : 0.88}
                stroke={hl ? hl.color : theme.baseBorderColor}
                strokeOpacity={hl ? 0.95 : theme.baseBorderOpacity}
                strokeWidth={hl ? 1.4 : 0.75}
              />
            );
          })
        ) : null}

        {routes.map((route) => {
          const progress = interpolate(
            frame,
            [route.startFrame, route.startFrame + route.drawFrames],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          if (progress <= 0.01 || route.coordinates.length < 2) return null;
          const coords =
            route.kind === 'maritime'
              ? route.coordinates
              : (() => {
                  const interp = geoInterpolate(
                    route.coordinates[0],
                    route.coordinates[route.coordinates.length - 1]
                  );
                  return Array.from({ length: 41 }, (_, i) => interp(i / 40));
                })();
          const count = Math.max(2, Math.round(progress * coords.length));
          const line: Feature<LineString> = {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: coords.slice(0, count) as [number, number][],
            },
          };
          return (
            <path
              key={route.id}
              d={pathGen(line) ?? ''}
              fill="none"
              stroke={
                route.color ??
                (route.kind === 'maritime'
                  ? theme.defaultRouteMaritimeColor
                  : theme.defaultRouteAviationColor)
              }
              strokeWidth={2.8}
              strokeLinecap="round"
            />
          );
        })}

        {markers.map((marker) => {
          const pt = projection([marker.lon, marker.lat]);
          if (!pt) return null;
          return (
            <g key={marker.id} transform={`translate(${pt[0]}, ${pt[1]})`}>
              <circle
                r={5.5}
                fill={marker.color ?? theme.accentColor}
                stroke={theme.labelHaloColor}
                strokeWidth={1.6}
              />
              <text
                x={12}
                y={4}
                fill={theme.labelColor}
                stroke={theme.labelHaloColor}
                strokeWidth={3.5}
                paintOrder="stroke"
                fontFamily={theme.labelFont}
                fontSize={16}
                fontWeight={600}
              >
                {marker.label}
              </text>
            </g>
          );
        })}
      </svg>

      {headline ? (
        <div
          style={{
            position: 'absolute',
            left: 80,
            top: 64,
            maxWidth: 680,
          }}
        >
          {kicker ? (
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 13,
                letterSpacing: '0.16em',
                color: theme.accentColor,
                marginBottom: 8,
              }}
            >
              {kicker}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: theme.labelFont,
              fontSize: 52,
              fontWeight: 700,
              color: theme.titleColor,
              lineHeight: 1.06,
              marginBottom: 10,
            }}
          >
            {headline}
          </div>
          {subtitle ? (
            <div
              style={{
                fontFamily: theme.labelFont,
                fontSize: 20,
                color: theme.subtitleColor,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      ) : null}

      {captionSource ? (
        <div
          style={{
            position: 'absolute',
            left: 80,
            bottom: 36,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            color: theme.subtitleColor,
          }}
        >
          {captionSource}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
