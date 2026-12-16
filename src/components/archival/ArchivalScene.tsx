import React, { useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import {
  formatAuthenticityBadge,
  resolveArchivalAssetOverrides,
  type ArchivalSceneSpec,
} from '../../archival/archivalSchema';
import { BRAND } from '../../theme/brand';
import { SourceCitationBadge } from '../ui/DocumentaryTitles';
import { CutoutLayerStack } from './CutoutLayerStack';
import { DocumentReveal } from './DocumentReveal';
import { KenBurnsPhoto } from './KenBurnsPhoto';
import { MapPhotoCollage } from './MapPhotoCollage';
import { SplitComparison } from './SplitComparison';

export interface ArchivalSceneProps {
  spec: ArchivalSceneSpec;
  kicker?: string;
  headline?: string;
  subtitle?: string;
  captionSource?: string;
}

export const ArchivalScene: React.FC<ArchivalSceneProps> = ({
  spec,
  kicker,
  headline,
  subtitle,
  captionSource,
}) => {
  const resolved = useMemo(() => resolveArchivalAssetOverrides(spec), [spec]);

  const primaryAuthenticity =
    resolved.document?.authenticity ??
    resolved.layers[0]?.asset.provenance.authenticity ??
    resolved.splitComparison?.leftAsset.provenance.authenticity ??
    resolved.mapCollage?.cutoutLayers[0]?.asset.provenance.authenticity ??
    'demonstration-layout';

  const derivedSource =
    captionSource ??
    resolved.document?.attribution ??
    resolved.layers[0]?.asset.provenance.attribution ??
    resolved.splitComparison?.leftAsset.provenance.attribution ??
    'GeoStudio Archival Engine';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: resolved.backgroundColor ?? BRAND.colors.background,
        overflow: 'hidden',
      }}
    >
      {resolved.mode === 'ken-burns' && resolved.layers[0] ? (
        <KenBurnsPhoto
          asset={resolved.layers[0].asset}
          kenBurns={resolved.layers[0].kenBurns}
          grade={resolved.layers[0].grade ?? resolved.grade}
          mask={resolved.layers[0].mask}
          crop={resolved.layers[0].crop}
        />
      ) : null}

      {resolved.mode === 'cutout-layers' ? (
        <CutoutLayerStack
          layers={resolved.layers}
          cameraPanX={resolved.cameraPanX}
          cameraPanY={resolved.cameraPanY}
          sceneGrade={resolved.grade}
          backgroundColor={resolved.backgroundColor}
        />
      ) : null}

      {resolved.mode === 'document-reveal' && resolved.document ? (
        <DocumentReveal document={resolved.document} grade={resolved.grade} />
      ) : null}

      {resolved.mode === 'split-compare' && resolved.splitComparison ? (
        <SplitComparison
          comparison={resolved.splitComparison}
          sceneGrade={resolved.grade}
        />
      ) : null}

      {resolved.mode === 'map-collage' && resolved.mapCollage ? (
        <MapPhotoCollage
          collage={resolved.mapCollage}
          cameraPanX={resolved.cameraPanX}
          cameraPanY={resolved.cameraPanY}
          sceneGrade={resolved.grade}
        />
      ) : null}

      {/* Editorial Header Chrome (when provided and not competing with full-page document masthead) */}
      {headline && resolved.mode !== 'document-reveal' ? (
        <div
          style={{
            position: 'absolute',
            left: BRAND.layout.safeX,
            top: 48,
            zIndex: 20,
            maxWidth: 960,
            padding: '16px 24px',
            backgroundColor: 'rgba(16, 31, 51, 0.88)',
            border: `1px solid ${BRAND.colors.borderSubtle}`,
            borderLeft: `4px solid ${BRAND.colors.goldAccent}`,
            borderRadius: 6,
            pointerEvents: 'none',
          }}
        >
          {kicker ? (
            <div
              style={{
                fontFamily: BRAND.fonts.mono,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: BRAND.colors.goldAccent,
                textTransform: 'uppercase',
                marginBottom: 6,
              }}
            >
              {kicker}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: BRAND.fonts.displaySerif,
              fontSize: 40,
              fontWeight: 700,
              lineHeight: 1.1,
              color: BRAND.colors.primaryText,
            }}
          >
            {headline}
          </div>
          {subtitle ? (
            <div
              style={{
                fontFamily: BRAND.fonts.uiSans,
                fontSize: 18,
                color: BRAND.colors.mutedText,
                marginTop: 6,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Top-Right Provenance Authenticity + Source Citation */}
      <div
        style={{
          position: 'absolute',
          top: 28,
          right: BRAND.layout.safeX,
          zIndex: 20,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 8,
          pointerEvents: 'none',
        }}
      >
        {resolved.showAuthenticityBadge && resolved.mode !== 'document-reveal' ? (
          <div
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.1em',
              padding: '5px 12px',
              borderRadius: 4,
              backgroundColor: 'rgba(16, 31, 51, 0.9)',
              border: `1px solid ${
                primaryAuthenticity === 'authentic-archival'
                  ? BRAND.colors.goldAccent
                  : BRAND.colors.conflictAccent
              }`,
              color:
                primaryAuthenticity === 'authentic-archival'
                  ? BRAND.colors.goldAccent
                  : '#F2A3A3',
            }}
          >
            {formatAuthenticityBadge(primaryAuthenticity)}
          </div>
        ) : null}
        <SourceCitationBadge label={derivedSource} />
      </div>
    </AbsoluteFill>
  );
};

