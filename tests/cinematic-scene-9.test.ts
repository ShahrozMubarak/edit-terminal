import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CinematicSceneSpecSchema } from '../src/cinematic/cinematicSchema';
import { compileProject } from '../src/pipeline/compiler';
import {
  NarrationTrackSchema,
  ProjectMetaSchema,
  SourcesLedgerSchema,
  StoryboardSchema,
} from '../src/pipeline/projectSchema';

describe('Phase 9 Cinematic Scene Engine', () => {
  it('validates all 5 cinematic templates and external ChatGPT Work artwork override', () => {
    const templates = [
      'hero-focus',
      'split-reveal',
      'process-sequence',
      'warning-spotlight',
      'editorial-closing',
    ] as const;

    for (const template of templates) {
      const parsed = CinematicSceneSpecSchema.parse({
        template,
        headline: 'Test Headline',
        visual: {
          kind: 'external-artwork',
          heroAssetPath: 'packs/custom/hero.png',
          accentTone: 'gold',
        },
      });
      expect(parsed.template).toBe(template);
      expect(parsed.visual.heroAssetPath).toBe('packs/custom/hero.png');
    }
  });

  it('compiles recreated five-day-fast-explainer to exact 900 frames (30s) with zero errors', () => {
    const root = path.resolve(process.cwd(), 'projects/five-day-fast-explainer');
    const meta = ProjectMetaSchema.parse(
      JSON.parse(fs.readFileSync(path.join(root, 'project.json'), 'utf8'))
    );
    const storyboard = StoryboardSchema.parse(
      JSON.parse(fs.readFileSync(path.join(root, 'storyboard.json'), 'utf8'))
    );
    const narration = NarrationTrackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(root, 'narration.json'), 'utf8'))
    );
    const sources = SourcesLedgerSchema.parse(
      JSON.parse(fs.readFileSync(path.join(root, 'sources.json'), 'utf8'))
    );

    const bundle = compileProject({ meta, storyboard, narration, sources });
    expect(bundle.diagnostics.valid).toBe(true);
    expect(bundle.diagnostics.missingAssets).toEqual([]);
    expect(bundle.diagnostics.unsupportedFields).toEqual([]);
    expect(bundle.diagnostics.unresolvedFacts).toEqual([]);
    expect(bundle.totalFrames).toBe(900);
    expect(bundle.totalDurationSeconds).toBe(30);
    expect(bundle.manifest.scenes.every((s) => s.sceneType === 'cinematic-scene')).toBe(true);
  });

  it('validates the 5 reference-matched templates and compiles edit-terminal-v2-showcase to 900 frames (30s)', () => {
    const refTemplates = [
      'sepia-territory-map',
      'empires-halftone-map',
      'political-glow-map',
      'article-dof-highlight',
      'investigative-three-plates',
    ] as const;

    for (const template of refTemplates) {
      const parsed = CinematicSceneSpecSchema.parse({
        template,
        headline: 'Reference Test',
        visual: { kind: 'svg-illustration', accentTone: 'gold' },
      });
      expect(parsed.template).toBe(template);
    }

    const root = path.resolve(process.cwd(), 'projects/edit-terminal-v2-showcase');
    const meta = ProjectMetaSchema.parse(
      JSON.parse(fs.readFileSync(path.join(root, 'project.json'), 'utf8'))
    );
    const storyboard = StoryboardSchema.parse(
      JSON.parse(fs.readFileSync(path.join(root, 'storyboard.json'), 'utf8'))
    );
    const narration = NarrationTrackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(root, 'narration.json'), 'utf8'))
    );
    const sources = SourcesLedgerSchema.parse(
      JSON.parse(fs.readFileSync(path.join(root, 'sources.json'), 'utf8'))
    );

    const bundle = compileProject({ meta, storyboard, narration, sources });
    expect(bundle.diagnostics.valid).toBe(true);
    expect(bundle.totalFrames).toBe(900);
    expect(bundle.totalDurationSeconds).toBe(30);
  });
});
