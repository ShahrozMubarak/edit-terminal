import React, { useMemo } from 'react';
import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  applyFreezeFrame,
  CartoonAnimationId,
  CharacterAnimationClip,
  evaluateAnimationPreset,
  evaluateCharacterTimeline,
  evaluateSquashStretch,
} from '../../cartoon/animations';
import { getCharacterManifest } from '../../cartoon/characters';
import {
  CharacterManifest,
  Point2D,
  RigAssetSpec,
  RigPartId,
  solveForwardKinematics,
  withReplacedPartAssets,
} from '../../cartoon/characterSchema';
import {
  CartoonExpression,
  evaluateExpressionState,
  ExpressionKeyframe,
} from '../../cartoon/expressions';
import { VisemeShape } from '../../cartoon/lipSync';

export type HeldObjectSpec =
  | 'none'
  | 'treaty'
  | 'dossier'
  | 'pointer'
  | 'megaphone'
  | 'briefcase'
  | { kind: 'svg-file' | 'png-file'; src: string; width?: number; height?: number };

export interface RiggedCharacterProps {
  manifest: string | CharacterManifest;
  animation?: CartoonAnimationId;
  animationClips?: readonly CharacterAnimationClip[];
  animationSpeed?: number;
  animationIntensity?: number;
  expression?: CartoonExpression;
  expressionKeyframes?: readonly ExpressionKeyframe[];
  lipSync?: {
    viseme: VisemeShape;
    mouthOpenness: number;
    mouthWidthFactor?: number;
  };
  clothingVariant?: string;
  accessory?: string;
  heldObject?: HeldObjectSpec;
  partAssetOverrides?: Partial<
    Record<RigPartId, Partial<RigAssetSpec> & { pivot?: Point2D }>
  >;
  facing?: 'left' | 'right';
  scale?: number;
  startFrame?: number;
  blinkSeed?: number;
  freezeAtFrame?: number;
  freezeDurationFrames?: number;
  squashAtFrame?: number;
  showRigDebugOverlay?: boolean;
  showShadow?: boolean;
}

/**
 * Asset-independent hierarchical 2D cartoon rig renderer driven deterministically by
 * useCurrentFrame(). Renders both replaceable PNG/SVG image parts and modular vector parts.
 */
