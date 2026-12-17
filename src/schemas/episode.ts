import { z } from 'zod';
import { ArchivalSceneSpecSchema } from '../archival/archivalSchema';
import { CinematicSceneSpecSchema } from '../cinematic/cinematicSchema';
import { CARTOON_ANIMATION_IDS } from '../cartoon/animations';
import { Point2DSchema, RigAssetSpecSchema, RigPartIdSchema } from '../cartoon/characterSchema';
import { CARTOON_EXPRESSIONS } from '../cartoon/expressions';
import { VISEME_SHAPES } from '../cartoon/lipSync';
import { GraphicsSceneSpecSchema } from '../graphics/graphicsSchema';
import { ThemeIdSchema, ThemeOverridesSchema } from '../theme/themes';

export const SceneTypeSchema = z.enum([
  'world-zoom',
  'regional-corridor',
  'maritime-infrastructure',
  'data-briefing',
  'bypass-pipelines',
  'analyst-outro',
  'cinematic-map-v2',
  'earth-globe',
  'earth-to-map',
  'cartoon-scene',
  'archival-scene',
  'graphics-scene',
  'cinematic-scene',
]);

export const MapStyleSchema = z.enum([
  'satellite',
  'strategic-dark',
  'historical-paper',
]);

export const GeoBoundingBoxSchema = z.object({
  minLon: z.number(),
  maxLon: z.number(),
  minLat: z.number(),
  maxLat: z.number(),
});

export const MapRegionSpecSchema = z.union([
  z.string(),
  z.object({
    id: z.string(),
    name: z.string().optional(),
    bounds: GeoBoundingBoxSchema,
    defaultCenter: z.tuple([z.number(), z.number()]).optional(),
    defaultZoom: z.number().positive().optional(),
    isoIds: z.array(z.string()).optional(),
  }),
]);

export const CountryHighlightSpecSchema = z.object({
  isoId: z.string(),
  color: z.string(),
  startFrame: z.number().int().min(0),
  borderDrawFrames: z.number().int().positive().optional(),
  fillOpacity: z.number().min(0).max(1).optional(),
  hatched: z.boolean().optional(),
  disputed: z.boolean().optional(),
});

export const TradeRouteSpecSchema = z.object({
  id: z.string(),
  coordinates: z.array(z.tuple([z.number(), z.number()])).min(2),
  color: z.string(),
  startFrame: z.number().int().min(0),
  drawFrames: z.number().int().positive(),
  strokeWidth: z.number().positive().optional(),
  dashed: z.boolean().optional(),
  arrowCount: z.number().int().min(0).optional(),
  showLeadMarker: z.boolean().optional(),
});

export const VesselSpecSchema = z.object({
  id: z.string(),
  kind: z.enum(['tanker', 'lng']),
  routeCoordinates: z.array(z.tuple([z.number(), z.number()])).min(2),
  startFrame: z.number().int().min(0),
  travelFrames: z.number().int().positive(),
  scale: z.number().positive().optional(),
});

export const InfrastructureMarkerSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: z.enum(['terminal', 'lng', 'rig', 'pipeline']),
  coordinates: z.tuple([z.number(), z.number()]),
  startFrame: z.number().int().min(0),
  accent: z.enum(['gold', 'conflict']).optional(),
});

export const MapLocationSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  coordinates: z.tuple([z.number(), z.number()]),
  variant: z.enum(['capital', 'port', 'chokepoint', 'strategic']),
  role: z.enum(['hub', 'chokepoint', 'city']),
  priority: z.number(),
  preferredDirection: z
    .enum(['NE', 'NW', 'SE', 'SW', 'E', 'W', 'N', 'S'])
    .optional(),
  startFrame: z.number().int().min(0),
});

export const WaterLabelSpecSchema = z.object({
  id: z.string(),
  text: z.string(),
  coordinates: z.tuple([z.number(), z.number()]),
  angleDeg: z.number().optional(),
  fontSize: z.number().positive().optional(),
  startFrame: z.number().int().min(0).optional(),
  kind: z.enum(['water', 'terrain']).optional(),
});

export const MeasurementCalloutSpecSchema = z.object({
  from: z.tuple([z.number(), z.number()]),
  to: z.tuple([z.number(), z.number()]),
  label: z.string(),
  startFrame: z.number().int().min(0).optional(),
});

