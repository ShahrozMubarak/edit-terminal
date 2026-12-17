import { compileProject, type CompiledProjectBundle } from '../../src/pipeline/compiler';
import {
  NarrationTrackSchema,
  ProjectMetaSchema,
  SourcesLedgerSchema,
  StoryboardSchema,
} from '../../src/pipeline/projectSchema';

export interface LiveCompileInput {
  meta: Record<string, unknown>;
  storyboard: { schemaVersion?: string; scenes: unknown[] };
  narration?: Record<string, unknown>;
  sources?: { schemaVersion?: string; records?: unknown[] };
  compiled?: Pick<
    CompiledProjectBundle,
    'manifest' | 'totalFrames' | 'totalDurationSeconds' | 'sceneStarts' | 'captions' | 'diagnostics'
  >;
}

export interface LiveCompileResult {
  bundle: Pick<
    CompiledProjectBundle,
    'manifest' | 'totalFrames' | 'totalDurationSeconds' | 'sceneStarts' | 'captions' | 'diagnostics'
  >;
  error: string | null;
}

/** Clamp selected scene index cleanly after deletions or project switches. */
export function clampSceneIndex(index: number, sceneCount: number): number {
  if (sceneCount <= 0) return 0;
  return Math.max(0, Math.min(index, sceneCount - 1));
}

/**
 * Recompile storyboard/meta/sources edits deterministically in the browser so the
 * Remotion Player, multi-track timeline, and topbar clock stay in lockstep with
 * unsaved editor changes before writing to disk.
 */
export function compileLiveProject(project: LiveCompileInput): LiveCompileResult {
  try {
    const meta = ProjectMetaSchema.parse(project.meta);
    const storyboard = StoryboardSchema.parse(project.storyboard);
    const narration = NarrationTrackSchema.parse(project.narration ?? {});
    const sources = SourcesLedgerSchema.parse(project.sources ?? {});

    // Reuse server-verified missing-asset IDs until Save & Recompile checks disk again.
    const knownMissing = new Set(
      (project.compiled?.diagnostics?.missingAssets ?? []).map((item) => item.assetId)
    );

    const bundle = compileProject({
      meta,
      storyboard,
      narration,
      sources,
      assetExists: (assetIdOrPath) => !knownMissing.has(assetIdOrPath),
    });

    return { bundle, error: null };
  } catch (err) {
    if (project.compiled) {
      return {
        bundle: project.compiled,
        error: err instanceof Error ? err.message : 'Live storyboard validation failed.',
      };
    }
    throw err;
  }
}