export const RiggedCharacter: React.FC<RiggedCharacterProps> = ({
  manifest: manifestInput,
  animation = 'idle',
  animationClips,
  animationSpeed = 1,
  animationIntensity = 1,
  expression = 'neutral',
  expressionKeyframes,
  lipSync,
  clothingVariant,
  accessory,
  heldObject = 'none',
  partAssetOverrides,
  facing = 'right',
  scale = 1,
  startFrame = 0,
  blinkSeed = 0,
  freezeAtFrame,
  freezeDurationFrames = 0,
  squashAtFrame,
  showRigDebugOverlay = false,
  showShadow = true,
}) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const frame = applyFreezeFrame(rawFrame, freezeAtFrame, freezeDurationFrames);
  const localFrame = Math.max(0, frame - startFrame);

  const baseManifest = useMemo(
    () => getCharacterManifest(manifestInput),
    [manifestInput]
  );

  const resolvedManifest = useMemo(() => {
    let next = baseManifest;
    const clothing = clothingVariant
      ? next.clothingVariants.find((v) => v.id === clothingVariant)
      : undefined;

    if (clothing) {
      next = {
        ...next,
        palette: {
          ...next.palette,
          primaryCoat: clothing.primaryCoat ?? next.palette.primaryCoat,
          secondaryTrim: clothing.secondaryTrim ?? next.palette.secondaryTrim,
          shirt: clothing.shirt ?? next.palette.shirt,
          trousers: clothing.trousers ?? next.palette.trousers,
        },
      };
      if (clothing.coatAssetOverride) {
        next = withReplacedPartAssets(next, {
          clothing: clothing.coatAssetOverride,
        });
      }
    }

    if (partAssetOverrides) {
      next = withReplacedPartAssets(next, partAssetOverrides);
    }

    return next;
  }, [baseManifest, clothingVariant, partAssetOverrides]);

  const pose = useMemo(() => {
    const basePose =
      animationClips && animationClips.length > 0
        ? evaluateCharacterTimeline(
            frame,
            fps,
            animationClips,
            resolvedManifest.defaultPose
          )
        : evaluateAnimationPreset(animation, localFrame, fps, {
            speed: animationSpeed,
            intensity: animationIntensity,
          });

    if (squashAtFrame !== undefined) {
      const sq = evaluateSquashStretch(frame - squashAtFrame, 22, 0.16);
      return {
        ...basePose,
        rootScaleX: (basePose.rootScaleX ?? 1) * sq.scaleX,
        rootScaleY: (basePose.rootScaleY ?? 1) * sq.scaleY,
      };
    }
    return basePose;
  }, [
    animationClips,
    animation,
    animationSpeed,
    animationIntensity,
    frame,
    localFrame,
    fps,
    resolvedManifest.defaultPose,
    squashAtFrame,
  ]);

  const exprState = useMemo(
    () =>
      evaluateExpressionState(
        frame,
        expressionKeyframes && expressionKeyframes.length > 0
          ? expressionKeyframes
          : expression,
        { blinkSeed }
      ),
    [frame, expressionKeyframes, expression, blinkSeed]
  );

  const solvedMap = useMemo(
    () => solveForwardKinematics(resolvedManifest, pose),
    [resolvedManifest, pose]
  );

  const orderedParts = useMemo(
    () =>
      [...resolvedManifest.parts]
        .filter((p) => p.visible)
        .sort((a, b) => a.zIndex - b.zIndex),
    [resolvedManifest.parts]
  );

  const activeAccessory = useMemo(() => {
    const targetId = accessory ?? 'default';
    return (
      resolvedManifest.accessories.find((a) => a.id === targetId) ??
      resolvedManifest.accessories.find((a) => a.kind === targetId) ??
      resolvedManifest.accessories[0]
    );
  }, [resolvedManifest.accessories, accessory]);

  const { viewBoxWidth, viewBoxHeight, groundY, rootAnchor } =
    resolvedManifest.dimensions;
  const pal = resolvedManifest.palette;
  const facingSign = facing === 'left' ? -1 : 1;

  const renderProceduralPart = (partId: RigPartId, shape: string | undefined, w: number, h: number) => {
    switch (partId) {
      case 'torso':
        return (
          <rect
            x={8}
            y={8}
            width={w - 16}
            height={h - 16}
            rx={14}
            fill={pal.shirt}
            stroke={pal.outline}
            strokeWidth={3}
          />
        );

      case 'clothing':
        return (
          <g>
            {/* Base jacket */}
            <path
              d={`M 14 14 L 34 8 L ${w / 2} 30 L ${w - 34} 8 L ${w - 14} 14 L ${w - 8} ${h - 10} L 8 ${h - 10} Z`}
              fill={pal.primaryCoat}
              stroke={pal.outline}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
            {/* Shirt V + Tie / Trim */}
            <polygon
              points={`36,10 ${w / 2},46 ${w - 36},10`}
              fill={pal.shirt}
              stroke={pal.outline}
              strokeWidth={2}
            />
            <polygon
              points={`${w / 2 - 5},18 ${w / 2 + 5},18 ${w / 2 + 7},64 ${w / 2},74 ${w / 2 - 7},64`}
              fill={pal.secondaryTrim}
              stroke={pal.outline}
              strokeWidth={1.8}
            />
            {shape === 'coat-epaulet' ? (
              <>
                <rect x={10} y={10} width={22} height={8} rx={3} fill={pal.secondaryTrim} stroke={pal.outline} strokeWidth={1.8} />
                <rect x={w - 32} y={10} width={22} height={8} rx={3} fill={pal.secondaryTrim} stroke={pal.outline} strokeWidth={1.8} />
              </>
            ) : shape === 'coat-royal' ? (
              <path
                d={`M 20 14 L ${w - 14} ${h - 14}`}
                stroke={pal.secondaryTrim}
                strokeWidth={9}
                strokeLinecap="round"
              />
            ) : null}
          </g>
        );

      case 'head': {
        const isSquare = shape === 'head-square';
        const rx = isSquare ? 36 : 42;
        return (
          <g>
            {/* Neck column anchored cleanly into torso */}
            <rect
              x={w / 2 - 11}
              y={h - 28}
              width={22}
              height={22}
              rx={6}
              fill={pal.skin}
              stroke={pal.outline}
              strokeWidth={2.6}
            />
            {/* Ears */}
            <circle cx={w / 2 - rx} cy={54} r={9} fill={pal.skin} stroke={pal.outline} strokeWidth={2.5} />
            <circle cx={w / 2 + rx} cy={54} r={9} fill={pal.skin} stroke={pal.outline} strokeWidth={2.5} />
            {/* Face silhouette */}
            {isSquare ? (
              <rect
                x={w / 2 - rx}
                y={10}
                width={rx * 2}
                height={80}
                rx={24}
                fill={pal.skin}
                stroke={pal.outline}
                strokeWidth={3.2}
              />
            ) : (
              <ellipse
                cx={w / 2}
                cy={50}
                rx={rx}
                ry={44}
                fill={pal.skin}
                stroke={pal.outline}
                strokeWidth={3.2}
              />
            )}
            {/* Subtle nose */}
            <path
              d={`M ${w / 2 + 2} 48 L ${w / 2 + 6} 58 L ${w / 2} 60`}
              fill="none"
              stroke={pal.outline}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {exprState.showBlush ? (
              <>
                <ellipse cx={w / 2 - 22} cy={62} rx={7} ry={4} fill="#E07A7A" fillOpacity={0.45} />
                <ellipse cx={w / 2 + 22} cy={62} rx={7} ry={4} fill="#E07A7A" fillOpacity={0.45} />
              </>
            ) : null}
          </g>
        );
      }

      case 'eyes': {
        const lOpen = exprState.eyeOpenLeft;
        const rOpen = exprState.eyeOpenRight;
        const s = exprState.eyeScale;
        const px = exprState.pupilOffsetX;
        const py = exprState.pupilOffsetY;
        const eyeY = h / 2;
        const lx = w / 2 - 14;
        const rx = w / 2 + 14;

        return (
          <g>
            {lOpen <= 0.3 ? (
              <path
                d={`M ${lx - 7} ${eyeY} Q ${lx} ${eyeY - 4} ${lx + 7} ${eyeY}`}
                fill="none"
                stroke={pal.outline}
                strokeWidth={2.8}
                strokeLinecap="round"
              />
            ) : (
              <g transform={`translate(${lx}, ${eyeY}) scale(${s}, ${s * lOpen})`}>
                <ellipse rx={7.5} ry={8.5} fill="#FFFFFF" stroke={pal.outline} strokeWidth={2.2} />
                <circle cx={1.8 + px} cy={py} r={3.6} fill={pal.outline} />
                <circle cx={3 + px} cy={-1.6 + py} r={1.2} fill="#FFFFFF" />
              </g>
            )}

            {rOpen <= 0.3 ? (
              <path
                d={`M ${rx - 7} ${eyeY} Q ${rx} ${eyeY - 4} ${rx + 7} ${eyeY}`}
                fill="none"
                stroke={pal.outline}
                strokeWidth={2.8}
                strokeLinecap="round"
              />
            ) : (
              <g transform={`translate(${rx}, ${eyeY}) scale(${s}, ${s * rOpen})`}>
                <ellipse rx={7.5} ry={8.5} fill="#FFFFFF" stroke={pal.outline} strokeWidth={2.2} />
                <circle cx={1.8 + px} cy={py} r={3.6} fill={pal.outline} />
                <circle cx={3 + px} cy={-1.6 + py} r={1.2} fill="#FFFFFF" />
              </g>
            )}
          </g>
        );
      }

      case 'eyebrows': {
        const yBase = h / 2;
        return (
          <g>
            <g
              transform={`translate(${w / 2 - 14}, ${yBase + exprState.browLeftOffsetY}) rotate(${exprState.browLeftAngleDeg})`}
            >
              <line
                x1={-8}
                y1={0}
                x2={8}
                y2={0}
                stroke={pal.hair}
                strokeWidth={3.6}
                strokeLinecap="round"
              />
            </g>
            <g
              transform={`translate(${w / 2 + 14}, ${yBase + exprState.browRightOffsetY}) rotate(${exprState.browRightAngleDeg})`}
            >
              <line
                x1={-8}
                y1={0}
                x2={8}
                y2={0}
                stroke={pal.hair}
                strokeWidth={3.6}
                strokeLinecap="round"
              />
            </g>
          </g>
        );
      }

      case 'mouth': {
        const open = lipSync ? lipSync.mouthOpenness : exprState.defaultMouthOpen;
        const widthF = lipSync?.mouthWidthFactor ?? 1;
        const cx = w / 2;
        const cy = h / 2;
        const halfW = 10 * widthF;

        if (open <= 0.05) {
          const curveY = cy + exprState.mouthCurve * 7;
          return (
            <path
              d={`M ${cx - halfW} ${cy} Q ${cx} ${curveY} ${cx + halfW} ${cy}`}
              fill="none"
              stroke={pal.outline}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
          );
        }

        const rx = halfW;
        const ry = Math.max(2.5, open * 10);
        return (
          <g>
            <ellipse
              cx={cx}
              cy={cy + 1}
              rx={rx}
              ry={ry}
              fill="#4B141C"
              stroke={pal.outline}
              strokeWidth={2.4}
            />
            {ry > 4.5 ? (
              <ellipse cx={cx} cy={cy + ry * 0.52} rx={rx * 0.55} ry={ry * 0.36} fill="#D96B6B" />
            ) : null}
          </g>
        );
      }

      case 'hair': {
        if (shape === 'hair-bob') {
          return (
            <path
              d={`M 16 46 Q 16 8 56 8 Q 96 8 96 46 L 98 70 Q 86 64 84 44 Q 56 26 28 44 Q 26 64 14 70 Z`}
              fill={pal.hair}
              stroke={pal.outline}
              strokeWidth={2.8}
              strokeLinejoin="round"
            />
          );
        }
        if (shape === 'hair-curly') {
          return (
            <path
              d={`M 16 42 C 12 18 32 6 56 8 C 80 6 100 18 96 42 C 82 26 30 26 16 42 Z`}
              fill={pal.hair}
              stroke={pal.outline}
              strokeWidth={2.8}
            />
          );
        }
        if (shape === 'hair-wavy') {
          return (
            <path
              d={`M 14 48 Q 14 6 56 6 Q 98 6 98 48 L 100 78 Q 86 72 86 42 Q 56 24 26 42 Q 26 72 12 78 Z`}
              fill={pal.hair}
              stroke={pal.outline}
              strokeWidth={2.8}
            />
          );
        }
        return (
          <path
            d={`M 18 42 Q 22 8 56 8 Q 90 8 94 42 Q 74 26 56 28 Q 34 26 18 42 Z`}
            fill={pal.hair}
            stroke={pal.outline}
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
        );
      }

      case 'accessory': {
        const kind = activeAccessory?.kind ?? 'none';
        if (kind === 'none') return null;
        if (kind === 'glasses') {
          return (
            <g transform={`translate(${w / 2}, 42)`}>
              <circle cx={-15} cy={0} r={10} fill="rgba(226,232,240,0.22)" stroke={pal.outline} strokeWidth={2.4} />
              <circle cx={15} cy={0} r={10} fill="rgba(226,232,240,0.22)" stroke={pal.outline} strokeWidth={2.4} />
              <line x1={-5} y1={0} x2={5} y2={0} stroke={pal.outline} strokeWidth={2.4} />
            </g>
          );
        }
        if (kind === 'monocle') {
          return (
            <g transform={`translate(${w / 2 + 15}, 42)`}>
              <circle cx={0} cy={0} r={10.5} fill="rgba(229,183,91,0.16)" stroke="#E5B75B" strokeWidth={2.4} />
              <path d="M 10 4 Q 14 20 8 36" fill="none" stroke="#E5B75B" strokeWidth={1.6} />
            </g>
          );
        }
        if (kind === 'peaked-cap') {
          return (
            <g transform={`translate(${w / 2}, 8)`}>
              <path d="M -42 6 L -34 -18 L 34 -18 L 42 6 Z" fill="#1D3338" stroke={pal.outline} strokeWidth={2.6} />
              <rect x={-46} y={4} width={92} height={8} rx={4} fill="#0B1316" stroke={pal.outline} strokeWidth={2.2} />
              <circle cx={0} cy={-6} r={5} fill="#E5B75B" />
            </g>
          );
        }
        if (kind === 'crown') {
          return (
            <g transform={`translate(${w / 2}, 4)`}>
              <polygon
                points="-28,12 -32,-14 -14,-2 0,-20 14,-2 32,-14 28,12"
                fill="#E5B75B"
                stroke={pal.outline}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              <circle cx={0} cy={3} r={3.5} fill="#C85C5C" />
            </g>
          );
        }
        if (kind === 'hardhat') {
          return (
            <g transform={`translate(${w / 2}, 8)`}>
              <path d="M -38 8 C -38 -16 38 -16 38 8 Z" fill="#E5B75B" stroke={pal.outline} strokeWidth={2.5} />
              <rect x={-44} y={5} width={88} height={7} rx={3.5} fill="#D4A13E" stroke={pal.outline} strokeWidth={2} />
            </g>
          );
        }
        return null;
      }

      case 'upperArmL':
      case 'upperArmR':
        return (
          <rect
            x={3}
            y={2}
            width={w - 6}
            height={h - 4}
            rx={11}
            fill={pal.primaryCoat}
            stroke={pal.outline}
            strokeWidth={2.8}
          />
        );

      case 'forearmL':
      case 'forearmR':
        return (
          <rect
            x={3}
            y={2}
            width={w - 6}
            height={h - 4}
            rx={10}
            fill={pal.primaryCoat}
            stroke={pal.outline}
            strokeWidth={2.6}
          />
        );

      case 'handL':
      case 'handR':
        return (
          <circle
            cx={w / 2}
            cy={h / 2}
            r={9}
            fill={pal.skin}
            stroke={pal.outline}
            strokeWidth={2.4}
          />
        );

      case 'upperLegL':
      case 'upperLegR':
        return (
          <rect
            x={4}
            y={2}
            width={w - 8}
            height={h - 4}
            rx={11}
            fill={pal.trousers}
            stroke={pal.outline}
            strokeWidth={2.8}
          />
        );

      case 'lowerLegL':
      case 'lowerLegR':
        return (
          <rect
            x={4}
            y={2}
            width={w - 8}
            height={h - 4}
            rx={10}
            fill={pal.trousers}
            stroke={pal.outline}
            strokeWidth={2.6}
          />
        );

      case 'footL':
      case 'footR':
        return (
          <path
            d={`M 4 ${h - 4} L 4 6 Q 4 2 14 2 L 26 2 Q ${w - 2} 6 ${w - 2} ${h - 4} Z`}
            fill={pal.shoes}
            stroke={pal.outline}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
        );

      case 'heldObject': {
        if (!heldObject || heldObject === 'none') return null;
        if (typeof heldObject === 'object') {
          return (
            <image
              href={staticFile(heldObject.src)}
              x={0}
              y={0}
              width={heldObject.width ?? w}
              height={heldObject.height ?? h}
              preserveAspectRatio="xMidYMid meet"
            />
          );
        }
        if (heldObject === 'treaty') {
          return (
            <image
              href={staticFile('cartoon/demo-prop-treaty.svg')}
              x={-8}
              y={2}
              width={74}
              height={56}
              preserveAspectRatio="xMidYMid meet"
            />
          );
        }
        if (heldObject === 'dossier') {
          return (
            <g transform="translate(8, 10) rotate(-8)">
              <rect width={38} height={48} rx={4} fill="#E5D5B5" stroke={pal.outline} strokeWidth={2.4} />
              <line x1={8} y1={14} x2={30} y2={14} stroke="#334155" strokeWidth={2.2} />
              <line x1={8} y1={24} x2={26} y2={24} stroke="#334155" strokeWidth={2.2} />
            </g>
          );
        }
        if (heldObject === 'pointer') {
          return (
            <line
              x1={26}
              y1={36}
              x2={72}
              y2={-24}
              stroke="#E5B75B"
              strokeWidth={4}
              strokeLinecap="round"
            />
          );
        }
        if (heldObject === 'megaphone') {
          return (
            <g transform="translate(22, 20) rotate(-14)">
              <polygon points="0,8 34,-8 34,24 0,14" fill="#C85C5C" stroke={pal.outline} strokeWidth={2.4} />
              <rect x={4} y={13} width={6} height={14} rx={2} fill="#1E293B" stroke={pal.outline} strokeWidth={1.8} />
            </g>
          );
        }
        if (heldObject === 'briefcase') {
          return (
            <g transform="translate(8, 22)">
              <rect x={12} y={-6} width={16} height={8} rx={3} fill="none" stroke={pal.outline} strokeWidth={2.4} />
              <rect width={40} height={28} rx={4} fill="#4A3222" stroke={pal.outline} strokeWidth={2.4} />
              <rect x={16} y={9} width={8} height={5} fill="#E5B75B" />
            </g>
          );
        }
        return null;
      }
    }
  };

  return (
    <svg
      width={viewBoxWidth * scale}
      height={viewBoxHeight * scale}
      viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
      style={{ overflow: 'visible' }}
    >
      {showShadow ? (
        <ellipse
          cx={rootAnchor.x + (pose.rootX ?? 0)}
          cy={groundY}
          rx={56}
          ry={11}
          fill="rgba(2, 6, 14, 0.34)"
        />
      ) : null}

      <g
        transform={`translate(${rootAnchor.x}, ${rootAnchor.y}) scale(${facingSign}, 1) translate(${-rootAnchor.x}, ${-rootAnchor.y})`}
      >
        {orderedParts.map((part) => {
          const solved = solvedMap.get(part.id);
          if (!solved) return null;

          const { jointWorldX, jointWorldY, worldRotationDeg, worldScaleX, worldScaleY } = solved;
          const isExternalFile =
            part.asset.kind === 'png-file' || part.asset.kind === 'svg-file';

          return (
            <g
              key={part.id}
              transform={`translate(${jointWorldX}, ${jointWorldY}) rotate(${worldRotationDeg}) scale(${worldScaleX}, ${worldScaleY})`}
            >
              {isExternalFile && part.asset.src ? (
                <image
                  href={staticFile(part.asset.src)}
                  x={-part.pivot.x + part.asset.offsetX}
                  y={-part.pivot.y + part.asset.offsetY}
                  width={part.asset.width}
                  height={part.asset.height}
                  preserveAspectRatio="xMidYMid meet"
                />
              ) : (
                <g transform={`translate(${-part.pivot.x}, ${-part.pivot.y})`}>
                  {renderProceduralPart(
                    part.id,
                    part.asset.shape,
                    part.asset.width,
                    part.asset.height
                  )}
                </g>
              )}
            </g>
          );
        })}

        {/* Optional Rig Skeleton & Joint Pivot Inspector Overlay */}
        {showRigDebugOverlay ? (
          <g pointerEvents="none">
            {orderedParts.map((part) => {
              if (!part.parent) return null;
              const child = solvedMap.get(part.id);
              const par = solvedMap.get(part.parent);
              if (!child || !par) return null;
              return (
                <line
                  key={`bone-${part.id}`}
                  x1={par.jointWorldX}
                  y1={par.jointWorldY}
                  x2={child.jointWorldX}
                  y2={child.jointWorldY}
                  stroke="#38BDF8"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                />
              );
            })}
            {orderedParts.map((part) => {
              const node = solvedMap.get(part.id);
              if (!node) return null;
              return (
                <circle
                  key={`pivot-${part.id}`}
                  cx={node.jointWorldX}
                  cy={node.jointWorldY}
                  r={4.2}
                  fill={part.parent ? '#E5B75B' : '#C85C5C'}
                  stroke="#081423"
                  strokeWidth={1.5}
                />
              );
            })}
          </g>
        ) : null}
      </g>
    </svg>
  );
};
