import React from 'react';
import { Img, staticFile } from 'remotion';
import type { CinematicVisualSpec } from '../../cinematic/cinematicSchema';
import {
  FastingClockBodySvg,
  FastingRisksClinicalSvg,
  FuelShiftWaveSvg,
  LiverGlycogenDepletionSvg,
} from './illustrations/FastingSvgIllustrations';
import { KetoneBrain2DFallback, KetoneBrain3D } from './illustrations/KetoneBrain3D';
import { Tactical3DScene } from './illustrations/Tactical3DScene';

export interface CinematicVisualSlotProps {
  visual: CinematicVisualSpec;
  width?: number;
  height?: number;
}

export const CinematicVisualSlot: React.FC<CinematicVisualSlotProps> = ({
  visual,
  width = 860,
  height = 760,
}) => {
  // 1. Preserve external artwork import (e.g., ChatGPT Work raster/SVG under public/)
  if (visual.heroAssetPath) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${visual.heroScale})`,
        }}
      >
        <Img
          src={staticFile(visual.heroAssetPath)}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
            filter: 'drop-shadow(0 28px 56px rgba(0, 0, 0, 0.55))',
          }}
        />
      </div>
    );
  }

  // 2. Code-driven Three.js 3D visualizations
  if (visual.kind === 'threejs-scene') {
    if (visual.threeSceneId === 'ketone-brain-3d') {
      return (
        <div style={{ width: '100%', height: '100%', transform: `scale(${visual.heroScale})` }}>
          <KetoneBrain3D width={width} height={height} />
        </div>
      );
    }
    if (
      visual.threeSceneId === 'tactical-xray-3d' ||
      visual.threeSceneId === 'tactical-strait-3d'
    ) {
      return (
        <div style={{ width: '100%', height: '100%', transform: `scale(${visual.heroScale})` }}>
          <Tactical3DScene
            mode={visual.threeSceneId}
            width={width}
            height={height}
          />
        </div>
      );
    }
    return <KetoneBrain2DFallback />;
  }

  // 3. Code-driven topic-specific SVG illustrations
  let svgNode: React.ReactNode = <FastingClockBodySvg />;
  switch (visual.illustrationId) {
    case 'fasting-clock-body':
      svgNode = <FastingClockBodySvg />;
      break;
    case 'liver-glycogen-depletion':
      svgNode = <LiverGlycogenDepletionSvg />;
      break;
    case 'fuel-shift-wave':
      svgNode = <FuelShiftWaveSvg />;
      break;
    case 'fasting-risks-clinical':
      svgNode = <FastingRisksClinicalSvg />;
      break;
    case 'ketone-brain-2d':
      svgNode = <KetoneBrain2DFallback />;
      break;
    default:
      svgNode = <FastingClockBodySvg />;
      break;
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${visual.heroScale})`,
      }}
    >
      {svgNode}
    </div>
  );
};
