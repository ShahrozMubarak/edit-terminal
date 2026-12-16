import { Easing } from 'remotion';
import * as THREE from 'three';
import {
  EARTH_RADIUS,
  latLonToCartesian,
  shortestAngleDeltaDeg,
} from './spherical';

export type EarthCameraEasing =
  | 'linear'
  | 'cubicInOut'
  | 'editorialOut'
  | 'quartInOut';

export interface EarthCameraKeyframe {
  frame: number;
  /** Target longitude in degrees [-180, 180] */
  lon: number;
  /** Target latitude in degrees [-85, 85] */
  lat: number;
  /** Distance from Earth center (EARTH_RADIUS = 2.0) */
  distance: number;
  /** Pitch angle in degrees looking above/below nadir (0 = straight down at target) */
  tiltDeg?: number;
  /** Horizon bank roll angle in degrees */
  rollDeg?: number;
  /** Independent Earth Y-axis spin rotation in degrees */
  earthRotationDeg?: number;
  /** Vertical field of view in degrees */
  fov?: number;
  /** Easing curve used transitioning INTO this keyframe */
  easing?: EarthCameraEasing;
}

export interface EvaluatedEarthCamera {
  position: [number, number, number];
  target: [number, number, number];
  up: [number, number, number];
  earthRotationYRad: number;
  fov: number;
  lon: number;
  lat: number;
  distance: number;
  tiltDeg: number;
  rollDeg: number;
  earthRotationDeg: number;
}

function applyEarthEasing(t: number, mode: EarthCameraEasing = 'cubicInOut'): number {
  const clamped = Math.max(0, Math.min(1, t));
  switch (mode) {
    case 'linear':
      return clamped;
    case 'editorialOut':
      return Easing.bezier(0.22, 1, 0.36, 1)(clamped);
    case 'quartInOut':
      return Easing.inOut(Easing.poly(4))(clamped);
    case 'cubicInOut':
    default:
      return Easing.inOut(Easing.cubic)(clamped);
  }
}

/**
 * Evaluates deterministic camera orbital coordinates, look target, tilt, roll, and Earth
 * spin from an ordered list of frame keyframes. Zero wall-clock state.
 */
export function evaluateEarthCamera(
  frame: number,
  keyframes: readonly EarthCameraKeyframe[],
  defaults: Partial<EarthCameraKeyframe> = {}
): EvaluatedEarthCamera {
  const fallback: EarthCameraKeyframe = {
    frame: 0,
    lon: defaults.lon ?? 20,
    lat: defaults.lat ?? 24,
    distance: defaults.distance ?? 5.6,
    tiltDeg: defaults.tiltDeg ?? 0,
    rollDeg: defaults.rollDeg ?? 0,
    earthRotationDeg: defaults.earthRotationDeg ?? 0,
    fov: defaults.fov ?? 36,
  };

  if (keyframes.length === 0) {
    return buildCameraMatrices(fallback);
  }

  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
  if (frame <= sorted[0].frame) {
    return buildCameraMatrices({ ...fallback, ...sorted[0] });
  }
  const last = sorted[sorted.length - 1];
  if (frame >= last.frame) {
    return buildCameraMatrices({ ...fallback, ...last });
  }

  let k0 = sorted[0];
  let k1 = last;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (frame >= sorted[i].frame && frame <= sorted[i + 1].frame) {
      k0 = sorted[i];
      k1 = sorted[i + 1];
      break;
    }
  }

  const span = Math.max(1, k1.frame - k0.frame);
  const rawT = (frame - k0.frame) / span;
  const t = applyEarthEasing(rawT, k1.easing ?? 'cubicInOut');

  const lon0 = k0.lon;
  const lon1 = k1.lon;
  const lon = lon0 + shortestAngleDeltaDeg(lon0, lon1) * t;

  const lat0 = k0.lat;
  const lat1 = k1.lat;
  const lat = lat0 + (lat1 - lat0) * t;

  const dist0 = k0.distance;
  const dist1 = k1.distance;
  const distance = dist0 + (dist1 - dist0) * t;

  const tilt0 = k0.tiltDeg ?? defaults.tiltDeg ?? 0;
  const tilt1 = k1.tiltDeg ?? defaults.tiltDeg ?? 0;
  const tiltDeg = tilt0 + (tilt1 - tilt0) * t;

  const roll0 = k0.rollDeg ?? defaults.rollDeg ?? 0;
  const roll1 = k1.rollDeg ?? defaults.rollDeg ?? 0;
  const rollDeg = roll0 + (roll1 - roll0) * t;

  const rot0 = k0.earthRotationDeg ?? defaults.earthRotationDeg ?? 0;
  const rot1 = k1.earthRotationDeg ?? defaults.earthRotationDeg ?? 0;
  const earthRotationDeg = rot0 + (rot1 - rot0) * t;

  const fov0 = k0.fov ?? defaults.fov ?? 36;
  const fov1 = k1.fov ?? defaults.fov ?? 36;
  const fov = fov0 + (fov1 - fov0) * t;

  return buildCameraMatrices({
    frame,
    lon,
    lat,
    distance,
    tiltDeg,
    rollDeg,
    earthRotationDeg,
    fov,
  });
}

