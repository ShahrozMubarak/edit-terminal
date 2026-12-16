import React, { Component, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import * as THREE from 'three';
import {
  EarthCameraKeyframe,
  EvaluatedEarthCamera,
  evaluateEarthCamera,
  projectGlobePointToScreen,
} from '../../geo/earthCamera';
import { EARTH_RADIUS } from '../../geo/spherical';
import { BRAND } from '../../theme/brand';
import { CountryHighlightSpec } from '../map/CountryHighlightLayer';
import { EarthCountryOverlay } from './EarthCountryOverlay';
import { EarthFallback2D } from './EarthFallback2D';
import { EarthMarkerSpec, EarthRoutesAndMarkers, EarthRouteSpec } from './EarthRoutesAndMarkers';
import { createAtmosphereMaterial, createEarthSurfaceMaterial } from './EarthShaders';
import {
  EARTH_QUALITY_CONFIGS,
  EARTH_THEMES,
  EarthBorderMode,
  EarthQualityProfile,
  EarthTextureOverrides,
  EarthThemeId,
  resolveEarthTexturePaths,
} from './EarthThemes';

export interface EarthLabelSpec {
  id: string;
  text: string;
  lat: number;
  lon: number;
  fontSize?: number;
  startFrame?: number;
}

export interface EarthGlobeProps {
  theme?: EarthThemeId;
  quality?: EarthQualityProfile;
  renderMode?: 'webgl' | '2d-fallback';
  textureOverrides?: EarthTextureOverrides;
  cameraKeyframes?: readonly EarthCameraKeyframe[];
  defaultCamera?: Partial<EarthCameraKeyframe>;
  highlights?: readonly CountryHighlightSpec[];
  routes?: readonly EarthRouteSpec[];
  markers?: readonly EarthMarkerSpec[];
  labels?: readonly EarthLabelSpec[];
  showMarkerLabels?: boolean;
  sunDirection?: [number, number, number];
  atmosphereIntensity?: number;
  showClouds?: boolean;
  cloudOpacity?: number;
  ambientIntensity?: number;
  exposure?: number;
  specularStrength?: number;
  nightLightsIntensity?: number;
  borderMode?: EarthBorderMode;
  starCount?: number;
  starOpacity?: number;
  kicker?: string;
  headline?: string;
  subtitle?: string;
  captionSource?: string;
  showTitleOverlay?: boolean;
  enterFrame?: number;
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const EarthCameraRig: React.FC<{ camState: EvaluatedEarthCamera }> = ({
  camState,
}) => {
  const { camera, invalidate } = useThree();

  const apply = () => {
    camera.position.set(...camState.position);
    camera.up.set(...camState.up);
    camera.lookAt(...camState.target);
    if (camera instanceof THREE.PerspectiveCamera && camera.fov !== camState.fov) {
      camera.fov = camState.fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    invalidate();
  };

  apply();
  useLayoutEffect(apply, [
    camera,
    invalidate,
    camState.position[0],
    camState.position[1],
    camState.position[2],
    camState.up[0],
    camState.up[1],
    camState.up[2],
    camState.target[0],
    camState.target[1],
    camState.target[2],
    camState.fov,
  ]);

  return null;
};

const DeterministicStarfield: React.FC<{
  count: number;
  color: string;
  opacity: number;
}> = ({ count, color, opacity }) => {
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    let seed = 481516;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    for (let i = 0; i < count; i++) {
      const u = nextRand();
      const v = nextRand();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = 24 + nextRand() * 14;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: new THREE.Color(color),
        size: 0.085,
        sizeAttenuation: true,
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    [color, opacity]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return opacity > 0.01 ? <points geometry={geometry} material={material} /> : null;
};

const EarthSceneContent: React.FC<{
  themeId: EarthThemeId;
  quality: EarthQualityProfile;
  textureOverrides?: EarthTextureOverrides;
  camState: EvaluatedEarthCamera;
  highlights: readonly CountryHighlightSpec[];
  routes: readonly EarthRouteSpec[];
  markers: readonly EarthMarkerSpec[];
  sunDirection: [number, number, number];
  atmosphereIntensity: number;
  showClouds: boolean;
  cloudOpacity: number;
  ambientIntensity: number;
  exposure: number;
  specularStrength: number;
  nightLightsIntensity: number;
  borderMode: EarthBorderMode;
  starCount: number;
  starOpacity: number;
}> = ({
  themeId,
  quality,
  textureOverrides,
  camState,
  highlights,
  routes,
  markers,
  sunDirection,
  atmosphereIntensity,
  showClouds,
  cloudOpacity,
  ambientIntensity,
  exposure,
  specularStrength,
  nightLightsIntensity,
  borderMode,
  starCount,
  starOpacity,
}) => {
  const frame = useCurrentFrame();
  const { invalidate } = useThree();
  const theme = EARTH_THEMES[themeId];
  const qCfg = EARTH_QUALITY_CONFIGS[quality];
  const texPaths = useMemo(
    () => resolveEarthTexturePaths(themeId, quality, textureOverrides),
    [themeId, quality, textureOverrides]
  );

  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const pending: Promise<void>[] = [];

    const loadTex = (relPath: string, isSRGB: boolean): THREE.Texture => {
      let resolveFn: () => void;
      pending.push(
        new Promise<void>((res) => {
          resolveFn = res;
        })
      );
      const tex = loader.load(
        staticFile(relPath),
        () => resolveFn(),
        undefined,
        () => resolveFn()
      );
      if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const dayTex = loadTex(texPaths.day, true);
    dayTex.anisotropy = 4;

    const nightTex = texPaths.night
      ? loadTex(texPaths.night, true)
      : (() => {
          const data = new Uint8Array([0, 0, 0, 255]);
          const t = new THREE.DataTexture(data, 1, 1);
          t.needsUpdate = true;
          return t;
        })();

    const bumpTex = loadTex(texPaths.bump, false);
    const specTex = loadTex(texPaths.specular, false);
    const cloudsTex = showClouds ? loadTex(texPaths.clouds, true) : null;

    return { dayTex, nightTex, bumpTex, specTex, cloudsTex, pending };
  }, [texPaths, showClouds]);

  useEffect(() => {
    const handle = delayRender(`Loading Earth textures (${themeId}/${quality})`);
    let cancelled = false;
    Promise.all(textures.pending).then(() => {
      if (!cancelled) {
        invalidate();
        continueRender(handle);
      }
    });
    return () => {
      cancelled = true;
      continueRender(handle);
    };
  }, [textures, themeId, quality, invalidate]);

  const earthMaterial = useMemo(
    () =>
      createEarthSurfaceMaterial({
        dayMap: textures.dayTex,
        nightMap: textures.nightTex,
        bumpMap: textures.bumpTex,
        specularMap: textures.specTex,
        sunDirection,
        ambientIntensity,
        exposure,
        specularStrength,
        nightLightsIntensity,
      }),
    [
      textures,
      sunDirection,
      ambientIntensity,
      exposure,
      specularStrength,
      nightLightsIntensity,
    ]
  );

  const atmosphereMaterial = useMemo(
    () =>
      createAtmosphereMaterial(
        theme.atmosphereColor,
        atmosphereIntensity,
        sunDirection
      ),
    [theme.atmosphereColor, atmosphereIntensity, sunDirection]
  );

  useEffect(() => {
    return () => {
      textures.dayTex.dispose();
      textures.nightTex.dispose();
      textures.bumpTex.dispose();
      textures.specTex.dispose();
      textures.cloudsTex?.dispose();
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      earthMaterial.dispose();
      atmosphereMaterial.dispose();
    };
  }, [earthMaterial, atmosphereMaterial]);

  const cloudDriftRad = ((frame * 0.04) * Math.PI) / 180;

  return (
    <>
      <EarthCameraRig camState={camState} />

      <DeterministicStarfield
        count={starCount}
        color={theme.starColor}
        opacity={starOpacity}
      />

      {/* Rotating Earth Group */}
      <group rotation={[0, camState.earthRotationYRad, 0]}>
        <mesh material={earthMaterial}>
          <sphereGeometry args={[EARTH_RADIUS, qCfg.segments, qCfg.segments]} />
        </mesh>

        {showClouds && textures.cloudsTex && cloudOpacity > 0.005 ? (
          <mesh rotation={[0, cloudDriftRad, 0]}>
            <sphereGeometry
              args={[EARTH_RADIUS * 1.012, qCfg.segments, qCfg.segments]}
            />
            <meshBasicMaterial
              map={textures.cloudsTex}
              transparent
              opacity={cloudOpacity}
              depthWrite={false}
            />
          </mesh>
        ) : null}

        <EarthCountryOverlay
          highlights={highlights}
          borderMode={borderMode}
          borderDetail={qCfg.borderDetail}
          baseBorderColor={theme.baseBorderColor}
          baseBorderOpacity={theme.baseBorderOpacity}
          overlayCanvasSize={qCfg.overlayCanvasSize}
          segments={qCfg.segments}
        />

        <EarthRoutesAndMarkers
          routes={routes}
          markers={markers}
          defaultMaritimeColor={theme.defaultRouteMaritimeColor}
          defaultAviationColor={theme.defaultRouteAviationColor}
          defaultMarkerColor={theme.accentColor}
        />
      </group>

      {/* Atmospheric Scattering Rim */}
      {atmosphereIntensity > 0.01 ? (
        <mesh material={atmosphereMaterial}>
          <sphereGeometry
            args={[EARTH_RADIUS * 1.044, qCfg.segments, qCfg.segments]}
          />
        </mesh>
      ) : null}
    </>
  );
};

function detectWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}

/**
 * Reusable Phase 4B 3D Earth Engine component built with Three.js, React Three Fiber,
 * and @remotion/three. Supports satellite/strategic/historical themes, day/night terminator,
 * country borders/highlights, maritime vs aviation routes, screen-projected labels,
 * configurable quality profiles, and an automatic 2D orthographic fallback when WebGL is unavailable.
 */
export const EarthGlobe: React.FC<EarthGlobeProps> = ({
  theme: themeId = 'satellite',
  quality = 'medium',
  renderMode = 'webgl',
  textureOverrides,
  cameraKeyframes = [{ frame: 0, lon: 42, lat: 25, distance: 5.4 }],
  defaultCamera,
  highlights = [],
  routes = [],
  markers = [],
  labels = [],
  showMarkerLabels = true,
  sunDirection = [6, 2.2, 4.2],
  atmosphereIntensity,
  showClouds,
  cloudOpacity,
  ambientIntensity,
  exposure,
  specularStrength,
  nightLightsIntensity,
  borderMode,
  starCount,
  starOpacity,
  kicker,
  headline,
  subtitle,
  captionSource,
  showTitleOverlay = true,
  enterFrame = 8,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const theme = EARTH_THEMES[themeId];
  const qCfg = EARTH_QUALITY_CONFIGS[quality];
  const [webglSupported] = useState(() => detectWebGLAvailable());

  const camState = useMemo(
    () => evaluateEarthCamera(frame, cameraKeyframes, defaultCamera),
    [frame, cameraKeyframes, defaultCamera]
  );

  const effectiveBorderMode = borderMode ?? theme.defaultBorderMode;
  const effectiveHighlights =
    effectiveBorderMode === 'coastline-only' ? [] : highlights;

  const projectedMarkers = useMemo(() => {
    if (!showMarkerLabels) return [];
    return markers.map((m, idx) => {
      const start = m.startFrame ?? 10 + idx * 5;
      const reveal = interpolate(frame, [start, start + 14], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const proj = projectGlobePointToScreen(
        m.lat,
        m.lon,
        camState,
        { width, height },
        EARTH_RADIUS * 1.015
      );
      const limbFade = interpolate(proj.facingScore, [0.14, 0.36], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return {
        id: m.id,
        label: m.label,
        x: proj.x,
        y: proj.y,
        visible: proj.visible && reveal > 0.02,
        opacity: reveal * limbFade,
        accent: m.color ?? theme.accentColor,
      };
    });
  }, [markers, showMarkerLabels, frame, camState, width, height, theme.accentColor]);

  const projectedLabels = useMemo(() => {
    return labels.map((l, idx) => {
      const start = l.startFrame ?? 14 + idx * 4;
      const reveal = interpolate(frame, [start, start + 16], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const proj = projectGlobePointToScreen(
        l.lat,
        l.lon,
        camState,
        { width, height },
        EARTH_RADIUS * 1.005
      );
      const limbFade = interpolate(proj.facingScore, [0.16, 0.38], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return {
        ...l,
        x: proj.x,
        y: proj.y,
        visible: proj.visible && reveal > 0.02,
        opacity: reveal * limbFade,
      };
    });
  }, [labels, frame, camState, width, height]);

  const titleSpring = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 200, stiffness: 120, mass: 1 },
  });

  const ruleWidth = interpolate(
    frame,
    [enterFrame + 4, enterFrame + 32],
    [0, 110],
    {
      easing: BRAND.easing.editorialSettle,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const fallback2D = (
    <EarthFallback2D
      themeId={themeId}
      camera={camState}
      borderMode={effectiveBorderMode}
      highlights={effectiveHighlights}
      routes={routes}
      markers={markers}
      kicker={showTitleOverlay ? kicker : undefined}
      headline={showTitleOverlay ? headline : undefined}
      subtitle={showTitleOverlay ? subtitle : undefined}
      captionSource={captionSource}
    />
  );

  if (renderMode === '2d-fallback' || !webglSupported) {
    return fallback2D;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backdropColor }}>
      <WebGLErrorBoundary fallback={fallback2D}>
        <ThreeCanvas
          width={width}
          height={height}
          dpr={qCfg.dpr}
          camera={{
            position: camState.position,
            fov: camState.fov,
            near: 0.1,
            far: 100,
          }}
          gl={{
            antialias: quality !== 'low',
            preserveDrawingBuffer: true,
            powerPreference: 'high-performance',
          }}
        >
          <EarthSceneContent
            themeId={themeId}
            quality={quality}
            textureOverrides={textureOverrides}
            camState={camState}
            highlights={effectiveHighlights}
            routes={routes}
            markers={markers}
            sunDirection={sunDirection}
            atmosphereIntensity={atmosphereIntensity ?? theme.atmosphereIntensity}
            showClouds={showClouds ?? theme.defaultShowClouds}
            cloudOpacity={cloudOpacity ?? theme.defaultCloudOpacity}
            ambientIntensity={ambientIntensity ?? theme.defaultAmbient}
            exposure={exposure ?? theme.defaultExposure}
            specularStrength={specularStrength ?? theme.defaultSpecularStrength}
            nightLightsIntensity={nightLightsIntensity ?? theme.defaultNightLights}
            borderMode={effectiveBorderMode}
            starCount={starCount ?? qCfg.starCount}
            starOpacity={starOpacity ?? theme.starOpacity}
          />
        </ThreeCanvas>
      </WebGLErrorBoundary>

      {/* Screen-Projected Floating Labels & Pin Captions */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {projectedLabels.map((lbl) =>
          lbl.visible ? (
            <text
              key={lbl.id}
              x={lbl.x}
              y={lbl.y}
              opacity={lbl.opacity * 0.86}
              textAnchor="middle"
              fill={theme.subtitleColor}
              stroke={theme.labelHaloColor}
              strokeWidth={3.5}
              paintOrder="stroke"
              fontFamily={theme.labelFont}
              fontStyle="italic"
              fontSize={lbl.fontSize ?? 15}
              fontWeight={600}
              letterSpacing="0.24em"
            >
              {lbl.text.toUpperCase()}
            </text>
          ) : null
        )}

        {projectedMarkers.map((m) =>
          m.visible ? (
            <text
              key={`lbl-${m.id}`}
              x={m.x + 12}
              y={m.y + 5}
              opacity={m.opacity}
              fill={theme.labelColor}
              stroke={theme.labelHaloColor}
              strokeWidth={4}
              paintOrder="stroke"
              fontFamily={theme.labelFont}
              fontSize={16}
              fontWeight={700}
            >
              {m.label}
            </text>
          ) : null
        )}
      </svg>

      {/* Soft Corner Scrim & Unboxed Editorial Headline */}
      {showTitleOverlay && headline ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 960,
              height: 420,
              background: `radial-gradient(ellipse at 0% 0%, ${theme.scrimColor} 0%, rgba(0,0,0,0) 74%)`,
              opacity: titleSpring,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: BRAND.layout.safeX,
              top: BRAND.layout.safeY,
              maxWidth: 720,
              opacity: titleSpring,
              transform: `translateY(${interpolate(titleSpring, [0, 1], [14, 0])}px)`,
              pointerEvents: 'none',
            }}
          >
            {kicker ? (
              <div
                style={{
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  color: theme.accentColor,
                  textTransform: 'uppercase',
                  marginBottom: 10,
                }}
              >
                {kicker}
              </div>
            ) : null}
            <div
              style={{
                width: ruleWidth,
                height: 2.5,
                backgroundColor: theme.accentColor,
                marginBottom: 14,
              }}
            />
            <div
              style={{
                fontFamily: theme.labelFont,
                fontSize: 54,
                fontWeight: 700,
                lineHeight: 1.04,
                letterSpacing: '-0.02em',
                color: theme.titleColor,
                marginBottom: subtitle ? 12 : 0,
                textShadow: '0 2px 18px rgba(0, 0, 0, 0.55)',
              }}
            >
              {headline}
            </div>
            {subtitle ? (
              <div
                style={{
                  fontFamily: BRAND.fonts.uiSans,
                  fontSize: 21,
                  fontWeight: 500,
                  lineHeight: 1.4,
                  color: theme.subtitleColor,
                  maxWidth: 560,
                }}
              >
                {subtitle}
              </div>
            ) : null}
          </div>
        </>
      ) : null}

      {captionSource ? (
        <div
          style={{
            position: 'absolute',
            left: BRAND.layout.safeX,
            bottom: 36,
            fontFamily: BRAND.fonts.mono,
            fontSize: 13,
            letterSpacing: '0.06em',
            color: theme.subtitleColor,
            opacity: 0.85,
            pointerEvents: 'none',
          }}
        >
          {captionSource}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
