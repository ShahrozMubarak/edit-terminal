import React, { useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import { AnimatedTradeRoute } from '../../components/map/AnimatedTradeRoute';
import { CinematicCamera } from '../../components/map/CinematicCamera';
import { CityMarker } from '../../components/map/CityMarker';
import { CountryHighlightLayer } from '../../components/map/CountryHighlightLayer';
import { IntelligentMapLabels } from '../../components/map/IntelligentMapLabels';
import { MapTerrainBackdrop } from '../../components/map/MapTerrainBackdrop';
import { LowerThird, SourceCitation } from '../../components/ui/DocumentaryChrome';
import { MapLabelInput } from '../../geo/labels';
import {
  buildWorldMapAtlas,
  HORMUZ_FEEDER_COORDS,
  MARITIME_ROUTE_COORDS,
} from '../../geo/worldData';
import { BRAND } from '../../theme/brand';

export const MAP_ROUTES_LABELS_SHOWCASE_META = {
  id: 'MapRoutesLabelsShowcase',
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 300,
} as const;

export const MapRoutesLabelsShowcase: React.FC = () => {
  const { atlas110m, atlas50m } = useMemo(
    () => ({
      atlas110m: buildWorldMapAtlas('110m', 1920, 1080),
      atlas50m: buildWorldMapAtlas('50m', 1920, 1080),
    }),
    []
  );

  const p = (c: [number, number]): [number, number] =>
    atlas50m.projectPoint(c) ?? [960, 540];

  const focus = p([45, 20]);
  const keyframes = [
    { frame: 0, focus, zoom: 2.35 },
    { frame: 299, focus, zoom: 2.45 },
  ];

  const points = [
    { id: 'suez', label: 'Suez Canal', coords: [32.3, 31.27] as [number, number], variant: 'chokepoint' as const, role: 'chokepoint' as const, priority: 10, startFrame: 20 },
    { id: 'cairo', label: 'Cairo', coords: [31.24, 30.04] as [number, number], variant: 'capital' as const, role: 'city' as const, priority: 7, startFrame: 35 },
    { id: 'jeddah', label: 'Jeddah', coords: [39.17, 21.49] as [number, number], variant: 'port' as const, role: 'city' as const, priority: 6, startFrame: 55 },
    { id: 'bab', label: 'Bab el-Mandeb', coords: [43.33, 12.58] as [number, number], variant: 'chokepoint' as const, role: 'chokepoint' as const, priority: 10, startFrame: 80 },
    { id: 'djibouti', label: 'Djibouti', coords: [43.14, 11.59] as [number, number], variant: 'port' as const, role: 'city' as const, priority: 7, startFrame: 95 },
    { id: 'hormuz', label: 'Strait of Hormuz', coords: [56.3, 26.5] as [number, number], variant: 'chokepoint' as const, role: 'chokepoint' as const, priority: 9, startFrame: 120 },
    { id: 'mumbai', label: 'Mumbai', coords: [72.88, 19.08] as [number, number], variant: 'port' as const, role: 'hub' as const, priority: 9, startFrame: 145 },
  ].map((pt) => {
    const [x, y] = p(pt.coords);
    return { ...pt, x, y };
  });

  const labels: MapLabelInput[] = points.map((pt) => ({
    id: pt.id,
    text: pt.label,
    x: pt.x,
    y: pt.y,
    role: pt.role,
    priority: pt.priority,
    startFrame: pt.startFrame + 6,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      <CinematicCamera keyframes={keyframes}>
        {({ zoom }) => (
          <g>
            <MapTerrainBackdrop
              landPath={atlas110m.landPath}
              graticulePath={atlas110m.graticulePath}
              zoom={zoom}
              showBathymetry
              showTerrainTexture={false}
            />
            <CountryHighlightLayer
              countries={atlas110m.countries}
              countryById={atlas50m.countryById}
              highlights={[
                { isoId: '818', color: BRAND.colors.conflictAccent, startFrame: 10, fillOpacity: 0.35 },
                { isoId: '887', color: BRAND.colors.conflictAccent, startFrame: 40, fillOpacity: 0.35 },
                { isoId: '356', color: BRAND.colors.goldAccent, startFrame: 90, fillOpacity: 0.32 },
              ]}
              zoom={zoom}
            />
            <AnimatedTradeRoute
              coordinates={MARITIME_ROUTE_COORDS}
              projectLine={atlas50m.projectLine}
              startFrame={15}
              drawFrames={180}
              color={BRAND.colors.goldAccent}
              arrowCount={5}
              zoom={zoom}
            />
            <AnimatedTradeRoute
              coordinates={HORMUZ_FEEDER_COORDS}
              projectLine={atlas50m.projectLine}
              startFrame={115}
              drawFrames={95}
              color={BRAND.colors.conflictAccent}
              dashed
              arrowCount={2}
              zoom={zoom}
              showLeadMarker={false}
            />
            {points.map((pt) => (
              <CityMarker
                key={pt.id}
                x={pt.x}
                y={pt.y}
                variant={pt.variant}
                startFrame={pt.startFrame}
                zoom={zoom}
              />
            ))}
            <IntelligentMapLabels labels={labels} zoom={2.4} />
          </g>
        )}
      </CinematicCamera>
      <LowerThird
        tag="COMPONENT SHOWCASE // ROUTES, MARKERS & LABELS"
        title="Geodesic Arrows, Pulsing Chokepoints & Collision Solver"
        accent="conflict"
      />
      <SourceCitation text="Map data: Natural Earth 110m/50m (Public Domain)" />
    </AbsoluteFill>
  );
};
