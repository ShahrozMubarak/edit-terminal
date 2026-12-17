---
name: geostudio-3d-graphics
description: >-
  Guides selective 3D WebGL scenes in Remotion using Three.js, React Three Fiber,
  and @remotion/three, including camera rigs, lighting, shaders, and 16 GB RAM
  resource disposal. Activate only when a documentary shot genuinely requires
  3D terrain, globes, or architectural models.
---

# GeoStudio Selective 3D Graphics (`Three.js` + `R3F`)

Use this skill **only** when 2D SVG/Canvas cannot achieve the shot (e.g., 3D extruded terrain, orbital 3D globe with atmospheric rim, or 3D architectural cutaway). Never require Three.js for standard 2D maps, titles, or cutout characters.

## Setup (Install Only When Needed)

Before authoring 3D scenes, verify whether `three`, `@types/three`, `@react-three/fiber`, and `@remotion/three` (matching `remotion@4.0.550`) are installed in `package.json`. Install them cleanly with lockfile preservation only when a 3D composition is required.

## Remotion Deterministic 3D Rules

1. **Wrap in `<ThreeCanvas>`**: Use `<ThreeCanvas>` from `@remotion/three` with explicit `width` and `height`. Never use R3F's `useFrame()` with wall-clock `delta` — drive all transforms, camera positions, and shader `uTime` uniforms from `useCurrentFrame()` / `fps`.
2. **16 GB RAM Discipline**:
   - Dispose geometries, materials, and textures on unmount.
   - Keep procedural textures <= `1024–2048px`; avoid heavy post-processing bloom chains unless required.
   - Render 3D scenes with `--concurrency=1` or `--concurrency=2` and `--gl=angle` / `--gl=swiftshader` tested per platform.
3. **Visual Consistency**: Match the GeoStudio palette (`#081423` void/ocean, `#34495E` slate land, `#E5B75B` emissive/accent routes, `#F1F5F9` key light).

## Tactical 3D & X-Ray Cutaway Patterns (`Tactical3DScene.tsx`)

Learned from the AiTELLY 3D military/maritime explainer study:

1. **Spline Camera Rigs (`THREE.CatmullRomCurve3`)**: Drive `PerspectiveCamera` smoothly along spline curves with `evaluateWeightedInertia(..., 'heavy')` and damped `lookAt` targets inside `useLayoutEffect`.
2. **Horizon Atmosphere (`THREE.FogExp2`)**: Match exponential fog color to the deep-ocean or dusk skybox backdrop for instant Z-depth separation.
3. **Dual-Pass X-Ray Cutaway Shaders (`tactical-xray-3d`)**: Render the outer hull with translucent `MeshPhysicalMaterial` (`transparent: true`, `depthWrite: false`, `opacity: ~0.26`) so internal structural ribs and emissive sonar/reactor cores read cleanly through the shell.
4. **3D Maritime Corridor & Bobbing (`tactical-strait-3d`)**: Combine curved `TubeGeometry` shipping lanes, `evaluateMaritimeBob()` wave-heave vessels, and floating tactical beacons—all wrapped in `ThreeErrorBoundary` with a 2D SVG fallback and full `.dispose()` cleanup on unmount.

## References

- Remotion 3D docs: https://www.remotion.dev/docs/three
- Also inspect `.agents/skills/remotion-best-practices/remotion-markup/3d.md`.

## Validation

- Confirm zero WebGL context loss or console errors across multi-frame renders and verify memory remains bounded on 16 GB machines.
