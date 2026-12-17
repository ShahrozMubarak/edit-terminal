import React from 'react';
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  CharacterActingMode,
  evaluate2DCharacterActing,
  evaluateWeightedInertia,
} from '../../cinematic/motionPhysics';

export interface EditorialCharacterPoseCue {
  startFrame: number;
  assetPath: string;
  mode: CharacterActingMode;
}

export interface EditorialCharacterActorSpec {
  id: string;
  poses: readonly EditorialCharacterPoseCue[];
  startX: number;
  endX?: number;
  y?: number;
  moveStartFrame?: number;
  moveDurationFrames?: number;
  scale?: number;
  facing?: 'left' | 'right';
  heightPx?: number;
  comedyGag?: 'sweat-drop' | 'blush' | 'googly-eyes';
}

export interface EditorialCharacterStageProps {
  actors: readonly EditorialCharacterActorSpec[];
}

const resolveActivePose = (
  poses: readonly EditorialCharacterPoseCue[],
  frame: number
): EditorialCharacterPoseCue | null => {
  if (poses.length === 0) return null;
  let active = poses[0];
  for (const p of poses) {
    if (frame >= p.startFrame && p.startFrame >= active.startFrame) {
      active = p;
    }
  }
  return active;
};

const ComedyGagOverlay: React.FC<{
  kind: 'sweat-drop' | 'blush' | 'googly-eyes';
  frame: number;
}> = ({ kind, frame }) => {
  const pulse = 1 + Math.sin(frame * 0.25) * 0.06;
  if (kind === 'sweat-drop') {
    const dropY = (frame % 30) * 0.45;
    return (
      <svg
        width="44"
        height="58"
        viewBox="0 0 44 58"
        style={{
          position: 'absolute',
          top: 28 + dropY,
          right: '26%',
          pointerEvents: 'none',
        }}
      >
        <path
          d="M22 4 C22 4, 38 26, 38 38 A16 16 0 1 1 6 38 C6 26, 22 4, 22 4 Z"
          fill="#38BDF8"
          stroke="#0F172A"
          strokeWidth="3"
        />
      </svg>
    );
  }
  if (kind === 'blush') {
    return (
      <div
        style={{
          position: 'absolute',
          top: '22%',
          left: '50%',
          transform: `translateX(-50%) scale(${pulse})`,
          width: 120,
          display: 'flex',
          justifyContent: 'space-between',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: 34,
            height: 22,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(239,68,68,0.65) 0%, transparent 72%)',
          }}
        />
        <div
          style={{
            width: 34,
            height: 22,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(239,68,68,0.65) 0%, transparent 72%)',
          }}
        />
      </div>
    );
  }
  // googly-eyes
  const pupilShift = Math.sin(frame * 0.18) * 3.5;
  return (
    <svg
      width="86"
      height="40"
      viewBox="0 0 86 40"
      style={{
        position: 'absolute',
        top: '16%',
        left: '50%',
        transform: 'translateX(-50%)',
        pointerEvents: 'none',
      }}
    >
      <circle cx="22" cy="20" r="16" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
      <circle cx={24 + pupilShift} cy="20" r="6" fill="#0F172A" />
      <circle cx="64" cy="20" r="16" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
      <circle cx={66 + pupilShift} cy="20" r="6" fill="#0F172A" />
    </svg>
  );
};

/**
 * Reusable 2D stage for hand-inked editorial caricature pose sheets
 * driven by deterministic weighted inertia, 2D acting transforms, and optional comedy gags.
 */
export const EditorialCharacterStage: React.FC<EditorialCharacterStageProps> = ({
  actors,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {actors.map((actor, idx) => {
        const pose = resolveActivePose(actor.poses, frame);
        if (!pose) return null;

        const moveProgress =
          actor.endX !== undefined && actor.endX !== actor.startX
            ? evaluateWeightedInertia(
                frame,
                actor.moveStartFrame ?? 0,
                actor.moveDurationFrames ?? 36,
                pose.mode === 'step' ? 'medium' : 'light'
              )
            : 0;
        const x =
          actor.startX + ((actor.endX ?? actor.startX) - actor.startX) * moveProgress;
        const y = actor.y ?? 880;
        const scale = actor.scale ?? 1;
        const heightPx = actor.heightPx ?? 480;
        const flipX = actor.facing === 'left' ? -1 : 1;

        const acting = evaluate2DCharacterActing(
          frame,
          fps,
          pose.mode,
          idx * 0.37
        );

        return (
          <div
            key={actor.id}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: `translate(-50%, -100%) translate(${acting.translateX}px, ${acting.translateY}px) scale(${scale})`,
              transformOrigin: 'bottom center',
            }}
          >
            {/* Ground Contact Shadow */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: -10,
                width: heightPx * 0.42,
                height: 22,
                transform: 'translateX(-50%)',
                borderRadius: '50%',
                background: 'rgba(0, 0, 0, 0.38)',
                filter: 'blur(6px)',
              }}
            />

            {/* Pose Sheet Layer with 2D Acting Transform */}
            <div
              style={{
                position: 'relative',
                height: heightPx,
                transform: `scaleX(${flipX * acting.scaleX}) scaleY(${acting.scaleY}) rotate(${acting.rotateDeg}deg)`,
                transformOrigin: 'bottom center',
              }}
            >
              <Img
                src={staticFile(pose.assetPath)}
                style={{
                  height: '100%',
                  width: 'auto',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 16px 32px rgba(0, 0, 0, 0.42))',
                }}
              />
              {actor.comedyGag ? (
                <ComedyGagOverlay kind={actor.comedyGag} frame={frame} />
              ) : null}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
