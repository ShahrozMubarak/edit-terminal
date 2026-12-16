import React, { useEffect, useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import {
  EARTH_RADIUS,
  latLonToCartesian,
  sampleGreatCircleArc,
  sampleMaritimeSurfaceRoute,
} from '../../geo/spherical';
import { CityMarkerVariant } from '../map/CityMarker';

export type EarthRouteKind = 'maritime' | 'aviation' | 'great-circle';

export interface EarthRouteSpec {
  id: string;
  kind: EarthRouteKind;
  coordinates: readonly [number, number][];
  startFrame: number;
  drawFrames: number;
  color?: string;
  maxAltitude?: number;
  showLeadMarker?: boolean;
}

export interface EarthMarkerSpec {
  id: string;
  label: string;
  lat: number;
  lon: number;
  variant?: CityMarkerVariant;
  color?: string;
  startFrame?: number;
}

export interface EarthRoutesAndMarkersProps {
  routes: readonly EarthRouteSpec[];
  markers: readonly EarthMarkerSpec[];
  defaultMaritimeColor: string;
  defaultAviationColor: string;
  defaultMarkerColor: string;
}

/**
 * Renders navigable surface maritime routes vs. elevated great-circle/aviation arcs,
 * plus deterministic 3D surface pin beacons on the rotating Earth sphere.
 */
export const EarthRoutesAndMarkers: React.FC<EarthRoutesAndMarkersProps> = ({
  routes,
  markers,
  defaultMaritimeColor,
  defaultAviationColor,
  defaultMarkerColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const preparedRoutes = useMemo(() => {
    return routes
      .filter((r) => r.coordinates.length >= 2)
      .map((route) => {
        const pts =
          route.kind === 'maritime'
            ? sampleMaritimeSurfaceRoute(route.coordinates, {
                samplesPerSegment: 14,
                radius: EARTH_RADIUS,
                surfaceOffset: 0.015,
              })
            : sampleGreatCircleArc(
                route.coordinates[0],
                route.coordinates[route.coordinates.length - 1],
                {
                  steps: 72,
                  radius: EARTH_RADIUS,
                  maxAltitude: route.maxAltitude ?? 0.24,
                }
              );

        const flat = new Float32Array(pts.length * 3);
        for (let i = 0; i < pts.length; i++) {
          flat[i * 3] = pts[i][0];
          flat[i * 3 + 1] = pts[i][1];
          flat[i * 3 + 2] = pts[i][2];
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(flat, 3));

        const color =
          route.color ??
          (route.kind === 'maritime'
            ? defaultMaritimeColor
            : defaultAviationColor);

        const mat = new THREE.LineBasicMaterial({
          color: new THREE.Color(color),
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
        });
        const lineObj = new THREE.Line(geo, mat);

        return {
          route,
          pts,
          geo,
          mat,
          lineObj,
          color,
        };
      });
  }, [routes, defaultMaritimeColor, defaultAviationColor]);

  useEffect(() => {
    return () => {
      for (const item of preparedRoutes) {
        item.geo.dispose();
        item.mat.dispose();
      }
    };
  }, [preparedRoutes]);

  return (
    <group>
      {preparedRoutes.map((entry) => {
        const progress = interpolate(
          frame,
          [entry.route.startFrame, entry.route.startFrame + entry.route.drawFrames],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
        if (progress <= 0.01 || entry.pts.length < 2) return null;

        const visibleVerts = Math.max(
          2,
          Math.round(progress * entry.pts.length)
        );
        entry.geo.setDrawRange(0, visibleVerts);

        const leadIdx = Math.min(entry.pts.length - 1, visibleVerts - 1);
        const leadPos = entry.pts[leadIdx];

        return (
          <group key={entry.route.id}>
            <primitive object={entry.lineObj} />
            {(entry.route.showLeadMarker ?? true) && progress < 0.995 ? (
              <mesh position={leadPos}>
                <sphereGeometry args={[0.024, 14, 14]} />
                <meshBasicMaterial color={entry.color} />
              </mesh>
            ) : null}
          </group>
        );
      })}

      {markers.map((marker, idx) => {
        const start = marker.startFrame ?? 10 + idx * 5;
        const localFrame = frame - start;
        if (localFrame < 0) return null;

        const pop = spring({
          frame: localFrame,
          fps,
          config: { damping: 200, stiffness: 140, mass: 1 },
        });

        const pos = latLonToCartesian(
          marker.lat,
          marker.lon,
          EARTH_RADIUS * 1.01
        );
        const normalVec = new THREE.Vector3(...pos).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          normalVec
        );

        const pulsePhase = ((frame + idx * 14) % 48) / 48;
        const pulseScale = 0.7 + pulsePhase * 1.8;
        const pulseOpacity = (1 - pulsePhase) * 0.65 * pop;
        const color = marker.color ?? defaultMarkerColor;

        return (
          <group key={marker.id} position={pos} quaternion={quat}>
            <mesh scale={pop}>
              <sphereGeometry args={[0.022, 14, 14]} />
              <meshBasicMaterial color={color} />
            </mesh>
            <mesh scale={pulseScale}>
              <ringGeometry args={[0.032, 0.044, 24]} />
              <meshBasicMaterial
                color={color}
                transparent
                opacity={pulseOpacity}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