export const BorderStyleSpecSchema = z.object({
  mode: z.enum(['modern', 'coastline-only', 'none']).optional(),
  color: z.string().optional(),
  width: z.number().positive().optional(),
});

export const CameraKeyframeSpecSchema = z.object({
  frame: z.number().int().min(0),
  lonLat: z.tuple([z.number(), z.number()]),
  zoom: z.number().positive(),
  rotationDeg: z.number().optional(),
});

export const CameraTargetSchema = z.object({
  lonLat: z.tuple([z.number(), z.number()]),
  zoom: z.number().positive(),
  rotationDeg: z.number().optional(),
});

export const CameraSpecSchema = z
  .object({
    keyframes: z.array(CameraKeyframeSpecSchema).min(1).optional(),
    start: CameraTargetSchema.optional(),
    destination: CameraTargetSchema.optional(),
    shake: z
      .object({
        startFrame: z.number().int().min(0),
        durationFrames: z.number().int().positive(),
        intensity: z.number().positive(),
        mode: z.enum(['subtle', 'impact', 'handheld']),
      })
      .optional(),
  })
  .refine(
    (cam) =>
      (cam.keyframes && cam.keyframes.length >= 1) ||
      (Boolean(cam.start) && Boolean(cam.destination)),
    {
      message: 'CameraSpec requires either keyframes or both start and destination.',
    }
  );

export const GeoSceneSpecSchema = z.object({
  projection: z
    .enum(['world-equirectangular', 'hormuz-regional', 'regional-equirectangular'])
    .default('regional-equirectangular'),
  mapStyle: MapStyleSchema.optional(),
  cameraMode: z.enum(['global-dive', 'regional']).optional(),
  region: MapRegionSpecSchema.optional(),
  terrainAssetPath: z.string().optional(),
  regionalRasterPath: z.string().optional(),
  worldRasterPath: z.string().optional(),
  terrainIntensity: z.number().min(0).max(1).optional(),
  borderStyle: BorderStyleSpecSchema.optional(),
  atmosphereIntensity: z.number().min(0).max(2).optional(),
  filmGrainIntensity: z.number().min(0).max(3).optional(),
  showHistoricalChrome: z.boolean().optional(),
  showShippingLanes: z.boolean().optional(),
  showNarrowestCallout: z.boolean().optional(),
  measurementCallout: MeasurementCalloutSpecSchema.optional(),
  highlights: z.array(CountryHighlightSpecSchema).default([]),
  routes: z.array(TradeRouteSpecSchema).default([]),
  vessels: z.array(VesselSpecSchema).default([]),
  infrastructure: z.array(InfrastructureMarkerSpecSchema).default([]),
  locations: z.array(MapLocationSpecSchema).default([]),
  waterLabels: z.array(WaterLabelSpecSchema).default([]),
  labelZoomRef: z.number().positive().default(1.4),
});

export const CharacterConfigSchema = z.object({
  role: z.enum(['analyst', 'diplomat', 'historian', 'general']),
  expression: z.enum([
    'neutral',
    'speaking',
    'analytical',
    'concerned',
    'surprised',
  ]),
  pose: z.enum(['idle', 'explaining', 'pointing', 'walking']),
  prop: z.enum(['none', 'dossier', 'pointer', 'megaphone']),
  glasses: z.boolean().optional(),
});

export const OverlaySpecSchema = z.object({
  kicker: z.string().optional(),
  title: z.string(),
  subtitle: z.string().optional(),
  lowerThirdTag: z.string().optional(),
  lowerThirdTitle: z.string().optional(),
  metricLabel: z.string().optional(),
  metricValue: z.string().optional(),
  accent: z.enum(['gold', 'conflict']).default('gold'),
  citation: z.string(),
  showSubtitles: z.boolean().optional(),
});

