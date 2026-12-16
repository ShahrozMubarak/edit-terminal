import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  CartoonAnimationId,
  CharacterAnimationClip,
} from '../../cartoon/animations';
import { CHARACTER_MANIFEST_REGISTRY } from '../../cartoon/characters';
import {
  Point2D,
  RigAssetSpec,
  RigPartId,
} from '../../cartoon/characterSchema';
import {
  CartoonExpression,
  ExpressionKeyframe,
} from '../../cartoon/expressions';
import {
  DialogueLineSpec,
  evaluateDialogueForSpeaker,
} from '../../cartoon/lipSync';
import {
  CartoonCameraKeyframe,
  evaluateCartoonCamera,
} from '../../cartoon/sceneCamera';
import { BRAND } from '../../theme/brand';
import { CartoonEffectOverlay, CartoonEffectSpec } from './CartoonEffects';
import {
  CartoonEnvironment,
  CartoonEnvironmentId,
  CartoonTimeOfDay,
  EnvironmentLayerOverrides,
} from './CartoonEnvironment';
import { CartoonProp, CartoonPropSpec } from './CartoonProp';
import { HeldObjectSpec, RiggedCharacter } from './RiggedCharacter';

export interface CharacterPathWaypoint {
  frame: number;
  x: number;
  y?: number;
  facing?: 'left' | 'right';
}

export interface CartoonActorSpec {
  id: string;
  manifestId: string;
  x: number;
  y?: number;
  scale?: number;
  facing?: 'left' | 'right';
  zIndex?: number;
  enterFrame?: number;
  exitFrame?: number;
  animation?: CartoonAnimationId;
  animationClips?: readonly CharacterAnimationClip[];
  expression?: CartoonExpression;
  expressionKeyframes?: readonly ExpressionKeyframe[];
  clothingVariant?: string;
  accessory?: string;
  heldObject?: HeldObjectSpec;
  partAssetOverrides?: Partial<
    Record<RigPartId, Partial<RigAssetSpec> & { pivot?: Point2D }>
  >;
  movementPath?: readonly CharacterPathWaypoint[];
  freezeAtFrame?: number;
  freezeDurationFrames?: number;
  squashAtFrame?: number;
}

export interface CartoonCrowdSpec {
  count: number;
  y?: number;
  minX?: number;
  maxX?: number;
  scale?: number;
  reactionStartFrame?: number;
  reactionAnimation?: CartoonAnimationId;
  reactionExpression?: CartoonExpression;
}

export interface CartoonSceneProps {
  environment: CartoonEnvironmentId;
  timeOfDay?: CartoonTimeOfDay;
  layerAssetOverrides?: EnvironmentLayerOverrides;
  actors?: readonly CartoonActorSpec[];
  crowd?: CartoonCrowdSpec;
  dialogue?: readonly DialogueLineSpec[];
  props?: readonly CartoonPropSpec[];
  effects?: readonly CartoonEffectSpec[];
  cameraKeyframes?: readonly CartoonCameraKeyframe[];
  kicker?: string;
  headline?: string;
  subtitle?: string;
  captionSource?: string;
  showTitleOverlay?: boolean;
}

/**
 * Multi-character cartoon production stage uniting layered parallax environments,
 * seeded background crowds, FK-rigged actors, lip-synced dialogue bubbles, articulated props,
 * comedic effects, and safe-margin camera composition.
 */
