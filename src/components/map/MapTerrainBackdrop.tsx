import React from 'react';
import { BRAND } from '../../theme/brand';

export interface MapTerrainBackdropProps {
  landPath: string;
  graticulePath: string;
  zoom?: number;
  showBathymetry?: boolean;
  showTerrainTexture?: boolean;
}

/**
 * Renders deep-ocean bathymetric shelves, continental drop shadows,
 * subtle topographic contour pattern directly over Natural Earth land, and graticules.
 * Avoids expensive SVG clipPath masks and blur filters so 16 GB RAM renders stay fast.
 */
export const MapTerrainBackdrop: React.FC<MapTerrainBackdropProps> = ({
  landPath,
  graticulePath,
  zoom = 1,
  showBathymetry = true,
  showTerrainTexture = true,
}) => {
  const strokeScale = 1 / Math.sqrt(Math.max(1, zoom));

  return (
    <g>
      <defs>
        <pattern
          id="geostudio-topo-texture"
          width={36}
          height={36}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-18)"
        >
          <path
            d="M 0 12 Q 9 8 18 12 T 36 12 M 0 28 Q 9 24 18 28 T 36 28"
            fill="none"
            stroke="rgba(241, 245, 249, 0.055)"
            strokeWidth={0.9}
          />
          <circle cx={9} cy={20} r={0.8} fill="rgba(229, 183, 91, 0.05)" />
        </pattern>
      </defs>

      {/* Coordinate Graticule */}
      <path
        d={graticulePath}
        fill="none"
        stroke={BRAND.colors.graticule}
        strokeWidth={1 * strokeScale}
      />

      {/* Bathymetric Coastal Shelves */}
      {showBathymetry && landPath ? (
        <g>
          <path
            d={landPath}
            fill="none"
            stroke="#132D49"
            strokeOpacity={0.55}
            strokeWidth={12 * strokeScale}
            strokeMiterlimit={2}
          />
          <path
            d={landPath}
            fill="none"
            stroke="#1B3E62"
            strokeOpacity={0.5}
            strokeWidth={5 * strokeScale}
            strokeMiterlimit={2}
          />
        </g>
      ) : null}

      {/* Crisp Offset Continental Shadow */}
      {landPath ? (
        <path
          d={landPath}
          transform={`translate(${4.5 * strokeScale}, ${6.5 * strokeScale})`}
          fill="#030912"
          fillOpacity={0.55}
        />
      ) : null}

      {/* Base Continental Landmass */}
      {landPath ? (
        <path
          d={landPath}
          fill={BRAND.colors.land}
          stroke="#192A3C"
          strokeWidth={0.9 * strokeScale}
        />
      ) : null}

      {/* Topographic Contour Texture Filled Directly Over Land */}
      {showTerrainTexture && landPath ? (
        <path d={landPath} fill="url(#geostudio-topo-texture)" />
      ) : null}
    </g>
  );
};
