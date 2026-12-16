import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { CartoonAnimationId } from '../../cartoon/animations';
import { CARTOON_EXPRESSIONS } from '../../cartoon/expressions';
import { CartoonEnvironment, CARTOON_ENVIRONMENT_IDS } from '../../components/cartoon/CartoonEnvironment';
import { CartoonProp } from '../../components/cartoon/CartoonProp';
import { CartoonScene } from '../../components/cartoon/CartoonScene';
import { RiggedCharacter } from '../../components/cartoon/RiggedCharacter';
import { BRAND } from '../../theme/brand';

export const CARTOON_SHOWCASE_META = {
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 180,
} as const;

const RIG_CLIPS = [
  { id: 'wave' as const, startFrame: 0, durationFrames: 60 },
  { id: 'point' as const, startFrame: 56, durationFrames: 62 },
  { id: 'celebrate' as const, startFrame: 112, durationFrames: 68 },
];

export const CharacterRigShowcase: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <rect width={1920} height={1080} fill="#081423" />
        <line x1={960} y1={140} x2={960} y2={980} stroke="rgba(241,245,249,0.12)" strokeWidth={2} strokeDasharray="8 8" />
        <line x1={120} y1={840} x2={1800} y2={840} stroke="rgba(229,183,91,0.35)" strokeWidth={3} />
      </svg>

      {/* Left: Procedural Rig with Bone & Pivot Overlay */}
      <div style={{ position: 'absolute', left: 500, top: 840, transform: 'translate(-50%, -92%)' }}>
        <RiggedCharacter
          manifest="historian-narrator"
          animationClips={RIG_CLIPS}
          expression="happy"
          heldObject="pointer"
          scale={1.55}
          showRigDebugOverlay
        />
      </div>

      {/* Right: Asset-Replaced PNG Head + SVG Coat running IDENTICAL clips */}
      <div style={{ position: 'absolute', left: 1420, top: 840, transform: 'translate(-50%, -92%)' }}>
        <RiggedCharacter
          manifest="custom-png-demo"
          animationClips={RIG_CLIPS}
          expression="happy"
          heldObject="treaty"
          scale={1.55}
          showRigDebugOverlay
        />
      </div>

      <div style={{ position: 'absolute', left: 80, top: 56 }}>
        <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 13, letterSpacing: '0.16em', color: BRAND.colors.goldAccent }}>
          CHARACTER RIG ARCHITECTURE & ASSET SWAP
        </div>
        <div style={{ fontFamily: BRAND.fonts.displaySerif, fontSize: 44, fontWeight: 700, color: BRAND.colors.primaryText }}>
          Forward Kinematics & Replaceable Parts
        </div>
      </div>

      <div style={{ position: 'absolute', left: 310, top: 878, fontFamily: BRAND.fonts.uiSans, fontSize: 22, fontWeight: 700, color: BRAND.colors.primaryText }}>
        Modular SVG Rig + Bone Pivots
      </div>
      <div style={{ position: 'absolute', left: 1210, top: 878, fontFamily: BRAND.fonts.uiSans, fontSize: 22, fontWeight: 700, color: BRAND.colors.goldAccent }}>
        External PNG Head + SVG Coat (Zero Code Changes)
      </div>
    </AbsoluteFill>
  );
};

const MOVEMENT_DEMOS: readonly { id: CartoonAnimationId; manifest: string; label: string }[] = [
  { id: 'walk', manifest: 'citizen-worker', label: 'walk' },
  { id: 'run', manifest: 'diplomat-envoy', label: 'run' },
  { id: 'sit', manifest: 'historian-narrator', label: 'sit' },
  { id: 'stand-up', manifest: 'general-commander', label: 'stand-up' },
  { id: 'point', manifest: 'monarch-ruler', label: 'point' },
  { id: 'wave', manifest: 'citizen-worker', label: 'wave' },
  { id: 'shrug', manifest: 'historian-narrator', label: 'shrug' },
  { id: 'celebrate', manifest: 'diplomat-envoy', label: 'celebrate' },
  { id: 'surprised', manifest: 'monarch-ruler', label: 'surprised' },
  { id: 'fall', manifest: 'general-commander', label: 'fall' },
];

