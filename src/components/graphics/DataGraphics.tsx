import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { formatDocumentaryNumber } from '../../graphics/textLayout';
import { BRAND } from '../../theme/brand';
import { useGeoStudioTheme } from '../../theme/ThemeProvider';

const DataProvenanceFooter: React.FC<{
  source: string;
  isDemoData?: boolean;
}> = ({ source, isDemoData }) => {
  const theme = useGeoStudioTheme();
  return (
    <div
      style={{
        marginTop: 18,
        paddingTop: 12,
        borderTop: `1px solid ${theme.colors.border}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontFamily: theme.fonts.mono,
        fontSize: theme.typeScale.citationPx,
        color: theme.colors.mutedText,
      }}
    >
      <span>Source: {source}</span>
      {isDemoData ? (
        <span
          style={{
            padding: '2px 8px',
            borderRadius: 4,
            border: `1px solid ${theme.colors.conflictAccent}`,
            color: theme.colors.conflictAccent,
            fontWeight: 700,
            fontSize: 12,
          }}
        >
          DEMONSTRATION DATA
        </span>
      ) : null}
    </div>
  );
};

export const ThemedStatCard: React.FC<{
  label: string;
  value: number;
  unit: string;
  decimals?: number;
  source: string;
  isDemoData?: boolean;
  startFrame?: number;
}> = ({
  label,
  value,
  unit,
  decimals,
  source,
  isDemoData = false,
  startFrame = 8,
}) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();
  const p = interpolate(frame, [startFrame, startFrame + 36], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: BRAND.easing.editorialSettle,
  });

  return (
    <div
      style={{
        padding: theme.spacing.panelPadding,
        backgroundColor: theme.colors.surface,
        border: `${theme.strokes.panelBorderPx}px solid ${theme.colors.border}`,
        borderTop: `${theme.strokes.accentBarPx}px solid ${theme.colors.goldAccent}`,
        borderRadius: theme.spacing.cardRadius,
      }}
    >
      <div
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 14,
          fontWeight: theme.weights.mono,
          letterSpacing: '0.12em',
          color: theme.colors.goldAccent,
          textTransform: 'uppercase',
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontSize: 58,
          fontWeight: theme.weights.display,
          fontVariantNumeric: 'tabular-nums',
          color: theme.colors.primaryText,
          lineHeight: 1.05,
        }}
      >
        {formatDocumentaryNumber(value * p, { decimals, unit })}
      </div>
      <DataProvenanceFooter source={source} isDemoData={isDemoData} />
    </div>
  );
};

export const ThemedBarChart: React.FC<{
  title: string;
  unit: string;
  source: string;
  isDemoData?: boolean;
  items: readonly { label: string; value: number; highlight?: boolean }[];
  startFrame?: number;
}> = ({ title, unit, source, isDemoData = false, items, startFrame = 12 }) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();
  const maxValue = Math.max(1, ...items.map((i) => i.value));

  return (
    <div
      style={{
        padding: theme.spacing.panelPadding,
        backgroundColor: theme.colors.surface,
        border: `${theme.strokes.panelBorderPx}px solid ${theme.colors.border}`,
        borderRadius: theme.spacing.cardRadius,
        width: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 20,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 24,
            fontWeight: theme.weights.heading,
            color: theme.colors.primaryText,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 14,
            color: theme.colors.mutedText,
          }}
        >
          {unit}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {items.map((item, idx) => {
          const p = interpolate(
            frame,
            [startFrame + idx * 4, startFrame + idx * 4 + 34],
            [0, 1],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: BRAND.easing.editorialSettle,
            }
          );
          // True zero-baseline proportion
          const widthPct = (item.value / maxValue) * 100 * p;

          return (
            <div key={item.label}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                  fontFamily: theme.fonts.sans,
                  fontSize: 19,
                  fontWeight: item.highlight ? 700 : 500,
                  color: theme.colors.primaryText,
                }}
              >
                <span>{item.label}</span>
                <span
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontVariantNumeric: 'tabular-nums',
                    color: item.highlight
                      ? theme.colors.goldAccent
                      : theme.colors.primaryText,
                  }}
                >
                  {formatDocumentaryNumber(item.value * p, { unit })}
                </span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: 16,
                  borderRadius: 4,
                  backgroundColor: theme.colors.background,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${widthPct.toFixed(2)}%`,
                    height: '100%',
                    backgroundColor: item.highlight
                      ? theme.colors.goldAccent
                      : theme.colors.land,
                    borderRadius: 4,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <DataProvenanceFooter source={source} isDemoData={isDemoData} />
    </div>
  );
};

/**
 * Mathematically area-accurate circle comparison (radius proportional to sqrt(value)).
 */
export const AreaScaleComparison: React.FC<{
  title: string;
  unit: string;
  source: string;
  isDemoData?: boolean;
  items: readonly {
    label: string;
    value: number;
    accent?: 'gold' | 'conflict' | 'neutral';
  }[];
  startFrame?: number;
}> = ({ title, unit, source, isDemoData = false, items, startFrame = 16 }) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const maxRadius = 82;

  return (
    <div
      style={{
        padding: theme.spacing.panelPadding,
        backgroundColor: theme.colors.surface,
        border: `${theme.strokes.panelBorderPx}px solid ${theme.colors.border}`,
        borderRadius: theme.spacing.cardRadius,
        width: '100%',
      }}
    >
      <div
        style={{
          fontFamily: theme.fonts.sans,
          fontSize: 24,
          fontWeight: theme.weights.heading,
          color: theme.colors.primaryText,
          marginBottom: 18,
        }}
      >
        {title}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'flex-end',
          minHeight: 220,
          gap: 24,
        }}
      >
        {items.map((item, idx) => {
          const p = interpolate(
            frame,
            [startFrame + idx * 6, startFrame + idx * 6 + 26],
            [0, 1],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: BRAND.easing.editorialSettle,
            }
          );
          const radius = Math.sqrt(item.value / maxVal) * maxRadius * p;
          const fill =
            item.accent === 'gold'
              ? theme.colors.goldAccent
              : item.accent === 'conflict'
                ? theme.colors.conflictAccent
                : theme.colors.land;

          return (
            <div
              key={item.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <svg width={maxRadius * 2 + 12} height={maxRadius * 2 + 12}>
                <circle
                  cx={maxRadius + 6}
                  cy={maxRadius + 6}
                  r={Math.max(0, radius)}
                  fill={fill}
                  fillOpacity={0.82}
                  stroke={theme.colors.primaryText}
                  strokeWidth={2}
                />
              </svg>
              <div
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 18,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  color: theme.colors.primaryText,
                }}
              >
                {formatDocumentaryNumber(item.value * p, { unit })}
              </div>
              <div
                style={{
                  fontFamily: theme.fonts.sans,
                  fontSize: 17,
                  color: theme.colors.mutedText,
                  textAlign: 'center',
                }}
              >
                {item.label}
              </div>
            </div>
          );
        })}
      </div>

      <DataProvenanceFooter source={source} isDemoData={isDemoData} />
    </div>
  );
};