export const DataBriefingSpecSchema = z.object({
  kpis: z.array(
    z.object({
      label: z.string(),
      value: z.number(),
      unit: z.string(),
      subtitle: z.string().optional(),
      accent: z.enum(['gold', 'conflict']).optional(),
    })
  ),
  barTitle: z.string(),
  barUnit: z.string(),
  bars: z.array(
    z.object({
      label: z.string(),
      value: z.number(),
      highlight: z.boolean().optional(),
    })
  ),
  flags: z.array(
    z.object({
      code: z.enum(['NL', 'EG', 'IN', 'ID', 'SG', 'FR', 'DE', 'JP', 'EU', 'CN', 'KR']),
      label: z.string(),
    })
  ),
});

export const AudioSpecSchema = z.object({
  narrationPath: z.string(),
  narrationDelayFrames: z.number().int().min(0).default(10),
  sfxPath: z.string().optional(),
  sfxDelayFrames: z.number().int().min(0).default(0),
});

export const TransitionSpecSchema = z.object({
  type: z.enum([
    'cut',
    'fade',
    'slideRight',
    'wipeLeft',
    'slateWipe',
    'matchZoom',
    'paperReveal',
  ]),
  durationInFrames: z.number().int().min(0).max(60),
});

export const EarthCameraKeyframeSpecSchema = z.object({
  frame: z.number().int().min(0),
  lon: z.number(),
  lat: z.number(),
  distance: z.number().positive(),
  tiltDeg: z.number().optional(),
  rollDeg: z.number().optional(),
  earthRotationDeg: z.number().optional(),
  fov: z.number().positive().optional(),
  easing: z
    .enum(['linear', 'cubicInOut', 'editorialOut', 'quartInOut'])
    .optional(),
});

export const EarthRouteSpecSchema = z.object({
  id: z.string(),
  kind: z.enum(['maritime', 'aviation', 'great-circle']),
  coordinates: z.array(z.tuple([z.number(), z.number()])).min(2),
  startFrame: z.number().int().min(0),
  drawFrames: z.number().int().positive(),
  color: z.string().optional(),
  maxAltitude: z.number().min(0).optional(),
  showLeadMarker: z.boolean().optional(),
});

export const EarthMarkerSpecSchema = z.object({
  id: z.string(),
  label: z.string(),
  lat: z.number(),
  lon: z.number(),
  variant: z.enum(['capital', 'port', 'chokepoint', 'strategic']).optional(),
  color: z.string().optional(),
  startFrame: z.number().int().min(0).optional(),
});

export const EarthLabelSpecSchema = z.object({
  id: z.string(),
  text: z.string(),
  lat: z.number(),
  lon: z.number(),
  fontSize: z.number().positive().optional(),
  startFrame: z.number().int().min(0).optional(),
});

export const EarthSceneSpecSchema = z.object({
  theme: MapStyleSchema.default('satellite'),
  quality: z.enum(['low', 'medium', 'high']).default('medium'),
  renderMode: z.enum(['webgl', '2d-fallback']).default('webgl'),
  startLatLon: z.tuple([z.number(), z.number()]).optional(),
  destinationLatLon: z.tuple([z.number(), z.number()]).optional(),
  startDistance: z.number().positive().optional(),
  destinationDistance: z.number().positive().optional(),
  earthRotationDeg: z.number().optional(),
  cameraKeyframes: z.array(EarthCameraKeyframeSpecSchema).optional(),
  highlights: z.array(CountryHighlightSpecSchema).default([]),
  markers: z.array(EarthMarkerSpecSchema).default([]),
  routes: z.array(EarthRouteSpecSchema).default([]),
  labels: z.array(EarthLabelSpecSchema).default([]),
  sunDirection: z.tuple([z.number(), z.number(), z.number()]).optional(),
  ambientIntensity: z.number().min(0).max(2).optional(),
  exposure: z.number().min(0.2).max(3).optional(),
  specularStrength: z.number().min(0).max(2).optional(),
  nightLightsIntensity: z.number().min(0).max(3).optional(),
  atmosphereIntensity: z.number().min(0).max(2).optional(),
  showClouds: z.boolean().optional(),
  cloudOpacity: z.number().min(0).max(1).optional(),
  borderMode: z.enum(['modern', 'coastline-only', 'none']).optional(),
  textureOverrides: z
    .object({
      day: z.string().optional(),
      night: z.string().optional(),
      bump: z.string().optional(),
      specular: z.string().optional(),
      clouds: z.string().optional(),
    })
    .optional(),
  transitionToMap: z
    .object({
      enabled: z.boolean().default(true),
      region: MapRegionSpecSchema,
      mapStyle: MapStyleSchema.default('satellite'),
      handoffFrame: z.number().int().min(10).default(96),
      handoffDurationFrames: z.number().int().min(6).max(60).default(24),
    })
    .optional(),
});

