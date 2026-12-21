import { timecode } from '../lib/review';

export const neutral = [100, 100, 100];
type Shot = {
  id: string;
  label: string;
  sceneType: string;
  durationSeconds: number;
  cinematic?: { template: string };
  narrationExcerpt: string;
};
type Props = {
  cues: {
    id: string;
    startSeconds: number;
    endSeconds: number;
    text: string;
  }[];
  seek: (f: number) => void;
  scenes: Shot[];
  starts: number[];
  frame: number;
  fps: number;
  thumbnails?: Record<string, string>;
  jump: (i: number) => void;
  values: number[];
  setValues: (v: number[]) => void;
  cursors: boolean;
  toggle: () => void;
};

export function FlowPanels({
  cues,
  seek,
  scenes,
  starts,
  frame,
  fps,
  thumbnails,
  jump,
  values,
  setValues,
  cursors,
  toggle,
}: Props) {
  const current = starts.reduce(
    (last, start, i) => (start <= frame ? i : last),
    0,
  );
  const shot = scenes[current];
  return (
    <>
      <aside className="flow-panel flow-left">
        <header>
          Sequence <small>{scenes.length.toString().padStart(2, '0')}</small>
        </header>
        {scenes.map((s, i) => {
          const thumb = thumbnails?.[s.id];
          return (
            <button
              key={s.id}
              className="flow-shot"
              aria-current={i === current}
              onClick={() => jump(i)}
            >
              {thumb?.startsWith('data:image/jpeg;base64,') ? (
                <img src={thumb} alt="" loading="lazy" />
              ) : (
                <b>{String(i + 1).padStart(2, '0')}</b>
              )}
              <span>
                {s.label}
                <small>{timecode(starts[i] ?? 0, fps)}</small>
              </span>
              {current === i && (
                <i
                  style={{
                    width:
                      100 *
                        Math.min(
                          1,
                          Math.max(
                            0,
                            (frame - starts[i]) /
                              Math.max(1, fps * s.durationSeconds),
                          ),
                        ) +
                      '%',
                  }}
                />
              )}
            </button>
          );
        })}
        {cues.length > 0 && (
          <>
            <header className="flow-cue-title">
              Narration <small>{cues.length} cues</small>
            </header>
            {cues.map((c) => (
              <button
                className="flow-cue"
                key={c.id}
                aria-current={
                  frame / fps >= c.startSeconds && frame / fps < c.endSeconds
                }
                onClick={() => seek(Math.round(c.startSeconds * fps))}
              >
                <small>{timecode(Math.round(c.startSeconds * fps), fps)}</small>
                {c.text}
              </button>
            ))}
          </>
        )}
      </aside>
      <aside className="flow-panel flow-right">
        <header>
          Monitor <small>{fps} FPS</small>
        </header>
        <strong>{timecode(frame, fps)}</strong>
        <div className="flow-meta">
          {(shot?.cinematic?.template ?? shot?.sceneType ?? '').replaceAll(
            '-',
            ' ',
          )}
        </div>
        <header>
          Look <small>Preview only</small>
        </header>
        {['Exposure', 'Contrast', 'Saturation'].map((name, i) => (
          <label key={name}>
            {name}
            <output>{values[i]}%</output>
            <input
              type="range"
              min={i === 2 ? 0 : 50}
              max={160}
              value={values[i]}
              onChange={(e) =>
                setValues(
                  values.map((v, j) => (j === i ? Number(e.target.value) : v)),
                )
              }
            />
          </label>
        ))}
        <div className="flow-looks">
          {Object.entries({
            Original: neutral,
            Noir: [104, 132, 0],
            Chrome: [107, 119, 125],
          }).map(([name, v]) => (
            <button
              key={name}
              aria-pressed={v.every((x, i) => x === values[i])}
              onClick={() => setValues(v)}
            >
              {name}
            </button>
          ))}
        </div>
        <label className="flow-switch">
          <input type="checkbox" checked={cursors} onChange={toggle} />{' '}
          Simulated cursors
        </label>
      </aside>
    </>
  );
}

export function FlowCursors({
  x,
  scale,
  seconds,
  end,
}: {
  x: number;
  scale: number;
  seconds: number;
  end: number;
}) {
  return (
    <div aria-hidden="true" className="flow-pointers">
      {['Cut', 'Layer', 'Audio'].map((name, i) => {
        const offset =
          [0.9, 0.34, -0.45][i] + 0.32 * Math.sin(seconds * 1.7 + i * 3);
        const left = Math.max(2, Math.min(end, x + scale * offset));
        return (
          <div
            key={name}
            style={{
              transform:
                'translate(' +
                left +
                'px,' +
                ([41, 84, 144][i] + 4 * Math.sin(seconds * 2 + i)) +
                'px)',
              color: ['#b6f780', '#c3aeff', '#73ddfa'][i],
            }}
          >
            <svg width="21" height="23" viewBox="0 0 21 23">
              <path
                d="M1 1L19 13L10 14L6 21Z"
                fill="currentColor"
                stroke="#101416"
                strokeWidth="1.6"
              />
            </svg>
            <span
              style={{
                background: 'currentColor',
                right: left > end - 80 ? 16 : undefined,
              }}
            >
              <b>{name}</b>
            </span>
          </div>
        );
      })}
    </div>
  );
}
