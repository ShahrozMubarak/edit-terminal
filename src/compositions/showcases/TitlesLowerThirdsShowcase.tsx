import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  ChapterTitleCard,
  EditorialLowerThird,
  QuoteCallout,
  SourceCitationBadge,
} from '../../components/ui/DocumentaryTitles';
import { BRAND } from '../../theme/brand';

export const TITLES_LOWER_THIRDS_SHOWCASE_META = {
  id: 'TitlesLowerThirdsShowcase',
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 300,
} as const;

export const TitlesLowerThirdsShowcase: React.FC = () => {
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
      <div style={{ display: 'flex', gap: 36, alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <ChapterTitleCard
            chapterNumber="CHAPTER 02 // MARITIME CHOKEPOINTS"
            title="Corridors of Global Commerce"
            subtitle="Editorial serif display headlines paired with restrained gold rule reveals and structured metadata."
            startFrame={6}
          />
        </div>

        <div style={{ flex: 1 }}>
          <QuoteCallout
            quote="Whoever controls the narrow maritime passages commands the tempo of intercontinental trade."
            attribution="GeoStudio Editorial Brief"
            sourceNote="Typography Template · Georgia + Inter + Mono"
            startFrame={42}
          />
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 32,
        }}
      >
        <div style={{ display: 'flex', gap: 28 }}>
          <EditorialLowerThird
            roleTag="STRATEGIC CORRIDOR"
            name="Suez Maritime Authority"
            affiliation="Red Sea – Mediterranean Transit Zone"
            accent="gold"
            startFrame={78}
          />
          <EditorialLowerThird
            roleTag="CHOKEPOINT ALERT"
            name="Bab el-Mandeb Strait"
            affiliation="Southern Red Sea Bottleneck"
            accent="conflict"
            startFrame={96}
          />
        </div>

        <SourceCitationBadge label="GeoStudio Editorial Identity · #081423 / #101F33 / #E5B75B" />
      </div>
    </AbsoluteFill>
  );
};
