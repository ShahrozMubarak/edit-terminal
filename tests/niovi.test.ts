import { describe, it, expect } from 'vitest';
import { geoContains } from 'd3-geo';
import { gulfCountries, samples, lengthKm } from '../src/geo/niovi';
describe('Niovi relief map', () => {
  it('resolves the three highlighted Natural Earth features', () => {
    expect(gulfCountries.map((f) => String(f.id))).toEqual(
      expect.arrayContaining(['364', '512', '784']),
    );
  });
  it('keeps the schematic route offshore', () => {
    const inside = samples.filter((p) =>
      gulfCountries.some((f) => geoContains(f, p)),
    );
    expect(inside).toEqual([]);
    expect(lengthKm).toBeGreaterThan(250);
    expect(lengthKm).toBeLessThan(650);
  }, 20000);
});
