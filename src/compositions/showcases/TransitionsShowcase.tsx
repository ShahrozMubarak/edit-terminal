import React from 'react';
import { AbsoluteFill } from 'remotion';
import { TransitionSeries } from '@remotion/transitions';
import {
  DOCUMENTARY_TRANSITIONS,
  getDocumentaryTiming,
} from '../../components/transitions/DocumentaryTransitions';
import { ChapterTitleCard } from '../../components/ui/DocumentaryTitles';
import { SourceCitation } from '../../components/ui/DocumentaryChrome';
import { BRAND } from '../../theme/brand';

export const TRANSITIONS_SHOWCASE_META = {
  id: 'TransitionsShowcase',
  fps: 30,
  width: 1920,
  height: 1080,
  // 5 scenes * 74 - 4 transitions * 18 = 370 - 72 = 298 -> make first scene 76 so total = 300 exact
  durationInFrames: 300,
} as const;

export const TRANSITION_SCENES = [
  { duration: 76, tag: '01 / FADE', title: 'Editorial Fade Transition', sub: 'Restrained cross-dissolve between geographic acts.', color: BRAND.colors.goldAccent },
  { duration: 74, tag: '02 / SLIDE', title: 'Directional Slide Push', sub: 'Continuous lateral push for regional map pivots.', color: BRAND.colors.goldAccent },
  { duration: 74, tag: '03 / WIPE', title: 'Documentary Wipe Reveal', sub: 'Clean geometric split for before/after comparisons.', color: BRAND.colors.conflictAccent },
  { duration: 74, tag: '04 / IRIS', title: 'Circular Iris Spotlight', sub: 'Radial focus transition onto key strategic hubs.', color: BRAND.colors.goldAccent },
  { duration: 74, tag: '05 / SLATE WIPE', title: 'GeoStudio Gold-Edge Slate', sub: 'Custom branded TransitionPresentation with gold leading bar.', color: BRAND.colors.goldAccent },
] as const;

const TransitionSlideCard: React.FC<{
  tag: string;
  title: string;
  sub: string;
  bg: string;
  accent: string;
}> = ({ tag, title, sub, bg, accent }) => (
  <AbsoluteFill
    style={{
      backgroundColor: bg,
      padding: `${BRAND.layout.safeY}px ${BRAND.layout.safeX}px`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <div style={{ borderLeft: `6px solid ${accent}`, paddingLeft: 12 }}>
      <ChapterTitleCard chapterNumber={tag} title={title} subtitle={sub} />
    </div>
    <SourceCitation text="GeoStudio Transitions · @remotion/transitions + documentarySlateWipe" />
  </AbsoluteFill>
);

export const TransitionsShowcase: React.FC = () => {
  const timing = getDocumentaryTiming(18, 'linear');

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={TRANSITION_SCENES[0].duration}>
          <TransitionSlideCard
            tag={TRANSITION_SCENES[0].tag}
            title={TRANSITION_SCENES[0].title}
            sub={TRANSITION_SCENES[0].sub}
            bg="#081423"
            accent={TRANSITION_SCENES[0].color}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={DOCUMENTARY_TRANSITIONS.fade()}
          timing={timing}
        />

        <TransitionSeries.Sequence durationInFrames={TRANSITION_SCENES[1].duration}>
          <TransitionSlideCard
            tag={TRANSITION_SCENES[1].tag}
            title={TRANSITION_SCENES[1].title}
            sub={TRANSITION_SCENES[1].sub}
            bg="#0E1D31"
            accent={TRANSITION_SCENES[1].color}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={DOCUMENTARY_TRANSITIONS.slideRight()}
          timing={timing}
        />

        <TransitionSeries.Sequence durationInFrames={TRANSITION_SCENES[2].duration}>
          <TransitionSlideCard
            tag={TRANSITION_SCENES[2].tag}
            title={TRANSITION_SCENES[2].title}
            sub={TRANSITION_SCENES[2].sub}
            bg="#151E2E"
            accent={TRANSITION_SCENES[2].color}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={DOCUMENTARY_TRANSITIONS.wipeLeft()}
          timing={timing}
        />

        <TransitionSeries.Sequence durationInFrames={TRANSITION_SCENES[3].duration}>
          <TransitionSlideCard
            tag={TRANSITION_SCENES[3].tag}
            title={TRANSITION_SCENES[3].title}
            sub={TRANSITION_SCENES[3].sub}
            bg="#0A192B"
            accent={TRANSITION_SCENES[3].color}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={DOCUMENTARY_TRANSITIONS.iris()}
          timing={timing}
        />

        <TransitionSeries.Sequence durationInFrames={TRANSITION_SCENES[4].duration}>
          <TransitionSlideCard
            tag={TRANSITION_SCENES[4].tag}
            title={TRANSITION_SCENES[4].title}
            sub={TRANSITION_SCENES[4].sub}
            bg="#101F33"
            accent={TRANSITION_SCENES[4].color}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
