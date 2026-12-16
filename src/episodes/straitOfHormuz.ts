import { EpisodeManifest, EpisodeManifestSchema } from '../schemas/episode';
import { BRAND } from '../theme/brand';

// Verified Gulf shipping trunk from Persian Gulf -> Strait of Hormuz -> Gulf of Oman -> Arabian Sea
const GULF_MAIN_CORRIDOR: [number, number][] = [
  [49.8, 28.4], // Northern Persian Gulf
  [52.1, 26.7], // Central Persian Gulf (off Qatar/Iran)
  [54.6, 26.2], // Western Hormuz approach
  [56.35, 26.55], // Strait of Hormuz Narrows
  [57.8, 25.3], // Gulf of Oman
  [61.5, 23.8], // Arabian Sea
  [68.0, 20.8], // Toward Asian markets
];

const QATAR_LNG_CORRIDOR: [number, number][] = [
  [51.55, 25.92], // Ras Laffan LNG Terminal
  [53.8, 26.2],
  [56.35, 26.48], // Strait of Hormuz
  [58.5, 24.8], // Gulf of Oman
  [65.5, 21.6], // Arabian Sea
];

// Saudi Arabia East-West Pipeline (Petroline): Abqaiq -> Riyadh region -> Yanbu (Red Sea)
const EAST_WEST_PIPELINE: [number, number][] = [
  [49.65, 25.93], // Abqaiq
  [46.7, 24.6],
  [42.4, 24.1],
  [38.06, 24.09], // Yanbu Red Sea Terminal
];

// UAE Habshan–Fujairah Pipeline (ADCOP): Habshan -> Fujairah (Gulf of Oman)
const FUJAIRAH_PIPELINE: [number, number][] = [
  [53.6, 23.85], // Habshan onshore field
  [55.1, 24.6],
  [56.33, 25.12], // Fujairah export terminal
];

