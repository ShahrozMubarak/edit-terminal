import React from 'react';
import {TransitionSeries} from '@remotion/transitions';
import type {TransitionPresentation} from '@remotion/transitions';
import {CinematicMapV2} from '../../components/map/v2/CinematicMapV2';
import {
	DOCUMENTARY_TRANSITIONS,
	getDocumentaryTiming,
} from '../../components/transitions/DocumentaryTransitions';
import {BRAND} from '../../theme/brand';

export const MAP_V2_SHOWCASE_META = {
	id: 'MapV2Showcase',
	width: 1920,
	height: 1080,
	fps: 30,
	durationInFrames: 450,
} as const;

export const MAP_V2_STYLE_PREVIEW_META = {
	width: 1920,
	height: 1080,
	fps: 30,
	durationInFrames: 150,
} as const;

export const MAP_V2_TRANSITION_FRAMES = 15;
export const MAP_V2_SCENE_DURATIONS = {
	satellite: 165,
	strategicDark: 165,
	historicalPaper: 150,
} as const;

const HORMUZ_INBOUND_ROUTE: readonly [number, number][] = [
	[50.15, 26.64],
	[52.15, 26.42],
	[54.45, 26.04],
	[56.25, 26.52],
	[57.75, 25.25],
	[59.85, 24.35],
];

const HORMUZ_OUTBOUND_ROUTE: readonly [number, number][] = [
	[59.45, 24.08],
	[57.45, 25.08],
	[56.25, 26.36],
	[54.65, 25.82],
	[52.65, 25.62],
];

const HISTORICAL_MARITIME_ROUTE: readonly [number, number][] = [
	[51.5, 26.48],
	[54.2, 25.98],
	[56.25, 26.48],
	[58.1, 24.85],
	[60.8, 23.4],
];

export const MapV2Satellite: React.FC<{globalDive?: boolean}> = ({globalDive = true}) => {
	return (
		<CinematicMapV2
			styleMode="satellite"
			cameraMode={globalDive ? 'global-dive' : 'regional'}
			keyframes={
				globalDive
					? [
							{frame: 0, lonLat: [24, 18], zoom: 1.15},
							{frame: 108, lonLat: [55.4, 26.2], zoom: 7.4, rotationDeg: -0.4},
							{frame: 165, lonLat: [56.1, 26.3], zoom: 8.6, rotationDeg: 0},
						]
					: [
							{frame: 0, lonLat: [54.6, 26.3], zoom: 1.45},
							{frame: 150, lonLat: [56.25, 26.45], zoom: 2.15},
						]
			}
			highlights={[
				{isoId: '364', color: BRAND.colors.conflictAccent, startFrame: 65, borderDrawFrames: 32, fillOpacity: 0.24},
				{isoId: '512', color: BRAND.colors.goldAccent, startFrame: 75, borderDrawFrames: 28, fillOpacity: 0.22},
				{isoId: '784', color: BRAND.colors.goldAccent, startFrame: 82, borderDrawFrames: 26, fillOpacity: 0.16},
			]}
			routes={[
				{
					id: 'sat-tanker-lane',
					coordinates: HORMUZ_INBOUND_ROUTE,
					startFrame: 85,
					drawFrames: 52,
					color: BRAND.colors.goldAccent,
					strokeWidth: 3.4,
					arrowCount: 2,
					showLeadMarker: true,
				},
			]}
			locations={[
				{
					id: 'sat-hormuz',
					label: 'Strait of Hormuz',
					coordinates: [56.25, 26.58],
					variant: 'chokepoint',
					role: 'chokepoint',
					priority: 100,
					preferredDirection: 'E',
					startFrame: 92,
				},
				{
					id: 'sat-bandar',
					label: 'Bandar Abbas',
					coordinates: [56.28, 27.19],
					variant: 'port',
					role: 'hub',
					priority: 85,
					preferredDirection: 'N',
					startFrame: 100,
				},
				{
					id: 'sat-fujairah',
					label: 'Fujairah',
					coordinates: [56.34, 25.13],
					variant: 'port',
					role: 'hub',
					priority: 80,
					preferredDirection: 'SW',
					startFrame: 106,
				},
			]}
			waterLabels={[
				{id: 'sat-gulf', text: 'Persian Gulf', coordinates: [50.7, 27.35], angleDeg: -34, fontSize: 13, startFrame: 80, kind: 'water'},
				{id: 'sat-oman-sea', text: 'Gulf of Oman', coordinates: [59.8, 24.9], angleDeg: -10, fontSize: 13, startFrame: 86, kind: 'water'},
				{id: 'sat-zagros', text: 'ZAGROS MTS.', coordinates: [51.6, 30.8], angleDeg: -24, fontSize: 14, startFrame: 90, kind: 'terrain'},
			]}
			labelSolverZoom={globalDive ? 7.6 : 2.0}
			kicker="STYLE 01 — SATELLITE TERRAIN"
			headline="The Geographic Bottleneck"
			subtitle="NASA Blue Marble & Zagros elevation relief"
			captionSource="Imagery: NASA Visible Earth · Natural Earth 1:10m"
		/>
	);
};

