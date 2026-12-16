import * as THREE from 'three';

export interface EarthSurfaceMaterialParams {
  dayMap: THREE.Texture;
  nightMap: THREE.Texture;
  bumpMap: THREE.Texture;
  specularMap: THREE.Texture;
  sunDirection: [number, number, number];
  ambientIntensity: number;
  exposure: number;
  specularStrength: number;
  nightLightsIntensity: number;
}

/**
 * Custom GLSL material blending sunlit day earth (with directional terrain hillshading
 * and subtle ocean specular glint) into glowing nighttime city lights across the solar terminator.
 */
export function createEarthSurfaceMaterial(
  params: EarthSurfaceMaterialParams
): THREE.ShaderMaterial {
  const sun = new THREE.Vector3(...params.sunDirection).normalize();

  return new THREE.ShaderMaterial({
    uniforms: {
      uDayMap: { value: params.dayMap },
      uNightMap: { value: params.nightMap },
      uBumpMap: { value: params.bumpMap },
      uSpecularMap: { value: params.specularMap },
      uSunDir: { value: sun },
      uAmbient: { value: params.ambientIntensity },
      uExposure: { value: params.exposure },
      uSpecularStrength: { value: params.specularStrength },
      uNightLightsIntensity: { value: params.nightLightsIntensity },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform sampler2D uDayMap;
      uniform sampler2D uNightMap;
      uniform sampler2D uBumpMap;
      uniform sampler2D uSpecularMap;
      uniform vec3 uSunDir;
      uniform float uAmbient;
      uniform float uExposure;
      uniform float uSpecularStrength;
      uniform float uNightLightsIntensity;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(uSunDir);

        vec3 dayColor = texture2D(uDayMap, vUv).rgb;
        vec3 nightColor = texture2D(uNightMap, vUv).rgb;
        float bumpCenter = texture2D(uBumpMap, vUv).r;
        float bumpRight = texture2D(uBumpMap, vUv + vec2(0.0014, 0.0)).r;
        float bumpUp = texture2D(uBumpMap, vUv + vec2(0.0, 0.0014)).r;
        float specMask = texture2D(uSpecularMap, vUv).r;

        // Subtle mountain micro-contrast from terrain relief gradient
        float reliefSlope = clamp((bumpCenter - bumpRight) * 2.2 + (bumpCenter - bumpUp) * 1.4, -0.18, 0.22);

        float ndl = dot(N, L);
        float dayFactor = smoothstep(-0.18, 0.24, ndl);
        float diffuse = max(ndl, 0.0);

        vec3 litDay = dayColor * (uAmbient + diffuse * (1.0 - uAmbient * 0.45) + reliefSlope * (0.35 + 0.65 * dayFactor));

        // Restrained ocean sun reflection glint
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 28.0) * specMask * uSpecularStrength * dayFactor;
        litDay += vec3(0.95, 0.92, 0.85) * spec;

        // Night-side city lights glow emerging smoothly across terminator
        float nightMask = smoothstep(0.08, -0.32, ndl);
        vec3 cityGlow = nightColor * vec3(1.18, 0.94, 0.62) * (nightMask * uNightLightsIntensity * 1.45);

        // Subtle warm twilight terminator scattering
        float twilight = exp(-pow((ndl + 0.02) * 7.5, 2.0)) * 0.08;
        vec3 twilightTint = vec3(0.75, 0.36, 0.16) * twilight;

        vec3 finalRgb = mix(litDay * 0.34, litDay, dayFactor) + cityGlow + twilightTint;
        finalRgb *= uExposure;

        gl_FragColor = vec4(clamp(finalRgb, 0.0, 1.0), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Outer spherical Fresnel atmospheric scattering rim mesh rendered with BackSide additive glow.
 */
export function createAtmosphereMaterial(
  colorHex: string,
  intensity: number,
  sunDirection: [number, number, number]
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
      uSunDir: { value: new THREE.Vector3(...sunDirection).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform vec3 uSunDir;

      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(uSunDir);

        // BackSide normals point outward; compute crisp thin orbital rim Fresnel
        float fresnel = pow(clamp(0.66 - dot(N, V), 0.0, 1.0), 3.4);
        float sunWrap = 0.22 + 0.78 * smoothstep(-0.35, 0.55, dot(N, L));
        float alpha = fresnel * uIntensity * sunWrap;

        gl_FragColor = vec4(uColor * alpha * 1.15, clamp(alpha, 0.0, 0.85));
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}
