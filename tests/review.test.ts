import { it, expect } from 'vitest';
import { timecode, reviewText } from '../app/lib/review';
it('shows frame numbers in the project timebase', () => {
  expect(timecode(24 * 61 + 3, 24)).toBe('01:01:03');
});
it('exports notes in chronological order without changing timeline order', () => {
  const notes = [
    { frame: 30, label: 'Second', kind: 'marker' as const, id: 'a' },
    { frame: 0, label: 'First', kind: 'chapter' as const, id: 'b' },
  ];
  expect(reviewText(notes, 30)).toBe(
    '00:00:00  chapter  First\n00:01:00  marker  Second',
  );
  expect(notes[0].frame).toBe(30);
});
