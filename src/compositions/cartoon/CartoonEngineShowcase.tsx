import React from 'react';
import { TransitionSeries } from '@remotion/transitions';
import type { TransitionPresentation } from '@remotion/transitions';
import { CartoonScene } from '../../components/cartoon/CartoonScene';
import {
  DOCUMENTARY_TRANSITIONS,
  getDocumentaryTiming,
} from '../../components/transitions/DocumentaryTransitions';

export const CARTOON_ENGINE_SHOWCASE_META = {
  id: 'CartoonEngineShowcase',
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 900, // 165+165+180+150+150+165 - 5*15 = 900f (30.0s)
} as const;

export const CARTOON_ENGINE_SCENE_DURATIONS = {
  intro: 165,
  walkPort: 165,
  dialogueHandoff: 180,
  comedyCrowd: 150,
  vehiclesCity: 150,
  desertFinale: 165,
} as const;

export const CARTOON_ENGINE_TRANSITION_FRAMES = 15;

/**
 * 30-second master Phase 4C showcase demonstrating:
 * 1. Character introduction & briefing
 * 2. Walking + port environment parallax + PNG/SVG asset swap
 * 3. Two-character lip-synced dialogue + treaty handoff
 * 4. Exaggerated comedic reaction + freeze-frame cut + courtyard crowd
 * 5. Articulated vehicles & props in night modern city
 * 6. Wide multi-character camera pull-back finale
 */