export const CharacterMovementShowcase: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0A1728', padding: '136px 80px 48px 80px' }}>
      <div style={{ position: 'absolute', left: 80, top: 44 }}>
        <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 13, letterSpacing: '0.16em', color: BRAND.colors.goldAccent }}>
          DETERMINISTIC MOVEMENT LIBRARY (20 PRESETS)
        </div>
        <div style={{ fontFamily: BRAND.fonts.displaySerif, fontSize: 42, fontWeight: 700, color: BRAND.colors.primaryText }}>
          Procedural Character Actions
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 20, height: '100%', alignItems: 'center' }}>
        {MOVEMENT_DEMOS.map((item, idx) => (
          <div key={item.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: 390 }}>
            <RiggedCharacter
              manifest={item.manifest}
              animation={item.id}
              expression={item.id === 'surprised' ? 'surprised' : item.id === 'celebrate' ? 'happy' : 'neutral'}
              scale={0.78}
              blinkSeed={idx * 17}
            />
            <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 16, fontWeight: 700, color: BRAND.colors.goldAccent, marginTop: 6 }}>
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const CharacterExpressionsShowcase: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0B192C', padding: '136px 80px 48px 80px' }}>
      <div style={{ position: 'absolute', left: 80, top: 44 }}>
        <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 13, letterSpacing: '0.16em', color: BRAND.colors.goldAccent }}>
          FACIAL EXPRESSION ENGINE (10 STATES)
        </div>
        <div style={{ fontFamily: BRAND.fonts.displaySerif, fontSize: 42, fontWeight: 700, color: BRAND.colors.primaryText }}>
          Independent Eyes, Brows & Exaggeration
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 20, height: '100%', alignItems: 'center' }}>
        {CARTOON_EXPRESSIONS.map((expr, idx) => (
          <div key={expr} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: 390 }}>
            <RiggedCharacter
              manifest={idx % 2 === 0 ? 'historian-narrator' : 'diplomat-envoy'}
              animation="idle"
              expressionKeyframes={[{ frame: 0, expression: expr, exaggeration: 1.2 }]}
              scale={0.86}
              blinkSeed={idx * 19}
            />
            <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 16, fontWeight: 700, color: BRAND.colors.primaryText, marginTop: 6 }}>
              {expr}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const CharacterDialogueShowcase: React.FC = () => (
  <CartoonScene
    environment="meeting-room"
    timeOfDay="day"
    actors={[
      {
        id: 'envoy',
        manifestId: 'diplomat-envoy',
        x: 680,
        y: 850,
        facing: 'right',
        scale: 1.15,
        heldObject: 'treaty',
      },
      {
        id: 'general',
        manifestId: 'general-commander',
        x: 1240,
        y: 850,
        facing: 'left',
        scale: 1.15,
      },
    ]}
    dialogue={[
      {
        id: 'dlg-1',
        speakerId: 'envoy',
        text: 'The maritime strait remains open under the treaty.',
        startFrame: 12,
        durationFrames: 84,
        expression: 'determined',
        amplitudeSamples: [0.3, 0.7, 0.85, 0.4, 0.0, 0.0, 0.65, 0.9, 0.5, 0.2],
      },
      {
        id: 'dlg-2',
        speakerId: 'general',
        text: 'Only if our northern fleet holds the outer channel!',
        startFrame: 108,
        durationFrames: 88,
        expression: 'angry',
        cues: [
          { startFrame: 108, endFrame: 125, shape: 'oo' },
          { startFrame: 126, endFrame: 145, shape: 'aa' },
          { startFrame: 146, endFrame: 158, shape: 'closed' },
          { startFrame: 159, endFrame: 194, shape: 'wide' },
        ],
      },
    ]}
    cameraKeyframes={[
      { frame: 0, focusX: 960, focusY: 560, zoom: 1.05 },
      { frame: 100, focusX: 880, focusY: 560, zoom: 1.18, easing: 'cubicInOut' },
      { frame: 190, focusX: 1060, focusY: 560, zoom: 1.18, easing: 'cubicInOut' },
    ]}
    kicker="DIALOGUE & LIP-SYNC ENGINE"
    headline="Speaker Turns, Amplitudes & Mouth Cues"
    captionSource="Offline amplitudeSamples + manual cues (mouths close during pauses)"
  />
);

export const CartoonCrowdShowcase: React.FC = () => (
  <CartoonScene
    environment="medieval-castle"
    timeOfDay="day"
    actors={[
      {
        id: 'monarch',
        manifestId: 'monarch-ruler',
        x: 960,
        y: 845,
        scale: 1.14,
        zIndex: 25,
        heldObject: 'treaty',
        animationClips: [
          { id: 'talk', startFrame: 0, durationFrames: 68 },
          { id: 'surprised', startFrame: 68, durationFrames: 36 },
          { id: 'celebrate', startFrame: 106, durationFrames: 74 },
        ],
        expressionKeyframes: [
          { frame: 0, expression: 'determined' },
          { frame: 68, expression: 'surprised', exaggeration: 1.35 },
          { frame: 108, expression: 'happy', exaggeration: 1.2 },
        ],
      },
    ]}
    crowd={{
      count: 16,
      y: 805,
      minX: 220,
      maxX: 1700,
      scale: 0.68,
      reactionStartFrame: 72,
      reactionAnimation: 'celebrate',
      reactionExpression: 'happy',
    }}
    effects={[
      { id: 'crowd-fx-1', kind: 'surprise-lines', x: 960, y: 420, startFrame: 68, durationFrames: 26 },
    ]}
    kicker="DETERMINISTIC CROWD INSTANCING"
    headline="16-Actor Synchronized Courtyard Crowd"
    captionSource="Reuses modular manifests with deterministic blink & scale seeds"
  />
);

