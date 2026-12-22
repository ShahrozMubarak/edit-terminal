import React from 'react';
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { evaluateCameraKeyframes, CameraKeyframe } from '../../src/geo/camera';
import geo from './riverData.json';

const asset = (file: string) => staticFile('river/' + file);
const ivory = '#fff5dd',
  gold = '#ffbd56',
  ice = '#a8f0fa',
  ink = '#071927';
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const rise = (t: number, a: number, d = 0.42) =>
  1 - (1 - clamp((t - a) / d)) ** 4;
const step = (t: number, a: number, d = 0.5) => {
  const k = clamp((t - a) / d);
  return k * k * (3 - 2 * k);
};
const span = (t: number, a: number, b: number, d = 0.4) =>
  rise(t, a, d) * (1 - step(t, b - d, d));
const absolute = 'absolute';
const shadow = '0 3px 10px #001423ad,0 1px 3px #061522';
const center: React.CSSProperties = {
  position: absolute,
  left: '50%',
  transform: 'translate(-50%,-50%)',
  textAlign: 'center',
  whiteSpace: 'nowrap',
};
const k = (
  s: number,
  x: number,
  y: number,
  z: number,
  r = 0,
): CameraKeyframe => ({
  frame: s * 30,
  focus: [x, y],
  zoom: z,
  rotationDeg: r,
});
const shots = [
  k(0, -170, -1780, 0.195, -5),
  k(1.72, 0, -1700, 0.217, -2),
  k(3.45, 75, -2770, 1.68, 3),
  k(7.32, 70, -2750, 1.87, 1),
  k(9.75, 241, -2470, 1.8, -3),
  k(11.65, 433, -1750, 1.57, 1),
  k(13.64, 483, -1718, 1.56, 0),
  k(15.35, 557, -1490, 1.37, -3),
  k(16.45, 500, -1230, 1.12, -3),
  k(18.25, 544, -1990, 0.52, 0),
  k(19.52, 530, -1990, 0.53, 0),
  k(21.5, 587, -835, 2.28, 3),
  k(22.94, 644, -682, 3.12, 0),
  k(25.9, 645, -678, 3.5, 0),
  k(27.62, 365, -1990, 0.478, 0),
  k(30, 370, -1980, 0.448, 0),
];
function track(points: number[][]) {
  const cum = [0];
  points
    .slice(1)
    .forEach(([x, y], i) =>
      cum.push(cum[i] + Math.hypot(x - points[i][0], y - points[i][1])),
    );
  const L = cum[cum.length - 1];
  const at = (p: number) => {
    const m = clamp(p) * L;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < m) i++;
    const f = (m - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return points[i - 1].map((v, n) => v + (points[i][n] - v) * f);
  };
  return { at, L, d: 'M' + points.map((x) => x.join(',')).join('L') };
}
const river = track(geo.main),
  mo = track(geo.Missouri.slice(1080)),
  oh = track(geo.Ohio.slice(355));
