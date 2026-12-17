import type { SceneFilterCategory } from './workspaceLayout';

export interface TimelineMarker {
  id: string;
  frame: number;
  label: string;
  kind: 'marker' | 'chapter';
}

export interface TimelineRange {
  inFrame: number | null;
  outFrame: number | null;
}

export interface EditableSceneLike {
  id: string;
  label: string;
  durationSeconds: number;
  sceneType: string;
  locked: boolean;
  narrationExcerpt?: string;
  visualInstructions?: string;
  audioClipPath?: string;
  audioDelayFrames?: number;
  sfxPath?: string;
  sfxDelayFrames?: number;
  overlays: {
    title: string;
    subtitle?: string;
    citation: string;
    accent: 'gold' | 'conflict';
    showSubtitles?: boolean;
  };
  [key: string]: unknown;
}

/** Convert continuous seconds to authoritative integer frames. */
export function secondsToFrames(seconds: number, fps: number): number {
  const safeFps = fps > 0 && Number.isFinite(fps) ? fps : 30;
  const safeSec = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  return Math.max(1, Math.round(safeSec * safeFps));
}

/** Convert integer frames back to deterministic seconds rounded cleanly to 2 decimals. */
export function framesToSeconds(frames: number, fps: number): number {
  const safeFps = fps > 0 && Number.isFinite(fps) ? fps : 30;
  const safeFrames = Number.isFinite(frames) ? Math.max(1, Math.round(frames)) : safeFps;
  return Number((safeFrames / safeFps).toFixed(2));
}

/** Snap an integer frame toward the nearest target within thresholdFrames. */
export function snapFrame(
  frame: number,
  targets: readonly number[],
  thresholdFrames = 6
): number {
  let best = Math.max(0, Math.round(frame));
  let bestDist = thresholdFrames + 1;
  for (const t of targets) {
    if (!Number.isFinite(t)) continue;
    const targetInt = Math.max(0, Math.round(t));
    const dist = Math.abs(targetInt - frame);
    if (dist <= thresholdFrames && dist < bestDist) {
      best = targetInt;
      bestDist = dist;
    }
  }
  return best;
}

/**
 * Split the scene containing playheadFrame at that exact frame (falling back to selectedIdx
 * midpoint if the playhead lies outside the selected clip or produces <1s halves).
 */
export function splitSceneAtPlayhead<T extends EditableSceneLike>(
  scenes: readonly T[],
  sceneStarts: readonly number[],
  playheadFrame: number,
  fps: number,
  fallbackSelectedIdx = 0
): { scenes: T[]; splitIndex: number; error: string | null } {
  if (scenes.length === 0) {
    return { scenes: [], splitIndex: 0, error: 'No scenes available to split.' };
  }

  let targetIdx = fallbackSelectedIdx;
  for (let i = 0; i < scenes.length; i++) {
    const start = sceneStarts[i] ?? 0;
    const durFrames = secondsToFrames(scenes[i].durationSeconds, fps);
    if (playheadFrame >= start && playheadFrame < start + durFrames) {
      targetIdx = i;
      break;
    }
  }

  targetIdx = Math.max(0, Math.min(scenes.length - 1, targetIdx));
  const scene = scenes[targetIdx];
  if (scene.locked) {
    return { scenes: [...scenes], splitIndex: targetIdx, error: `Scene "${scene.label}" is locked.` };
  }

  const totalFrames = secondsToFrames(scene.durationSeconds, fps);
  const startFrame = sceneStarts[targetIdx] ?? 0;
  const relFrame = Math.round(playheadFrame - startFrame);
  const minCutFrames = Math.max(1, Math.round(fps));

  // Use exact playhead cut if both halves are >= 1s; otherwise midpoint cut
  let firstFrames: number;
  if (relFrame >= minCutFrames && totalFrames - relFrame >= minCutFrames) {
    firstFrames = relFrame;
  } else if (totalFrames >= minCutFrames * 2) {
    firstFrames = Math.floor(totalFrames / 2);
  } else {
    return {
      scenes: [...scenes],
      splitIndex: targetIdx,
      error: 'Scene must be at least 2 seconds long to split.',
    };
  }

  const secondFrames = totalFrames - firstFrames;
  const first: T = {
    ...scene,
    durationSeconds: framesToSeconds(firstFrames, fps),
  };
  const second: T = {
    ...structuredClone(scene),
    id: `${scene.id}-part2-${Math.round(playheadFrame)}`,
    label: `${scene.label} (Part 2)`,
    durationSeconds: framesToSeconds(secondFrames, fps),
    locked: false,
  };

  const next = [...scenes];
  next.splice(targetIdx, 1, first, second);
  return { scenes: next, splitIndex: targetIdx, error: null };
}