export const CartoonSceneSpecSchema = z.object({
  environment: z.enum([
    'historical-village',
    'meeting-room',
    'desert-landscape',
    'medieval-castle',
    'modern-city',
    'maritime-port',
  ]),
  timeOfDay: z.enum(['day', 'dusk', 'night']).default('day'),
  layerAssetOverrides: z
    .object({
      fullBackdrop: z.string().optional(),
      sky: z.string().optional(),
      distant: z.string().optional(),
      bgBuildings: z.string().optional(),
      midground: z.string().optional(),
      ground: z.string().optional(),
      foreground: z.string().optional(),
    })
    .optional(),
  actors: z
    .array(
      z.object({
        id: z.string(),
        manifestId: z.string(),
        x: z.number(),
        y: z.number().optional(),
        scale: z.number().positive().optional(),
        facing: z.enum(['left', 'right']).optional(),
        zIndex: z.number().int().optional(),
        enterFrame: z.number().int().min(0).optional(),
        exitFrame: z.number().int().min(0).optional(),
        animation: z.enum(CARTOON_ANIMATION_IDS).optional(),
        animationClips: z
          .array(
            z.object({
              id: z.enum(CARTOON_ANIMATION_IDS),
              startFrame: z.number().int().min(0),
              durationFrames: z.number().int().positive(),
              blendFrames: z.number().int().positive().optional(),
              speed: z.number().positive().optional(),
              intensity: z.number().min(0).max(2).optional(),
              easing: z.enum(['linear', 'cubicInOut', 'editorialOut']).optional(),
            })
          )
          .optional(),
        expression: z.enum(CARTOON_EXPRESSIONS).optional(),
        expressionKeyframes: z
          .array(
            z.object({
              frame: z.number().int().min(0),
              expression: z.enum(CARTOON_EXPRESSIONS),
              exaggeration: z.number().min(0.5).max(1.6).optional(),
              pupilOffsetX: z.number().optional(),
              pupilOffsetY: z.number().optional(),
            })
          )
          .optional(),
        clothingVariant: z.string().optional(),
        accessory: z.string().optional(),
        heldObject: z
          .union([
            z.enum(['none', 'treaty', 'dossier', 'pointer', 'megaphone', 'briefcase']),
            z.object({
              kind: z.enum(['svg-file', 'png-file']),
              src: z.string(),
              width: z.number().positive().optional(),
              height: z.number().positive().optional(),
            }),
          ])
          .optional(),
        partAssetOverrides: z
          .partialRecord(
            RigPartIdSchema,
            RigAssetSpecSchema.partial().extend({ pivot: Point2DSchema.optional() })
          )
          .optional(),
        movementPath: z
          .array(
            z.object({
              frame: z.number().int().min(0),
              x: z.number(),
              y: z.number().optional(),
              facing: z.enum(['left', 'right']).optional(),
            })
          )
          .optional(),
        freezeAtFrame: z.number().int().min(0).optional(),
        freezeDurationFrames: z.number().int().min(0).optional(),
        squashAtFrame: z.number().int().min(0).optional(),
      })
    )
    .default([]),
  crowd: z
    .object({
      count: z.number().int().min(0),
      y: z.number().optional(),
      minX: z.number().optional(),
      maxX: z.number().optional(),
      scale: z.number().positive().optional(),
      reactionStartFrame: z.number().int().min(0).optional(),
      reactionAnimation: z.enum(CARTOON_ANIMATION_IDS).optional(),
      reactionExpression: z.enum(CARTOON_EXPRESSIONS).optional(),
    })
    .optional(),
  dialogue: z
    .array(
      z.object({
        id: z.string(),
        speakerId: z.string(),
        text: z.string(),
        startFrame: z.number().int().min(0),
        durationFrames: z.number().int().positive(),
        amplitudeSamples: z.array(z.number().min(0).max(1)).optional(),
        cues: z
          .array(
            z.object({
              startFrame: z.number().int().min(0),
              endFrame: z.number().int().min(0),
              shape: z.enum(VISEME_SHAPES),
              intensity: z.number().min(0).max(2).optional(),
            })
          )
          .optional(),
        visemes: z
          .array(
            z.object({
              frame: z.number().int().min(0),
              viseme: z.enum(VISEME_SHAPES),
            })
          )
          .optional(),
        talkingIntensity: z.number().min(0).max(2).optional(),
        expression: z.enum(CARTOON_EXPRESSIONS).optional(),
        bubbleDirection: z.enum(['left', 'right', 'center']).optional(),
      })
    )
    .default([]),
  props: z
    .array(
      z.object({
        id: z.string(),
        type: z.enum([
          'ship',
          'car',
          'truck',
          'train',
          'aircraft',
          'historical-carriage',
          'flag',
          'document',
          'furniture',
          'building',
          'tool',
          'historical-object',
        ]),
        x: z.number(),
        y: z.number(),
        endX: z.number().optional(),
        endY: z.number().optional(),
        startFrame: z.number().int().min(0).optional(),
        moveFrames: z.number().int().positive().optional(),
        scale: z.number().positive().optional(),
        facing: z.enum(['left', 'right']).optional(),
        color: z.string().optional(),
        accentColor: z.string().optional(),
        label: z.string().optional(),
        assetSrc: z.string().optional(),
        width: z.number().positive().optional(),
        height: z.number().positive().optional(),
      })
    )
    .default([]),
  effects: z
    .array(
      z.object({
        id: z.string(),
        kind: z.enum([
          'surprise-lines',
          'dust-cloud',
          'motion-lines',
          'sweat-drop',
          'question-mark',
          'speech-bubble',
          'impact-burst',
        ]),
        x: z.number(),
        y: z.number(),
        startFrame: z.number().int().min(0),
        durationFrames: z.number().int().positive(),
        text: z.string().optional(),
        speakerLabel: z.string().optional(),
        tailSide: z.enum(['left', 'right', 'center']).optional(),
        color: z.string().optional(),
        scale: z.number().positive().optional(),
      })
    )
    .default([]),
  cameraKeyframes: z
    .array(
      z.object({
        frame: z.number().int().min(0),
        focusX: z.number(),
        focusY: z.number(),
        zoom: z.number().positive(),
        easing: z.enum(['linear', 'cubicInOut', 'editorialOut', 'cut']).optional(),
      })
    )
    .optional(),
});

