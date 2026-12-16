import React, { useEffect, useMemo } from 'react';
import { geoEquirectangular, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { interpolate, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import countries50m from 'world-atlas/countries-50m.json';
import countries110m from 'world-atlas/countries-110m.json';
import {
  EARTH_RADIUS,
  extractCountryBorderPositions,
  extractSphericalBorders,
} from '../../geo/spherical';
import { CountryHighlightSpec } from '../map/CountryHighlightLayer';
import { EarthBorderMode } from './EarthThemes';

export interface EarthCountryOverlayProps {
  highlights: readonly CountryHighlightSpec[];
  borderMode: EarthBorderMode;
  borderDetail: '50m' | '110m';
  baseBorderColor: string;
  baseBorderOpacity: number;
  overlayCanvasSize: [number, number];
  segments: number;
}

const fcCache = new Map<'50m' | '110m', FeatureCollection<Geometry, { name: string }>>();

function getCountryCollection(
  detail: '50m' | '110m'
): FeatureCollection<Geometry, { name: string }> {
  const cached = fcCache.get(detail);
  if (cached) return cached;
  const topo = (detail === '50m' ? countries50m : countries110m) as unknown as Topology;
  const fc = feature(
    topo,
    topo.objects.countries as Parameters<typeof feature>[1]
  ) as unknown as FeatureCollection<Geometry, { name: string }>;
  fcCache.set(detail, fc);
  return fc;
}

/**
 * Renders aligned 3D base borders (modern OR coastline-only for historical mode) plus
 * crisp equirectangular CanvasTexture country fills and progressively drawn 3D outlines.
 */
export const EarthCountryOverlay: React.FC<EarthCountryOverlayProps> = ({
  highlights,
  borderMode,
  borderDetail,
  baseBorderColor,
  baseBorderOpacity,
  overlayCanvasSize,
  segments,
}) => {
  const frame = useCurrentFrame();
  const [canvasW, canvasH] = overlayCanvasSize;

  // 1. Base spherical border geometry (cached Float32Array)
  const baseBorderGeo = useMemo(() => {
    if (borderMode === 'none') return null;
    const positions = extractSphericalBorders(
      borderDetail,
      borderMode,
      EARTH_RADIUS * 1.003
    );
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [borderMode, borderDetail]);

  const baseBorderMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color(baseBorderColor),
        transparent: true,
        opacity: baseBorderOpacity,
        depthWrite: false,
      }),
    [baseBorderColor, baseBorderOpacity]
  );

  // 2. Highlighted country fill CanvasTexture (only in modern border mode!)
  const fillTexture = useMemo(() => {
    if (borderMode !== 'modern' || highlights.length === 0) return null;
    if (typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.clearRect(0, 0, canvasW, canvasH);
    const proj = geoEquirectangular()
      .center([0, 0])
      .translate([canvasW / 2, canvasH / 2])
      .scale(canvasW / (2 * Math.PI));
    const pathGen = geoPath(proj, ctx);
    const fc = getCountryCollection(borderDetail);

    const hlMap = new Map<string, CountryHighlightSpec>();
    for (const h of highlights) hlMap.set(h.isoId, h);

    for (const feat of fc.features) {
      const id = String((feat as Feature & { id?: string | number }).id ?? '');
      const spec = hlMap.get(id);
      if (!spec) continue;
      ctx.save();
      ctx.beginPath();
      pathGen(feat);
      ctx.fillStyle = spec.color;
      ctx.globalAlpha = spec.fillOpacity ?? 0.34;
      ctx.fill();
      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [borderMode, highlights, borderDetail, canvasW, canvasH]);

  const fillMaterial = useMemo(() => {
    if (!fillTexture) return null;
    return new THREE.MeshBasicMaterial({
      map: fillTexture,
      transparent: true,
      opacity: 1,
      depthWrite: false,
    });
  }, [fillTexture]);

  // 3. Highlighted country 3D outline geometries (animated via drawRange)
  const highlightOutlines = useMemo(() => {
    if (borderMode !== 'modern') return [];
    return highlights.map((spec) => {
      const positions = extractCountryBorderPositions(
        spec.isoId,
        borderDetail,
        EARTH_RADIUS * 1.0055
      );
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: new THREE.Color(spec.color),
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });
      return {
        spec,
        geo,
        mat,
        vertexCount: positions.length / 3,
      };
    });
  }, [borderMode, highlights, borderDetail]);

  useEffect(() => {
    return () => {
      baseBorderGeo?.dispose();
      baseBorderMat.dispose();
    };
  }, [baseBorderGeo, baseBorderMat]);

  useEffect(() => {
    return () => {
      fillTexture?.dispose();
      fillMaterial?.dispose();
    };
  }, [fillTexture, fillMaterial]);

  useEffect(() => {
    return () => {
      for (const h of highlightOutlines) {
        h.geo.dispose();
        h.mat.dispose();
      }
    };
  }, [highlightOutlines]);

  // Fade global fill texture smoothly after first highlight startFrame
  const minStart = highlights.reduce(
    (m, h) => Math.min(m, h.startFrame),
    Number.POSITIVE_INFINITY
  );
  const fillMix =
    fillMaterial && Number.isFinite(minStart)
      ? interpolate(frame, [minStart, minStart + 24], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  if (fillMaterial) {
    fillMaterial.opacity = fillMix;
  }

  return (
    <group>
      {baseBorderGeo ? (
        <lineSegments geometry={baseBorderGeo} material={baseBorderMat} />
      ) : null}

      {fillMaterial ? (
        <mesh material={fillMaterial}>
          <sphereGeometry args={[EARTH_RADIUS * 1.0025, segments, segments]} />
        </mesh>
      ) : null}

      {highlightOutlines.map((entry, idx) => {
        const dur = entry.spec.borderDrawFrames ?? 28;
        const progress = interpolate(
          frame,
          [entry.spec.startFrame, entry.spec.startFrame + dur],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
        if (progress <= 0.01 || entry.vertexCount === 0) return null;
        // Pair-aligned draw count so LineSegments pairs remain whole
        const drawVerts = Math.floor((entry.vertexCount * progress) / 2) * 2;
        entry.geo.setDrawRange(0, drawVerts);
        entry.mat.opacity = 0.35 + 0.65 * progress;
        return (
          <lineSegments
            key={`hl-${entry.spec.isoId}-${idx}`}
            geometry={entry.geo}
            material={entry.mat}
          />
        );
      })}
    </group>
  );
};
