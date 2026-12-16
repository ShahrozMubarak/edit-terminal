import React, { useMemo } from 'react';
import { getLength, getPointAtLength } from '@remotion/paths';
import { geoPath, geoNaturalEarth1 } from 'd3-geo';
import { interpolate, useCurrentFrame } from 'remotion';
import {
  buildProjectedWorldMap,
  HIGHLIGHTED_COUNTRIES,
  loadWorldCountries,
} from '../../geo/worldData';
import { BRAND } from '../../theme/brand';

export interface StrategicMapProps {
  startZoom?: number;
  endZoom?: number;
  zoomStartFrame?: number;
  zoomEndFrame?: number;
  highlightStartFrame?: number;
  routeStartFrame?: number;
  routeEndFrame?: number;
  showLabels?: boolean;
}

const HUB_SET = new Set<string>(HIGHLIGHTED_COUNTRIES.hubIds);
const CHOKEPOINT_SET = new Set<string>(HIGHLIGHTED_COUNTRIES.chokepointIds);

export const StrategicMap: React.FC<StrategicMapProps> = ({
  startZoom = 1.0,
  endZoom = 1.0,
  zoomStartFrame = 0,
  zoomEndFrame = 120,
  highlightStartFrame = 15,
  routeStartFrame = 30,
  routeEndFrame = 135,
  showLabels = true,
}) => {
  const frame = useCurrentFrame();

  const mapData = useMemo(() => {
    const world = loadWorldCountries();
    const projection = geoNaturalEarth1().fitExtent(
      [
        [50, 70],
        [BRAND.layout.width - 50, BRAND.layout.height - 60],
      ],
      world
    );
    const pathGenerator = geoPath(projection);
    const projectedBase = buildProjectedWorldMap(
      BRAND.layout.width,
      BRAND.layout.height
    );
    const countryPaths = projectedBase.countries.map((feature) => ({
      id: String(feature.id ?? ''),
      name: feature.properties?.name ?? '',
      d: pathGenerator(feature) ?? '',
    }));
    const routeTotalLength = projectedBase.routePath
      ? getLength(projectedBase.routePath)
      : 0;
    return {
      ...projectedBase,
      countryPaths,
      routeTotalLength,
    };
  }, []);

  const zoomProgress =
    endZoom === startZoom
      ? 0
      : interpolate(frame, [zoomStartFrame, zoomEndFrame], [0, 1], {
          easing: BRAND.easing.cameraGlide,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const zoom = interpolate(zoomProgress, [0, 1], [startZoom, endZoom]);
  const focusX = interpolate(
    zoomProgress,
    [0, 1],
    [BRAND.layout.width / 2, mapData.corridorCenter.x]
  );
  const focusY = interpolate(
    zoomProgress,
    [0, 1],
    [BRAND.layout.height / 2, mapData.corridorCenter.y]
  );

  const highlightMix = interpolate(
    frame,
    [highlightStartFrame, highlightStartFrame + 30],
    [0, 1],
    {
      easing: BRAND.easing.editorialSettle,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const routeProgress = interpolate(
    frame,
    [routeStartFrame, routeEndFrame],
    [0, 1],
    {
      easing: BRAND.easing.routeDraw,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const labelScale = 1 / Math.pow(zoom, 0.85);
  const strokeScale = 1 / Math.sqrt(zoom);

  const leadPoint =
    mapData.routePath && routeProgress > 0.01
      ? getPointAtLength(
          mapData.routePath,
          Math.min(mapData.routeTotalLength, mapData.routeTotalLength * routeProgress)
        )
      : null;

  const pulsePhase = (frame % 45) / 45;
  const pulseRadius = interpolate(pulsePhase, [0, 1], [5, 18]);
  const pulseOpacity = interpolate(pulsePhase, [0, 1], [0.75, 0]);

  return (
    <svg
      width={BRAND.layout.width}
      height={BRAND.layout.height}
      viewBox={`0 0 ${BRAND.layout.width} ${BRAND.layout.height}`}
      style={{ display: 'block', backgroundColor: BRAND.colors.background }}
    >
      <defs>
        <radialGradient id="oceanGlow" cx="52%" cy="46%" r="65%">
          <stop offset="0%" stopColor="#10253D" stopOpacity={0.95} />
          <stop offset="100%" stopColor={BRAND.colors.background} stopOpacity={1} />
        </radialGradient>
      </defs>

      <rect
        width={BRAND.layout.width}
        height={BRAND.layout.height}
        fill="url(#oceanGlow)"
      />

      <g
        transform={`translate(${BRAND.layout.width / 2}, ${BRAND.layout.height / 2}) scale(${zoom}) translate(${-focusX}, ${-focusY})`}
      >
        {/* Graticule */}
        <path
          d={mapData.graticulePath}
          fill="none"
          stroke={BRAND.colors.graticule}
          strokeWidth={1 * strokeScale}
        />

        {/* Countries */}
        {mapData.countryPaths.map((country, idx) => {
          const isHub = HUB_SET.has(country.id);
          const isChokepoint = CHOKEPOINT_SET.has(country.id);
          let fill: string = BRAND.colors.land;
          let fillOpacity = 1;
          let stroke: string = BRAND.colors.landStroke;

          if (isHub && highlightMix > 0) {
            fill = BRAND.colors.goldAccent;
            fillOpacity = 0.25 + 0.65 * highlightMix;
            stroke = BRAND.colors.goldAccent;
          } else if (isChokepoint && highlightMix > 0) {
            fill = BRAND.colors.conflictAccent;
            fillOpacity = 0.25 + 0.7 * highlightMix;
            stroke = BRAND.colors.conflictAccent;
          }

          return (
            <g key={`${country.id || 'c'}-${idx}`}>
              <path
                d={country.d}
                fill={BRAND.colors.land}
                stroke={BRAND.colors.landStroke}
                strokeWidth={0.75 * strokeScale}
              />
              {(isHub || isChokepoint) && highlightMix > 0 ? (
                <path
                  d={country.d}
                  fill={fill}
                  fillOpacity={fillOpacity}
                  stroke={stroke}
                  strokeWidth={1.35 * strokeScale}
                />
              ) : null}
            </g>
          );
        })}

        {/* Geodesic Maritime Route */}
        {mapData.routePath && routeProgress > 0 ? (
          <g>
            <path
              d={mapData.routePath}
              fill="none"
              stroke={BRAND.colors.goldAccent}
              strokeOpacity={0.22}
              strokeWidth={7 * strokeScale}
              strokeLinecap="round"
              strokeDasharray={mapData.routeTotalLength}
              strokeDashoffset={mapData.routeTotalLength * (1 - routeProgress)}
            />
            <path
              d={mapData.routePath}
              fill="none"
              stroke={BRAND.colors.goldAccent}
              strokeWidth={2.8 * strokeScale}
              strokeLinecap="round"
              strokeDasharray={mapData.routeTotalLength}
              strokeDashoffset={mapData.routeTotalLength * (1 - routeProgress)}
            />
          </g>
        ) : null}

        {/* Lead Vessel Marker */}
        {leadPoint && routeProgress > 0.02 && routeProgress < 0.995 ? (
          <circle
            cx={leadPoint.x}
            cy={leadPoint.y}
            r={5.5 * labelScale}
            fill={BRAND.colors.primaryText}
            stroke={BRAND.colors.goldAccent}
            strokeWidth={2.5 * labelScale}
          />
        ) : null}

        {/* Waypoint Markers & Labels */}
        {mapData.waypoints.map((wp, i) => {
          const threshold = i / Math.max(1, mapData.waypoints.length - 1);
          const wpAppear = interpolate(
            routeProgress,
            [Math.max(0, threshold - 0.08), Math.min(1, threshold + 0.04)],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const isChokepoint = wp.role === 'chokepoint';
          const markerColor = isChokepoint
            ? BRAND.colors.conflictAccent
            : BRAND.colors.goldAccent;
          const visibleOpacity = showLabels ? wpAppear : highlightMix;

          if (visibleOpacity <= 0.01) return null;

          const pillW = wp.label.length * 8.2 + 20;
          const pillH = 26;
          const ox = wp.labelOffset[0];
          const oy = wp.labelOffset[1];

          return (
            <g
              key={wp.id}
              transform={`translate(${wp.x}, ${wp.y})`}
              opacity={visibleOpacity}
            >
              {isChokepoint ? (
                <circle
                  cx={0}
                  cy={0}
                  r={pulseRadius * labelScale}
                  fill="none"
                  stroke={BRAND.colors.conflictAccent}
                  strokeWidth={1.6 * labelScale}
                  opacity={pulseOpacity}
                />
              ) : null}
              <circle
                cx={0}
                cy={0}
                r={4.2 * labelScale}
                fill={markerColor}
                stroke={BRAND.colors.background}
                strokeWidth={1.6 * labelScale}
              />

              {showLabels ? (
                <g transform={`scale(${labelScale})`}>
                  <line
                    x1={0}
                    y1={0}
                    x2={ox}
                    y2={oy}
                    stroke={markerColor}
                    strokeWidth={1.2}
                    strokeOpacity={0.8}
                  />
                  <g transform={`translate(${ox}, ${oy - pillH / 2})`}>
                    <rect
                      x={ox < 0 ? -pillW : 0}
                      y={0}
                      width={pillW}
                      height={pillH}
                      rx={4}
                      fill={BRAND.colors.secondaryBackground}
                      fillOpacity={0.92}
                      stroke={markerColor}
                      strokeWidth={1}
                    />
                    <text
                      x={ox < 0 ? -pillW / 2 : pillW / 2}
                      y={17.5}
                      textAnchor="middle"
                      fill={BRAND.colors.primaryText}
                      fontFamily={BRAND.fonts.uiSans}
                      fontSize={13}
                      fontWeight={600}
                      letterSpacing="0.02em"
                    >
                      {wp.label}
                    </text>
                  </g>
                </g>
              ) : null}
            </g>
          );
        })}
      </g>
    </svg>
  );
};
