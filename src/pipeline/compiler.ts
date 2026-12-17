import {
  estimateWordCues,
  serializeSrt,
  serializeVtt,
  type CaptionCue,
} from '../graphics/captions';
import {
  computeEpisodeDurationFrames,
  computeSceneStartFrames,
  EpisodeManifestSchema,
  type EpisodeManifest,
  type EpisodeScene,
} from '../schemas/episode';
import {
  AudioPlanSchema,
  PipelineDiagnosticsSchema,
  type AssetRequest,
  type AudioPlan,
  type NarrationTrack,
  type PipelineDiagnostics,
  type ProjectMeta,
  type SourcesLedger,
  type Storyboard,
  type StoryboardScene,
} from './projectSchema';

export interface CompiledProjectBundle {
  projectId: string;
  revision: number;
  compiledAt: string;
  manifest: EpisodeManifest;
  totalFrames: number;
  totalDurationSeconds: number;
  sceneStarts: number[];
  sceneHashes: Record<string, string>;
  audioPlan: AudioPlan;
  captions: CaptionCue[];
  srt: string;
  vtt: string;
  diagnostics: PipelineDiagnostics;
}

/**
 * Deterministic FNV-1a 32-bit hash (runtime-independent for browser + Node).
 */
export function computeDeterministicHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function computeSceneContentHash(
  scene: StoryboardScene,
  themeId: string
): string {
  return computeDeterministicHash(
    JSON.stringify({
      themeId,
      id: scene.id,
      durationSeconds: scene.durationSeconds,
      sceneType: scene.sceneType,
      narrationExcerpt: scene.narrationExcerpt,
      geo: scene.geo,
      earth: scene.earth,
      cartoon: scene.cartoon,
      archival: scene.archival,
      graphics: scene.graphics,
      cinematic: scene.cinematic,
      camera: scene.camera,
      overlays: scene.overlays,
      canvasLayers: scene.canvasLayers,
      transitionOut: scene.transitionOut,
    })
  );
}

/**
 * Compiles a versioned GeoStudio project (meta + storyboard + narration + sources)
 * into one authoritative EpisodeManifest, AudioPlan, Captions (SRT/VTT),
 * per-scene content hashes, and structured diagnostics.
 */
