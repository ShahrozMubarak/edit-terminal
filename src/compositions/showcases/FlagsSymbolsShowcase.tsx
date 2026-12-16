import React from 'react';
import { AbsoluteFill } from 'remotion';
import { AnimatedFlag, SupportedFlagCode } from '../../components/symbols/AnimatedFlag';
import { CountrySymbol } from '../../components/symbols/CountrySymbol';
import { SourceCitation } from '../../components/ui/DocumentaryChrome';
import { BRAND } from '../../theme/brand';

export const FLAGS_SYMBOLS_SHOWCASE_META = {
  id: 'FlagsSymbolsShowcase',
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 240,
} as const;

const SHOWCASE_FLAGS: Array<{
  code: SupportedFlagCode;
  name: string;
  accent: 'gold' | 'conflict';
}> = [
  { code: 'NL', name: 'Netherlands', accent: 'gold' },
  { code: 'EG', name: 'Egypt', accent: 'conflict' },
  { code: 'IN', name: 'India', accent: 'gold' },
  { code: 'SG', name: 'Singapore', accent: 'gold' },
  { code: 'ID', name: 'Indonesia', accent: 'gold' },
  { code: 'EU', name: 'European Union', accent: 'gold' },
];

export const FlagsSymbolsShowcase: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND.colors.background,
        padding: `${BRAND.layout.safeY}px ${BRAND.layout.safeX}px`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: BRAND.colors.goldAccent,
            textTransform: 'uppercase',
            marginBottom: 8,
          }}
        >
          COMPONENT SHOWCASE // FLAGS & COUNTRY SYMBOLS
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.displaySerif,
            fontSize: 48,
            fontWeight: 700,
            color: BRAND.colors.primaryText,
          }}
        >
          Deterministic SVG Waving Flags & Country Badges
        </div>
      </div>

      {/* Top Row: Waving Pole Flags */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 32,
        }}
      >
        {SHOWCASE_FLAGS.slice(0, 3).map((item) => (
          <div
            key={`flag-${item.code}`}
            style={{
              padding: '28px 32px',
              borderRadius: 8,
              backgroundColor: BRAND.colors.secondaryBackground,
              border: `1px solid ${BRAND.colors.borderSubtle}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <AnimatedFlag code={item.code} width={190} height={126} />
            <div>
              <div
                style={{
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 14,
                  color:
                    item.accent === 'conflict'
                      ? BRAND.colors.conflictAccent
                      : BRAND.colors.goldAccent,
                  marginBottom: 6,
                }}
              >
                ISO // {item.code}
              </div>
              <div
                style={{
                  fontFamily: BRAND.fonts.uiSans,
                  fontSize: 26,
                  fontWeight: 700,
                  color: BRAND.colors.primaryText,
                }}
              >
                {item.name}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Row: Circular Emblem Symbols */}
      <div
        style={{
          padding: '28px 40px',
          borderRadius: 8,
          backgroundColor: 'rgba(16, 31, 51, 0.72)',
          border: `1px solid ${BRAND.colors.borderSubtle}`,
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
        }}
      >
        {SHOWCASE_FLAGS.map((item, idx) => (
          <CountrySymbol
            key={`sym-${item.code}`}
            code={item.code}
            label={item.name}
            accent={item.accent}
            startFrame={idx * 6}
          />
        ))}
      </div>

      <SourceCitation text="GeoStudio Pure SVG Flag Engine · AnimatedFlag & CountrySymbol" />
    </AbsoluteFill>
  );
};
