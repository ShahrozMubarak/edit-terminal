import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  applyFreezeFrame,
  blendRigPoses,
  CARTOON_ANIMATION_IDS,
  evaluateAnimationPreset,
  evaluateCharacterTimeline,
  evaluateSquashStretch,
} from '../src/cartoon/animations';
import {
  CharacterManifestSchema,
  solveForwardKinematics,
  withReplacedPartAssets,
} from '../src/cartoon/characterSchema';
import {
  CHARACTER_MANIFEST_REGISTRY,
  CUSTOM_PNG_DEMO_MANIFEST,
  HISTORIAN_NARRATOR_MANIFEST,
} from '../src/cartoon/characters';
import {
  CARTOON_EXPRESSIONS,
  evaluateExpressionState,
} from '../src/cartoon/expressions';
import {
  estimateTextVisemes,
  evaluateDialogueForSpeaker,
  VISEME_SHAPES,
} from '../src/cartoon/lipSync';
import {
  CARTOON_ENGINE_SCENE_DURATIONS,
  CARTOON_ENGINE_SHOWCASE_META,
  CARTOON_ENGINE_TRANSITION_FRAMES,
} from '../src/compositions/cartoon/CartoonEngineShowcase';
import { STRAIT_OF_HORMUZ_MANIFEST } from '../src/episodes/straitOfHormuz';
import { WORLD_REGIONS_SHOWCASE_MANIFEST } from '../src/episodes/worldRegionsShowcase';
import {
  computeEpisodeDurationFrames,
  EpisodeManifestSchema,
} from '../src/schemas/episode';

const ROOT_DIR = path.resolve(__dirname, '..');