export const CanvasLayerSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['text', 'image', 'badge']),
  label: z.string().min(1),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  scale: z.number().positive().default(1),
  rotationDeg: z.number().default(0),
  opacity: z.number().min(0).max(1).default(1),
  anchorX: z.number().min(0).max(1).default(0.5),
  anchorY: z.number().min(0).max(1).default(0.5),
  zIndex: z.number().int().default(10),
  visible: z.boolean().default(true),
  locked: z.boolean().default(false),
  text: z.string().optional(),
  assetPath: z.string().optional(),
  color: z.string().optional(),
  fontSize: z.number().positive().optional(),
});

export const EpisodeSceneSchema = z.object({
  id: z.string(),
  startSeconds: z.number().min(0),
  durationSeconds: z.number().positive(),
  durationInFrames: z.number().int().positive(),
  narration: z.string().default(''),
  sceneType: SceneTypeSchema,
  geo: GeoSceneSpecSchema.optional(),
  earth: EarthSceneSpecSchema.optional(),
  cartoon: CartoonSceneSpecSchema.optional(),
  archival: ArchivalSceneSpecSchema.optional(),
  graphics: GraphicsSceneSpecSchema.optional(),
  cinematic: CinematicSceneSpecSchema.optional(),
  camera: CameraSpecSchema.optional(),
  animation: z
    .object({
      parallaxFactor: z.number().min(0).max(1).default(0.18),
      subtitleStartFrame: z.number().int().min(0).default(10),
    })
    .default({ parallaxFactor: 0.18, subtitleStartFrame: 10 }),
  character: CharacterConfigSchema.optional(),
  dataBriefing: DataBriefingSpecSchema.optional(),
  assets: z.array(z.string()).min(1),
  overlays: OverlaySpecSchema,
  canvasLayers: z.array(CanvasLayerSchema).optional(),
  audio: AudioSpecSchema.optional(),
  sources: z.array(z.string()).min(1),
  transitionOut: TransitionSpecSchema.optional(),
});

