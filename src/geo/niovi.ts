import { geoMercator, geoInterpolate, geoPath, geoLength } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import type { FeatureCollection } from 'geojson';
import atlas from 'world-atlas/countries-10m.json';

type Point = [number, number];
const topology = atlas as unknown as Topology;
const data = feature(
  topology,
  topology.objects.countries as Parameters<typeof feature>[1],
) as unknown as FeatureCollection;
export const gulfCountries = data.features.filter((f) =>
  ['784', '512', '364', '682', '634', '048'].includes(String(f.id)),
);
export const project = geoMercator()
  .scale(65536 / (2 * Math.PI))
  .translate([32768 - 164 * 256, 32768 - 106 * 256]);
const path = geoPath(
  project.clipExtent([
    [0, 0],
    [2048, 1536],
  ]),
);
export const shore = gulfCountries.map((f) => ({
  id: String(f.id),
  d: path(f) ?? '',
}));
export const dubai: Point = [55.27, 25.27],
  fujairah: Point = [56.38358, 25.19044],
  narrows: Point = [56.35, 26.55];
// Port Rashid rendezvous, western approach, narrows, Gulf of Oman and port approach.
// Schematic offshore interpolation only, not an AIS reconstruction.
export const corridor: Point[] = [
  [55.15556, 25.345],
  [54.6, 26.2],
  narrows,
  [57.8, 25.3],
  fujairah,
];
// Round each turn with spherical interpolation, keeping the strait as a fixed waypoint.
const raw = [0, 2]
  .flatMap((i) => {
    const first = geoInterpolate(corridor[i], corridor[i + 1]);
    const last = geoInterpolate(corridor[i + 1], corridor[i + 2]);
    return Array.from({ length: 110 }, (_, j) => {
      const u = j / 110;
      return geoInterpolate(
        geoInterpolate(first(u), last(u))(u),
        geoInterpolate(corridor[i], corridor[i + 2])(u),
      )(0.28);
    });
  })
  .concat([fujairah]);
// Ease the turn around the peninsula with a quadratic through the strait.
export const samples = raw.map((p, i) => {
  if (i < 101 || i > 119) return p;
  const u = (i - 101) / 18;
  return geoInterpolate(
    geoInterpolate(raw[101], narrows)(u),
    geoInterpolate(narrows, raw[119])(u),
  )(u);
});
export const lengthKm =
  geoLength({ type: 'LineString', coordinates: samples }) * 6371;
export const points = samples.map((p) => project(p)!);