export function compileProject(params: {
  meta: ProjectMeta;
  storyboard: Storyboard;
  narration: NarrationTrack;
  sources: SourcesLedger;
  /** Optional predicate to verify whether an asset ID or public-relative path exists. */
  assetExists?: (assetIdOrPath: string) => boolean;
}): CompiledProjectBundle {
  const { meta, storyboard, narration, sources, assetExists } = params;
  const fps = meta.fps;
  const sourceMap = new Map(sources.records.map((r) => [r.id, r]));

  const missingAssets: AssetRequest[] = [];
  const unsupportedFields: string[] = [];
  const unresolvedFacts: string[] = [];
  const incompleteAlignments: string[] = [];
  const sceneHashes: Record<string, string> = {};

  const compiledScenes: EpisodeScene[] = storyboard.scenes.map((scene) => {
    const durationInFrames = Math.max(1, Math.round(scene.durationSeconds * fps));
    sceneHashes[scene.id] = computeSceneContentHash(scene, meta.themeId);

    // Check required assets against resolver if provided
    if (assetExists) {
      for (const assetId of scene.requiredAssets) {
        if (!assetExists(assetId)) {
          missingAssets.push({
            assetId,
            requestedBySceneId: scene.id,
            reason: `Asset "${assetId}" referenced by scene "${scene.id}" is not registered or present on disk.`,
            status: 'missing',
          });
        }
      }
      if (scene.audioClipPath && !assetExists(scene.audioClipPath)) {
        missingAssets.push({
          assetId: scene.audioClipPath,
          requestedBySceneId: scene.id,
          reason: `Narration audio "${scene.audioClipPath}" for scene "${scene.id}" is missing.`,
          status: 'missing',
        });
      }
    }

    // Check scene-type-specific payload completeness
    if (scene.sceneType === 'archival-scene' && !scene.archival) {
      unsupportedFields.push(`Scene "${scene.id}" has sceneType "archival-scene" without an archival spec.`);
    }
    if (scene.sceneType === 'cartoon-scene' && !scene.cartoon) {
      unsupportedFields.push(`Scene "${scene.id}" has sceneType "cartoon-scene" without a cartoon spec.`);
    }
    if (scene.sceneType === 'graphics-scene' && !scene.graphics) {
      unsupportedFields.push(`Scene "${scene.id}" has sceneType "graphics-scene" without a graphics spec.`);
    }
    if (scene.sceneType === 'cinematic-scene' && !scene.cinematic) {
      unsupportedFields.push(`Scene "${scene.id}" has sceneType "cinematic-scene" without a cinematic spec.`);
    }
    if (
      scene.sceneType === 'cinematic-scene' &&
      scene.cinematic?.visual.heroAssetPath &&
      assetExists &&
      !assetExists(scene.cinematic.visual.heroAssetPath)
    ) {
      missingAssets.push({
        assetId: scene.cinematic.visual.heroAssetPath,
        requestedBySceneId: scene.id,
        reason: `Cinematic hero artwork "${scene.cinematic.visual.heroAssetPath}" not found`,
        suggestedPath: scene.cinematic.visual.heroAssetPath,
        status: 'missing',
      });
    }
    if (scene.sceneType === 'cinematic-map-v2' && !scene.geo) {
      unsupportedFields.push(`Scene "${scene.id}" has sceneType "cinematic-map-v2" without a geo spec.`);
    }

    // Check factual source ledger references
    const resolvedSources: string[] = [];
    for (const sid of scene.sourceIds) {
      const rec = sourceMap.get(sid);
      if (!rec) {
        unresolvedFacts.push(`Scene "${scene.id}" references unknown sourceId "${sid}".`);
      } else {
        resolvedSources.push(`${rec.source}${rec.date ? ` (${rec.date})` : ''}`);
        if (!rec.verified && !rec.isDemoData) {
          unresolvedFacts.push(`Source "${sid}" in scene "${scene.id}" is marked unverified.`);
        }
      }
    }
    if (resolvedSources.length === 0) {
      resolvedSources.push(scene.overlays.citation);
    }

    if (scene.narrationExcerpt.trim().length > 0 && !scene.audioClipPath && narration.voiceType === 'none') {
      incompleteAlignments.push(
        `Scene "${scene.id}" has narration text but no supplied audio clip or alignment cues.`
      );
    }

    return {
      id: scene.id,
      startSeconds: 0, // populated from authoritative sceneStarts below
      durationSeconds: Number((durationInFrames / fps).toFixed(3)),
      durationInFrames,
      narration: scene.narrationExcerpt,
      sceneType: scene.sceneType,
      geo: scene.geo,
      earth: scene.earth,
      cartoon: scene.cartoon,
      archival: scene.archival,
      graphics: scene.graphics,
      cinematic: scene.cinematic,
      camera: scene.camera,
      character: scene.character,
      dataBriefing: scene.dataBriefing,
      animation: { parallaxFactor: 0.16, subtitleStartFrame: 8 },
      assets: scene.requiredAssets.length > 0 ? scene.requiredAssets : ['geostudio-theme-tokens'],
      overlays: scene.overlays,
      canvasLayers: scene.canvasLayers,
      audio: scene.audioClipPath
        ? {
            narrationPath: scene.audioClipPath,
            narrationDelayFrames: scene.audioDelayFrames,
            sfxPath: scene.sfxPath,
            sfxDelayFrames: scene.sfxDelayFrames,
          }
        : undefined,
      sources: resolvedSources,
      transitionOut: scene.transitionOut,
    };
  });

  const preliminaryManifest: EpisodeManifest = EpisodeManifestSchema.parse({
    episodeId: meta.projectId,
    title: meta.title,
    fps: meta.fps,
    width: meta.width,
    height: meta.height,
    themeId: meta.themeId,
    themeOverrides: meta.themeOverrides,
    musicTrackPath: narration.musicTrackPath,
    scenes: compiledScenes,
  });

  const sceneStarts = computeSceneStartFrames(preliminaryManifest);
  const totalFrames = computeEpisodeDurationFrames(preliminaryManifest);
  const totalDurationSeconds = Number((totalFrames / fps).toFixed(3));

  const finalManifest: EpisodeManifest = EpisodeManifestSchema.parse({
    ...preliminaryManifest,
    scenes: preliminaryManifest.scenes.map((scene, idx) => ({
      ...scene,
      startSeconds: Number((sceneStarts[idx] / fps).toFixed(3)),
    })),
  });

  // Build authoritative AudioPlan & aligned Captions
  const audioItems: AudioPlan['items'] = [];
  const duckingWindows: AudioPlan['duckingWindows'] = [];
  const generatedCaptions: CaptionCue[] = [];

  if (narration.musicTrackPath) {
    audioItems.push({
      id: 'music-bed',
      kind: 'music',
      path: narration.musicTrackPath,
      startSeconds: 0,
      durationSeconds: totalDurationSeconds,
      sourceOffsetSeconds: 0,
      gain: narration.musicGain,
      fadeInSeconds: 0.6,
      fadeOutSeconds: 1.2,
    });
  }

  storyboard.scenes.forEach((scene, idx) => {
    const startSec = Number((sceneStarts[idx] / fps).toFixed(3));
    const delaySec = Number((scene.audioDelayFrames / fps).toFixed(3));
    const durSec = Number((finalManifest.scenes[idx].durationInFrames / fps).toFixed(3));

    if (scene.audioClipPath) {
      const clipStart = Number((startSec + delaySec).toFixed(3));
      const clipDur = Math.max(0.25, Number((durSec - delaySec - 0.15).toFixed(3)));
      audioItems.push({
        id: `vo-${scene.id}`,
        kind: 'narration',
        path: scene.audioClipPath,
        startSeconds: clipStart,
        durationSeconds: clipDur,
        sourceOffsetSeconds: scene.audioSourceOffsetSeconds,
        gain: 1.0,
        fadeInSeconds: 0.02,
        fadeOutSeconds: 0.04,
      });
      duckingWindows.push({
        startSeconds: Math.max(0, clipStart - 0.15),
        endSeconds: clipStart + clipDur + 0.15,
      });
    }

    if (scene.sfxPath) {
      audioItems.push({
        id: `sfx-${scene.id}`,
        kind: 'sfx',
        path: scene.sfxPath,
        startSeconds: Number((startSec + scene.sfxDelayFrames / fps).toFixed(3)),
        durationSeconds: Math.min(3, durSec),
        sourceOffsetSeconds: 0,
        gain: 0.42,
        fadeInSeconds: 0,
        fadeOutSeconds: 0.1,
      });
    }

    if (scene.narrationExcerpt.trim().length > 0) {
      const capStart = Number((startSec + delaySec).toFixed(3));
      const nextSceneStartSec =
        idx + 1 < sceneStarts.length ? sceneStarts[idx + 1] / fps : totalDurationSeconds;
      const maxEnd = Math.max(capStart + 0.2, nextSceneStartSec - 0.05);
      const capEnd = Number(
        Math.min(maxEnd, Math.max(capStart + 0.35, startSec + durSec - 0.25)).toFixed(3)
      );
      generatedCaptions.push({
        id: `cap-${scene.id}`,
        startSeconds: capStart,
        endSeconds: capEnd,
        text: scene.narrationExcerpt.trim(),
        timingSource: narration.timingSource === 'supplied' ? 'supplied' : 'estimated',
        words: estimateWordCues(scene.narrationExcerpt.trim(), capStart, capEnd),
      });
    }
  });

  const captions = narration.cues.length > 0 ? narration.cues : generatedCaptions;
  const audioPlan = AudioPlanSchema.parse({
    totalDurationSeconds,
    sampleRate: 48000,
    channels: 2,
    duckingWindows,
    items: audioItems,
  });

  const diagnostics = PipelineDiagnosticsSchema.parse({
    valid: missingAssets.length === 0 && unsupportedFields.length === 0,
    missingAssets,
    unsupportedFields,
    unresolvedFacts,
    incompleteAlignments,
  });

  return {
    projectId: meta.projectId,
    revision: meta.revision,
    compiledAt: new Date().toISOString(),
    manifest: finalManifest,
    totalFrames,
    totalDurationSeconds,
    sceneStarts,
    sceneHashes,
    audioPlan,
    captions,
    srt: serializeSrt(captions),
    vtt: serializeVtt(captions),
    diagnostics,
  };
}