export const STRAIT_OF_HORMUZ_MANIFEST: EpisodeManifest =
  EpisodeManifestSchema.parse({
    episodeId: 'strait-of-hormuz-pilot-01',
    title: 'The Strait of Hormuz: Energy’s Narrowest Gate',
    fps: 30,
    width: 1920,
    height: 1080,
    musicTrackPath: 'audio/hormuz/music-bed.m4a',
    scenes: [
      {
        id: '01-hook-world-zoom',
        startSeconds: 0,
        durationSeconds: 10.5,
        durationInFrames: 315,
        narration:
          'Every day, nearly twenty million barrels of oil—roughly 20% of global petroleum consumption—squeeze through a single maritime bottleneck.',
        sceneType: 'world-zoom',
        geo: {
          projection: 'world-equirectangular',
          terrainAssetPath: 'maps/world-relief.jpg',
          highlights: [
            { isoId: '364', color: BRAND.colors.conflictAccent, startFrame: 95, borderDrawFrames: 32, fillOpacity: 0.36 },
            { isoId: '512', color: BRAND.colors.goldAccent, startFrame: 115, borderDrawFrames: 28, fillOpacity: 0.32 },
            { isoId: '682', color: BRAND.colors.goldAccent, startFrame: 130, borderDrawFrames: 32, fillOpacity: 0.25 },
            { isoId: '784', color: BRAND.colors.goldAccent, startFrame: 145, borderDrawFrames: 24, fillOpacity: 0.35 },
          ],
          routes: [
            {
              id: 'global-oil-flow',
              coordinates: GULF_MAIN_CORRIDOR,
              color: BRAND.colors.goldAccent,
              startFrame: 130,
              drawFrames: 135,
              strokeWidth: 3.4,
              arrowCount: 3,
              showLeadMarker: true,
            },
          ],
          vessels: [],
          infrastructure: [],
          locations: [
            {
              id: 'hormuz-hook',
              label: 'Strait of Hormuz',
              coordinates: [56.35, 26.55],
              variant: 'chokepoint',
              role: 'chokepoint',
              priority: 10,
              preferredDirection: 'NE',
              startFrame: 155,
            },
          ],
          labelZoomRef: 2.8,
        },
        camera: {
          keyframes: [
            { frame: 0, lonLat: [20, 18], zoom: 1.05 },
            { frame: 185, lonLat: [54, 25], zoom: 3.35 },
            { frame: 314, lonLat: [56, 26], zoom: 3.85 },
          ],
        },
        animation: { parallaxFactor: 0.16, subtitleStartFrame: 8 },
        assets: ['natural-earth-world-relief-50m', 'natural-earth-countries-50m', 'hormuz-narration-en'],
        overlays: {
          kicker: 'GEOSTUDIO // ENERGY CHOKEPOINTS',
          title: 'The Strait of Hormuz',
          subtitle: 'Why a 21-mile maritime passage shapes global oil and LNG supply.',
          lowerThirdTag: 'GLOBAL PETROLEUM TRANSIT',
          lowerThirdTitle: '~20 Million Barrels / Day (~20% Global Demand)',
          accent: 'gold',
          citation: 'Source: U.S. Energy Information Administration (EIA) · Natural Earth',
        },
        audio: {
          narrationPath: 'audio/hormuz/vo-01.m4a',
          narrationDelayFrames: 10,
          sfxPath: 'audio/hormuz/sfx-swell.m4a',
          sfxDelayFrames: 0,
        },
        sources: ['U.S. Energy Information Administration (EIA)', 'Natural Earth 1:50m'],
        transitionOut: { type: 'slateWipe', durationInFrames: 15 },
      },
      {
        id: '02-geography-narrowest',
        startSeconds: 10.0,
        durationSeconds: 11.0,
        durationInFrames: 330,
        narration:
          'At its narrowest point, the Strait of Hormuz measures 21 nautical miles (39 km) wide—with shipping lanes just 2 nautical miles across in each direction.',
        sceneType: 'regional-corridor',
        geo: {
          projection: 'hormuz-regional',
          terrainAssetPath: 'maps/hormuz-relief.jpg',
          showShippingLanes: true,
          showNarrowestCallout: true,
          highlights: [
            { isoId: '364', color: BRAND.colors.conflictAccent, startFrame: 20, borderDrawFrames: 36, fillOpacity: 0.24, hatched: true },
            { isoId: '512', color: BRAND.colors.goldAccent, startFrame: 35, borderDrawFrames: 32, fillOpacity: 0.28 },
            { isoId: '784', color: BRAND.colors.goldAccent, startFrame: 48, borderDrawFrames: 28, fillOpacity: 0.24 },
          ],
          routes: [
            {
              id: 'tss-corridor',
              coordinates: GULF_MAIN_CORRIDOR,
              color: BRAND.colors.goldAccent,
              startFrame: 40,
              drawFrames: 140,
              strokeWidth: 2.8,
              arrowCount: 3,
              showLeadMarker: false,
            },
          ],
          vessels: [],
          infrastructure: [],
          locations: [
            {
              id: 'bandar-abbas',
              label: 'Bandar Abbas (Iran)',
              coordinates: [56.27, 27.18],
              variant: 'port',
              role: 'chokepoint',
              priority: 9,
              preferredDirection: 'NW',
              startFrame: 50,
            },
            {
              id: 'musandam',
              label: 'Musandam (Oman)',
              coordinates: [56.25, 26.18],
              variant: 'strategic',
              role: 'hub',
              priority: 10,
              preferredDirection: 'SW',
              startFrame: 72,
            },
            {
              id: 'gulf-oman',
              label: 'Gulf of Oman',
              coordinates: [58.9, 24.4],
              variant: 'strategic',
              role: 'city',
              priority: 6,
              preferredDirection: 'SE',
              startFrame: 115,
            },
          ],
          labelZoomRef: 2.6,
        },
        camera: {
          keyframes: [
            { frame: 0, lonLat: [55.2, 26.1], zoom: 1.85 },
            { frame: 130, lonLat: [56.3, 26.45], zoom: 2.85 },
            { frame: 329, lonLat: [56.45, 26.35], zoom: 2.95 },
          ],
          shake: { startFrame: 80, durationFrames: 18, intensity: 2.4, mode: 'subtle' },
        },
        animation: { parallaxFactor: 0.14, subtitleStartFrame: 8 },
        assets: ['natural-earth-hormuz-relief-50m', 'natural-earth-countries-10m', 'hormuz-sfx-cues'],
        overlays: {
          title: '21 Nautical Miles Wide · Dual 2-nmi Lanes',
          lowerThirdTag: 'TRAFFIC SEPARATION SCHEME',
          lowerThirdTitle: '2-nmi Inbound & Outbound Lanes · 2-nmi Buffer Zone',
          metricLabel: 'NARROWEST WIDTH',
          metricValue: '21 nmi / 39 km',
          accent: 'conflict',
          citation: 'Source: EIA Strait of Hormuz Chokepoint Brief · Natural Earth 1:10m',
        },
        audio: {
          narrationPath: 'audio/hormuz/vo-02.m4a',
          narrationDelayFrames: 10,
          sfxPath: 'audio/hormuz/sfx-ping.m4a',
          sfxDelayFrames: 6,
        },
        sources: ['U.S. EIA', 'Natural Earth 1:10m'],
        transitionOut: { type: 'fade', durationInFrames: 15 },
      },
      {
        id: '03-infrastructure-tankers',
        startSeconds: 20.5,
        durationSeconds: 11.5,
        durationInFrames: 345,
        narration:
          'Connecting the Persian Gulf to open ocean, tankers also carry roughly one-fifth of the world’s liquefied natural gas past Iranian and Omani shores.',
        sceneType: 'maritime-infrastructure',
        geo: {
          projection: 'hormuz-regional',
          terrainAssetPath: 'maps/hormuz-relief.jpg',
          highlights: [
            { isoId: '634', color: BRAND.colors.goldAccent, startFrame: 18, borderDrawFrames: 24, fillOpacity: 0.45 },
            { isoId: '682', color: BRAND.colors.goldAccent, startFrame: 28, borderDrawFrames: 28, fillOpacity: 0.24 },
            { isoId: '364', color: BRAND.colors.conflictAccent, startFrame: 42, borderDrawFrames: 30, fillOpacity: 0.22 },
          ],
          routes: [
            {
              id: 'crude-lane',
              coordinates: GULF_MAIN_CORRIDOR,
              color: BRAND.colors.conflictAccent,
              startFrame: 15,
              drawFrames: 150,
              strokeWidth: 3.0,
              arrowCount: 4,
            },
            {
              id: 'lng-lane',
              coordinates: QATAR_LNG_CORRIDOR,
              color: BRAND.colors.goldAccent,
              startFrame: 35,
              drawFrames: 150,
              strokeWidth: 2.8,
              dashed: true,
              arrowCount: 3,
            },
          ],
          vessels: [
            { id: 'tanker-1', kind: 'tanker', routeCoordinates: GULF_MAIN_CORRIDOR, startFrame: 40, travelFrames: 270, scale: 1.1 },
            { id: 'tanker-2', kind: 'tanker', routeCoordinates: GULF_MAIN_CORRIDOR, startFrame: 120, travelFrames: 220, scale: 1.0 },
            { id: 'lng-1', kind: 'lng', routeCoordinates: QATAR_LNG_CORRIDOR, startFrame: 65, travelFrames: 250, scale: 1.1 },
          ],
          infrastructure: [
            { id: 'ras-tanura', label: 'Ras Tanura', kind: 'terminal', coordinates: [50.15, 26.64], startFrame: 30, accent: 'gold' },
            { id: 'ras-laffan', label: 'Ras Laffan LNG', kind: 'lng', coordinates: [51.55, 25.92], startFrame: 50, accent: 'gold' },
            { id: 'kharg', label: 'Kharg Island', kind: 'rig', coordinates: [50.32, 29.24], startFrame: 70, accent: 'conflict' },
            { id: 'fujairah-port', label: 'Fujairah Port', kind: 'terminal', coordinates: [56.36, 25.14], startFrame: 95, accent: 'gold' },
          ],
          locations: [
            { id: 'loc-ras-tanura', label: 'Ras Tanura (Oil)', coordinates: [50.15, 26.64], variant: 'port', role: 'hub', priority: 8, preferredDirection: 'SW', startFrame: 35 },
            { id: 'loc-ras-laffan', label: 'Ras Laffan (LNG)', coordinates: [51.55, 25.92], variant: 'port', role: 'hub', priority: 9, preferredDirection: 'S', startFrame: 55 },
            { id: 'loc-kharg', label: 'Kharg Island', coordinates: [50.32, 29.24], variant: 'chokepoint', role: 'chokepoint', priority: 8, preferredDirection: 'NE', startFrame: 75 },
            { id: 'loc-fujairah', label: 'Fujairah Terminal', coordinates: [56.36, 25.14], variant: 'port', role: 'hub', priority: 9, preferredDirection: 'SE', startFrame: 100 },
          ],
          labelZoomRef: 1.85,
        },
        camera: {
          keyframes: [
            { frame: 0, lonLat: [52.8, 26.4], zoom: 1.75 },
            { frame: 200, lonLat: [54.6, 25.8], zoom: 1.92 },
            { frame: 344, lonLat: [55.4, 25.5], zoom: 2.0 },
          ],
        },
        animation: { parallaxFactor: 0.14, subtitleStartFrame: 8 },
        assets: ['natural-earth-hormuz-relief-50m', 'natural-earth-countries-10m', 'hormuz-sfx-cues'],
        overlays: {
          title: 'Energy Corridors: Crude Tankers & Qatar LNG',
          lowerThirdTag: 'PERSIAN GULF INFRASTRUCTURE',
          lowerThirdTitle: 'Crude Terminals & ~20% of Global LNG Supply',
          metricLabel: 'GLOBAL LNG SHARE',
          metricValue: '~20%',
          accent: 'gold',
          citation: 'Source: U.S. EIA World Oil Transit Chokepoints · Natural Earth 1:10m',
        },
        audio: {
          narrationPath: 'audio/hormuz/vo-03.m4a',
          narrationDelayFrames: 10,
          sfxPath: 'audio/hormuz/sfx-ping.m4a',
          sfxDelayFrames: 6,
        },
        sources: ['U.S. EIA'],
        transitionOut: { type: 'slideRight', durationInFrames: 15 },
      },
      {
        id: '04-global-dependency-stats',
        startSeconds: 31.5,
        durationSeconds: 11.0,
        durationInFrames: 330,
        narration:
          'Roughly 84% of crude passing here flows to Asian economies—led by China, India, Japan, and South Korea.',
        sceneType: 'data-briefing',
        dataBriefing: {
          kpis: [
            { label: 'DAILY PETROLEUM FLOW', value: 20, unit: 'M b/d', subtitle: '~20% global liquids consumption', accent: 'gold' },
            { label: 'ASIA MARKET SHARE', value: 84, unit: '%', subtitle: '2024 EIA crude & condensate share', accent: 'conflict' },
            { label: 'GLOBAL LNG SHARE', value: 20, unit: '%', subtitle: 'Primarily Qatari exports', accent: 'gold' },
          ],
          barTitle: 'Hormuz Crude & Condensate Destination Share (2024)',
          barUnit: '%',
          bars: [
            { label: 'Asian Markets (China, India, Japan, S. Korea & others)', value: 84, highlight: true },
            { label: 'Rest of World (Europe, Americas & others)', value: 16 },
          ],
          flags: [
            { code: 'CN', label: 'China' },
            { code: 'IN', label: 'India' },
            { code: 'JP', label: 'Japan' },
            { code: 'KR', label: 'South Korea' },
          ],
        },
        animation: { parallaxFactor: 0.1, subtitleStartFrame: 8 },
        assets: ['hormuz-narration-en'],
        overlays: {
          kicker: 'GLOBAL TRADE EXPOSURE // 2024 DATA',
          title: 'Asia’s Reliance on Hormuz Energy Flows',
          citation: 'Source: U.S. Energy Information Administration (EIA), 2024 Flows',
          accent: 'gold',
        },
        audio: {
          narrationPath: 'audio/hormuz/vo-04.m4a',
          narrationDelayFrames: 10,
        },
        sources: ['U.S. EIA (2024 crude & condensate estimates)'],
        transitionOut: { type: 'wipeLeft', durationInFrames: 15 },
      },
      {
        id: '05-bypass-pipelines',
        startSeconds: 42.0,
        durationSeconds: 10.0,
        durationInFrames: 300,
        narration:
          'Because disruption threatens global supply, Saudi Arabia’s East-West pipeline and the UAE’s Fujairah terminal bypass the strait—yet capacity remains limited.',
        sceneType: 'bypass-pipelines',
        geo: {
          projection: 'hormuz-regional',
          terrainAssetPath: 'maps/hormuz-relief.jpg',
          highlights: [
            { isoId: '682', color: BRAND.colors.goldAccent, startFrame: 15, borderDrawFrames: 28, fillOpacity: 0.3 },
            { isoId: '784', color: BRAND.colors.goldAccent, startFrame: 35, borderDrawFrames: 24, fillOpacity: 0.36 },
            { isoId: '364', color: BRAND.colors.conflictAccent, startFrame: 25, borderDrawFrames: 28, fillOpacity: 0.2 },
          ],
          routes: [
            {
              id: 'east-west-petroline',
              coordinates: EAST_WEST_PIPELINE,
              color: BRAND.colors.goldAccent,
              startFrame: 25,
              drawFrames: 110,
              strokeWidth: 3.6,
              arrowCount: 3,
              showLeadMarker: true,
            },
            {
              id: 'adcop-fujairah',
              coordinates: FUJAIRAH_PIPELINE,
              color: BRAND.colors.goldAccent,
              startFrame: 85,
              drawFrames: 75,
              strokeWidth: 3.4,
              arrowCount: 2,
              showLeadMarker: true,
            },
            {
              id: 'strait-risk-route',
              coordinates: GULF_MAIN_CORRIDOR,
              color: BRAND.colors.conflictAccent,
              startFrame: 10,
              drawFrames: 90,
              strokeWidth: 2.2,
              dashed: true,
              arrowCount: 2,
            },
          ],
          vessels: [],
          infrastructure: [
            { id: 'abqaiq', label: 'Abqaiq', kind: 'pipeline', coordinates: [49.65, 25.93], startFrame: 22, accent: 'gold' },
            { id: 'yanbu', label: 'Yanbu', kind: 'terminal', coordinates: [38.06, 24.09], startFrame: 120, accent: 'gold' },
            { id: 'habshan', label: 'Habshan', kind: 'pipeline', coordinates: [53.6, 23.85], startFrame: 82, accent: 'gold' },
            { id: 'fujairah-bypass', label: 'Fujairah', kind: 'terminal', coordinates: [56.33, 25.12], startFrame: 145, accent: 'gold' },
          ],
          locations: [
            { id: 'loc-abqaiq', label: 'Abqaiq Processing', coordinates: [49.65, 25.93], variant: 'strategic', role: 'hub', priority: 8, preferredDirection: 'N', startFrame: 25 },
            { id: 'loc-yanbu', label: 'Yanbu (Red Sea)', coordinates: [38.06, 24.09], variant: 'port', role: 'hub', priority: 10, preferredDirection: 'W', startFrame: 125 },
            { id: 'loc-fujairah-bp', label: 'Fujairah (Gulf of Oman)', coordinates: [56.33, 25.12], variant: 'port', role: 'hub', priority: 10, preferredDirection: 'SE', startFrame: 148 },
          ],
          labelZoomRef: 1.35,
        },
        camera: {
          keyframes: [
            { frame: 0, lonLat: [49.5, 24.8], zoom: 1.25 },
            { frame: 180, lonLat: [48.2, 24.5], zoom: 1.42 },
            { frame: 299, lonLat: [48.8, 24.6], zoom: 1.45 },
          ],
        },
        animation: { parallaxFactor: 0.14, subtitleStartFrame: 8 },
        assets: ['natural-earth-hormuz-relief-50m', 'natural-earth-countries-10m', 'hormuz-sfx-cues'],
        overlays: {
          title: 'Overland Bypass Infrastructure',
          lowerThirdTag: 'ALTERNATIVE CORRIDORS',
          lowerThirdTitle: 'Saudi East–West Petroline & UAE Habshan–Fujairah Pipeline',
          accent: 'gold',
          citation: 'Source: U.S. EIA Bypass Pipeline Reports · Natural Earth 1:10m',
        },
        audio: {
          narrationPath: 'audio/hormuz/vo-05.m4a',
          narrationDelayFrames: 10,
          sfxPath: 'audio/hormuz/sfx-ping.m4a',
          sfxDelayFrames: 6,
        },
        sources: ['U.S. EIA'],
        transitionOut: { type: 'fade', durationInFrames: 15 },
      },
      {
        id: '06-analyst-conclusion',
        startSeconds: 51.5,
        durationSeconds: 8.5,
        durationInFrames: 255,
        narration:
          'Until alternatives match its scale, the Strait of Hormuz remains energy’s most critical maritime chokepoint.',
        sceneType: 'analyst-outro',
        character: {
          role: 'analyst',
          expression: 'speaking',
          pose: 'explaining',
          prop: 'dossier',
          glasses: true,
        },
        animation: { parallaxFactor: 0.1, subtitleStartFrame: 8 },
        assets: ['natural-earth-hormuz-relief-50m', 'geostudio-analyst-character-svg', 'hormuz-narration-en'],
        overlays: {
          kicker: 'STRATEGIC TAKEAWAY',
          title: 'Energy’s Most Critical Maritime Chokepoint',
          subtitle:
            '20M b/d petroleum · 20% global LNG · 84% bound for Asia · limited pipeline bypass.',
          citation: 'Sources: U.S. Energy Information Administration (EIA) & Natural Earth',
          accent: 'gold',
        },
        audio: {
          narrationPath: 'audio/hormuz/vo-06.m4a',
          narrationDelayFrames: 10,
          sfxPath: 'audio/hormuz/sfx-swell.m4a',
          sfxDelayFrames: 0,
        },
        sources: ['U.S. EIA', 'Natural Earth'],
      },
    ],
  });