export const CartoonEngineShowcase: React.FC = () => {
  const fade = DOCUMENTARY_TRANSITIONS.fade() as unknown as TransitionPresentation<
    Record<string, unknown>
  >;
  const wipe = DOCUMENTARY_TRANSITIONS.wipeLeft() as unknown as TransitionPresentation<
    Record<string, unknown>
  >;

  return (
    <TransitionSeries>
      {/* ACT 1: Character Introduction (Government Meeting Room) */}
      <TransitionSeries.Sequence durationInFrames={CARTOON_ENGINE_SCENE_DURATIONS.intro}>
        <CartoonScene
          environment="meeting-room"
          timeOfDay="day"
          actors={[
            {
              id: 'narrator',
              manifestId: 'historian-narrator',
              x: 960,
              y: 860,
              scale: 1.18,
              heldObject: 'pointer',
              animationClips: [
                { id: 'enter', startFrame: 0, durationFrames: 42 },
                { id: 'wave', startFrame: 40, durationFrames: 44 },
                { id: 'point', startFrame: 80, durationFrames: 85 },
              ],
              expressionKeyframes: [
                { frame: 0, expression: 'happy' },
                { frame: 80, expression: 'determined' },
              ],
            },
          ]}
          dialogue={[
            {
              id: 'c-intro-1',
              speakerId: 'narrator',
              text: 'Every crisis begins with geography and human ambition.',
              startFrame: 46,
              durationFrames: 105,
              expression: 'happy',
              bubbleDirection: 'left',
            },
          ]}
          cameraKeyframes={[
            { frame: 0, focusX: 960, focusY: 540, zoom: 1.0 },
            { frame: 150, focusX: 960, focusY: 520, zoom: 1.18, easing: 'editorialOut' },
          ]}
          kicker="ACT 01 — CHARACTER INTRODUCTION"
          headline="Hierarchical 2D Cutout Rig"
          subtitle="Briefing room intro with FK joints, blink & pointer prop"
          captionSource="GeoStudio Cartoon Engine V2 · Modular FK Skeleton"
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade}
        timing={getDocumentaryTiming(CARTOON_ENGINE_TRANSITION_FRAMES, 'linear')}
      />

      {/* ACT 2: Walking & Environment Parallax + Asset-Swap Proof (Maritime Port) */}
      <TransitionSeries.Sequence durationInFrames={CARTOON_ENGINE_SCENE_DURATIONS.walkPort}>
        <CartoonScene
          environment="maritime-port"
          timeOfDay="dusk"
          actors={[
            {
              id: 'dockworker',
              manifestId: 'citizen-worker',
              x: 340,
              y: 840,
              scale: 1.08,
              movementPath: [
                { frame: 0, x: 340, facing: 'right' },
                { frame: 120, x: 960, facing: 'right' },
              ],
              animationClips: [
                { id: 'walk', startFrame: 0, durationFrames: 122 },
                { id: 'wave', startFrame: 122, durationFrames: 43 },
              ],
              expression: 'happy',
            },
            {
              id: 'inspector',
              manifestId: 'custom-png-demo',
              x: 1380,
              y: 840,
              facing: 'left',
              scale: 1.08,
              heldObject: 'briefcase',
              animation: 'hold-prop',
              expression: 'determined',
            },
          ]}
          props={[
            { id: 'port-ship', type: 'ship', x: 1180, y: 675, endX: 840, endY: 675, startFrame: 0, moveFrames: 155, scale: 0.96 },
          ]}
          effects={[
            { id: 'walk-dust', kind: 'dust-cloud', x: 480, y: 830, startFrame: 20, durationFrames: 34 },
          ]}
          cameraKeyframes={[
            { frame: 0, focusX: 640, focusY: 560, zoom: 1.12 },
            { frame: 150, focusX: 1120, focusY: 560, zoom: 1.12, easing: 'cubicInOut' },
          ]}
          kicker="ACT 02 — WALK CYCLE & PARALLAX"
          headline="Port Logistics & Asset Swaps"
          subtitle="Dockworker walk cycle beside external PNG/SVG asset-swapped inspector"
          captionSource="Left: Procedural SVG · Right: Replaced PNG Head + SVG Coat"
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={wipe}
        timing={getDocumentaryTiming(CARTOON_ENGINE_TRANSITION_FRAMES, 'linear')}
      />

      {/* ACT 3: Dialogue Between Two Characters + Treaty Prop Handoff (Historical Village) */}
      <TransitionSeries.Sequence durationInFrames={CARTOON_ENGINE_SCENE_DURATIONS.dialogueHandoff}>
        <CartoonScene
          environment="historical-village"
          timeOfDay="day"
          actors={[
            {
              id: 'envoy',
              manifestId: 'diplomat-envoy',
              x: 690,
              y: 845,
              facing: 'right',
              scale: 1.14,
              heldObject: 'treaty',
              animationClips: [
                { id: 'talk', startFrame: 8, durationFrames: 82 },
                { id: 'nod', startFrame: 100, durationFrames: 70 },
              ],
            },
            {
              id: 'commander',
              manifestId: 'general-commander',
              x: 1210,
              y: 845,
              facing: 'left',
              scale: 1.14,
              expressionKeyframes: [
                { frame: 0, expression: 'skeptical' },
                { frame: 96, expression: 'angry', exaggeration: 1.25 },
              ],
              animationClips: [
                { id: 'shrug', startFrame: 96, durationFrames: 36 },
                { id: 'talk', startFrame: 128, durationFrames: 50 },
              ],
            },
          ]}
          dialogue={[
            {
              id: 'd-envoy',
              speakerId: 'envoy',
              text: 'Sign the accord and we withdraw at dawn.',
              startFrame: 10,
              durationFrames: 76,
              expression: 'determined',
              amplitudeSamples: [0.35, 0.72, 0.85, 0.25, 0.0, 0.65, 0.9, 0.4],
              bubbleDirection: 'left',
            },
            {
              id: 'd-gen',
              speakerId: 'commander',
              text: 'Never without guarantees on the river crossings!',
              startFrame: 96,
              durationFrames: 76,
              expression: 'angry',
              cues: [
                { startFrame: 96, endFrame: 112, shape: 'wide' },
                { startFrame: 113, endFrame: 126, shape: 'closed' },
                { startFrame: 127, endFrame: 148, shape: 'aa' },
                { startFrame: 149, endFrame: 170, shape: 'oo' },
              ],
              bubbleDirection: 'right',
            },
          ]}
          cameraKeyframes={[
            { frame: 0, focusX: 950, focusY: 550, zoom: 1.08 },
            { frame: 95, focusX: 1120, focusY: 560, zoom: 1.24, easing: 'editorialOut' },
          ]}
          kicker="ACT 03 — TWO-CHARACTER DIALOGUE"
          headline="Amplitude & Cue Lip-Sync"
          subtitle="Speaker turns close mouth during silence & drive brow expressions"
          captionSource="Heuristic & cue-driven offline dialogue timing"
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade}
        timing={getDocumentaryTiming(CARTOON_ENGINE_TRANSITION_FRAMES, 'linear')}
      />

      {/* ACT 4: Comedic Timing, Exaggerated Reactions & Crowd (Medieval Castle) */}
      <TransitionSeries.Sequence durationInFrames={CARTOON_ENGINE_SCENE_DURATIONS.comedyCrowd}>
        <CartoonScene
          environment="medieval-castle"
          timeOfDay="day"
          actors={[
            {
              id: 'monarch',
              manifestId: 'monarch-ruler',
              x: 960,
              y: 840,
              scale: 1.15,
              zIndex: 25,
              heldObject: 'treaty',
              animationClips: [
                { id: 'talk', startFrame: 0, durationFrames: 36 },
                { id: 'surprised', startFrame: 38, durationFrames: 48 },
                { id: 'celebrate', startFrame: 96, durationFrames: 54 },
              ],
              expressionKeyframes: [
                { frame: 0, expression: 'neutral' },
                { frame: 38, expression: 'surprised', exaggeration: 1.4 },
                { frame: 66, expression: 'worried', exaggeration: 1.2 },
                { frame: 96, expression: 'laughing', exaggeration: 1.3 },
              ],
              freezeAtFrame: 52,
              freezeDurationFrames: 16,
              squashAtFrame: 96,
            },
          ]}
          crowd={{
            count: 14,
            y: 805,
            minX: 240,
            maxX: 1680,
            scale: 0.65,
            reactionStartFrame: 92,
            reactionAnimation: 'celebrate',
            reactionExpression: 'happy',
          }}
          effects={[
            { id: 'cm-shock', kind: 'surprise-lines', x: 960, y: 410, startFrame: 38, durationFrames: 30 },
            { id: 'cm-sweat', kind: 'sweat-drop', x: 1025, y: 455, startFrame: 66, durationFrames: 26 },
          ]}
          cameraKeyframes={[
            { frame: 0, focusX: 960, focusY: 560, zoom: 1.04 },
            { frame: 48, focusX: 960, focusY: 520, zoom: 1.72, easing: 'cut' },
            { frame: 94, focusX: 960, focusY: 560, zoom: 1.06, easing: 'editorialOut' },
          ]}
          kicker="ACT 04 — COMEDIC TIMING & CROWD"
          headline="Reaction Cuts & 14-Actor Crowd"
          captionSource="Squash/stretch, freeze-frame reaction & synchronized crowd"
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade}
        timing={getDocumentaryTiming(CARTOON_ENGINE_TRANSITION_FRAMES, 'linear')}
      />

      {/* ACT 5: Moving Vehicles & Props (Modern City at Night) */}
      <TransitionSeries.Sequence durationInFrames={CARTOON_ENGINE_SCENE_DURATIONS.vehiclesCity}>
        <CartoonScene
          environment="modern-city"
          timeOfDay="night"
          actors={[
            {
              id: 'city-reporter',
              manifestId: 'historian-narrator',
              x: 1500,
              y: 845,
              facing: 'left',
              scale: 1.04,
              heldObject: 'megaphone',
              animation: 'point',
              expression: 'determined',
            },
          ]}
          props={[
            { id: 'nt-air', type: 'aircraft', x: 220, y: 230, endX: 1700, endY: 190, startFrame: 0, moveFrames: 145, scale: 1.2 },
            { id: 'nt-train', type: 'train', x: 1680, y: 780, endX: 280, endY: 780, startFrame: 0, moveFrames: 140, scale: 1.0 },
            { id: 'nt-truck', type: 'truck', x: 260, y: 905, endX: 1120, endY: 905, startFrame: 10, moveFrames: 130, scale: 1.05 },
            { id: 'nt-flag', type: 'flag', x: 1340, y: 775, color: '#38BDF8', scale: 1.15 },
          ]}
          effects={[
            { id: 'nt-ml', kind: 'motion-lines', x: 580, y: 220, startFrame: 22, durationFrames: 45 },
          ]}
          cameraKeyframes={[
            { frame: 0, focusX: 960, focusY: 540, zoom: 1.06 },
            { frame: 140, focusX: 920, focusY: 550, zoom: 1.0, easing: 'cubicInOut' },
          ]}
          kicker="ACT 05 — VEHICLES & ARTICULATED PROPS"
          headline="Night City Transport & Propellers"
          captionSource="Wheel rotation derived strictly from X displacement"
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={wipe}
        timing={getDocumentaryTiming(CARTOON_ENGINE_TRANSITION_FRAMES, 'linear')}
      />

      {/* ACT 6: Camera Pull-Back Ensemble Finale (Desert Landscape Dusk) */}
      <TransitionSeries.Sequence durationInFrames={CARTOON_ENGINE_SCENE_DURATIONS.desertFinale}>
        <CartoonScene
          environment="desert-landscape"
          timeOfDay="dusk"
          actors={[
            {
              id: 'fin-1',
              manifestId: 'diplomat-envoy',
              x: 680,
              y: 835,
              facing: 'right',
              scale: 1.08,
              animation: 'wave',
              expression: 'happy',
            },
            {
              id: 'fin-2',
              manifestId: 'historian-narrator',
              x: 960,
              y: 835,
              facing: 'right',
              scale: 1.12,
              heldObject: 'dossier',
              animation: 'celebrate',
              expression: 'laughing',
            },
            {
              id: 'fin-3',
              manifestId: 'citizen-worker',
              x: 1240,
              y: 835,
              facing: 'left',
              scale: 1.08,
              animation: 'wave',
              expression: 'happy',
            },
          ]}
          props={[
            { id: 'fin-carriage', type: 'historical-carriage', x: 340, y: 845, endX: 520, endY: 845, startFrame: 0, moveFrames: 150, scale: 0.9 },
          ]}
          cameraKeyframes={[
            { frame: 0, focusX: 960, focusY: 570, zoom: 1.5 },
            { frame: 150, focusX: 960, focusY: 540, zoom: 1.0, easing: 'editorialOut' },
          ]}
          kicker="ACT 06 — ENSEMBLE FINALE"
          headline="Asset-Independent Documentary Ready"
          subtitle="Swap PNG/SVG artwork anytime without rewriting timelines"
          captionSource="GeoStudio Phase 4C · Verified 16 GB Offline Pipeline"
        />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