const labels: [string, number, number][] = [
  ['MN', 46, -2548],
  ['WI', 455, -2430],
  ['IA', 219, -2136],
  ['IL', 562, -1936],
  ['MO', 255, -1725],
  ['KY', 891, -1644],
  ['TN', 832, -1450],
  ['AR', 316, -1300],
  ['MS', 568, -1130],
  ['LA', 347, -939],
];
export const RiverJourney = () => {
  const frame = useCurrentFrame(),
    { fps } = useVideoConfig(),
    t = frame / fps,
    c = evaluateCameraKeyframes(t * 30, shots);
  const z = c.zoom,
    a = (c.rotationDeg * Math.PI) / 180;
  const project = ([x, y]: number[]) => [
    540 + z * ((x - c.focusX) * Math.cos(a) - (y - c.focusY) * Math.sin(a)),
    960 + z * ((x - c.focusX) * Math.sin(a) + (y - c.focusY) * Math.cos(a)),
  ];
  const world =
    'translate(540px,960px) rotate(' +
    c.rotationDeg +
    'deg) scale(' +
    z +
    ') translate(' +
    -c.focusX +
    'px,' +
    -c.focusY +
    'px)';
  const mark = (s: number, d: number) => step(t, s, d);
  const progress =
    t < 2.5
      ? mark(0.14, 1.78) * (1 - mark(1.92, 0.55))
      : 0.168 * mark(7.29, 2.33) +
        0.308 * mark(9.59, 1.97) +
        0.083 * mark(12.82, 1.74) +
        0.441 * mark(14.6, 3.48);
  const [hx, hy] = project(river.at(progress));
  const pano = span(t, 16.48, 20.55, 0.76),
    ending = rise(t, 26.28, 0.72);
  const terrainDim =
    0.04 + 0.21 * span(t, 3, 16.9, 0.9) + 0.54 * pano + 0.5 * ending;
  const text = (
    y: number,
    copy: string,
    size: number,
    show: number,
    face = 'Tall',
    color = ivory,
    tracking = 0,
    weight = 400,
  ) => (
    <div
      style={{
        ...center,
        top: y + (1 - show) * 30,
        opacity: show,
        fontFamily: face,
        fontSize: size,
        letterSpacing: tracking,
        color,
        fontWeight: weight,
        lineHeight: 1,
        textShadow: '0 4px 36px #03131e9c',
      }}
    >
      {copy}
    </div>
  );
  const stamp = (y: number, copy: string, p: number) => (
    <div
      style={{
        ...center,
        top: y,
        opacity: p,
        display: 'flex',
        gap: 20,
        alignItems: 'center',
        fontWeight: 660,
        fontSize: 31,
        letterSpacing: 6,
        color: gold,
        textShadow: shadow,
      }}
    >
      <i style={{ width: 55 * p, height: 2, background: gold }} />
      {copy}
      <i style={{ width: 55 * p, height: 2, background: gold }} />
    </div>
  );
  const line = (
    path: ReturnType<typeof track>,
    frac: number,
    col: string,
    w: number,
  ) => {
    if (frac <= 0) return null;
    return (
      <g
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={path.L}
        strokeDashoffset={path.L * (1 - frac)}
      >
        <path
          d={path.d}
          stroke={ink}
          strokeOpacity={0.68}
          strokeWidth={(w + 4.3) / z}
        />
        <path d={path.d} stroke={col} strokeWidth={w / z} />
      </g>
    );
  };
  const pin = (
    pos: number[],
    name: string,
    opacity: number,
    side = 1,
    dy = -84,
    color = ivory,
    size = 54,
  ) => {
    const [x, y] = project(pos);
    const dx = side * 66;
    return (
      <React.Fragment key={name}>
        <svg
          width={1080}
          height={1920}
          style={{ position: absolute, inset: 0, opacity }}
        >
          <path
            d={`M${x},${y} l${dx * 0.72},${dy} h${dx * 0.28}`}
            fill="none"
            stroke={color}
            strokeWidth={3}
          />
          <circle
            cx={x}
            cy={y}
            r={12}
            fill={color}
            stroke={ink}
            strokeWidth={5}
          />
        </svg>
        <div
          style={{
            position: absolute,
            left: x + dx + side * 12,
            top: y + dy,
            transform: 'translate(' + (side < 0 ? '-100%' : '0') + ',-50%)',
            fontSize: size,
            fontWeight: 690,
            letterSpacing: -1.9,
            color,
            textShadow: shadow,
            opacity,
            whiteSpace: 'nowrap',
          }}
        >
          {name}
        </div>
      </React.Fragment>
    );
  };
  const lake = span(t, 3.35, 7.72, 0.59),
    lakeSize = 490 * lake,
    opening = 1 - mark(1.83, 0.6);
  const [lx, ly] = project(geo.main[0]);
  const stateStarts = [
    2.72, 9.28, 9.98, 10.47, 11.02, 14.26, 14.95, 15.26, 15.81, 16.42,
  ];
  const delta = mark(22.04, 1.12) * (1 - mark(25.56, 1.28));
  const [mx, my] = project(river.at(1));
  return (
    <AbsoluteFill
      style={{
        backgroundColor: ink,
        overflow: 'hidden',
        color: ivory,
        fontFamily: 'InterRiver,sans-serif',
      }}
    >
      <style>{`@font-face{font-family:Tall;src:url("${asset('display.ttf')}")}@font-face{font-family:Book;src:url("${asset('italic.ttf')}");font-weight:400 900;font-style:normal}@font-face{font-family:InterRiver;src:url("${asset('sans.woff2')}");font-weight:100 900}`}</style>
      <div
        style={{ position: absolute, transformOrigin: '0 0', transform: world }}
      >
        <Img
          src={asset('atlas.jpg')}
          style={{
            position: absolute,
            left: -3600,
            top: -5870,
            width: 7260,
            height: 8250,
          }}
        />
      </div>
      <AbsoluteFill style={{ background: ink, opacity: terrainDim }} />
      <div
        style={{ position: absolute, transformOrigin: '0 0', transform: world }}
      >
        {Object.entries(geo.states).map(([id, [x, y, w, h]], i) => {
          const p = rise(t, stateStarts[i], 0.57);
          const drift = 1 - p;
          return (
            <Img
              key={id}
              src={asset(id + '.png')}
              style={{
                position: absolute,
                left: x,
                top: y,
                width: w,
                height: h,
                opacity: p * (1 - 0.19 * ending),
                transform: `translateY(${(-drift * 48) / z}px) scale(${1 + drift * 0.14})`,
              }}
            />
          );
        })}
      </div>
      <svg style={{ position: absolute, inset: 0 }} width="1080" height="1920">
        <g
          transform={`translate(540 960) rotate(${c.rotationDeg}) scale(${z}) translate(${-c.focusX} ${-c.focusY})`}
        >
          <path
            d={river.d}
            opacity={span(t, 7.3, 17, 0.45) * 0.43}
            stroke={ivory}
            strokeWidth={2.5 / z}
            fill="none"
            strokeDasharray={`${5 / z} ${7 / z}`}
          />
          <g opacity={1 - mark(16.4, 0.91)}>
            {line(mo, mark(11.49, 1.38), ice, 6)}
            {line(oh, mark(13.66, 1.23), ice, 6)}
          </g>
          {line(river, progress, gold, 6.7 + 1.8 * ending)}
        </g>
        <g
          opacity={
            span(t, 2.55, 11.78, 0.38) +
            span(t, 13.19, 14.46, 0.34) +
            span(t, 15.03, 18.55, 0.38)
          }
        >
          {[0, 0.5].map((o) => {
            const v = (t * 0.89 + o) % 1;
            return (
              <circle
                key={o}
                cx={hx}
                cy={hy}
                r={13 + v * 53}
                stroke={gold}
                opacity={(1 - v) * 0.89}
                fill="none"
                strokeWidth={3}
              />
            );
          })}
          <circle
            cx={hx}
            cy={hy}
            r={13}
            fill={ivory}
            stroke={ink}
            strokeWidth={5}
          />
        </g>
      </svg>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg,#041521f7 0%,#061624a0 13%,#05132700 35%,#03162500 65%,#02121fc2 88%,#041522 100%),radial-gradient(ellipse at 50% 49%,transparent 40%,#00111e65 85%)',
        }}
      />
      {opening > 0 && (
        <>
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(0deg,#071927 0%,transparent 33%,transparent 60%,#071927 97%)',
              opacity: opening,
            }}
          />
          {text(342, 'America’s', 104, rise(t, 0, 0.6) * opening, 'Book')}
          {text(
            517,
            'MISSISSIPPI',
            218,
            rise(t, 0.08, 0.73) * opening,
            'Tall',
            ivory,
            -2,
          )}
          {stamp(1487, 'FROM LAKE TO GULF', rise(t, 0.71, 0.73) * opening)}
        </>
      )}
      {lake > 0 && (
        <>
          <svg
            width={1080}
            height={1920}
            style={{ position: absolute, opacity: lake }}
          >
            <path
              d={`M${lx},${ly - 14} L540,823`}
              stroke={ivory}
              strokeWidth={3}
              strokeDasharray="8 8"
            />
          </svg>
          <div
            style={{
              ...center,
              top: 589,
              width: lakeSize,
              height: lakeSize,
              borderRadius: '50%',
              overflow: 'hidden',
              border: '6px solid ' + ivory,
              boxShadow: '0 18px 50px #04111e95',
            }}
          >
            <Img
              src={asset('lake.jpg')}
              style={{
                height: '100%',
                width: '100%',
                objectFit: 'cover',
                transform: `scale(${1.04 + 0.036 * (t - 3)})`,
              }}
            />
          </div>
          {stamp(238, 'MINNESOTA', lake)}
          {text(1258, 'Lake Itasca', 108, lake, 'Book')}
          {text(
            1410,
            '18 FEET WIDE',
            110,
            span(t, 5.53, 7.65, 0.39),
            'Tall',
            gold,
            1,
          )}
          {text(
            1690,
            'Greg Gjerdingen  /  CC BY 2.0',
            24,
            lake,
            'InterRiver',
            ivory,
            0.7,
            460,
          )}
        </>
      )}
      {pin(
        river.at(0.16828),
        'Minneapolis',
        span(t, 9.12, 10.67, 0.35),
        1,
        -83,
      )}
      {pin(river.at(0.47645), 'St. Louis', span(t, 11.02, 14.56, 0.42), 1, -89)}
      {pin(river.at(0.6589), 'Memphis', span(t, 15.44, 16.91, 0.33), -1, 85)}
      {pin(
        river.at(0.94607),
        'New Orleans',
        span(t, 20.69, 22.33, 0.44),
        -1,
        110,
        ivory,
        49,
      )}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(#061421 0%,#061421b5 18%,transparent 35%)',
          opacity: span(t, 11.35, 16, 0.55),
        }}
      />
      {[
        [mo, 11.49, 1.38],
        [oh, 13.66, 1.23],
      ].map((b, i) => {
        const path = i === 0 ? mo : oh,
          begin = Number(b[1]),
          dur = Number(b[2]),
          [x, y] = project(path.at(mark(begin, dur)));
        const v = clamp((t - begin - dur) / 0.7);
        return (
          <svg
            key={i}
            width={1080}
            height={1920}
            style={{
              position: absolute,
              opacity: span(t, begin, begin + dur + 0.71, 0.31),
            }}
          >
            <circle
              cx={x}
              cy={y}
              r={12 + v * 70}
              fill="none"
              stroke={ice}
              opacity={1 - v}
              strokeWidth={4}
            />
            <circle
              cx={x}
              cy={y}
              r={10}
              fill={ivory}
              stroke={ink}
              strokeWidth={3}
            />
          </svg>
        );
      })}
      {text(286, 'Missouri River', 90, span(t, 11.71, 13.9, 0.48), 'Book', ice)}
      {text(286, 'Ohio River', 90, span(t, 13.93, 15.91, 0.4), 'Book', ice)}
      {span(t, 8.08, 10.48, 0.47) > 0 &&
        stamp(1476, 'UPPER MISSISSIPPI', span(t, 8.08, 10.48, 0.47))}
      {pano > 0 && (
        <>
          {text(
            251,
            'TEN STATES',
            158,
            span(t, 16.95, 20.07, 0.53),
            'Tall',
            ivory,
            1,
          )}
          {labels.map(([id, x, y], i) => {
            const [u, v] = project([x, y]);
            return (
              <div
                key={id}
                style={{
                  ...center,
                  left: u,
                  top: v,
                  color: ivory,
                  fontSize: 36,
                  letterSpacing: 1,
                  fontWeight: 690,
                  textShadow: shadow,
                  opacity: span(t, 17.17 + 0.089 * i, 19.98, 0.29),
                }}
              >
                {id}
              </div>
            );
          })}
        </>
      )}
      {delta > 0 && (
        <AbsoluteFill
          style={{ clipPath: `circle(${delta * 1390}px at ${mx}px ${my}px)` }}
        >
          <Img
            src={asset('iss.jpg')}
            style={{
              height: '100%',
              width: '100%',
              objectFit: 'cover',
              objectPosition: '60% 50%',
              transform: `scale(${1.1 + 0.054 * (t - 22)}) translateY(${-1.55 * (t - 22)}%)`,
            }}
          />
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(#03141fee,transparent 49%,transparent 67%,#03141fd9)',
            }}
          />
          {text(366, 'The Delta', 141, span(t, 22.76, 25.91, 0.54), 'Book')}
          {stamp(520, 'LOUISIANA', span(t, 23.13, 25.85, 0.42))}
          {text(
            1671,
            'NASA  /  ISS072-E-575684',
            25,
            span(t, 22.79, 25.88, 0.49),
            'InterRiver',
            ivory,
            2,
            510,
          )}
        </AbsoluteFill>
      )}
      {ending > 0 && (
        <>
          {text(246, 'The Mississippi', 96, rise(t, 26.62, 0.65), 'Book')}
          {text(419, '2,350 MILES', 175, rise(t, 26.9, 0.77), 'Tall', gold)}
          {pin(
            geo.main[0],
            'Lake Itasca',
            rise(t, 27.5, 0.46),
            1,
            -50,
            ivory,
            42,
          )}
          {pin(
            river.at(1),
            'The Gulf',
            rise(t, 27.85, 0.52),
            -1,
            62,
            ivory,
            46,
          )}
        </>
      )}
      <AbsoluteFill
        style={{
          backgroundImage: `url("${staticFile('maps/v2/film-grain-tile.png')}")`,
          backgroundPosition: `${(frame % 7) * 49}px ${(frame % 5) * 65}px`,
          opacity: 0.045,
          mixBlendMode: 'overlay',
        }}
      />
      <AbsoluteFill
        style={{ background: ink, opacity: step(t, 29.52, 0.48) }}
      />
    </AbsoluteFill>
  );
};
