import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { reviewText, timecode } from '../lib/review';
import type { TimelineMarker } from '../lib/timelineOps';

interface Props {
  projectId: string;
  scenes: {
    id: string;
    label: string;
    narrationExcerpt: string;
    visualInstructions: string;
  }[];
  starts: number[];
  frame: number;
  fps: number;
  total: number;
  markers: TimelineMarker[];
  setMarkers: Dispatch<SetStateAction<TimelineMarker[]>>;
  seek: (frame: number) => void;
  pause: () => void;
  focus: boolean;
  toggleFocus: () => void;
}

export function ReviewDesk({
  projectId,
  scenes,
  starts,
  frame,
  fps,
  total,
  markers,
  setMarkers,
  seek,
  pause,
  focus,
  toggleFocus,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const note = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [failed, setFailed] = useState(false);
  const [at, setAt] = useState(0);
  useEffect(() => {
    try {
      localStorage.setItem(
        'studio.review.' + projectId,
        JSON.stringify(markers),
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [projectId, markers]);
  function open(write = false) {
    pause();
    setAt(frame);
    setQuery('');
    ref.current?.showModal();
    (write ? note : search).current?.focus();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.repeat ||
        document.querySelector('dialog[open],.gs-modal-backdrop,.gs-popover')
      )
        return;
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          e.target.closest('input,textarea,select'))
      )
        return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'm') open(true);
      if (e.key === 'f' || (focus && e.key === 'Escape')) toggleFocus();
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  function go(n: number) {
    seek(Math.max(0, Math.min(n, total - 1)));
    ref.current?.close();
  }
  const match = (s: string) =>
    s.toLowerCase().includes(query.trim().toLowerCase());
  const hits = scenes
    .map((s, i) => ({ ...s, start: starts[i] }))
    .filter(
      (s) =>
        s.start != null &&
        match([s.label, s.narrationExcerpt, s.visualInstructions].join(' ')),
    );
  const notes = markers
    .filter((m) => match(m.label))
    .sort((a, b) => a.frame - b.frame);
  return (
    <>
      <button
        className="gs-btn review-open"
        title="Search scenes and review notes (Ctrl / Cmd K)"
        onClick={() => open()}
      >
        Review {markers.length || ''}
      </button>
      <button
        className="gs-btn gs-btn-ghost"
        aria-pressed={focus}
        title="Focus preview (F)"
        onClick={toggleFocus}
      >
        {focus ? 'Exit focus' : 'Focus'}
      </button>
      <dialog className="review-desk" ref={ref} aria-label="Review desk">
        <header>
          <strong>Review desk</strong>
          <button className="gs-btn" onClick={() => ref.current?.close()}>
            Close
          </button>
        </header>
        <input
          ref={search}
          className="gs-input"
          aria-label="Search timeline"
          placeholder="Find a scene, spoken phrase or note…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              const n = hits[0]?.start ?? notes[0]?.frame;
              if (n != null) go(n);
            }
          }}
        />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            setMarkers((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                frame: at,
                label: draft.trim(),
                kind: 'marker',
              },
            ]);
            setDraft('');
            setQuery('');
          }}
        >
          <time>{timecode(at, fps)}</time>
          <input
            ref={note}
            className="gs-input"
            aria-label="Frame note"
            placeholder="Add a note here…"
            maxLength={300}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="gs-btn gs-btn-ink" disabled={!draft.trim()}>
            Add
          </button>
        </form>
        <div className="review-results">
          {notes.map((m) => (
            <div key={m.id}>
              <button onClick={() => go(m.frame)}>
                <time>{timecode(m.frame, fps)}</time>
                <span>
                  {m.label}
                  {m.frame >= total ? ' (past end)' : ''}
                </span>
              </button>
              <button
                aria-label={'Remove ' + m.label}
                onClick={() =>
                  setMarkers((prev) => prev.filter((x) => x.id !== m.id))
                }
              >
                ×
              </button>
            </div>
          ))}
          {hits.map((s) => (
            <div key={s.id}>
              <button onClick={() => go(s.start)}>
                <time>{timecode(s.start, fps)}</time>
                <span>
                  <b>{s.label}</b>
                  <small>{s.narrationExcerpt}</small>
                </span>
              </button>
            </div>
          ))}
          {!notes.length && !hits.length && (
            <p>No matches. Try a shorter phrase.</p>
          )}
        </div>
        <footer>
          <span>
            {failed
              ? 'Storage unavailable. Download notes before closing.'
              : 'Notes saved in this browser · M to mark'}
          </span>
          {!!markers.length && (
            <a
              download={projectId + '-review.txt'}
              href={
                'data:text/plain;charset=utf-8,' +
                encodeURIComponent(reviewText(markers, fps))
              }
            >
              Download notes
            </a>
          )}
        </footer>
      </dialog>
    </>
  );
}