/** Reorder a single scene clip deterministically across track positions. */
export function reorderScenes<T extends EditableSceneLike>(
  scenes: readonly T[],
  fromIdx: number,
  toIdx: number
): T[] {
  if (
    fromIdx < 0 ||
    toIdx < 0 ||
    fromIdx >= scenes.length ||
    toIdx >= scenes.length ||
    fromIdx === toIdx
  ) {
    return [...scenes];
  }
  const next = [...scenes];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next;
}

/** Trim a scene's integer frame length within [fps, 120*fps] unless locked. */
export function trimSceneFrames<T extends EditableSceneLike>(
  scenes: readonly T[],
  sceneIdx: number,
  nextFrames: number,
  fps: number
): { scenes: T[]; error: string | null } {
  const target = scenes[sceneIdx];
  if (!target) {
    return { scenes: [...scenes], error: 'Scene not found.' };
  }
  if (target.locked) {
    return { scenes: [...scenes], error: `Scene "${target.label}" is locked.` };
  }
  const safeFps = Math.max(1, Math.round(fps || 30));
  const clampedFrames = Math.max(safeFps, Math.min(120 * safeFps, Math.round(nextFrames)));
  const next = scenes.map((s, i) =>
    i === sceneIdx ? { ...s, durationSeconds: framesToSeconds(clampedFrames, safeFps) } : s
  );
  return { scenes: next, error: null };
}

/** Ripple-delete selected unlocked scenes while preserving at least 1 scene in the episode. */
export function rippleDeleteScenes<T extends EditableSceneLike>(
  scenes: readonly T[],
  selectedIndices: readonly number[]
): { scenes: T[]; deletedCount: number; skippedLocked: number; error: string | null } {
  const toDelete = new Set(
    selectedIndices.filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < scenes.length)
  );
  if (toDelete.size === 0) {
    return { scenes: [...scenes], deletedCount: 0, skippedLocked: 0, error: null };
  }

  let skippedLocked = 0;
  const kept: T[] = [];
  scenes.forEach((scene, idx) => {
    if (toDelete.has(idx)) {
      if (scene.locked) {
        skippedLocked++;
        kept.push(scene);
      }
    } else {
      kept.push(scene);
    }
  });

  if (kept.length === 0) {
    return {
      scenes: [...scenes],
      deletedCount: 0,
      skippedLocked,
      error: 'At least one scene is required.',
    };
  }

  const deletedCount = scenes.length - kept.length;
  return {
    scenes: kept,
    deletedCount,
    skippedLocked,
    error: deletedCount === 0 && skippedLocked > 0 ? 'Unlock selected scenes before deleting.' : null,
  };
}

/** Paste deep-cloned scenes with fresh unique IDs cleanly after afterIdx. */
export function pasteScenesAfter<T extends EditableSceneLike>(
  scenes: readonly T[],
  clipboard: readonly T[],
  afterIdx: number
): T[] {
  if (clipboard.length === 0) return [...scenes];
  const insertAt = Math.max(0, Math.min(scenes.length, afterIdx + 1));
  const clones = clipboard.map((scene, offset) => ({
    ...structuredClone(scene),
    id: `${scene.id}-paste-${Date.now().toString().slice(-4)}-${offset}`,
    label: `${scene.label} (Copy)`,
    locked: false,
  }));
  const next = [...scenes];
  next.splice(insertAt, 0, ...clones);
  return next;
}

export function getSceneTrackCategory(sceneType: string): Exclude<SceneFilterCategory, 'all'> {
  if (sceneType === 'cinematic-map-v2' || sceneType === 'world-zoom') return 'map';
  if (sceneType === 'earth-globe') return 'earth';
  if (sceneType === 'cartoon-scene') return 'cartoon';
  if (sceneType === 'archival-scene') return 'archival';
  return 'graphics';
}
