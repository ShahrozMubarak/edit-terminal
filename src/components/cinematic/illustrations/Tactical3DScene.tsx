import React, { Component, useEffect, useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import {
  evaluateMaritimeBob,
  evaluateWeightedInertia,
} from '../../../cinematic/motionPhysics';

export type Tactical3DMode = 'tactical-xray-3d' | 'tactical-strait-3d';

class ThreeErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const Tactical2DFallback: React.FC<{ mode: Tactical3DMode }> = ({
  mode,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bob = evaluateMaritimeBob(frame, fps, { heavePx: 5, rollDeg: 1.5 });
  return (
    <svg viewBox="0 0 860 760" style={{ width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="tac2dBg" cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#1E3A5F" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#081423" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="430" cy="380" r="320" fill="url(#tac2dBg)" />
      {mode === 'tactical-xray-3d' ? (
        <g transform={`translate(430 ${380 + bob.yPx}) rotate(${bob.rollDeg})`}>
          <ellipse rx="230" ry="62" fill="rgba(56,189,248,0.12)" stroke="#38BDF8" strokeWidth="2.5" />
          {[-140, -70, 0, 70, 140].map((x) => (
            <line key={x} x1={x} y1="-48" x2={x} y2="48" stroke="#94A3B8" strokeWidth="3" />
          ))}
          <circle cx="-135" cy="0" r="24" fill="#38BDF8" opacity="0.85" />
        </g>
      ) : (
        <g>
          <path d="M120 460 Q430 280 740 420" fill="none" stroke="#E5B75B" strokeWidth="5" strokeDasharray="12 10" />
          <path d="M120 510 Q430 330 740 470" fill="none" stroke="#C85C5C" strokeWidth="5" strokeDasharray="12 10" />
          <rect
            x="380"
            y={355 + bob.yPx}
            width="100"
            height="24"
            rx="6"
            fill="#F1F5F9"
            transform={`rotate(${bob.rollDeg} 430 ${367 + bob.yPx})`}
          />
        </g>
      )}
    </svg>
  );
};

const CameraSplineRig: React.FC<{
  points: readonly [number, number, number][];
  lookAtTarget: readonly [number, number, number];
  fogColor: string;
  fogDensity: number;
}> = ({ points, lookAtTarget, fogColor, fogDensity }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera, scene } = useThree();

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
      ),
    [points]
  );

  useLayoutEffect(() => {
    const t = evaluateWeightedInertia(frame, 0, Math.max(1, durationInFrames - 1), 'heavy');
    const pos = curve.getPointAt(t);
    camera.position.copy(pos);
    camera.lookAt(lookAtTarget[0], lookAtTarget[1], lookAtTarget[2]);
    scene.fog = new THREE.FogExp2(fogColor, fogDensity);
  }, [camera, scene, curve, frame, durationInFrames, lookAtTarget, fogColor, fogDensity]);

  return null;
};

const TacticalXRayContent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bob = evaluateMaritimeBob(frame, fps, { heavePx: 0.08, rollDeg: 1.8 });

  const resources = useMemo(() => {
    const outerHullGeo = new THREE.CapsuleGeometry(0.72, 3.6, 12, 28);
    outerHullGeo.rotateZ(Math.PI / 2);

    const ribGeo = new THREE.TorusGeometry(0.54, 0.04, 10, 24);
    ribGeo.rotateY(Math.PI / 2);

    const sonarGeo = new THREE.SphereGeometry(0.32, 20, 20);
    const reactorGeo = new THREE.CylinderGeometry(0.24, 0.24, 1.1, 16);
    reactorGeo.rotateZ(Math.PI / 2);

    const outerMat = new THREE.MeshPhysicalMaterial({
      color: '#1E3A5F',
      transparent: true,
      opacity: 0.26,
      roughness: 0.2,
      metalness: 0.15,
      transmission: 0.35,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: '#94A3B8',
      roughness: 0.35,
      metalness: 0.7,
    });
    const sonarMat = new THREE.MeshStandardMaterial({
      color: '#38BDF8',
      emissive: '#38BDF8',
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    const reactorMat = new THREE.MeshStandardMaterial({
      color: '#E5B75B',
      emissive: '#E5B75B',
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.5,
    });

    return {
      outerHullGeo,
      ribGeo,
      sonarGeo,
      reactorGeo,
      outerMat,
      ribMat,
      sonarMat,
      reactorMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      resources.outerHullGeo.dispose();
      resources.ribGeo.dispose();
      resources.sonarGeo.dispose();
      resources.reactorGeo.dispose();
      resources.outerMat.dispose();
      resources.ribMat.dispose();
      resources.sonarMat.dispose();
      resources.reactorMat.dispose();
    };
  }, [resources]);

  return (
    <>
      <CameraSplineRig
        points={[
          [-4.2, 1.6, 5.2],
          [0, 1.1, 5.6],
          [3.6, 0.7, 4.6],
        ]}
        lookAtTarget={[0, 0, 0]}
        fogColor="#061220"
        fogDensity={0.075}
      />
      <ambientLight intensity={0.45} color="#94A3B8" />
      <directionalLight position={[4, 6, 4]} intensity={1.6} color="#F8FAFC" />
      <pointLight position={[-2.2, 0.4, 2]} intensity={1.5} color="#38BDF8" />

      <group
        position={[0, bob.yPx, 0]}
        rotation={[0, 0, THREE.MathUtils.degToRad(bob.rollDeg)]}
      >
        {/* Internal Structural Ribs */}
        {[-1.35, -0.75, -0.15, 0.45, 1.05].map((x) => (
          <mesh
            key={x}
            geometry={resources.ribGeo}
            material={resources.ribMat}
            position={[x, 0, 0]}
          />
        ))}
        {/* Bow Sonar Sphere */}
        <mesh
          geometry={resources.sonarGeo}
          material={resources.sonarMat}
          position={[-1.75, 0, 0]}
        />
        {/* Mid-ship Reactor / Payload Core */}
        <mesh
          geometry={resources.reactorGeo}
          material={resources.reactorMat}
          position={[0.4, 0, 0]}
        />
        {/* Translucent X-Ray Outer Hull (depthWrite=false) */}
        <mesh
          geometry={resources.outerHullGeo}
          material={resources.outerMat}
        />
      </group>
    </>
  );
};

const TacticalStraitContent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const bob = evaluateMaritimeBob(frame, fps, { heavePx: 0.06, rollDeg: 1.6 });
  const shipProgress = evaluateWeightedInertia(frame, 0, Math.max(1, durationInFrames - 1), 'heavy');

  const resources = useMemo(() => {
    const seaGeo = new THREE.PlaneGeometry(16, 12, 1, 1);
    seaGeo.rotateX(-Math.PI / 2);

    const inboundCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.5, 0.14, 1.8),
      new THREE.Vector3(-1.2, 0.14, 0.4),
      new THREE.Vector3(2.2, 0.14, 0.2),
      new THREE.Vector3(4.6, 0.14, 1.4),
    ]);
    const outboundCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.5, 0.14, 2.3),
      new THREE.Vector3(-1.1, 0.14, 0.9),
      new THREE.Vector3(2.2, 0.14, 0.7),
      new THREE.Vector3(4.6, 0.14, 1.9),
    ]);
    const inboundGeo = new THREE.TubeGeometry(inboundCurve, 40, 0.045, 8, false);
    const outboundGeo = new THREE.TubeGeometry(outboundCurve, 40, 0.045, 8, false);

    const hullGeo = new THREE.BoxGeometry(0.95, 0.24, 0.28);
    const beaconGeo = new THREE.OctahedronGeometry(0.18, 0);

    const seaMat = new THREE.MeshStandardMaterial({
      color: '#0B192B',
      roughness: 0.45,
      metalness: 0.2,
    });
    const inboundMat = new THREE.MeshStandardMaterial({
      color: '#E5B75B',
      emissive: '#E5B75B',
      emissiveIntensity: 0.35,
    });
    const outboundMat = new THREE.MeshStandardMaterial({
      color: '#C85C5C',
      emissive: '#C85C5C',
      emissiveIntensity: 0.35,
    });
    const shipMat = new THREE.MeshStandardMaterial({
      color: '#F1F5F9',
      roughness: 0.35,
      metalness: 0.4,
    });
    const beaconMat = new THREE.MeshStandardMaterial({
      color: '#38BDF8',
      emissive: '#38BDF8',
      emissiveIntensity: 0.55,
    });

    return {
      seaGeo,
      inboundCurve,
      inboundGeo,
      outboundGeo,
      hullGeo,
      beaconGeo,
      seaMat,
      inboundMat,
      outboundMat,
      shipMat,
      beaconMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      resources.seaGeo.dispose();
      resources.inboundGeo.dispose();
      resources.outboundGeo.dispose();
      resources.hullGeo.dispose();
      resources.beaconGeo.dispose();
      resources.seaMat.dispose();
      resources.inboundMat.dispose();
      resources.outboundMat.dispose();
      resources.shipMat.dispose();
      resources.beaconMat.dispose();
    };
  }, [resources]);

  const shipPos = resources.inboundCurve.getPointAt(shipProgress);

  return (
    <>
      <CameraSplineRig
        points={[
          [-2.8, 3.2, 5.4],
          [0, 2.8, 4.9],
          [2.4, 2.3, 4.2],
        ]}
        lookAtTarget={[0, 0.2, 0.6]}
        fogColor="#071322"
        fogDensity={0.055}
      />
      <ambientLight intensity={0.5} color="#CBD5E1" />
      <directionalLight position={[5, 7, 3]} intensity={1.7} color="#FFFBEB" />

      <mesh geometry={resources.seaGeo} material={resources.seaMat} />
      <mesh geometry={resources.inboundGeo} material={resources.inboundMat} />
      <mesh geometry={resources.outboundGeo} material={resources.outboundMat} />

      {/* Weighted Maritime Vessel */}
      <mesh
        geometry={resources.hullGeo}
        material={resources.shipMat}
        position={[shipPos.x, shipPos.y + 0.16 + bob.yPx, shipPos.z]}
        rotation={[THREE.MathUtils.degToRad(bob.rollDeg), 0, 0]}
      />

      {/* Tactical Chokepoint Beacons */}
      {[-1.2, 1.4].map((bx, i) => (
        <mesh
          key={bx}
          geometry={resources.beaconGeo}
          material={resources.beaconMat}
          position={[bx, 0.65 + Math.sin(frame * 0.08 + i) * 0.08, -0.4]}
          rotation={[0, frame * 0.03, 0]}
        />
      ))}
    </>
  );
};

export const Tactical3DScene: React.FC<{
  mode: Tactical3DMode;
  width?: number;
  height?: number;
}> = ({ mode, width = 860, height = 760 }) => {
  return (
    <ThreeErrorBoundary fallback={<Tactical2DFallback mode={mode} />}>
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ position: [0, 1.8, 5.4], fov: 42 }}
          style={{ width: '100%', height: '100%' }}
        >
          {mode === 'tactical-xray-3d' ? (
            <TacticalXRayContent />
          ) : (
            <TacticalStraitContent />
          )}
        </ThreeCanvas>
      </div>
    </ThreeErrorBoundary>
  );
};
