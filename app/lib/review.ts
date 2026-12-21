import type { TimelineMarker } from './timelineOps';

import { formatTimecode as timecode } from './workspaceLayout';
export { timecode };

export function readNotes(id: string): TimelineMarker[] {
  try {
    const entries = JSON.parse(
      localStorage.getItem('studio.review.' + id) ?? '[]',
    );
    return entries.filter(
      (m: TimelineMarker) =>
        m &&
        typeof m.id === 'string' &&
        typeof m.label === 'string' &&
        Number.isSafeInteger(m.frame) &&
        m.frame >= 0 &&
        ['marker', 'chapter'].includes(m.kind),
    );
  } catch {
    return [];
  }
}

export function reviewText(markers: TimelineMarker[], fps: number) {
  return [...markers]
    .sort((a, b) => a.frame - b.frame)
    .map((m) => timecode(m.frame, fps) + '  ' + m.kind + '  ' + m.label)
    .join('\n');
}