function buildCameraMatrices(state: EarthCameraKeyframe): EvaluatedEarthCamera {
  const distance = Math.max(EARTH_RADIUS + 0.35, state.distance);
  const latClamped = Math.max(-85, Math.min(85, state.lat));
  const [nx, ny, nz] = latLonToCartesian(latClamped, state.lon, 1);

  const nVec = new THREE.Vector3(nx, ny, nz).normalize();
  const posVec = nVec.clone().multiplyScalar(distance);

  const refUp =
    Math.abs(nVec.y) > 0.96
      ? new THREE.Vector3(0, 0, -1)
      : new THREE.Vector3(0, 1, 0);
  const east = new THREE.Vector3().crossVectors(refUp, nVec).normalize();
  const north = new THREE.Vector3().crossVectors(nVec, east).normalize();

  const tiltDeg = Math.max(-45, Math.min(45, state.tiltDeg ?? 0));
  const tiltRad = (tiltDeg * Math.PI) / 180;
  const altitudeLever = Math.max(0.5, distance - EARTH_RADIUS * 0.45);
  const targetVec = north
    .clone()
    .multiplyScalar(Math.tan(tiltRad) * altitudeLever);

  const forward = targetVec.clone().sub(posVec).normalize();
  const right0 = new THREE.Vector3().crossVectors(forward, north).normalize();
  const up0 = new THREE.Vector3().crossVectors(right0, forward).normalize();

  const rollDeg = state.rollDeg ?? 0;
  const rollRad = (rollDeg * Math.PI) / 180;
  const upVec = up0
    .clone()
    .multiplyScalar(Math.cos(rollRad))
    .add(right0.clone().multiplyScalar(Math.sin(rollRad)))
    .normalize();

  return {
    position: [posVec.x, posVec.y, posVec.z],
    target: [targetVec.x, targetVec.y, targetVec.z],
    up: [upVec.x, upVec.y, upVec.z],
    earthRotationYRad: ((state.earthRotationDeg ?? 0) * Math.PI) / 180,
    fov: state.fov ?? 36,
    lon: state.lon,
    lat: latClamped,
    distance,
    tiltDeg,
    rollDeg,
    earthRotationDeg: state.earthRotationDeg ?? 0,
  };
}

/**
 * Projects an Earth-local [lat, lon] point cleanly onto 2D viewport pixel coordinates,
 * returning visible=false when the location rotates past the Earth's horizon limb.
 */
export function projectGlobePointToScreen(
  lat: number,
  lon: number,
  camState: EvaluatedEarthCamera,
  viewport: { width: number; height: number } = { width: 1920, height: 1080 },
  radius = EARTH_RADIUS * 1.01
): { x: number; y: number; visible: boolean; facingScore: number } {
  const localPos = new THREE.Vector3(...latLonToCartesian(lat, lon, radius));
  const worldPos = localPos.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    camState.earthRotationYRad
  );

  const camPos = new THREE.Vector3(...camState.position);
  const surfaceNormal = worldPos.clone().normalize();
  const toCamera = camPos.clone().sub(worldPos).normalize();
  const facingScore = surfaceNormal.dot(toCamera);

  const cam = new THREE.PerspectiveCamera(
    camState.fov,
    viewport.width / viewport.height,
    0.1,
    100
  );
  cam.position.copy(camPos);
  cam.up.set(...camState.up);
  cam.lookAt(...camState.target);
  cam.updateMatrixWorld();

  const ndc = worldPos.clone().project(cam);
  const x = (ndc.x * 0.5 + 0.5) * viewport.width;
  const y = (-ndc.y * 0.5 + 0.5) * viewport.height;

  const inFrame =
    x >= 40 && x <= viewport.width - 40 && y >= 40 && y <= viewport.height - 40;

  return {
    x,
    y,
    visible: facingScore > 0.14 && inFrame && ndc.z >= -1 && ndc.z <= 1,
    facingScore,
  };
}