export const MapV2StrategicDark: React.FC = () => {
	return (
		<CinematicMapV2
			styleMode="strategic-dark"
			cameraMode="regional"
			keyframes={[
				{frame: 0, lonLat: [54.5, 26.4], zoom: 1.75},
				{frame: 165, lonLat: [56.3, 26.5], zoom: 2.45},
			]}
			highlights={[
				{isoId: '364', color: BRAND.colors.conflictAccent, startFrame: 10, borderDrawFrames: 34, fillOpacity: 0.34, hatched: true},
				{isoId: '512', color: BRAND.colors.goldAccent, startFrame: 22, borderDrawFrames: 28, fillOpacity: 0.22},
				{isoId: '784', color: '#38BDF8', startFrame: 30, borderDrawFrames: 26, fillOpacity: 0.16},
			]}
			routes={[
				{
					id: 'strat-outbound',
					coordinates: HORMUZ_INBOUND_ROUTE,
					startFrame: 34,
					drawFrames: 55,
					color: BRAND.colors.goldAccent,
					strokeWidth: 3.4,
					arrowCount: 2,
					showLeadMarker: true,
				},
				{
					id: 'strat-inbound',
					coordinates: HORMUZ_OUTBOUND_ROUTE,
					startFrame: 46,
					drawFrames: 52,
					color: BRAND.colors.conflictAccent,
					strokeWidth: 2.2,
					dashed: true,
					arrowCount: 1,
					showLeadMarker: false,
				},
			]}
			locations={[
				{
					id: 'strat-hormuz',
					label: 'Strait of Hormuz',
					coordinates: [56.25, 26.58],
					variant: 'chokepoint',
					role: 'chokepoint',
					priority: 100,
					preferredDirection: 'NE',
					startFrame: 28,
				},
				{
					id: 'strat-khasab',
					label: 'Musandam',
					coordinates: [56.25, 26.18],
					variant: 'strategic',
					role: 'city',
					priority: 82,
					preferredDirection: 'SW',
					startFrame: 42,
				},
				{
					id: 'strat-rastanura',
					label: 'Ras Tanura',
					coordinates: [50.15, 26.64],
					variant: 'port',
					role: 'hub',
					priority: 84,
					preferredDirection: 'NW',
					startFrame: 48,
				},
				{
					id: 'strat-fujairah',
					label: 'Fujairah Bypass',
					coordinates: [56.34, 25.13],
					variant: 'port',
					role: 'hub',
					priority: 88,
					preferredDirection: 'SE',
					startFrame: 54,
				},
			]}
			waterLabels={[
				{id: 'strat-gulf', text: 'Persian Gulf', coordinates: [51.8, 27.15], angleDeg: -24, fontSize: 19, startFrame: 18, kind: 'water'},
				{id: 'strat-oman-sea', text: 'Gulf of Oman', coordinates: [60.45, 23.75], angleDeg: -14, fontSize: 16, startFrame: 24, kind: 'water'},
			]}
			labelSolverZoom={2.0}
			kicker="STYLE 02 — STRATEGIC GEOPOLITICAL"
			headline="21 Miles of Global Leverage"
			subtitle="Dual tanker lanes flanked by rival coastlines"
			captionSource="Vectors: Natural Earth 1:10m · Elevation: 50m Shaded Relief"
			showNarrowestCallout
			narrowestStartFrame={55}
		/>
	);
};

