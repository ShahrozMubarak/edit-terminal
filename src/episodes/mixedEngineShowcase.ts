import { ARCHIVAL_SAMPLE_ASSETS } from '../archival/sampleAssets';
import {
  computeEpisodeDurationFrames,
  EpisodeManifest,
  EpisodeManifestSchema,
} from '../schemas/episode';

/**
 * Phase 4E Exit Criterion:
 * Short 20-second mixed-engine composition combining:
 *  1) Earth Globe (earth-globe, 2d-fallback for deterministic fast cross-engine check)
 *  2) Regional Map (cinematic-map-v2)
 *  3) Cartoon Engine (cartoon-scene)
 *  4) Archival Engine (archival-scene)
 *  5) Graphics & Closing Slate (graphics-scene)
 */
const RAW_MIXED_ENGINE_SHOWCASE: EpisodeManifest = {
  episodeId: 'phase4e-mixed-engine-showcase',
  title: 'GeoStudio Mixed-Engine Integration Showcase',
  fps: 30,
  width: 1920,
  height: 1080,
  themeId: 'dark-documentary',
  scenes: [
    {
      id: 'mix-01-earth',
      startSeconds: 0,
      durationSeconds: 4.5,
      durationInFrames: 135,
      narration: '',
      sceneType: 'earth-globe',
      earth: {
        theme: 'strategic-dark',
        quality: 'low',
        renderMode: '2d-fallback',
        startLatLon: [26, 56],
        destinationLatLon: [26, 56],
        startDistance: 5.2,
        destinationDistance: 4.4,
        highlights: [],
        routes: [],
        markers: [{ id: 'hormuz-pt', label: 'Hormuz', lat: 26.56, lon: 56.25, color: '#E5B75B', startFrame: 8 }],
        labels: [],
        showClouds: false,
      },
      animation: { parallaxFactor: 0.1, subtitleStartFrame: 10 },
      assets: ['earth-low-strategic'],
      overlays: {
        kicker: 'MIXED ENGINE 1/5 · EARTH',
        title: 'Global Context to Regional Focus',
        accent: 'gold',
        citation: 'Natural Earth 50m (Public Domain)',
        showSubtitles: false,
      },
      sources: ['Natural Earth 50m (Public Domain)'],
      transitionOut: { type: 'matchZoom', durationInFrames: 15 },
    },
    {
      id: 'mix-02-map',
      startSeconds: 4,
      durationSeconds: 4.5,
      durationInFrames: 135,
      narration: '',
      sceneType: 'cinematic-map-v2',
      geo: {
        projection: 'regional-equirectangular',
        mapStyle: 'strategic-dark',
        region: 'hormuz',
        highlights: [
          { isoId: '364', color: '#C85C5C', startFrame: 8, fillOpacity: 0.4 },
          { isoId: '512', color: '#E5B75B', startFrame: 16, fillOpacity: 0.35 },
        ],
        routes: [],
        vessels: [],
        infrastructure: [],
        locations: [],
        waterLabels: [],
        labelZoomRef: 1.2,
      },
      camera: {
        start: { lonLat: [56.2, 26.4], zoom: 1.08 },
        destination: { lonLat: [56.2, 26.4], zoom: 1.22 },
      },
      animation: { parallaxFactor: 0.1, subtitleStartFrame: 10 },
      assets: ['map-v2-strategic-hormuz'],
      overlays: {
        kicker: 'MIXED ENGINE 2/5 · REGIONAL MAP',
        title: 'Georeferenced Regional Corridor',
        accent: 'gold',
        citation: 'Natural Earth 50m (Public Domain)',
        showSubtitles: false,
      },
      sources: ['Natural Earth 50m (Public Domain)'],
      transitionOut: { type: 'slateWipe', durationInFrames: 15 },
    },
    {
      id: 'mix-03-cartoon',
      startSeconds: 8,
      durationSeconds: 4.5,
      durationInFrames: 135,
      narration: '',
      sceneType: 'cartoon-scene',
      cartoon: {
        environment: 'maritime-port',
        timeOfDay: 'day',
        actors: [
          {
            id: 'narrator-mix',
            manifestId: 'historian-narrator',
            x: 960,
            y: 830,
            scale: 1.2,
            facing: 'right',
            animation: 'talk',
            expression: 'neutral',
          },
        ],
        dialogue: [],
        props: [],
        effects: [],
      },
      animation: { parallaxFactor: 0.1, subtitleStartFrame: 10 },
      assets: ['geostudio-cartoon-rig'],
      overlays: {
        kicker: 'MIXED ENGINE 3/5 · CARTOON V2',
        title: 'FK Rigged Narrator on Port Stage',
        accent: 'gold',
        citation: 'GeoStudio Cartoon Engine V2',
        showSubtitles: false,
      },
      sources: ['GeoStudio Cartoon Engine V2'],
      transitionOut: { type: 'paperReveal', durationInFrames: 15 },
    },
    {
      id: 'mix-04-archival',
      startSeconds: 12,
      durationSeconds: 4.5,
      durationInFrames: 135,
      narration: '',
      sceneType: 'archival-scene',
      archival: {
        mode: 'cutout-layers',
        cameraPanX: 30,
        cameraPanY: 0,
        showAuthenticityBadge: true,
        layers: [
          {
            id: 'mix-harbor',
            asset: ARCHIVAL_SAMPLE_ASSETS.harborPlateJpg,
            zIndex: 1,
            parallaxDepth: 0.3,
            fullBleed: true,
            transform: { x: 960, y: 540, scale: 1.08, rotationDeg: 0, opacity: 1 },
            entrance: 'fade',
            entranceStartFrame: 0,
            entranceDurationFrames: 12,
          },
          {
            id: 'mix-vessel',
            asset: ARCHIVAL_SAMPLE_ASSETS.vesselCutout,
            zIndex: 3,
            parallaxDepth: 0.8,
            fullBleed: false,
            displayWidth: 680,
            displayHeight: 375,
            transform: { x: 980, y: 690, scale: 1, rotationDeg: 0, opacity: 1 },
            entrance: 'slide-up',
            entranceStartFrame: 10,
            entranceDurationFrames: 22,
            cutoutStyle: {
              outlineColor: '#F1F5F9',
              outlineWidth: 3,
              shadowBlur: 24,
              shadowOffsetY: 14,
              shadowOpacity: 0.5,
            },
          },
        ],
      },
      animation: { parallaxFactor: 0.1, subtitleStartFrame: 10 },
      assets: ['archival-demo-harbor-jpg', 'archival-demo-vessel-png'],
      overlays: {
        kicker: 'MIXED ENGINE 4/5 · ARCHIVAL',
        title: 'Layered Archival Plate & Cutout',
        accent: 'gold',
        citation: 'Demonstration plate: GeoStudio Original (MIT)',
        showSubtitles: false,
      },
      sources: ['GeoStudio Original Demonstration Assets'],
      transitionOut: { type: 'cut', durationInFrames: 0 },
    },
    {
      id: 'mix-05-graphics',
      startSeconds: 16.5,
      durationSeconds: 3.5,
      durationInFrames: 105,
      narration: '',
      sceneType: 'graphics-scene',
      graphics: {
        mode: 'closing-slate',
        headline: 'All 5 GeoStudio Engines Synchronized',
        keywords: [],
        closingCredits: {
          heading: 'Earth · Map · Cartoon · Archival · Graphics',
          lines: [
            'One authoritative EpisodeManifestSchema and transition timeline',
            'Zero overlap on cut; exact 15-frame overlap on matchZoom, slateWipe, and paperReveal',
          ],
        },
      },
      animation: { parallaxFactor: 0, subtitleStartFrame: 10 },
      assets: ['geostudio-theme-tokens'],
      overlays: {
        title: 'Mixed-Engine Verification',
        accent: 'gold',
        citation: 'GeoStudio Phase 4E Mixed-Engine Integration',
        showSubtitles: false,
      },
      sources: ['GeoStudio Phase 4E'],
    },
  ],
};

export const MIXED_ENGINE_SHOWCASE_MANIFEST: EpisodeManifest =
  EpisodeManifestSchema.parse(RAW_MIXED_ENGINE_SHOWCASE);

export const MIXED_ENGINE_SHOWCASE_FRAMES = computeEpisodeDurationFrames(
  MIXED_ENGINE_SHOWCASE_MANIFEST
);

