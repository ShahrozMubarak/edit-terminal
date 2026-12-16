import { Easing } from 'remotion';

export const BRAND = {
  colors: {
    background: '#081423',
    secondaryBackground: '#101F33',
    land: '#34495E',
    primaryText: '#F1F5F9',
    goldAccent: '#E5B75B',
    conflictAccent: '#C85C5C',
    mutedText: '#94A3B8',
    borderSubtle: 'rgba(241, 245, 249, 0.14)',
    landStroke: '#1D2D3E',
    graticule: 'rgba(241, 245, 249, 0.06)',
  },
  fonts: {
    displaySerif: "Georgia, 'Times New Roman', Times, serif",
    uiSans:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
  layout: {
    width: 1920,
    height: 1080,
    safeX: 80,
    safeY: 64,
  },
  easing: {
    editorialSettle: Easing.bezier(0.22, 1, 0.36, 1),
    cameraGlide: Easing.inOut(Easing.cubic),
    routeDraw: Easing.inOut(Easing.quad),
  },
} as const;

export const DEMO_VIDEO = {
  id: 'GeoStudioDemo',
  fps: 30,
  width: 1920,
  height: 1080,
  scenes: {
    overviewFrames: 165,
    corridorFrames: 195,
    briefingFrames: 120,
    transitionFrames: 15,
  },
  totalFrames: 450,
} as const;