export const ThemedTimeline: React.FC<{
  title: string;
  source: string;
  isDemoData?: boolean;
  events: readonly {
    year: string;
    label: string;
    detail: string;
    highlight?: boolean;
  }[];
  startFrame?: number;
}> = ({ title, source, isDemoData = false, events, startFrame = 10 }) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();
  const lineProgress = interpolate(frame, [startFrame, startFrame + 36], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: BRAND.easing.editorialSettle,
  });

  return (
    <div
      style={{
        padding: theme.spacing.panelPadding + 6,
        backgroundColor: theme.colors.surface,
        border: `${theme.strokes.panelBorderPx}px solid ${theme.colors.border}`,
        borderRadius: theme.spacing.cardRadius,
        width: '100%',
      }}
    >
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontSize: 34,
          fontWeight: theme.weights.display,
          color: theme.colors.primaryText,
          marginBottom: 32,
        }}
      >
        {title}
      </div>

      <div style={{ position: 'relative', paddingTop: 18 }}>
        <div
          style={{
            position: 'absolute',
            top: 28,
            left: 0,
            height: 4,
            width: `${(lineProgress * 100).toFixed(1)}%`,
            backgroundColor: theme.colors.goldAccent,
            borderRadius: 2,
          }}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${events.length}, 1fr)`,
            gap: 24,
            position: 'relative',
          }}
        >
          {events.map((ev, idx) => {
            const p = interpolate(
              frame,
              [startFrame + 8 + idx * 8, startFrame + 26 + idx * 8],
              [0, 1],
              {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: BRAND.easing.editorialSettle,
              }
            );
            return (
              <div
                key={`${ev.year}-${ev.label}`}
                style={{
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [16, 0]).toFixed(1)}px)`,
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    backgroundColor: ev.highlight
                      ? theme.colors.conflictAccent
                      : theme.colors.goldAccent,
                    border: `4px solid ${theme.colors.surface}`,
                    marginBottom: 16,
                  }}
                />
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 24,
                    fontWeight: 700,
                    color: ev.highlight
                      ? theme.colors.conflictAccent
                      : theme.colors.goldAccent,
                    marginBottom: 8,
                  }}
                >
                  {ev.year}
                </div>
                <div
                  style={{
                    fontFamily: theme.fonts.sans,
                    fontSize: 21,
                    fontWeight: 700,
                    color: theme.colors.primaryText,
                    marginBottom: 6,
                  }}
                >
                  {ev.label}
                </div>
                <div
                  style={{
                    fontFamily: theme.fonts.sans,
                    fontSize: 18,
                    lineHeight: 1.4,
                    color: theme.colors.mutedText,
                  }}
                >
                  {ev.detail}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <DataProvenanceFooter source={source} isDemoData={isDemoData} />
    </div>
  );
};

