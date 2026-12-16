import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { GraphicsSceneSpec } from '../../graphics/graphicsSchema';
import { useGeoStudioTheme } from '../../theme/ThemeProvider';
import {
  AreaScaleComparison,
  ThemedBarChart,
  ThemedStatCard,
  ThemedTimeline,
} from './DataGraphics';
import {
  CaptionTrackOverlay,
  ClosingTitle,
  KeywordEmphasis,
  MaskedTitle,
  ThemeChapterTitle,
  ThemeLowerThird,
  WordReveal,
} from './TypographyPresets';

export interface GraphicsSceneProps {
  spec: GraphicsSceneSpec;
  citation?: string;
}

export const GraphicsScene: React.FC<GraphicsSceneProps> = ({
  spec,
  citation,
}) => {
  const theme = useGeoStudioTheme();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.background,
        padding: `${theme.spacing.safeY}px ${theme.spacing.safeX}px ${spec.captions?.length ? 116 : theme.spacing.safeY}px ${theme.spacing.safeX}px`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {spec.mode === 'title-showcase' ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 28,
          }}
        >
          <MaskedTitle
            kicker={spec.kicker}
            text={spec.headline}
            startFrame={4}
          />
          {spec.subtitle ? (
            spec.keywords.length > 0 ? (
              <KeywordEmphasis
                text={spec.subtitle}
                keywords={spec.keywords}
                startFrame={18}
              />
            ) : (
              <WordReveal text={spec.subtitle} startFrame={14} />
            )
          ) : null}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 32,
            }}
          >
            {spec.chapterNumber ? (
              <ThemeChapterTitle
                chapterNumber={spec.chapterNumber}
                title={spec.headline}
                subtitle="Unified theme tokens drive typography, surfaces, and borders."
                startFrame={20}
              />
            ) : null}
            {spec.lowerThird ? (
              <ThemeLowerThird
                roleTag={spec.lowerThird.roleTag}
                name={spec.lowerThird.name}
                affiliation={spec.lowerThird.affiliation}
                accent={spec.lowerThird.accent}
                startFrame={28}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      {spec.mode === 'data-comparison' ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <MaskedTitle kicker={spec.kicker} text={spec.headline} startFrame={2} />
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: spec.stat ? '0.9fr 1.3fr 1.1fr' : '1.2fr 1fr',
              gap: 24,
              alignItems: 'stretch',
            }}
          >
            {spec.stat ? (
              <ThemedStatCard
                label={spec.stat.label}
                value={spec.stat.value}
                unit={spec.stat.unit}
                decimals={spec.stat.decimals}
                source={spec.stat.source}
                isDemoData={spec.stat.isDemoData}
              />
            ) : null}
            {spec.bars ? (
              <ThemedBarChart
                title={spec.bars.title}
                unit={spec.bars.unit}
                source={spec.bars.source}
                isDemoData={spec.bars.isDemoData}
                items={spec.bars.items}
              />
            ) : null}
            {spec.areaComparison ? (
              <AreaScaleComparison
                title={spec.areaComparison.title}
                unit={spec.areaComparison.unit}
                source={spec.areaComparison.source}
                isDemoData={spec.areaComparison.isDemoData}
                items={spec.areaComparison.items}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      {spec.mode === 'timeline-editorial' ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <MaskedTitle kicker={spec.kicker} text={spec.headline} startFrame={2} />
          {spec.subtitle ? <WordReveal text={spec.subtitle} startFrame={12} /> : null}
          {spec.timeline ? (
            <ThemedTimeline
              title={spec.timeline.title}
              source={spec.timeline.source}
              isDemoData={spec.timeline.isDemoData}
              events={spec.timeline.events}
              startFrame={18}
            />
          ) : null}
        </div>
      ) : null}

      {spec.mode === 'closing-slate' && spec.closingCredits ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ClosingTitle
            heading={spec.closingCredits.heading}
            lines={spec.closingCredits.lines}
            nextChapterHint={spec.closingCredits.nextChapterHint}
          />
        </div>
      ) : null}

      {/* Top-right theme & citation indicator */}
      <div
        style={{
          position: 'absolute',
          top: 26,
          right: theme.spacing.safeX,
          padding: '6px 14px',
          borderRadius: 4,
          backgroundColor: theme.colors.citationBg,
          border: `1px solid ${theme.colors.border}`,
          fontFamily: theme.fonts.mono,
          fontSize: theme.typeScale.citationPx,
          color: theme.colors.citationText,
        }}
      >
        {citation ?? theme.name}
      </div>

      {spec.captions && spec.captions.length > 0 ? (
        <CaptionTrackOverlay cues={spec.captions} />
      ) : null}
    </AbsoluteFill>
  );
};

