import React, { Component, useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';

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

export const KetoneBrain2DFallback: React.FC = () => {
  const frame = useCurrentFrame();
  const orbit = (frame / 90) * Math.PI * 2;
  return (
    <svg viewBox="0 0 800 760" style={{ width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="brainCore" cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor="#E5B75B" stopOpacity="0.4" />
          <stop offset="65%" stopColor="#1E3A5F" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#081423" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="400" cy="360" r="320" fill="url(#brainCore)" />
      <ellipse cx="400" cy="340" rx="190" ry="155" fill="#101F33" stroke="#E5B75B" strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = orbit + (i * Math.PI) / 3;
        const x = 400 + Math.cos(a) * 235;
        const y = 340 + Math.sin(a) * 145;
        return <circle key={i} cx={x} cy={y} r="14" fill="#E5B75B" opacity="0.9" />;
      })}
    </svg>
  );
};

const KetoneBrainSceneContent: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const rotY = interpolate(progress, [0, 1], [-0.45, 0.65]);
  const rotX = interpolate(progress, [0, 1], [0.18, -0.08]);

  const ketoneNodes = useMemo(() => {
    const items: Array<{ angle: number; radius: number; yBase: number; speed: number; size: number }> = [];
    for (let i = 0; i < 16; i++) {
      items.push({
        angle: (i / 16) * Math.PI * 2,
        radius: 1.8 + (i % 3) * 0.45,
        yBase: -1.8 + (i % 5) * 0.72,
        speed: 0.035 + (i % 4) * 0.008,
        size: 0.13 + (i % 3) * 0.04,
      });
    }
    return items;
  }, []);

  const brainGeo = useMemo(() => new THREE.IcosahedronGeometry(1.35, 2), []);

  return (
    <>
      <ambientLight intensity={0.45} color="#94A3B8" />
      <directionalLight position={[4, 5, 4]} intensity={1.8} color="#FFFBEB" />
      <pointLight position={[-3.5, -2.5, 2.5]} intensity={1.4} color="#E5B75B" />
      <pointLight position={[2.5, -3.5, -2]} intensity={0.9} color="#C85C5C" />

      <group rotation={[rotX, rotY, 0]}>
        {/* Neural / Brain Inner Core */}
        <mesh geometry={brainGeo} scale={[1.18, 0.94, 1.05]}>
          <meshStandardMaterial
            color="#1B324E"
            roughness={0.38}
            metalness={0.25}
            emissive="#E5B75B"
            emissiveIntensity={0.14}
          />
        </mesh>

        {/* Neural Wireframe Shell */}
        <mesh geometry={brainGeo} scale={[1.21, 0.97, 1.08]}>
          <meshBasicMaterial color="#E5B75B" wireframe transparent opacity={0.48} />
        </mesh>

        {/* Ascending / Orbiting Ketone Fuel Molecules */}
        {ketoneNodes.map((node, idx) => {
          const theta = node.angle + frame * node.speed;
          const y = ((node.yBase + frame * 0.025 + 2.2) % 3.8) - 1.9;
          const x = Math.cos(theta) * node.radius;
          const z = Math.sin(theta) * node.radius;
          return (
            <group key={idx} position={[x, y, z]}>
              <mesh>
                <octahedronGeometry args={[node.size, 0]} />
                <meshStandardMaterial
                  color={idx % 4 === 0 ? '#F8FAFC' : '#E5B75B'}
                  emissive="#E5B75B"
                  emissiveIntensity={0.45}
                  roughness={0.22}
                  metalness={0.5}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </>
  );
};

export const KetoneBrain3D: React.FC<{ width?: number; height?: number }> = ({
  width = 860,
  height = 760,
}) => {
  return (
    <ThreeErrorBoundary fallback={<KetoneBrain2DFallback />}>
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ position: [0, 0.2, 5.2], fov: 42 }}
          style={{ width: '100%', height: '100%' }}
        >
          <KetoneBrainSceneContent />
        </ThreeCanvas>
      </div>
    </ThreeErrorBoundary>
  );
};