describe('Cartoon Engine V2 — Character Rig, FK & Asset Independence', () => {
  it('validates all registered character manifests with CharacterManifestSchema', () => {
    const manifests = Object.values(CHARACTER_MANIFEST_REGISTRY);
    expect(manifests.length).toBeGreaterThanOrEqual(6);

    for (const manifest of manifests) {
      const parsed = CharacterManifestSchema.safeParse(manifest);
      expect(parsed.success, `Manifest ${manifest.id} failed schema check`).toBe(true);
      expect(manifest.provenance.commercialUse).toBe(true);
      expect(manifest.expressions.length).toBe(CARTOON_EXPRESSIONS.length);
      expect(manifest.supportedAnimations.length).toBe(CARTOON_ANIMATION_IDS.length);
    }
  });

  it('keeps child bone world joints mathematically attached within 1e-6 px across key animations', () => {
    const animationsToVerify = ['walk', 'run', 'point', 'wave', 'fall', 'celebrate'] as const;

    for (const anim of animationsToVerify) {
      for (const frame of [0, 12, 24, 48]) {
        const pose = evaluateAnimationPreset(anim, frame, 30);
        const solved = solveForwardKinematics(HISTORIAN_NARRATOR_MANIFEST, pose);

        for (const spec of HISTORIAN_NARRATOR_MANIFEST.parts) {
          if (!spec.parent) continue;
          const node = solved.get(spec.id);
          const parentNode = solved.get(spec.parent);
          expect(node).toBeDefined();
          expect(parentNode).toBeDefined();
          if (!node || !parentNode) continue;

          const pTransform = pose.parts?.[spec.id];
          const offX = pTransform?.offsetX ?? 0;
          const offY = pTransform?.offsetY ?? 0;
          const rad = (parentNode.worldRotationDeg * Math.PI) / 180;
          const jx = (spec.joint.x + offX) * parentNode.worldScaleX;
          const jy = (spec.joint.y + offY) * parentNode.worldScaleY;
          const expectedX = parentNode.jointWorldX + jx * Math.cos(rad) - jy * Math.sin(rad);
          const expectedY = parentNode.jointWorldY + jx * Math.sin(rad) + jy * Math.cos(rad);

          expect(Math.abs(node.jointWorldX - expectedX)).toBeLessThan(1e-6);
          expect(Math.abs(node.jointWorldY - expectedY)).toBeLessThan(1e-6);
        }
      }
    }
  });

  it('swaps PNG/SVG assets via withReplacedPartAssets without altering bone counts or joint positions', () => {
    const swapped = withReplacedPartAssets(HISTORIAN_NARRATOR_MANIFEST, {
      head: {
        kind: 'png-file',
        src: 'cartoon/demo-custom-head.png',
        width: 140,
        height: 140,
        offsetX: -70,
        offsetY: -128,
      },
      clothing: {
        kind: 'svg-file',
        src: 'cartoon/demo-custom-coat.svg',
        width: 120,
        height: 140,
        offsetX: -60,
        offsetY: -76,
      },
    });

    expect(swapped.parts.length).toBe(HISTORIAN_NARRATOR_MANIFEST.parts.length);
    const pose = evaluateAnimationPreset('wave', 15, 30);
    const solvedOrig = solveForwardKinematics(HISTORIAN_NARRATOR_MANIFEST, pose);
    const solvedSwap = solveForwardKinematics(swapped, pose);

    for (const part of swapped.parts) {
      const a = solvedOrig.get(part.id);
      const b = solvedSwap.get(part.id);
      expect(a).toBeDefined();
      expect(b).toBeDefined();
      expect(b?.jointWorldX).toBeCloseTo(a?.jointWorldX ?? 0, 6);
      expect(b?.jointWorldY).toBeCloseTo(a?.jointWorldY ?? 0, 6);
    }

    expect(CUSTOM_PNG_DEMO_MANIFEST.parts.some((p) => p.asset.kind === 'png-file')).toBe(true);
    expect(CUSTOM_PNG_DEMO_MANIFEST.parts.some((p) => p.asset.kind === 'svg-file')).toBe(true);

    // Proportional pivot scaling when dimensions change without an explicit pivot
    const baseHead = HISTORIAN_NARRATOR_MANIFEST.parts.find((p) => p.id === 'head')!;
    const scaledHead = swapped.parts.find((p) => p.id === 'head')!;
    expect(scaledHead.pivot.x).toBeCloseTo(
      baseHead.pivot.x * (140 / baseHead.asset.width),
      4
    );
    expect(scaledHead.pivot.y).toBeCloseTo(
      baseHead.pivot.y * (140 / baseHead.asset.height),
      4
    );
  });

  it('verifies all prepared public/cartoon assets exist on disk and are registered in assets/registry.json', () => {
    const requiredFiles = [
      'public/cartoon/demo-custom-head.png',
      'public/cartoon/demo-custom-coat.svg',
      'public/cartoon/demo-prop-treaty.svg',
    ];
    for (const rel of requiredFiles) {
      const full = path.join(ROOT_DIR, rel);
      expect(fs.existsSync(full), `Missing asset file ${rel}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(100);
    }

    const registryRaw = fs.readFileSync(path.join(ROOT_DIR, 'assets/registry.json'), 'utf8');
    const registry = JSON.parse(registryRaw) as {
      assets: Array<{ id: string; localPath: string; commercialUse: boolean }>;
    };
    const ids = new Set(registry.assets.map((a) => a.id));
    expect(ids.has('cartoon-demo-head-png')).toBe(true);
    expect(ids.has('cartoon-demo-coat-svg')).toBe(true);
    expect(ids.has('cartoon-demo-treaty-svg')).toBe(true);
  });
});

describe('Cartoon Engine V2 — Animations, Expressions & Lip-Sync', () => {
  it('evaluates all 20 animation presets, pose blending, timeline evaluation, squash/stretch, and freeze frames deterministically', () => {
    expect(CARTOON_ANIMATION_IDS.length).toBe(20);
    for (const id of CARTOON_ANIMATION_IDS) {
      const p1 = evaluateAnimationPreset(id, 18, 30);
      const p2 = evaluateAnimationPreset(id, 18, 30);
      expect(p1).toEqual(p2);
    }

    const a = evaluateAnimationPreset('idle', 0, 30);
    const b = evaluateAnimationPreset('celebrate', 15, 30);
    const mid = blendRigPoses(a, b, 0.5);
    expect(mid.parts.upperArmR?.rotationDeg).toBeCloseTo(
      ((a.parts.upperArmR?.rotationDeg ?? 0) + (b.parts.upperArmR?.rotationDeg ?? 0)) * 0.5,
      4
    );

    const timelinePose = evaluateCharacterTimeline(
      30,
      30,
      [
        { id: 'walk', startFrame: 0, durationFrames: 40, blendFrames: 6 },
        { id: 'wave', startFrame: 35, durationFrames: 40, blendFrames: 6 },
      ],
      HISTORIAN_NARRATOR_MANIFEST.defaultPose
    );
    expect(Number.isFinite(timelinePose.rootY)).toBe(true);

    const ss = evaluateSquashStretch(6, 24, 0.16);
    expect(ss.scaleX).not.toBe(1);
    expect(ss.scaleY).not.toBe(1);

    expect(applyFreezeFrame(10, 20, 12)).toBe(10);
    expect(applyFreezeFrame(25, 20, 12)).toBe(20);
    expect(applyFreezeFrame(40, 20, 12)).toBe(28);
  });

  it('evaluates all 10 facial expressions including blink frames and exaggeration', () => {
    expect(CARTOON_EXPRESSIONS.length).toBe(10);
    for (const expr of CARTOON_EXPRESSIONS) {
      const state = evaluateExpressionState(10, expr, { blinkSeed: 0 });
      expect(state.expression).toBe(expr);
      expect(Number.isFinite(state.browLeftAngleDeg)).toBe(true);
    }

    const blinkFrame = evaluateExpressionState(91, 'neutral', { blinkSeed: 0 });
    expect(blinkFrame.isBlinking).toBe(true);
    expect(blinkFrame.eyeOpenLeft).toBeLessThan(0.2);

    const exaggerated = evaluateExpressionState(
      20,
      [{ frame: 0, expression: 'angry', exaggeration: 1.5 }],
      { blinkSeed: 0 }
    );
    const base = evaluateExpressionState(20, 'angry', { blinkSeed: 0 });
    expect(Math.abs(exaggerated.browLeftAngleDeg)).toBeGreaterThan(
      Math.abs(base.browLeftAngleDeg)
    );
  });

  it('supports amplitude closure under silence, manual cues, multi-speaker isolation, and text viseme heuristic', () => {
    expect(VISEME_SHAPES.length).toBe(8);

    const ampLines = [
      {
        id: 'line-a',
        speakerId: 'speaker-a',
        text: 'Hello Strait',
        startFrame: 10,
        durationFrames: 30,
        silenceThreshold: 0.08,
        amplitudeSamples: [0.01, 0.85, 0.02],
      },
      {
        id: 'line-b',
        speakerId: 'speaker-b',
        text: 'Confirmed',
        startFrame: 50,
        durationFrames: 20,
        cues: [{ startFrame: 52, endFrame: 62, shape: 'oo' as const }],
      },
    ];

    // Outside dialogue span -> closed
    expect(evaluateDialogueForSpeaker(5, 'speaker-a', ampLines).viseme).toBe('closed');
    // At amplitude 0.01 < threshold 0.08 -> closed
    expect(evaluateDialogueForSpeaker(10, 'speaker-a', ampLines).viseme).toBe('closed');
    // Peak amplitude 0.85 -> open wide
    const speaking = evaluateDialogueForSpeaker(25, 'speaker-a', ampLines);
    expect(speaking.isSpeaking).toBe(true);
    expect(speaking.viseme).toBe('wide');
    // Speaker isolation: speaker-b is silent during speaker-a's line
    expect(evaluateDialogueForSpeaker(25, 'speaker-b', ampLines).isSpeaking).toBe(false);
    // Manual cue for speaker-b
    expect(evaluateDialogueForSpeaker(55, 'speaker-b', ampLines).viseme).toBe('oo');

    // Heuristic text estimator produces ordered cues inside window
    const heuristic = estimateTextVisemes('Diplomacy shapes borders.', 0, 60);
    expect(heuristic.length).toBeGreaterThan(2);
    expect(heuristic[0].frame).toBeGreaterThanOrEqual(0);
  });
});

describe('Cartoon Engine V2 — Episode Schema & Showcase Integrity', () => {
  it('validates cartoon-scene inside EpisodeManifestSchema while keeping legacy episodes intact', () => {
    const cartoonEpisode = EpisodeManifestSchema.safeParse({
      episodeId: 'cartoon-schema-test',
      title: 'Cartoon Schema Integration Test',
      fps: 30,
      width: 1920,
      height: 1080,
      scenes: [
        {
          id: 'c1',
          startSeconds: 0,
          durationSeconds: 5,
          durationInFrames: 150,
          sceneType: 'cartoon-scene',
          narration: 'Test narration',
          assets: ['cartoon-demo-head-png'],
          overlays: {
            title: 'Medieval Gate Briefing',
            citation: 'GeoStudio Cartoon Engine Test',
          },
          sources: ['GeoStudio Internal Rig'],
          cartoon: {
            environment: 'medieval-castle',
            timeOfDay: 'day',
            actors: [
              {
                id: 'king',
                manifestId: 'monarch-ruler',
                x: 620,
                y: 840,
                expression: 'determined',
                animation: 'point',
              },
            ],
            dialogue: [
              {
                id: 'd1',
                speakerId: 'king',
                text: 'Hold the gate!',
                startFrame: 15,
                durationFrames: 60,
              },
            ],
            props: [{ id: 'p1', type: 'flag', x: 960, y: 840 }],
          },
        },
      ],
    });
    expect(cartoonEpisode.success).toBe(true);

    expect(EpisodeManifestSchema.safeParse(STRAIT_OF_HORMUZ_MANIFEST).success).toBe(true);
    expect(computeEpisodeDurationFrames(STRAIT_OF_HORMUZ_MANIFEST)).toBe(1800);
    expect(EpisodeManifestSchema.safeParse(WORLD_REGIONS_SHOWCASE_MANIFEST).success).toBe(true);
    expect(computeEpisodeDurationFrames(WORLD_REGIONS_SHOWCASE_MANIFEST)).toBe(450);
  });

  it('sums CartoonEngineShowcase act durations and transitions to exactly 900 frames (30s @ 30fps)', () => {
    const sumActs = Object.values(CARTOON_ENGINE_SCENE_DURATIONS).reduce((a, b) => a + b, 0);
    const numTransitions = Object.keys(CARTOON_ENGINE_SCENE_DURATIONS).length - 1;
    const netFrames = sumActs - numTransitions * CARTOON_ENGINE_TRANSITION_FRAMES;
    expect(netFrames).toBe(CARTOON_ENGINE_SHOWCASE_META.durationInFrames);
    expect(netFrames).toBe(900);
  });
});
