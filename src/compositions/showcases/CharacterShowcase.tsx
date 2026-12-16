import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import {
  CharacterPose,
  CharacterProp,
  CharacterRole,
  DocumentaryCharacter,
  DocumentaryExpression,
} from '../../components/characters/DocumentaryCharacter';
import { SourceCitation } from '../../components/ui/DocumentaryChrome';
import { BRAND } from '../../theme/brand';

export const CHARACTER_SHOWCASE_META = {
  id: 'CharacterShowcase',
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 300,
} as const;

interface ShowcaseCast {
  role: CharacterRole;
  title: string;
  expression: DocumentaryExpression;
  pose: CharacterPose;
  prop: CharacterProp;
  glasses?: boolean;
}

export const CharacterShowcase: React.FC = () => {
  const frame = useCurrentFrame();

  const walkX = interpolate(frame, [0, 300], [-60, 60], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cast: ShowcaseCast[] = [
    {
      role: 'analyst',
      title: 'Analyst · Explaining',
      expression: 'speaking',
      pose: 'explaining',
      prop: 'dossier',
      glasses: true,
    },
    {
      role: 'diplomat',
      title: 'Diplomat · Pointing',
      expression: 'analytical',
      pose: 'pointing',
      prop: 'pointer',
    },
    {
      role: 'historian',
      title: 'Historian · Concerned',
      expression: 'concerned',
      pose: 'idle',
      prop: 'dossier',
      glasses: true,
    },
    {
      role: 'general',
      title: 'General · Walking',
      expression: 'speaking',
      pose: 'walking',
      prop: 'megaphone',
    },
  ];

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
          COMPONENT SHOWCASE // MODULAR 2D CUTOUT RIGS
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.displaySerif,
            fontSize: 48,
            fontWeight: 700,
            color: BRAND.colors.primaryText,
          }}
        >
          Documentary Characters, Expressions & Motion Cycles
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 28,
          alignItems: 'end',
        }}
      >
        {cast.map((member, idx) => (
          <div
            key={member.role}
            style={{
              padding: '28px 18px 20px 18px',
              borderRadius: 10,
              backgroundColor: BRAND.colors.secondaryBackground,
              border: `1px solid ${BRAND.colors.borderSubtle}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                transform:
                  member.pose === 'walking' ? `translateX(${walkX}px)` : undefined,
              }}
            >
              <DocumentaryCharacter
                role={member.role}
                expression={member.expression}
                pose={member.pose}
                prop={member.prop}
                glasses={member.glasses}
                scale={0.95}
                startFrame={idx * 8}
              />
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: BRAND.fonts.mono,
                fontSize: 14,
                fontWeight: 600,
                color: BRAND.colors.goldAccent,
                textAlign: 'center',
              }}
            >
              {member.title}
            </div>
          </div>
        ))}
      </div>

      <SourceCitation text="GeoStudio Original SVG Cutout Rig · DocumentaryCharacter" />
    </AbsoluteFill>
  );
};
