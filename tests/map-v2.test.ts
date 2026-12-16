import fs from 'node:fs';
import path from 'node:path';
import {geoEquirectangular} from 'd3-geo';
import {describe, expect, it} from 'vitest';
import {MAP_STYLE_THEMES} from '../src/components/map/v2/MapStyleThemes';
import {
	MAP_V2_SCENE_DURATIONS,
	MAP_V2_SHOWCASE_META,
	MAP_V2_STYLE_PREVIEW_META,
	MAP_V2_TRANSITION_FRAMES,
} from '../src/compositions/v2/MapV2Showcase';
import {resolveMapLabels} from '../src/geo/labels';

const ROOT_DIR = process.cwd();

describe('Phase 4A Map Engine V2', () => {
	it('defines all three distinct map style themes and raster paths', () => {
		expect(Object.keys(MAP_STYLE_THEMES)).toEqual([
			'satellite',
			'strategic-dark',
			'historical-paper',
		]);

		const worldRasters = new Set(Object.values(MAP_STYLE_THEMES).map((t) => t.worldRasterPath));
		const hormuzRasters = new Set(Object.values(MAP_STYLE_THEMES).map((t) => t.hormuzRasterPath));
		expect(worldRasters.size).toBe(3);
		expect(hormuzRasters.size).toBe(3);
	});

	it('has all 7 licensed raster & grain assets present on disk and registered in assets/registry.json', () => {
		const expectedFiles = [
			'public/maps/v2/satellite-world.jpg',
			'public/maps/v2/satellite-hormuz.jpg',
			'public/maps/v2/strategic-world.jpg',
			'public/maps/v2/strategic-hormuz.jpg',
			'public/maps/v2/parchment-world.jpg',
			'public/maps/v2/parchment-hormuz.jpg',
			'public/maps/v2/film-grain-tile.png',
		];

		for (const relPath of expectedFiles) {
			const fullPath = path.join(ROOT_DIR, relPath);
			expect(fs.existsSync(fullPath), `${relPath} should exist`).toBe(true);
			expect(fs.statSync(fullPath).size).toBeGreaterThan(10_000);
		}

		const registryRaw = fs.readFileSync(path.join(ROOT_DIR, 'assets/registry.json'), 'utf8');
		const registry = JSON.parse(registryRaw) as {assets: Array<{id: string; localPath?: string}>};
		const mapV2Entries = registry.assets.filter((a) => a.id.startsWith('map-v2-'));
		expect(mapV2Entries.length).toBeGreaterThanOrEqual(7);
	});

	it('maintains exact 15s (450f) TransitionSeries duration math for MapV2Showcase', () => {
		const sequenceSum =
			MAP_V2_SCENE_DURATIONS.satellite +
			MAP_V2_SCENE_DURATIONS.strategicDark +
			MAP_V2_SCENE_DURATIONS.historicalPaper;
		const netFrames = sequenceSum - 2 * MAP_V2_TRANSITION_FRAMES;
		expect(netFrames).toBe(450);
		expect(MAP_V2_SHOWCASE_META.durationInFrames).toBe(450);
		expect(MAP_V2_SHOWCASE_META.fps).toBe(30);
		expect(MAP_V2_STYLE_PREVIEW_META.durationInFrames).toBe(150);
	});

	it('keeps Hormuz floating labels collision-free via resolveMapLabels', () => {
		const projection = geoEquirectangular()
			.center([55.5, 26.2])
			.scale(9800)
			.translate([960, 540]);

		const pts = [
			{id: 'hormuz', text: 'Strait of Hormuz', coords: [56.25, 26.58] as [number, number], role: 'chokepoint' as const, priority: 100, preferredDirection: 'NE' as const},
			{id: 'khasab', text: 'Musandam', coords: [56.25, 26.18] as [number, number], role: 'city' as const, priority: 82, preferredDirection: 'SW' as const},
			{id: 'rastanura', text: 'Ras Tanura', coords: [50.15, 26.64] as [number, number], role: 'hub' as const, priority: 84, preferredDirection: 'NW' as const},
			{id: 'fujairah', text: 'Fujairah Bypass', coords: [56.34, 25.13] as [number, number], role: 'hub' as const, priority: 88, preferredDirection: 'SE' as const},
		].map((p) => {
			const [x, y] = projection(p.coords)!;
			return {
				id: p.id,
				text: p.text,
				x,
				y,
				role: p.role,
				priority: p.priority,
				preferredDirection: p.preferredDirection,
			};
		});

		const resolved = resolveMapLabels(pts, {width: 1920, height: 1080}, 2.0);
		expect(resolved.length).toBe(4);

		for (let i = 0; i < resolved.length; i++) {
			for (let j = i + 1; j < resolved.length; j++) {
				const a = resolved[i].box;
				const b = resolved[j].box;
				const overlaps = !(
					a.right < b.left ||
					a.left > b.right ||
					a.bottom < b.top ||
					a.top > b.bottom
				);
				expect(overlaps, `${resolved[i].id} and ${resolved[j].id} should not overlap`).toBe(false);
			}
		}
	});
});
