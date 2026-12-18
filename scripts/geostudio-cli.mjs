#!/usr/bin/env node
/**
 * GeoStudio Reusable Production Pipeline CLI (Phase 5)
 *
 * Operations:
 *   create <project-id> --title="..." [--region=hormuz] [--theme=dark-documentary]
 *   import <project-id> [--script=<file>] [--srt=<file>] [--audio=<file>]
 *   align <project-id> [--mode=manual|estimated|srt] [--srt=<file>]
 *   handoff <project-id>
 *   validate <project-id>
 *   prepare-assets <project-id> [--provisional-voice]
 *   compile <project-id>
 *   preview <project-id> [--scene=<scene-id>]
 *   render-scene <project-id> <scene-id> [--scale=0.6667]
 *   render <project-id> [--profile=720p|1080p]
 *   qa <project-id>
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {filmstrip} from './filmstrip.mjs';
import {mixAudioPlan} from './audio-mix.mjs';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';

const ROOT = process.cwd();
const PROJECTS_ROOT = path.join(ROOT, 'projects');
const REGISTRY_PATH = path.join(ROOT, 'assets', 'registry.json');
const NPX_CMD = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function parseCli(argv) {
  const cmd = argv[0];
  const positional = [];
  const flags = {};
  for (const arg of argv.slice(1)) {
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      if (eq === -1) flags[arg.slice(2)] = true;
      else flags[arg.slice(2, eq)] = arg.slice(eq + 1);
    } else {
      positional.push(arg);
    }
  }
  return { cmd, positional, flags };
}

function assertProjectId(id) {
  if (!id || !/^[a-z0-9][a-z0-9-]{1,62}$/.test(id)) {
    throw new Error(`Invalid project ID "${id ?? ''}". Use lowercase alphanumeric + hyphens.`);
  }
}

function projectDir(id) {
  assertProjectId(id);
  return path.join(PROJECTS_ROOT, id);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, filePath);
}

function computeDeterministicHash(input) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function formatTs(seconds, sep) {
  const clamped = Math.max(0, seconds);
  const totalMs = Math.round(clamped * 1000);
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const s = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const m = totalMin % 60;
  const h = Math.floor(totalMin / 60);
  const p2 = (n) => String(n).padStart(2, '0');
  const p3 = (n) => String(n).padStart(3, '0');
  return `${p2(h)}:${p2(m)}:${p2(s)}${sep}${p3(ms)}`;
}

function parseTs(raw) {
  const parts = raw.trim().replace(',', '.').split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  throw new Error(`Invalid timestamp: ${raw}`);
}

function parseSubtitles(content) {
  const clean = content
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/^WEBVTT[^\n]*\n+/i, '')
    .trim();
  if (!clean) return [];
  const cues = [];
  for (const block of clean.split(/\n{2,}/)) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const tIdx = lines.findIndex((l) => l.includes('-->'));
    if (tIdx === -1) continue;
    const [a, b] = lines[tIdx].split('-->').map((s) => s.trim().split(/\s+/)[0]);
    const text = lines.slice(tIdx + 1).join(' ').trim();
    if (!text) continue;
    const startSeconds = parseTs(a);
    const endSeconds = Math.max(startSeconds + 0.05, parseTs(b));
    cues.push({
      id: tIdx > 0 ? lines[0] : `cue-${cues.length + 1}`,
      startSeconds,
      endSeconds,
      text,
      timingSource: 'supplied',
    });
  }
  return cues;
}

function serializeSrt(cues) {
  return (
    cues
      .map(
        (c, i) =>
          `${i + 1}\n${formatTs(c.startSeconds, ',')} --> ${formatTs(c.endSeconds, ',')}\n${c.text}`
      )
      .join('\n\n') + '\n'
  );
}

function serializeVtt(cues) {
  return (
    'WEBVTT\n\n' +
    cues
      .map((c) => `${formatTs(c.startSeconds, '.')} --> ${formatTs(c.endSeconds, '.')}\n${c.text}`)
      .join('\n\n') +
    '\n'
  );
}

function estimateWordCues(text, startSeconds, endSeconds) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const dur = Math.max(0.1, endSeconds - startSeconds);
  const weights = words.map((w) => Math.max(2, w.replace(/[^a-zA-Z0-9]/g, '').length));
  const total = weights.reduce((a, b) => a + b, 0);
  let cur = startSeconds;
  return words.map((word, idx) => {
    const seg = (weights[idx] / total) * dur;
    const s = cur;
    const e = idx === words.length - 1 ? endSeconds : cur + seg;
    cur = e;
    return { word, startSeconds: Number(s.toFixed(3)), endSeconds: Number(e.toFixed(3)) };
  });
}

function buildAssetResolver() {
  const registry = fs.existsSync(REGISTRY_PATH) ? readJson(REGISTRY_PATH) : { assets: [] };
  const idMap = new Map();
  for (const a of registry.assets ?? []) {
    idMap.set(a.id, a.localPath);
  }
  // Built-in virtual engine IDs that require no external raster
  const virtualIds = new Set(['geostudio-theme-tokens', 'geostudio-cartoon-rig']);

  return (assetIdOrPath) => {
    if (virtualIds.has(assetIdOrPath)) return true;
    if (idMap.has(assetIdOrPath)) {
      return fs.existsSync(path.join(ROOT, idMap.get(assetIdOrPath)));
    }
    if (fs.existsSync(path.join(ROOT, 'public', assetIdOrPath))) return true;
    if (fs.existsSync(path.join(ROOT, assetIdOrPath))) return true;
    return false;
  };
}

function getTransitionOverlap(tr) {
  if (!tr || tr.type === 'cut') return 0;
  return Number(tr.durationInFrames ?? 0);
}

function compileProjectOnDisk(id) {
  const dir = projectDir(id);
  const meta = readJson(path.join(dir, 'project.json'));
  const storyboard = readJson(path.join(dir, 'storyboard.json'));
  const narration = readJson(path.join(dir, 'narration.json'));
  const sources = readJson(path.join(dir, 'sources.json'));

  const validTypes = new Set([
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

  const assetExists = buildAssetResolver();
  const sourceMap = new Map((sources.records ?? []).map((r) => [r.id, r]));
  const fps = meta.fps ?? 30;

  const missingAssets = [];
  const unsupportedFields = [];
  const unresolvedFacts = [];
  const incompleteAlignments = [];
  const sceneHashes = {};

  if (!Array.isArray(storyboard.scenes) || storyboard.scenes.length === 0) {
    unsupportedFields.push('storyboard.json must contain a non-empty scenes array.');
  }

  const scenes = (storyboard.scenes ?? []).map((scene) => {
    const durationInFrames = Math.max(1, Math.round((scene.durationSeconds ?? 5) * fps));
    sceneHashes[scene.id] = computeDeterministicHash(
      JSON.stringify({
        themeId: meta.themeId,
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
        canvasLayers: scene.canvasLayers,
        camera: scene.camera,
        overlays: scene.overlays,
        transitionOut: scene.transitionOut,
      })
    );

    if (!validTypes.has(scene.sceneType)) {
      unsupportedFields.push(`Scene "${scene.id}" has unsupported sceneType "${scene.sceneType}".`);
    }
    if (scene.sceneType === 'archival-scene' && !scene.archival) {
      unsupportedFields.push(`Scene "${scene.id}" missing archival payload.`);
    }
    if (scene.sceneType === 'cartoon-scene' && !scene.cartoon) {
      unsupportedFields.push(`Scene "${scene.id}" missing cartoon payload.`);
    }
    if (scene.sceneType === 'graphics-scene' && !scene.graphics) {
      unsupportedFields.push(`Scene "${scene.id}" missing graphics payload.`);
    }
    if (scene.sceneType === 'cinematic-scene' && !scene.cinematic) {
      unsupportedFields.push(`Scene "${scene.id}" missing cinematic payload.`);
    }
    if (scene.sceneType === 'cinematic-map-v2' && !scene.geo) {
      unsupportedFields.push(`Scene "${scene.id}" missing geo payload.`);
    }

    for (const assetId of scene.requiredAssets ?? []) {
      if (!assetExists(assetId)) {
        missingAssets.push({
          assetId,
          requestedBySceneId: scene.id,
          reason: `Asset "${assetId}" referenced by scene "${scene.id}" was not found in registry or public/.`,
          status: 'missing',
        });
      }
    }
    if (scene.audioClipPath && !assetExists(scene.audioClipPath)) {
      missingAssets.push({
        assetId: scene.audioClipPath,
        requestedBySceneId: scene.id,
        reason: `Audio clip "${scene.audioClipPath}" for scene "${scene.id}" was not found.`,
        status: 'missing',
      });
    }

    const resolvedSources = [];
    for (const sid of scene.sourceIds ?? []) {
      const rec = sourceMap.get(sid);
      if (!rec) {
        unresolvedFacts.push(`Scene "${scene.id}" references unknown sourceId "${sid}".`);
      } else {
        resolvedSources.push(`${rec.source}${rec.date ? ` (${rec.date})` : ''}`);
        if (!rec.verified && !rec.isDemoData) {
          unresolvedFacts.push(`Source "${sid}" in scene "${scene.id}" is unverified.`);
        }
      }
    }
    if (resolvedSources.length === 0) {
      resolvedSources.push(scene.overlays?.citation ?? 'GeoStudio Project');
    }

    if (
      (scene.narrationExcerpt ?? '').trim().length > 0 &&
      !scene.audioClipPath &&
      (narration.voiceType ?? 'none') === 'none'
    ) {
      incompleteAlignments.push(
        `Scene "${scene.id}" has narration text but no audio clip or voice timing.`
      );
    }

    return {
      id: scene.id,
      startSeconds: 0,
      durationSeconds: Number((durationInFrames / fps).toFixed(3)),
      durationInFrames,
      narration: scene.narrationExcerpt ?? '',
      sceneType: scene.sceneType,
      geo: scene.geo,
      earth: scene.earth,
      cartoon: scene.cartoon,
      archival: scene.archival,
      graphics: scene.graphics,
      cinematic: scene.cinematic,
      canvasLayers: scene.canvasLayers,
      camera: scene.camera,
      character: scene.character,
      dataBriefing: scene.dataBriefing,
      animation: { parallaxFactor: 0.16, subtitleStartFrame: 8 },
      assets:
        scene.requiredAssets && scene.requiredAssets.length > 0
          ? scene.requiredAssets
          : ['geostudio-theme-tokens'],
      overlays: scene.overlays,
      audio: scene.audioClipPath
        ? {
            narrationPath: scene.audioClipPath,
            narrationDelayFrames: scene.audioDelayFrames ?? 8,
            sfxPath: scene.sfxPath,
            sfxDelayFrames: scene.sfxDelayFrames ?? 0,
          }
        : undefined,
      sources: resolvedSources,
      transitionOut: scene.transitionOut,
    };
  });

  // Authoritative scene start & overlap calculation
  const sceneStarts = [];
  let cursor = 0;
  for (let i = 0; i < scenes.length; i++) {
    sceneStarts.push(cursor);
    const overlap = i < scenes.length - 1 ? getTransitionOverlap(scenes[i].transitionOut) : 0;
    cursor += scenes[i].durationInFrames - overlap;
  }
  const totalFrames = Math.max(1, cursor);
  const totalDurationSeconds = Number((totalFrames / fps).toFixed(3));

  const finalScenes = scenes.map((s, idx) => ({
    ...s,
    startSeconds: Number((sceneStarts[idx] / fps).toFixed(3)),
  }));

  const manifest = {
    episodeId: meta.projectId,
    title: meta.title,
    fps,
    width: meta.width ?? 1920,
    height: meta.height ?? 1080,
    themeId: meta.themeId ?? 'dark-documentary',
    themeOverrides: meta.themeOverrides,
    musicTrackPath: narration.musicTrackPath,
    scenes: finalScenes,
  };

  // Build AudioPlan + Captions
  const audioItems = [];
  const duckingWindows = [];
  const generatedCaptions = [];

  if (narration.musicTrackPath) {
    audioItems.push({
      id: 'music-bed',
      kind: 'music',
      path: narration.musicTrackPath,
      startSeconds: 0,
      durationSeconds: totalDurationSeconds,
      sourceOffsetSeconds: 0,
      gain: narration.musicGain ?? 0.18,
      fadeInSeconds: 0.6,
      fadeOutSeconds: 1.2,
    });
  }

  (storyboard.scenes ?? []).forEach((scene, idx) => {
    const startSec = Number((sceneStarts[idx] / fps).toFixed(3));
    const delaySec = Number(((scene.audioDelayFrames ?? 8) / fps).toFixed(3));
    const durSec = Number((finalScenes[idx].durationInFrames / fps).toFixed(3));

    if (scene.audioClipPath) {
      const clipStart = Number((startSec + delaySec).toFixed(3));
      const clipDur = Math.max(0.25, Number((durSec - delaySec - 0.15).toFixed(3)));
      audioItems.push({
        id: `vo-${scene.id}`,
        kind: 'narration',
        path: scene.audioClipPath,
        startSeconds: clipStart,
        durationSeconds: clipDur,
        sourceOffsetSeconds: scene.audioSourceOffsetSeconds ?? 0,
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
        startSeconds: Number((startSec + (scene.sfxDelayFrames ?? 0) / fps).toFixed(3)),
        durationSeconds: Math.min(3, durSec),
        sourceOffsetSeconds: 0,
        gain: 0.42,
        fadeInSeconds: 0,
        fadeOutSeconds: 0.1,
      });
    }

    if ((scene.narrationExcerpt ?? '').trim().length > 0) {
      const capStart = Number((startSec + delaySec).toFixed(3));
      const capEnd = Number(Math.max(capStart + 0.5, startSec + durSec - 0.25).toFixed(3));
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

  const captions =
    Array.isArray(narration.cues) && narration.cues.length > 0
      ? narration.cues
      : generatedCaptions;

  const audioPlan = {
    totalDurationSeconds,
    sampleRate: 48000,
    channels: 2,
    duckingWindows,
    items: audioItems,
  };

  const diagnostics = {
    valid: missingAssets.length === 0 && unsupportedFields.length === 0,
    missingAssets,
    unsupportedFields,
    unresolvedFacts,
    incompleteAlignments,
  };

  const bundle = {
    projectId: meta.projectId,
    revision: meta.revision ?? 1,
    compiledAt: new Date().toISOString(),
    manifest,
    totalFrames,
    totalDurationSeconds,
    sceneStarts,
    sceneHashes,
    audioPlan,
    captions,
    diagnostics,
  };

  writeJsonAtomic(path.join(dir, 'compiled-episode.json'), bundle);
  writeJsonAtomic(path.join(dir, 'compiled-episode-props.json'), { manifest });
  writeJsonAtomic(path.join(dir, 'audio-plan.json'), audioPlan);
  writeJsonAtomic(path.join(dir, 'asset-requests.json'), {
    projectId: meta.projectId,
    updatedAt: bundle.compiledAt,
    requests: missingAssets,
  });
  fs.writeFileSync(path.join(dir, 'subtitles.srt'), serializeSrt(captions), 'utf8');
  fs.writeFileSync(path.join(dir, 'subtitles.vtt'), serializeVtt(captions), 'utf8');

  return bundle;
}

function buildMasterAudioMix(id,audioPlan) {
  return mixAudioPlan(audioPlan,path.join(projectDir(id),'out','master-audio.wav'));
}

function measureAudioStats(wavPath) {
  const res = spawnSync(
    ffmpegPath,
    ['-i', wavPath, '-af', 'volumedetect', '-f', 'null', '-'],
    { encoding: 'utf8' }
  );
  const stderr = res.stderr ?? '';
  const meanMatch = stderr.match(/mean_volume:\s*([-\d.]+)\s*dB/);
  const maxMatch = stderr.match(/max_volume:\s*([-\d.]+)\s*dB/);
  const meanDb = meanMatch ? Number(meanMatch[1]) : null;
  const maxDb = maxMatch ? Number(maxMatch[1]) : null;
  return {
    meanVolumeDb: meanDb,
    maxVolumeDb: maxDb,
    clippingDetected: maxDb !== null ? maxDb >= -0.1 : false,
  };
}

function cmdCreate(id, flags) {
  const dir = projectDir(id);
  if (fs.existsSync(path.join(dir, 'project.json')) && !flags.force) {
    throw new Error(`Project "${id}" already exists. Pass --force to overwrite.`);
  }
  const now = new Date().toISOString();
  const title = flags.title ?? id;
  const region = flags.region ?? 'hormuz';
  const themeId = flags.theme ?? 'dark-documentary';

  fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
  writeJsonAtomic(path.join(dir, 'project.json'), {
    schemaVersion: '1.0.0',
    projectId: id,
    title,
    description: flags.description ?? '',
    fps: 30,
    width: 1920,
    height: 1080,
    themeId,
    defaultRegion: region,
    revision: 1,
    createdAt: now,
    updatedAt: now,
    archived: false,
  });

  fs.writeFileSync(
    path.join(dir, 'script.md'),
    `# ${title}\n\n[Scene 1]\nReplace with verified documentary narration.\n`,
    'utf8'
  );
  writeJsonAtomic(path.join(dir, 'sources.json'), {
    schemaVersion: '1.0.0',
    records: [
      {
        id: 'src-natural-earth',
        claim: 'Regional coastline and country vector boundaries',
        source: 'Natural Earth 1:50m / 1:10m (Public Domain)',
        date: '2026',
        verified: true,
        isDemoData: false,
      },
    ],
  });
  writeJsonAtomic(path.join(dir, 'narration.json'), {
    schemaVersion: '1.0.0',
    voiceType: 'none',
    voiceNotes: 'No narration attached yet.',
    musicGain: 0.18,
    musicDuckGain: 0.08,
    timingSource: 'manual',
    cues: [],
  });
  writeJsonAtomic(path.join(dir, 'storyboard.json'), {
    schemaVersion: '1.0.0',
    scenes: [
      {
        id: 'scene-01-intro',
        label: 'Opening Title',
        durationSeconds: 5,
        narrationExcerpt: 'Opening overview of the documentary topic.',
        visualInstructions: 'Masked editorial title with theme tokens.',
        sceneType: 'graphics-scene',
        locked: false,
        audioDelayFrames: 8,
        audioSourceOffsetSeconds: 0,
        graphics: {
          mode: 'title-showcase',
          kicker: 'GEOSTUDIO PROJECT',
          headline: title,
          subtitle: 'Generated from versioned GeoStudio project configuration.',
          keywords: ['GeoStudio'],
        },
        overlays: {
          title,
          accent: 'gold',
          citation: 'GeoStudio Project Template',
          showSubtitles: true,
        },
        requiredAssets: ['geostudio-theme-tokens'],
        sourceIds: ['src-natural-earth'],
      },
    ],
  });

  console.log(`Created GeoStudio project at projects/${id}/`);
}

function cmdImport(id, flags) {
  const dir = projectDir(id);
  const meta = readJson(path.join(dir, 'project.json'));
  const narration = readJson(path.join(dir, 'narration.json'));

  if (flags.script) {
    const content = fs.readFileSync(path.resolve(flags.script), 'utf8');
    fs.writeFileSync(path.join(dir, 'script.md'), content, 'utf8');
    console.log(`Imported script -> projects/${id}/script.md`);
  }
  if (flags.srt) {
    const raw = fs.readFileSync(path.resolve(flags.srt), 'utf8');
    narration.cues = parseSubtitles(raw);
    narration.timingSource = 'supplied';
    console.log(`Imported ${narration.cues.length} subtitle cues from ${flags.srt}`);
  }
  if (flags.audio) {
    const destRel = path.join('audio', 'projects', id, path.basename(flags.audio));
    const destAbs = path.join(ROOT, 'public', destRel);
    fs.mkdirSync(path.dirname(destAbs), { recursive: true });
    fs.copyFileSync(path.resolve(flags.audio), destAbs);
    narration.masterAudioPath = destRel;
    narration.voiceType = 'user-supplied';
    console.log(`Imported audio -> public/${destRel}`);
  }

  meta.revision = (meta.revision ?? 1) + 1;
  meta.updatedAt = new Date().toISOString();
  writeJsonAtomic(path.join(dir, 'narration.json'), narration);
  writeJsonAtomic(path.join(dir, 'project.json'), meta);
}

function cmdAlign(id, flags) {
  const dir = projectDir(id);
  const narration = readJson(path.join(dir, 'narration.json'));
  const mode = flags.mode ?? 'estimated';

  if (flags.srt) {
    narration.cues = parseSubtitles(fs.readFileSync(path.resolve(flags.srt), 'utf8'));
    narration.timingSource = 'supplied';
    writeJsonAtomic(path.join(dir, 'narration.json'), narration);
    console.log(`Aligned ${narration.cues.length} supplied cues from ${flags.srt}`);
    return;
  }

  narration.timingSource = mode === 'manual' ? 'manual' : 'estimated';
  writeJsonAtomic(path.join(dir, 'narration.json'), narration);
  const bundle = compileProjectOnDisk(id);
  console.log(
    `Aligned ${bundle.captions.length} caption cues (timingSource=${narration.timingSource}) -> projects/${id}/subtitles.{srt,vtt}`
  );
}

function cmdHandoff(id) {
  const dir = projectDir(id);
  const meta = readJson(path.join(dir, 'project.json'));
  const storyboard = readJson(path.join(dir, 'storyboard.json'));
  const sources = readJson(path.join(dir, 'sources.json'));
  const script = fs.existsSync(path.join(dir, 'script.md'))
    ? fs.readFileSync(path.join(dir, 'script.md'), 'utf8')
    : '';
  const registry = fs.existsSync(REGISTRY_PATH) ? readJson(REGISTRY_PATH) : { assets: [] };

  const handoff = {
    projectId: meta.projectId,
    title: meta.title,
    themeId: meta.themeId,
    defaultRegion: meta.defaultRegion,
    exportedAt: new Date().toISOString(),
    instructions:
      'Agent-assisted storyboard handoff. Preserve script wording, keep narrationExcerpt separate from visualInstructions, and only reference valid GeoStudio sceneTypes and registered assets.',
    availableSceneTypes: [
      'earth-globe',
      'earth-to-map',
      'cinematic-map-v2',
      'cartoon-scene',
      'archival-scene',
      'graphics-scene',
    ],
    script,
    sources: sources.records,
    currentScenes: storyboard.scenes.map((s) => ({
      id: s.id,
      label: s.label,
      sceneType: s.sceneType,
      durationSeconds: s.durationSeconds,
      locked: s.locked,
    })),
    registeredAssetIds: (registry.assets ?? []).map((a) => a.id),
  };

  const outPath = path.join(dir, 'handoff-storyboard.json');
  writeJsonAtomic(outPath, handoff);
  console.log(`Exported compact agent handoff package -> projects/${id}/handoff-storyboard.json`);
}

function cmdPrepareAssets(id, flags) {
  const dir = projectDir(id);
  const storyboard = readJson(path.join(dir, 'storyboard.json'));
  const narration = readJson(path.join(dir, 'narration.json'));

  if (flags['provisional-voice']) {
    if (process.platform !== 'darwin') {
      console.log('Provisional voice synthesis via macOS `say` is unavailable on this OS.');
    } else {
      const audioRelDir = path.join('audio', 'projects', id);
      const audioAbsDir = path.join(ROOT, 'public', audioRelDir);
      fs.mkdirSync(audioAbsDir, { recursive: true });

      for (const scene of storyboard.scenes) {
        const text = (scene.narrationExcerpt ?? '').trim();
        if (!text) continue;
        const aiffTmp = path.join(audioAbsDir, `${scene.id}.aiff`);
        const m4aOut = path.join(audioAbsDir, `${scene.id}.m4a`);
        execFileSync('say', ['-v', 'Daniel', '-r', '172', '-o', aiffTmp, text], {
          stdio: 'pipe',
        });
        execFileSync(
          ffmpegPath,
          ['-y', '-i', aiffTmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', m4aOut],
          { stdio: 'pipe' }
        );
        fs.unlinkSync(aiffTmp);
        scene.audioClipPath = `${audioRelDir}/${scene.id}.m4a`.replace(/\\/g, '/');
      }
      narration.voiceType = 'local-provisional';
      narration.voiceNotes =
        'Temporary local macOS Speech Synthesis (Daniel) for review drafts — NOT user-approved production voice.';
      writeJsonAtomic(path.join(dir, 'storyboard.json'), storyboard);
      writeJsonAtomic(path.join(dir, 'narration.json'), narration);
      console.log(`Synthesized provisional local narration clips -> public/${audioRelDir}/`);
    }
  }

  const bundle = compileProjectOnDisk(id);
  console.log(
    `Prepared & checked assets: ${bundle.diagnostics.missingAssets.length} missing asset request(s) written to projects/${id}/asset-requests.json`
  );
}

function cmdValidate(id) {
  const bundle = compileProjectOnDisk(id);
  const d = bundle.diagnostics;
  console.log(JSON.stringify(d, null, 2));
  if (!d.valid) {
    console.error(
      `Validation failed for "${id}": ${d.missingAssets.length} missing asset(s), ${d.unsupportedFields.length} unsupported/invalid field(s).`
    );
    process.exit(1);
  }
  console.log(`Validation passed for "${id}" (${bundle.manifest.scenes.length} scenes, ${bundle.totalFrames} frames).`);
}

function cmdCompile(id) {
  const bundle = compileProjectOnDisk(id);
  console.log(
    `Compiled "${id}" -> ${bundle.manifest.scenes.length} scenes, ${bundle.totalFrames} frames (${bundle.totalDurationSeconds}s), valid=${bundle.diagnostics.valid}`
  );
}

function cmdPreview(id, flags) {
  const dir = projectDir(id);
  const bundle = compileProjectOnDisk(id);
  if (!bundle.diagnostics.valid) {
    console.error('Cannot preview invalid project. Run `validate` to inspect diagnostics.');
    process.exit(1);
  }

  const propsPath = path.join(dir, 'compiled-episode-props.json');
  const scenesToRender = flags.scene
    ? bundle.manifest.scenes.filter((s) => s.id === flags.scene)
    : bundle.manifest.scenes;

  for (const scene of scenesToRender) {
    const idx = bundle.manifest.scenes.findIndex((s) => s.id === scene.id);
    const midFrame = bundle.sceneStarts[idx] + Math.floor(scene.durationInFrames / 2);
    const outPng = path.join(dir, 'out', `preview-${scene.id}.png`);
    fs.mkdirSync(path.dirname(outPng), { recursive: true });
    const res = spawnSync(
      NPX_CMD,
      [
        'remotion',
        'still',
        'DocumentaryEpisode',
        outPng,
        `--frame=${midFrame}`,
        `--props=${propsPath}`,
      ],
      { stdio: 'inherit' }
    );
    if (res.status !== 0) process.exit(res.status ?? 1);
  }
}

function cmdRenderScene(id, sceneId, flags) {
  const dir = projectDir(id);
  const bundle = compileProjectOnDisk(id);
  const idx = bundle.manifest.scenes.findIndex((s) => s.id === sceneId);
  if (idx === -1) {
    throw new Error(`Scene "${sceneId}" not found in project "${id}".`);
  }
  if (!bundle.diagnostics.valid) throw new Error('Fix project diagnostics before exporting');
  const master = buildMasterAudioMix(id,bundle.audioPlan);
  const start = bundle.sceneStarts[idx];
  const end = start + bundle.manifest.scenes[idx].durationInFrames - 1;
  const propsPath = path.join(dir, 'compiled-episode-props.json');
  const outMp4 = path.join(dir, 'out', `scene-${sceneId}.mp4`);
  const scale = flags.scale ?? '0.6667';

  const res = spawnSync(
    process.execPath,
    [
      path.join(ROOT, 'scripts', 'render-video.mjs'),
      'DocumentaryEpisode',
      outMp4,
      `--props=${propsPath}`,
      `--frames=${start}-${end}`,
      '--fps='+bundle.manifest.fps,
      ...(master ? ['--audio='+master] : []),
      `--scale=${scale}`,
      '--crf=24',
      '--concurrency=2',
    ],
    { stdio: 'inherit' }
  );
  if (res.status !== 0) process.exit(res.status ?? 1);
}

function cmdRender(id, flags) {
  const dir = projectDir(id);
  const bundle = compileProjectOnDisk(id);
  if (!bundle.diagnostics.valid) {
    console.error('Cannot render invalid project. Fix diagnostics first.');
    process.exit(1);
  }
  const profile = flags.profile ?? '720p';
  const propsPath = path.join(dir, 'compiled-episode-props.json');
  const outMp4 = path.join(dir, 'out', `${id}-${profile}.mp4`);
  const masterWav = buildMasterAudioMix(id, bundle.audioPlan);

  const args = [
    path.join(ROOT, 'scripts', 'render-video.mjs'),
    'DocumentaryEpisode',
    outMp4,
    `--props=${propsPath}`,
    `--crf=${profile === '1080p' ? '18' : '26'}`,
    '--concurrency=2',
    `--fps=${bundle.manifest.fps}`,
  ];
  if (profile === '720p') args.push('--scale=0.6667');
  if (masterWav) args.push(`--audio=${masterWav}`);

  const res = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

function cmdQa(id) {
  const dir = projectDir(id);
  const bundle = compileProjectOnDisk(id);
  const outDir = path.join(dir, 'out');
  const mp4Candidates = fs.existsSync(outDir)
    ? fs.readdirSync(outDir).filter((f) => f.endsWith('.mp4')).sort()
    : [];

  const mediaChecks = [];
  for (const file of mp4Candidates) {
    const abs = path.join(outDir, file);
    const probeRaw = execFileSync(
      ffprobeStatic.path,
      [
        '-v',
        'error',
        '-show_entries',
        'stream=codec_name,codec_type,width,height,pix_fmt,r_frame_rate,sample_rate,channels:format=duration,size',
        '-of',
        'json',
        abs,
      ],
      { encoding: 'utf8' }
    );
    mediaChecks.push({ file, probe: JSON.parse(probeRaw) });
  }

  const masterWav = path.join(outDir, 'master-audio.wav');
  const audioCheck = fs.existsSync(masterWav) ? measureAudioStats(masterWav) : null;

  const failures = [];
  const exports = mediaChecks.filter(({file})=>[id+'-1080p.mp4',id+'-720p.mp4'].includes(file));
  for (const {file,probe} of exports) {
    const video = probe.streams.find(s=>s.codec_type==='video');
    const audio = probe.streams.find(s=>s.codec_type==='audio');
    const {width,height,fps}=bundle.manifest;
    const scale=file.endsWith('-720p.mp4') ? 2/3 : 1;
    const [num,den]=(video?.r_frame_rate??'0/1').split('/').map(Number);
    if(!video || num/den!==fps || video.width!==Math.round(width*scale) || video.height!==Math.round(height*scale))
      failures.push(file+' has unexpected dimensions or frame rate');
    if(!Number.isFinite(Number(probe.format.duration)) || Math.abs(Number(probe.format.duration)-bundle.totalDurationSeconds)>2/fps)
      failures.push(file+' has unexpected duration');
    if(bundle.audioPlan.items.length && !audio) failures.push(file+' lacks audio');
  }
  if (!exports.length) failures.push('No full episode export found');
  if (!bundle.diagnostics.valid) failures.push('Invalid project');
  if (failures.length) process.exitCode=1;
  const qaReport = {
    failures,
    projectId: id,
    checkedAt: new Date().toISOString(),
    diagnostics: bundle.diagnostics,
    totalFrames: bundle.totalFrames,
    totalDurationSeconds: bundle.totalDurationSeconds,
    audioCheck,
    mediaChecks,
  };
  writeJsonAtomic(path.join(dir, 'qa-report.json'), qaReport);
  console.log(JSON.stringify(qaReport, null, 2));
}

function main() {
  const { cmd, positional, flags } = parseCli(process.argv.slice(2));
  try {
    switch (cmd) {
      case 'create':
        cmdCreate(positional[0], flags);
        break;
      case 'import':
        cmdImport(positional[0], flags);
        break;
      case 'align':
        cmdAlign(positional[0], flags);
        break;
      case 'handoff':
        cmdHandoff(positional[0]);
        break;
      case 'prepare-assets':
        cmdPrepareAssets(positional[0], flags);
        break;
      case 'validate':
        cmdValidate(positional[0]);
        break;
      case 'compile':
        cmdCompile(positional[0]);
        break;
      case 'preview':
        cmdPreview(positional[0], flags);
        break;
      case 'render-scene':
        cmdRenderScene(positional[0], positional[1], flags);
        break;
      case 'render':
        cmdRender(positional[0], flags);
        break;
      case 'filmstrip': {
        const id = positional[0];
        const dir = projectDir(id);
        const bundle = readJson(path.join(dir, 'compiled-episode.json'));
        const profile = flags.profile === '720p' ? '720p' : '1080p';
        const movie = path.join(dir, 'out', id + '-' + profile + '.mp4');
        writeJsonAtomic(path.join(dir, 'filmstrip.json'), filmstrip(movie, bundle));
        console.log('Saved ' + bundle.manifest.scenes.length + ' scene previews.');
        break;
      }
      case 'qa':
        cmdQa(positional[0]);
        break;
      default:
        console.log(
          'Usage: npm run geostudio -- <create|import|align|handoff|prepare-assets|validate|compile|preview|render-scene|render|filmstrip|qa> <project-id> [options]'
        );
        process.exit(cmd ? 1 : 0);
    }
  } catch (err) {
    console.error(`[geostudio-cli] Error: ${err.message}`);
    process.exit(1);
  }
}

main();

