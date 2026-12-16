import React, { useMemo } from 'react';
import { getLength } from '@remotion/paths';
import { interpolate, useCurrentFrame } from 'remotion';
import type { AtlasCountryPath } from '../../geo/worldData';
import { BRAND } from '../../theme/brand';

export interface CountryHighlightSpec {
  isoId: string;
  color: string;
  startFrame: number;
  borderDrawFrames?: number;
  fillOpacity?: number;
  hatched?: boolean;
  disputed?: boolean;
}

export interface CountryHighlightLayerProps {
  countries: readonly AtlasCountryPath[];
  countryById: ReadonlyMap<string, AtlasCountryPath>;
  highlights: readonly CountryHighlightSpec[];
  zoom?: number;
  renderBaseCountries?: boolean;
  baseFillOpacity?: number;
  baseStrokeColor?: string;
  baseStrokeWidth?: number;
}

/**
 * Renders clean vector country borders and animates highlighted countries with
 * progressive border drawing + editorial fill + optional diagonal cartographic hatching.
 */
export const CountryHighlightLayer: React.FC<CountryHighlightLayerProps> = ({
  countries,
  countryById,
  highlights,
  zoom = 1,
  renderBaseCountries = true,
  baseFillOpacity = 0.88,
  baseStrokeColor = BRAND.colors.landStroke,
  baseStrokeWidth = 0.85,
}) => {
  const frame = useCurrentFrame();
  const strokeScale = 1 / Math.sqrt(Math.max(1, zoom));

  const preparedHighlights = useMemo(() => {
    return highlights
      .map((spec, index) => {
        const country = countryById.get(spec.isoId);
        if (!country || !country.d) return null;
        let pathLength = 0;
        try {
          pathLength = getLength(country.d);
        } catch {
          pathLength = 400;
        }
        return {
          ...spec,
          index,
          d: country.d,
          name: country.name,
          pathLength: Math.max(1, pathLength),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [countryById, highlights]);

  return (
    <g>
      <defs>
        <pattern
          id="geostudio-hatch-conflict"
          width={10}
          height={10}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={10}
            stroke={BRAND.colors.conflictAccent}
            strokeOpacity={0.35}
            strokeWidth={2.5}
          />
        </pattern>
        <pattern
          id="geostudio-hatch-gold"
          width={10}
          height={10}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={10}
            stroke={BRAND.colors.goldAccent}
            strokeOpacity={0.3}
            strokeWidth={2.2}
          />
        </pattern>
      </defs>

      {/* Base Political Borders */}
      {renderBaseCountries
        ? countries.map((c, idx) => (
            <path
              key={`${c.id || 'u'}-${idx}`}
              d={c.d}
              fill={BRAND.colors.land}
              fillOpacity={baseFillOpacity}
              stroke={baseStrokeColor}
              strokeWidth={baseStrokeWidth * strokeScale}
              strokeLinejoin="round"
            />
          ))
        : null}

      {/* Animated Highlighted Countries */}
      {preparedHighlights.map((h) => {
        const borderDuration = h.borderDrawFrames ?? 28;
        const borderProgress = interpolate(
          frame,
          [h.startFrame, h.startFrame + borderDuration],
          [0, 1],
          {
            easing: BRAND.easing.routeDraw,
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );

        const fillMix = interpolate(
          frame,
          [h.startFrame + borderDuration * 0.35, h.startFrame + borderDuration + 14],
          [0, 1],
          {
            easing: BRAND.easing.editorialSettle,
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );

        if (borderProgress <= 0.005) return null;

        const targetFillOpacity = h.fillOpacity ?? 0.42;
        const hatchPattern =
          h.color === BRAND.colors.conflictAccent
            ? 'url(#geostudio-hatch-conflict)'
            : 'url(#geostudio-hatch-gold)';

        return (
          <g key={`hl-${h.isoId}-${h.index}`}>
            <path
              d={h.d}
              fill={h.color}
              fillOpacity={targetFillOpacity * fillMix}
              stroke="none"
            />
            {h.hatched && fillMix > 0.01 ? (
              <path
                d={h.d}
                fill={hatchPattern}
                fillOpacity={fillMix}
                stroke="none"
              />
            ) : null}
            <path
              d={h.d}
              fill="none"
              stroke={h.color}
              strokeWidth={2.2 * strokeScale}
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeDasharray={
                h.disputed
                  ? `${6 * strokeScale} ${4 * strokeScale}`
                  : h.pathLength
              }
              strokeDashoffset={
                h.disputed ? 0 : h.pathLength * (1 - borderProgress)
              }
              strokeOpacity={h.disputed ? borderProgress * 0.9 : 1}
            />
          </g>
        );
      })}
    </g>
  );
};