export const CartoonScene: React.FC<CartoonSceneProps> = ({
  environment,
  timeOfDay = 'day',
  layerAssetOverrides,
  actors = [],
  crowd,
  dialogue = [],
  props = [],
  effects = [],
  cameraKeyframes,
  kicker,
  headline,
  subtitle,
  captionSource,
  showTitleOverlay = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const cam = useMemo(
    () => evaluateCartoonCamera(frame, cameraKeyframes, { width, height }),
    [frame, cameraKeyframes, width, height]
  );

  const sortedActors = useMemo(
    () => [...actors].sort((a, b) => (a.zIndex ?? 10) - (b.zIndex ?? 10)),
    [actors]
  );

  const crowdInstances = useMemo(() => {
    if (!crowd || crowd.count <= 0) return [];
    const manifestKeys = Object.keys(CHARACTER_MANIFEST_REGISTRY).filter(
      (k) => k !== 'custom-png-demo'
    );
    const minX = crowd.minX ?? 260;
    const maxX = crowd.maxX ?? 1660;
    const baseY = crowd.y ?? 770;
    const baseScale = crowd.scale ?? 0.62;

    return Array.from({ length: crowd.count }, (_, idx) => {
      const ratio = crowd.count === 1 ? 0.5 : idx / (crowd.count - 1);
      const pseudoJitter = ((idx * 37) % 19) - 9;
      let x = minX + ratio * (maxX - minX) + pseudoJitter;
      // Keep a clean sightline behind a center focal actor (~960 +/- 115px) when crowd >= 6
      if (crowd.count >= 6 && Math.abs(x - 960) < 115) {
        x = x < 960 ? 960 - 125 - (idx % 2) * 28 : 960 + 125 + (idx % 2) * 28;
      }
      const y = baseY + ((idx % 3) - 1) * 14;
      const scale = baseScale * (0.94 + ((idx * 13) % 10) * 0.012);
      const manifestId = manifestKeys[idx % manifestKeys.length];
      const facing: 'left' | 'right' = x < 960 ? 'right' : 'left';
      return {
        id: `crowd-${idx}`,
        manifestId,
        x,
        y,
        scale,
        facing,
        seed: idx * 17,
      };
    });
  }, [crowd]);

  const titleSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 200, stiffness: 130, mass: 1 },
  });

  const actorPositions = new Map<string, { x: number; y: number; facing: 'left' | 'right' }>();

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background, overflow: 'hidden' }}>
      {/* Environment Parallax Backdrop */}
      <CartoonEnvironment
        environment={environment}
        timeOfDay={timeOfDay}
        panX={cam.focusX - width / 2}
        panY={cam.focusY - height / 2}
        zoom={cam.zoom}
        layerAssetOverrides={layerAssetOverrides}
      />

      {/* Stage World Layer transformed around camera focus */}
      <AbsoluteFill
        style={{
          transform: `translate(${width / 2}px, ${height / 2}px) scale(${cam.zoom}) translate(${-cam.focusX}px, ${-cam.focusY}px)`,
          transformOrigin: '0 0',
        }}
      >
        {/* Background Props & Vehicles behind actors */}
        {props.map((prop) => (
          <CartoonProp key={prop.id} prop={prop} />
        ))}

        {/* Deterministic Seeded Crowd Layer */}
        {crowdInstances.map((member) => {
          const reacted =
            crowd?.reactionStartFrame !== undefined &&
            frame >= crowd.reactionStartFrame;
          const anim = reacted
            ? crowd?.reactionAnimation ?? 'celebrate'
            : 'idle';
          const expr = reacted
            ? crowd?.reactionExpression ?? 'surprised'
            : 'neutral';
          return (
            <div
              key={member.id}
              style={{
                position: 'absolute',
                left: member.x,
                top: member.y,
                transform: 'translate(-50%, -88%)',
                opacity: 0.92,
              }}
            >
              <RiggedCharacter
                manifest={member.manifestId}
                animation={anim}
                expression={expr}
                facing={member.facing}
                scale={member.scale}
                blinkSeed={member.seed}
                showShadow
              />
            </div>
          );
        })}

        {/* Primary Foreground Actors */}
        {sortedActors.map((actor) => {
          if (actor.enterFrame !== undefined && frame < actor.enterFrame) return null;
          if (actor.exitFrame !== undefined && frame > actor.exitFrame) return null;

          let posX = actor.x;
          let posY = actor.y ?? 830;
          let facing: 'left' | 'right' = actor.facing ?? 'right';

          if (actor.movementPath && actor.movementPath.length >= 2) {
            const pts = [...actor.movementPath].sort((a, b) => a.frame - b.frame);
            if (frame <= pts[0].frame) {
              posX = pts[0].x;
              posY = pts[0].y ?? posY;
              facing = pts[0].facing ?? facing;
            } else if (frame >= pts[pts.length - 1].frame) {
              const last = pts[pts.length - 1];
              posX = last.x;
              posY = last.y ?? posY;
              facing = last.facing ?? facing;
            } else {
              for (let i = 0; i < pts.length - 1; i++) {
                if (frame >= pts[i].frame && frame <= pts[i + 1].frame) {
                  const p0 = pts[i];
                  const p1 = pts[i + 1];
                  const t = (frame - p0.frame) / Math.max(1, p1.frame - p0.frame);
                  posX = p0.x + (p1.x - p0.x) * t;
                  posY = (p0.y ?? posY) + ((p1.y ?? posY) - (p0.y ?? posY)) * t;
                  facing = p1.x < p0.x ? 'left' : p1.x > p0.x ? 'right' : facing;
                  break;
                }
              }
            }
          }

          actorPositions.set(actor.id, { x: posX, y: posY, facing });

          const speakerState = evaluateDialogueForSpeaker(
            frame,
            actor.id,
            dialogue
          );

          const effectiveExpr: CartoonExpression | undefined =
            speakerState.activeExpression ?? actor.expression;

          const effectiveClips =
            speakerState.isSpeaking &&
            (!actor.animationClips || actor.animationClips.length === 0) &&
            !actor.animation
              ? [
                  {
                    id: 'talk' as const,
                    startFrame: speakerState.activeLine!.startFrame,
                    durationFrames: speakerState.activeLine!.durationFrames,
                  },
                ]
              : actor.animationClips;

          return (
            <div
              key={actor.id}
              style={{
                position: 'absolute',
                left: posX,
                top: posY,
                transform: 'translate(-50%, -92%)',
              }}
            >
              <RiggedCharacter
                manifest={actor.manifestId}
                animation={actor.animation ?? (speakerState.isSpeaking ? 'talk' : 'idle')}
                animationClips={effectiveClips}
                expression={effectiveExpr}
                expressionKeyframes={actor.expressionKeyframes}
                lipSync={{
                  viseme: speakerState.viseme,
                  mouthOpenness: speakerState.mouthOpenness,
                  mouthWidthFactor: speakerState.mouthWidthFactor,
                }}
                clothingVariant={actor.clothingVariant}
                accessory={actor.accessory}
                heldObject={actor.heldObject}
                partAssetOverrides={actor.partAssetOverrides}
                facing={facing}
                scale={actor.scale ?? 1}
                blinkSeed={actor.id.charCodeAt(0) * 11}
                freezeAtFrame={actor.freezeAtFrame}
                freezeDurationFrames={actor.freezeDurationFrames}
                squashAtFrame={actor.squashAtFrame}
              />
            </div>
          );
        })}

        {/* Active Speaker Speech Bubbles positioned automatically above speakers */}
        {dialogue.map((line) => {
          if (frame < line.startFrame || frame >= line.startFrame + line.durationFrames) {
            return null;
          }
          const speakerPos = actorPositions.get(line.speakerId);
          if (!speakerPos) return null;
          return (
            <CartoonEffectOverlay
              key={`bubble-${line.id}`}
              effect={{
                id: `bubble-${line.id}`,
                kind: 'speech-bubble',
                x: speakerPos.x,
                y: speakerPos.y - 380,
                startFrame: line.startFrame,
                durationFrames: line.durationFrames,
                text: line.text,
                tailSide:
                  line.bubbleDirection ??
                  (speakerPos.x < 720
                    ? 'left'
                    : speakerPos.x > 1200
                      ? 'right'
                      : 'center'),
              }}
            />
          );
        })}

        {/* Explicit Visual & Comedic Effects */}
        {effects.map((fx) => (
          <CartoonEffectOverlay key={fx.id} effect={fx} />
        ))}
      </AbsoluteFill>

      {/* Clean Unboxed Editorial Scene Header */}
      {showTitleOverlay && headline ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 880,
              height: 300,
              background:
                'radial-gradient(ellipse at 0% 0%, rgba(8, 20, 35, 0.72) 0%, rgba(8, 20, 35, 0) 72%)',
              opacity: titleSpring,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: BRAND.layout.safeX,
              top: BRAND.layout.safeY,
              maxWidth: 920,
              opacity: titleSpring,
              transform: `translateY(${interpolate(titleSpring, [0, 1], [12, 0])}px)`,
              pointerEvents: 'none',
            }}
          >
            {kicker ? (
              <div
                style={{
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: BRAND.colors.goldAccent,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                {kicker}
              </div>
            ) : null}
            <div
              style={{
                fontFamily: BRAND.fonts.displaySerif,
                fontSize: 48,
                fontWeight: 700,
                lineHeight: 1.06,
                color: BRAND.colors.primaryText,
                textShadow: '0 2px 14px rgba(0,0,0,0.48)',
                marginBottom: subtitle ? 8 : 0,
              }}
            >
              {headline}
            </div>
            {subtitle ? (
              <div
                style={{
                  fontFamily: BRAND.fonts.uiSans,
                  fontSize: 20,
                  fontWeight: 500,
                  color: 'rgba(241, 245, 249, 0.88)',
                  textShadow: '0 1px 10px rgba(0,0,0,0.45)',
                }}
              >
                {subtitle}
              </div>
            ) : null}
          </div>
        </>
      ) : null}

      {captionSource ? (
        <div
          style={{
            position: 'absolute',
            left: BRAND.layout.safeX,
            bottom: 28,
            fontFamily: BRAND.fonts.mono,
            fontSize: 12,
            letterSpacing: '0.06em',
            color: 'rgba(241, 245, 249, 0.82)',
            textShadow: '0 1px 8px rgba(0,0,0,0.75)',
            pointerEvents: 'none',
          }}
        >
          {captionSource}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
