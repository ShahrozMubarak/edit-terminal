import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from '@remotion/transitions';
import { linearTiming, springTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { iris } from '@remotion/transitions/iris';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { BRAND } from '../../theme/brand';

export type DocumentarySlateWipeProps = {
  accentColor?: string;
  slateColor?: string;
};

const SlateWipePresentation: React.FC<
  TransitionPresentationComponentProps<DocumentarySlateWipeProps>
> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const accentColor = passedProps.accentColor ?? BRAND.colors.goldAccent;
  const eased = Easing.inOut(Easing.cubic)(presentationProgress);

  if (presentationDirection === 'exiting') {
    const shift = interpolate(eased, [0, 1], [0, -120]);
    const dim = interpolate(eased, [0, 1], [1, 0.35]);
    return (
      <AbsoluteFill
        style={{
          transform: `translateX(${shift}px)`,
          opacity: dim,
        }}
      >
        {children}
      </AbsoluteFill>
    );
  }

  const clipPct = interpolate(eased, [0, 1], [100, 0]);
  const barLeftPct = clipPct;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath: `inset(0 0 0 ${clipPct}%)`,
        }}
      >
        {children}
      </AbsoluteFill>
      {eased > 0.01 && eased < 0.99 ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${barLeftPct}%`,
            width: 8,
            transform: 'translateX(-50%)',
            backgroundColor: accentColor,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Custom editorial slate wipe transition with a crisp gold leading edge.
 */
export const documentarySlateWipe = (
  props: DocumentarySlateWipeProps = {}
): TransitionPresentation<DocumentarySlateWipeProps> => ({
  component: SlateWipePresentation,
  props,
});

const MatchZoomPresentation: React.FC<
  TransitionPresentationComponentProps<Record<string, never>>
> = ({ children, presentationDirection, presentationProgress }) => {
  const eased = Easing.inOut(Easing.cubic)(presentationProgress);
  if (presentationDirection === 'exiting') {
    const scale = interpolate(eased, [0, 1], [1, 1.14]);
    const opacity = interpolate(eased, [0, 1], [1, 0]);
    return (
      <AbsoluteFill style={{ transform: `scale(${scale.toFixed(4)})`, opacity }}>
        {children}
      </AbsoluteFill>
    );
  }
  const scale = interpolate(eased, [0, 1], [0.92, 1]);
  const opacity = interpolate(eased, [0, 1], [0, 1]);
  return (
    <AbsoluteFill style={{ transform: `scale(${scale.toFixed(4)})`, opacity }}>
      {children}
    </AbsoluteFill>
  );
};

const PaperRevealPresentation: React.FC<
  TransitionPresentationComponentProps<{ paperColor?: string }>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const eased = Easing.inOut(Easing.cubic)(presentationProgress);
  const paperColor = passedProps.paperColor ?? '#EFE6D5';
  if (presentationDirection === 'exiting') {
    return (
      <AbsoluteFill style={{ opacity: interpolate(eased, [0, 0.7], [1, 0.2], { extrapolateRight: 'clamp' }) }}>
        {children}
      </AbsoluteFill>
    );
  }
  const clipTop = interpolate(eased, [0, 1], [100, 0]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${clipTop.toFixed(2)}% 0 0 0)` }}>
        {children}
      </AbsoluteFill>
      {eased > 0.02 && eased < 0.98 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: `${clipTop.toFixed(2)}%`,
            height: 10,
            transform: 'translateY(-50%)',
            backgroundColor: paperColor,
            boxShadow: '0 4px 16px rgba(8, 20, 35, 0.45)',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const documentaryMatchZoom = (): TransitionPresentation<
  Record<string, never>
> => ({
  component: MatchZoomPresentation,
  props: {},
});

export const documentaryPaperReveal = (
  paperColor?: string
): TransitionPresentation<{ paperColor?: string }> => ({
  component: PaperRevealPresentation,
  props: { paperColor },
});

export const DOCUMENTARY_TRANSITIONS = {
  fade: () => fade(),
  slideRight: () => slide({ direction: 'from-right' }),
  slideBottom: () => slide({ direction: 'from-bottom' }),
  wipeLeft: () => wipe({ direction: 'from-right' }),
  iris: (width = 1920, height = 1080) => iris({ width, height }),
  slateWipe: (accentColor?: string) => documentarySlateWipe({ accentColor }),
  matchZoom: () => documentaryMatchZoom(),
  paperReveal: (paperColor?: string) => documentaryPaperReveal(paperColor),
};

export function getDocumentaryTiming(
  durationInFrames = 18,
  mode: 'linear' | 'spring' = 'linear'
) {
  if (mode === 'spring') {
    return springTiming({
      config: { damping: 200, stiffness: 120, mass: 1 },
      durationInFrames,
    });
  }
  return linearTiming({ durationInFrames });
}
