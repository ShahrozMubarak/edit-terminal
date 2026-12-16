import { z } from 'zod';

export const SceneTypeSchema = z.enum([
  'world-zoom',
  'regional-corridor',
  'maritime-infrastructure',
  'data-briefing',
  'bypass-pipelines',
  'analyst-outro',
  'cinematic-map-v2',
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
  type: z.enum(['fade', 'slideRight', 'wipeLeft', 'slateWipe']),
  durationInFrames: z.number().int().min(1).max(60),
});

export const EpisodeSceneSchema = z.object({
  id: z.string(),
  startSeconds: z.number().min(0),
  durationSeconds: z.number().positive(),
  durationInFrames: z.number().int().positive(),
  narration: z.string().default(''),
  sceneType: SceneTypeSchema,
  geo: GeoSceneSpecSchema.optional(),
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
  musicTrackPath: z.string().optional(),
  scenes: z.array(EpisodeSceneSchema).min(1),
});

export type CameraKeyframeSpec = z.infer<typeof CameraKeyframeSpecSchema>;
export type EpisodeScene = z.infer<typeof EpisodeSceneSchema>;
export type EpisodeManifest = z.infer<typeof EpisodeManifestSchema>;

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

export function computeEpisodeDurationFrames(manifest: EpisodeManifest): number {
  const totalSceneFrames = manifest.scenes.reduce(
    (sum, s) => sum + s.durationInFrames,
    0
  );
  const transitionOverlap = manifest.scenes
    .slice(0, -1)
    .reduce((sum, s) => sum + (s.transitionOut?.durationInFrames ?? 0), 0);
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
        ? (scene.transitionOut?.durationInFrames ?? 0)
        : 0;
    cursor += scene.durationInFrames - overlap;
  }
  return starts;
}