export const CartoonEnvironmentShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = Math.min(CARTOON_ENVIRONMENT_IDS.length - 1, Math.floor(frame / 45));
  const env = CARTOON_ENVIRONMENT_IDS[idx];
  const timeOfDay = env === 'modern-city' ? 'night' : env === 'maritime-port' ? 'dusk' : 'day';
  const pan = ((frame % 45) / 45 - 0.5) * 90;

  return (
    <AbsoluteFill>
      <CartoonEnvironment environment={env} timeOfDay={timeOfDay} panX={pan} zoom={1.08} />
      <div style={{ position: 'absolute', left: 80, top: 64 }}>
        <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 14, letterSpacing: '0.16em', color: BRAND.colors.goldAccent }}>
          6 LAYERED PARALLAX ENVIRONMENTS ({idx + 1}/6)
        </div>
        <div style={{ fontFamily: BRAND.fonts.displaySerif, fontSize: 52, fontWeight: 700, color: BRAND.colors.primaryText, textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
          {env} ({timeOfDay})
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const CartoonPropsShowcase: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#0A1728' }}>
    <CartoonEnvironment environment="maritime-port" timeOfDay="dusk" />
    <CartoonProp prop={{ id: 'p-ship', type: 'ship', x: 1420, y: 740, startFrame: 0, moveFrames: 170, endX: 1180, endY: 740, scale: 1.35 }} />
    <CartoonProp prop={{ id: 'p-air', type: 'aircraft', x: 240, y: 240, endX: 1680, endY: 200, startFrame: 0, moveFrames: 170, scale: 1.25 }} />
    <CartoonProp prop={{ id: 'p-truck', type: 'truck', x: 240, y: 890, endX: 1160, endY: 890, startFrame: 0, moveFrames: 160, scale: 1.05 }} />
    <CartoonProp prop={{ id: 'p-carriage', type: 'historical-carriage', x: 1660, y: 920, endX: 1320, endY: 920, startFrame: 15, moveFrames: 150, scale: 0.95 }} />
    <CartoonProp prop={{ id: 'p-flag', type: 'flag', x: 160, y: 750, color: '#C85C5C', scale: 1.2 }} />
    <CartoonProp prop={{ id: 'p-treaty', type: 'document', x: 960, y: 460, assetSrc: 'cartoon/demo-prop-treaty.svg', scale: 1.15 }} />
    <div style={{ position: 'absolute', left: 80, top: 64 }}>
      <div style={{ fontFamily: BRAND.fonts.mono, fontSize: 13, letterSpacing: '0.16em', color: BRAND.colors.goldAccent }}>
        ARTICULATED VEHICLES & PROPS
      </div>
      <div style={{ fontFamily: BRAND.fonts.displaySerif, fontSize: 44, fontWeight: 700, color: BRAND.colors.primaryText, textShadow: '0 2px 14px rgba(0,0,0,0.6)' }}>
        Synchronized Wheels, Propellers & Flags
      </div>
    </div>
  </AbsoluteFill>
);

export const CartoonCameraShowcase: React.FC = () => (
  <CartoonScene
    environment="historical-village"
    timeOfDay="day"
    actors={[
      {
        id: 'cam-hero',
        manifestId: 'historian-narrator',
        x: 340,
        y: 830,
        scale: 1.08,
        movementPath: [
          { frame: 0, x: 340 },
          { frame: 75, x: 920 },
          { frame: 180, x: 920 },
        ],
        animationClips: [
          { id: 'walk', startFrame: 0, durationFrames: 75 },
          { id: 'surprised', startFrame: 85, durationFrames: 45 },
          { id: 'celebrate', startFrame: 132, durationFrames: 48 },
        ],
        expressionKeyframes: [
          { frame: 0, expression: 'neutral' },
          { frame: 85, expression: 'surprised', exaggeration: 1.4 },
          { frame: 132, expression: 'happy' },
        ],
        freezeAtFrame: 102,
        freezeDurationFrames: 18,
      },
    ]}
    effects={[
      { id: 'cam-qm', kind: 'question-mark', x: 920, y: 410, startFrame: 86, durationFrames: 36 },
      { id: 'cam-impact', kind: 'surprise-lines', x: 920, y: 450, startFrame: 102, durationFrames: 24 },
    ]}
    cameraKeyframes={[
      { frame: 0, focusX: 600, focusY: 560, zoom: 1.0 },
      { frame: 75, focusX: 920, focusY: 580, zoom: 1.25, easing: 'cubicInOut' },
      { frame: 98, focusX: 920, focusY: 540, zoom: 1.85, easing: 'cut' },
      { frame: 170, focusX: 960, focusY: 550, zoom: 1.12, easing: 'editorialOut' },
    ]}
    kicker="CAMERA CUTS & COMEDIC TIMING"
    headline="Tracking, Reaction Cut & Freeze Frame"
  />
);