export const MapV2HistoricalPaper: React.FC = () => {
	return (
		<CinematicMapV2
			styleMode="historical-paper"
			cameraMode="regional"
			keyframes={[
				{frame: 0, lonLat: [55.2, 25.8], zoom: 1.25},
				{frame: 150, lonLat: [56.15, 26.2], zoom: 1.55},
			]}
			highlights={[
				{isoId: '364', color: '#8C3B32', startFrame: 12, borderDrawFrames: 36, fillOpacity: 0.24},
				{isoId: '512', color: '#9C7332', startFrame: 22, borderDrawFrames: 32, fillOpacity: 0.24},
				{isoId: '682', color: '#7D6A4E', startFrame: 28, borderDrawFrames: 28, fillOpacity: 0.14},
			]}
			routes={[
				{
					id: 'hist-trade-lane',
					coordinates: HISTORICAL_MARITIME_ROUTE,
					startFrame: 36,
					drawFrames: 56,
					color: '#8C2D25',
					strokeWidth: 2.8,
					dashed: true,
					arrowCount: 2,
					showLeadMarker: false,
				},
			]}
			locations={[
				{
					id: 'hist-ormus',
					label: 'Strait of Hormuz',
					coordinates: [56.25, 26.58],
					variant: 'chokepoint',
					role: 'chokepoint',
					priority: 100,
					preferredDirection: 'NE',
					startFrame: 28,
				},
				{
					id: 'hist-muscat',
					label: 'Muscat',
					coordinates: [58.59, 23.61],
					variant: 'port',
					role: 'hub',
					priority: 82,
					preferredDirection: 'SW',
					startFrame: 44,
				},
			]}
			waterLabels={[
				{id: 'hist-persia', text: 'PERSIA', coordinates: [55.1, 28.55], angleDeg: -6, fontSize: 27, startFrame: 14, kind: 'terrain'},
				{id: 'hist-arabia', text: 'ARABIA', coordinates: [50.9, 23.3], angleDeg: 0, fontSize: 24, startFrame: 18, kind: 'terrain'},
				{id: 'hist-oman', text: 'OMAN', coordinates: [56.15, 21.75], angleDeg: -8, fontSize: 21, startFrame: 22, kind: 'terrain'},
				{id: 'hist-arabian-sea', text: 'Arabian Sea', coordinates: [60.6, 22.8], angleDeg: -14, fontSize: 22, startFrame: 26, kind: 'water'},
			]}
			labelSolverZoom={1.35}
			kicker="STYLE 03 — HISTORICAL ARCHIVAL"
			headline="The Ancient Maritime Gateway"
			subtitle="Cartographic parchment & engraved coastal borders"
			captionSource="Archival Chart Projection · Public Domain Base Relief"
		/>
	);
};

export const MapV2Showcase: React.FC = () => {
	const fadePresentation = DOCUMENTARY_TRANSITIONS.fade() as unknown as TransitionPresentation<
		Record<string, unknown>
	>;

	return (
		<TransitionSeries>
			<TransitionSeries.Sequence durationInFrames={MAP_V2_SCENE_DURATIONS.satellite}>
				<MapV2Satellite globalDive />
			</TransitionSeries.Sequence>

			<TransitionSeries.Transition
				presentation={fadePresentation}
				timing={getDocumentaryTiming(MAP_V2_TRANSITION_FRAMES, 'linear')}
			/>

			<TransitionSeries.Sequence durationInFrames={MAP_V2_SCENE_DURATIONS.strategicDark}>
				<MapV2StrategicDark />
			</TransitionSeries.Sequence>

			<TransitionSeries.Transition
				presentation={fadePresentation}
				timing={getDocumentaryTiming(MAP_V2_TRANSITION_FRAMES, 'linear')}
			/>

			<TransitionSeries.Sequence durationInFrames={MAP_V2_SCENE_DURATIONS.historicalPaper}>
				<MapV2HistoricalPaper />
			</TransitionSeries.Sequence>
		</TransitionSeries>
	);
};
