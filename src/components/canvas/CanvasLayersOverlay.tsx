import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import type { CanvasLayer } from '../../schemas/episode';
import { BRAND } from '../../theme/brand';

export const CanvasLayersOverlay: React.FC<{ layers?: CanvasLayer[] }> = ({ layers }) => {
  if (!layers || layers.length === 0) return null;

  const visible = [...layers]
    .filter((l) => l.visible !== false)
    .sort((a, b) => (a.zIndex ?? 10) - (b.zIndex ?? 10));

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {visible.map((layer) => {
        const originX = `${Math.round((layer.anchorX ?? 0.5) * 100)}%`;
        const originY = `${Math.round((layer.anchorY ?? 0.5) * 100)}%`;
        const commonStyle: React.CSSProperties = {
          position: 'absolute',
          left: layer.x,
          top: layer.y,
          width: layer.width,
          height: layer.height,
          opacity: layer.opacity ?? 1,
          transformOrigin: `${originX} ${originY}`,
          transform: `rotate(${layer.rotationDeg ?? 0}deg) scale(${layer.scale ?? 1})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        };

        if (layer.kind === 'image' && layer.assetPath) {
          const src =
            layer.assetPath.startsWith('http') || layer.assetPath.startsWith('/')
              ? layer.assetPath
              : staticFile(layer.assetPath);
          return (
            <div key={layer.id} style={commonStyle}>
              <Img
                src={src}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
          );
        }

        if (layer.kind === 'badge') {
          const badgeColor = layer.color ?? BRAND.colors.goldAccent;
          return (
            <div
              key={layer.id}
              style={{
                ...commonStyle,
                backgroundColor: 'rgba(16, 31, 51, 0.92)',
                border: `2px solid ${badgeColor}`,
                borderRadius: 12,
                padding: '10px 18px',
                color: BRAND.colors.primaryText,
                fontFamily: BRAND.fonts.mono,
                fontSize: layer.fontSize ?? 26,
                fontWeight: 700,
                letterSpacing: '0.06em',
                textAlign: 'center',
                boxShadow: '0 10px 28px rgba(0, 0, 0, 0.4)',
              }}
            >
              {layer.text ?? layer.label}
            </div>
          );
        }

        return (
          <div
            key={layer.id}
            style={{
              ...commonStyle,
              color: layer.color ?? BRAND.colors.primaryText,
              fontFamily: BRAND.fonts.displaySerif,
              fontSize: layer.fontSize ?? 48,
              fontWeight: 700,
              lineHeight: 1.12,
              textAlign: 'center',
              textShadow: '0 4px 20px rgba(0, 0, 0, 0.65)',
              padding: '6px 12px',
            }}
          >
            {layer.text ?? layer.label}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