export const EpisodeManifestSchema = z.object({
  episodeId: z.string(),
  title: z.string(),
  fps: z.number().int().positive(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  themeId: ThemeIdSchema.optional(),
  themeOverrides: ThemeOverridesSchema.optional(),
  musicTrackPath: z.string().optional(),
  scenes: z.array(EpisodeSceneSchema).min(1),
});

export type CanvasLayer = z.infer<typeof CanvasLayerSchema>;
export type CameraKeyframeSpec = z.infer<typeof CameraKeyframeSpecSchema>;
export type EarthSceneSpec = z.infer<typeof EarthSceneSpecSchema>;
export type EpisodeScene = z.infer<typeof EpisodeSceneSchema>;
export type EpisodeManifest = z.infer<typeof EpisodeManifestSchema>;

/**
 * Resolves either explicit earth.cameraKeyframes or startLatLon/destinationLatLon shorthand
 * into EarthCameraKeyframe[] frames across scene duration.
 */
export function resolveEarthCameraKeyframes(
  earth: EarthSceneSpec,
  durationInFrames: number
) {
  if (earth.cameraKeyframes && earth.cameraKeyframes.length > 0) {
    return earth.cameraKeyframes;
  }
  const [startLat, startLon] = earth.startLatLon ?? [24, 30];
  const [destLat, destLon] = earth.destinationLatLon ?? [startLat, startLon];
  return [
    {
      frame: 0,
      lat: startLat,
      lon: startLon,
      distance: earth.startDistance ?? 6.0,
      earthRotationDeg: 0,
    },
    {
      frame: Math.max(1, durationInFrames - 1),
      lat: destLat,
      lon: destLon,
      distance: earth.destinationDistance ?? 4.8,
      earthRotationDeg: earth.earthRotationDeg ?? 0,
    },
  ];
}

/**
 * Resolves either explicit keyframes[] or simplified { start, destination } camera targets
 * into timeline keyframes across the scene duration.
 */
export function resolveSceneCameraKeyframes(
  camera: EpisodeScene['camera'],
  durationInFrames: number
): CameraKeyframeSpec[] {
  if (camera?.keyframes && camera.keyframes.length > 0) {
    return camera.keyframes;
  }
  if (camera?.start && camera?.destination) {
    return [
      {
        frame: 0,
        lonLat: camera.start.lonLat,
        zoom: camera.start.zoom,
        rotationDeg: camera.start.rotationDeg ?? 0,
      },
      {
        frame: Math.max(1, durationInFrames - 1),
        lonLat: camera.destination.lonLat,
        zoom: camera.destination.zoom,
        rotationDeg: camera.destination.rotationDeg ?? 0,
      },
    ];
  }
  return [{ frame: 0, lonLat: [0, 0], zoom: 1, rotationDeg: 0 }];
}

export function getTransitionOverlapFrames(
  transition: EpisodeScene['transitionOut']
): number {
  if (!transition || transition.type === 'cut') return 0;
  return transition.durationInFrames;
}

export function computeEpisodeDurationFrames(manifest: EpisodeManifest): number {
  const totalSceneFrames = manifest.scenes.reduce(
    (sum, s) => sum + s.durationInFrames,
    0
  );
  const transitionOverlap = manifest.scenes
    .slice(0, -1)
    .reduce((sum, s) => sum + getTransitionOverlapFrames(s.transitionOut), 0);
  return totalSceneFrames - transitionOverlap;
}

export function computeSceneStartFrames(manifest: EpisodeManifest): number[] {
  const starts: number[] = [];
  let cursor = 0;
  for (let i = 0; i < manifest.scenes.length; i++) {
    starts.push(cursor);
    const scene = manifest.scenes[i];
    const overlap =
      i < manifest.scenes.length - 1
        ? getTransitionOverlapFrames(scene.transitionOut)
        : 0;
    cursor += scene.durationInFrames - overlap;
  }
  return starts;
}
