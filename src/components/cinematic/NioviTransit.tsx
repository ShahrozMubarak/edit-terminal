import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolateColors,
} from 'remotion';
import {
  dubai,
  fujairah,
  project,
  shore,
  narrows,
  points,
} from '../../geo/niovi';
import { evaluateWeightedInertia } from '../../cinematic/motionPhysics';
import '@fontsource-variable/inter';

const ink = '#101619',
  ivory = '#fff6df',
  amber = '#ffc058',
  red = '#a73a31';
const ease = (t: number, a: number, d = 0.39) =>
  evaluateWeightedInertia(t * 30, a * 30, d * 30, 'light');
const span = (t: number, a: number, b: number) =>
  ease(t, a) * (1 - ease(t, b, 0.26));
const path = 'M' + points.map((p) => p.join(',')).join(' L');
const lengths = [0];
for (let i = 1; i < points.length; i++)
  lengths[i] =
    lengths[i - 1] +
    Math.hypot(
      points[i][0] - points[i - 1][0],
      points[i][1] - points[i - 1][1],
    );
function routeFraction(progress: number) {
  const pos = progress * (points.length - 1);
  const i = Math.min(points.length - 2, Math.floor(pos));
  return (
    (lengths[i] + (lengths[i + 1] - lengths[i]) * (pos - i)) /
    lengths[points.length - 1]
  );
}
const N = project(narrows)!,
  D = project(dubai)!,
  F = project(fujairah)!;
const deg = Math.PI / 180;
type Key = [number, number, number, number, number];
const keys: Key[] = [
  [4, 985, 760, 1.57, -10],
  [6.5, D[0] + 46, D[1] - 61, 2.76, -6],
  [8.4, (D[0] + F[0]) / 2, D[1] - 59, 3.05, 1],
  [10.5, (D[0] + F[0]) / 2, D[1] - 69, 3.13, 2],
  [13.1, N[0] - 47, N[1] + 155, 2.26, 5],
  [15.35, N[0] - 42, N[1] + 151, 2.28, 3],
  [17.65, N[0] - 16, N[1] + 28, 3.28, -3],
  [20.1, N[0] + 25, N[1] + 10, 5.65, -9],
  [22.1, N[0] + 29, N[1] + 6, 5.97, -10],
  [23.9, N[0], N[1], 8.8, -4],
];
function camera(t: number) {
  let i = keys.findIndex((k) => k[0] >= t);
  if (i < 0) i = keys.length - 1;
  const a = keys[Math.max(0, i - 1)],
    b = keys[i];
  const v = evaluateWeightedInertia(
    t * 30,
    a[0] * 30,
    (b[0] - a[0]) * 30,
    'medium',
  );
  const [, x, y, z, r] = a.map((n, j) => n + (b[j] - n) * v);
  const tilt = 18;
  function screen([px, py]: number[]) {
    const dx = (px - x) * z,
      dy = (py - y) * z;
    const tx = dx * Math.cos(r * deg) - dy * Math.sin(r * deg),
      ty = dx * Math.sin(r * deg) + dy * Math.cos(r * deg);
    const k = 2700 / (2700 - ty * Math.sin(tilt * deg));
    return [960 + tx * k, 540 + ty * Math.cos(tilt * deg) * k];
  }
  return {
    z,
    screen,
    transform: `translate(960px,540px) perspective(2700px) rotateX(${tilt}deg) rotateZ(${r}deg) scale(${z}) translate(${-x}px,${-y}px)`,
  };
}
function Territory({
  id,
  d,
  t,
  z,
}: {
  id: string;
  d: string;
  t: number;
  z: number;
}) {
  const cue: Record<string, [number, string]> = {
    '784': [8.2, '#ba783b'],
    '512': [12.22, red],
    '364': [16.25, '#535f5f'],
  };
  const [start, tint] = cue[id] ?? [50, ink];
  const bright = interpolateColors(
    t,
    [start, start + 0.14, start + 0.65],
    ['#4b4d4b', '#fffcf0', tint],
  );
  const lift = 14 * span(t, start, start + 0.46) + 5 * ease(t, start + 0.15);
  return (
    <g>
      <path
        d={d}
        fill="#242728"
        stroke="#232427"
        strokeWidth={3 / z}
        transform={`translate(0 ${6 / z})`}
      />
      <path
        d={d}
        fill={bright}
        stroke="#ddcfac"
        strokeWidth={1.8 / z}
        transform={`translate(0 ${-lift / z})`}
      />
    </g>
  );
}
function Pin({
  at,
  dx,
  dy,
  name,
  opacity,
  hot = false,
}: {
  at: number[];
  dx: number;
  dy: number;
  name: string;
  opacity: number;
  hot?: boolean;
}) {
  const w = name.length * 27 + 56;
  const [x, y] = at;
  if (!opacity) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d={`M0 0L${dx} ${dy * opacity}`} stroke={ink} strokeWidth="7" />
      <path d={`M0 0L${dx} ${dy * opacity}`} stroke={ivory} strokeWidth="3" />
      <circle r="14" stroke={ivory} strokeWidth="5" fill={hot ? red : ink} />
      <g transform={`translate(${dx} ${dy * opacity})`}>
        <rect x={-w / 2} y="-37" width={w} height="74" rx="7" fill={ink} />
        <text
          fill={hot ? amber : ivory}
          y="15"
          textAnchor="middle"
          fontWeight="820"
          fontSize="42"
          letterSpacing="1"
        >
          {name}
        </text>
      </g>
    </g>
  );
}
function Relief({ t }: { t: number }) {
  const { screen, transform, z } = camera(t);
  const progress = evaluateWeightedInertia(
    t * 30,
    13.46 * 30,
    3.46 * 30,
    'medium',
  );
  const [nx, ny] = screen(points[110]);
  const j = Math.min(
    points.length - 2,
    Math.floor(progress * (points.length - 1)),
  );
  const [ux, uy] = points[j],
    [vx, vy] = points[j + 1];
  const bearing = Math.atan2(vy - uy, vx - ux) / deg;
  const sub = progress * (points.length - 1) - j;
  const [dx, dy] = screen(D),
    [fx, fy] = screen(F);
  const m = ease(t, 19.02, 0.6);
  const target = span(t, 16.43, 23.6);
  return (
    <AbsoluteFill style={{ background: '#192129' }}>
      <div
        style={{
          position: 'absolute',
          width: 2048,
          height: 1536,
          transformOrigin: '0 0',
          transform,
          background: '#869699',
        }}
      >
        <svg width="2048" height="1536" style={{ position: 'absolute' }}>
          <defs>
            <pattern
              id="survey"
              width={65536 / 360 / 4}
              height={65536 / 360 / 4}
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 0H46M0 0V46"
                stroke="#253335"
                strokeWidth=".65"
                opacity=".44"
              />
              <path d="M0 3V0H3" stroke="#29353a" strokeWidth=".9" />
            </pattern>
          </defs>
          <rect width="2048" height="1536" fill="url(#survey)" />
          {shore.map((p) => (
            <Territory key={p.id} {...p} t={t} z={z} />
          ))}
        </svg>
        <Img
          src={staticFile('niovi/relief.png')}
          style={{
            position: 'absolute',
            inset: 0,
            mixBlendMode: 'hard-light',
            opacity: 0.78,
          }}
        />
        <svg
          width="2048"
          height="1536"
          style={{ position: 'absolute', overflow: 'visible' }}
        >
          <g opacity={span(t, 13.1, 22.8)}>
            <path
              d={path}
              fill="none"
              stroke={ink}
              strokeWidth={9 / z}
              opacity=".48"
              strokeDasharray={`${10 / z} ${13 / z}`}
            />
            {[ink, amber].map((color, i) => (
              <path
                key={color}
                d={path}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - routeFraction(progress)}
                fill="none"
                stroke={color}
                strokeWidth={(i ? 10 : 17) / z}
                strokeLinecap="round"
              />
            ))}
            <g
              transform={`translate(${ux + (vx - ux) * sub} ${uy + (vy - uy) * sub}) rotate(${bearing}) scale(${1 / z})`}
              opacity={span(t, 13.43, 16.7)}
            >
              <path
                d="M-42 -14H13L44 0L13 14H-42Z"
                fill={ivory}
                stroke={ink}
                strokeWidth="5"
              />
              <rect x="-32" y="-9" width="14" height="18" fill={ink} />
            </g>
          </g>
        </svg>
      </div>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 46%, #10151450 84%, #0b1217a6 110%),linear-gradient(0deg,#10131690,transparent 19%,transparent 84%,#15171780)',
        }}
      />
      <svg width="1920" height="1080" style={{ position: 'absolute' }}>
        <g opacity={span(t, 8.6, 11.78)}>
          <path
            d={`M${dx} ${dy} L${fx} ${fy}`}
            stroke="#ffedca"
            strokeWidth="4"
            strokeDasharray="9 12"
          />
          <g
            transform={`translate(${(dx + fx) / 2} ${(dy + fy) / 2})`}
            opacity={span(t, 10.74, 11.62)}
          >
            <circle r="42" fill={ink} />
            <path
              d="M-17 -17L17 17M-17 17L17 -17"
              stroke={amber}
              strokeWidth="9"
            />
          </g>
        </g>
        <Pin
          at={screen(D)}
          dx={-140}
          dy={-125 + 215 * ease(t, 11.6, 1.25)}
          name="DUBAI"
          opacity={span(t, 6.03, 14.98)}
        />
        <Pin
          at={screen(F)}
          dx={150}
          dy={-106 + 195 * ease(t, 11.6, 1.25)}
          name="FUJAIRAH"
          opacity={span(t, 7.08, 14.98)}
        />
        <g opacity={span(t, 8.33, 10.95)}>
          <text
            x="960"
            y="903"
            fontWeight="820"
            fontSize="84"
            textAnchor="middle"
            fill={ivory}
            letterSpacing="-3"
          >
            United Arab Emirates
          </text>
        </g>
        <Pin
          name="OMAN"
          at={screen(project([56.25, 26.18])!)}
          dx={161}
          dy={104}
          opacity={span(t, 12.5, 18.35)}
          hot
        />
        <g opacity={target}>
          <circle
            cx={nx}
            cy={ny}
            r={57 + 20 * Math.sin(t * 4)}
            stroke={ivory}
            strokeWidth="3"
            fill="none"
          />
          <circle
            cx={nx}
            cy={ny}
            r="12"
            fill={amber}
            stroke={ink}
            strokeWidth="5"
          />
        </g>
        <g
          opacity={span(t, 16.44, 19.05)}
          transform={`translate(96 ${922 + 40 * (1 - target)})`}
        >
          <text
            fontSize="112"
            fontWeight="840"
            letterSpacing="-6"
            stroke={ink}
            strokeWidth="9"
            paintOrder="stroke"
            fill={ivory}
          >
            Strait of Hormuz
          </text>
        </g>
        <g opacity={m} transform={`translate(${1220 + 60 * (1 - m)} 444)`}>
          <path
            d={`M${nx - 1220} ${ny - 444} L-110 18H-32`}
            fill="none"
            stroke={ivory}
            strokeWidth="4"
          />
          <text
            fill={ivory}
            fontSize="208"
            fontWeight="890"
            letterSpacing="-12"
            stroke={ink}
            strokeWidth="9"
            paintOrder="stroke"
          >
            21
          </text>
          <text
            y="75"
            fontSize="57"
            fontWeight="780"
            fill={ivory}
            stroke={ink}
            strokeWidth="8"
            paintOrder="stroke"
          >
            nautical miles
          </text>
          <text
            y="143"
            fontSize="51"
            fontWeight="730"
            fill={amber}
            stroke={ink}
            strokeWidth="7"
            paintOrder="stroke"
          >
            ≈ 39 km
          </text>
        </g>
        <text x="95" y="997" fontSize="30" fill={ivory} fontWeight="630">
          {t < 18.7
            ? 'Illustrative route  /  Natural Earth + Mapzen'
            : 'Width at narrowest point  /  IEA'}
        </text>
      </svg>
    </AbsoluteFill>
  );
}
function Archive({ closing }: { closing: boolean }) {
  const { fps } = useVideoConfig(),
    s = useCurrentFrame() / fps;
  const zoom = closing
    ? 1.51 + s * 0.037
    : s < 1.94
      ? 2.13 + s * 0.07
      : 1.31 + (s - 1.94) * 0.062;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <OffthreadVideo
        muted
        src={staticFile(closing ? 'niovi/close.mp4' : 'niovi/open.mp4')}
        style={{
          width: '100%',
          height: '100%',
          transform: `translate(${!closing && s < 1.94 ? 620 : 0}px,0px) scale(${zoom})`,
          filter: 'contrast(1.26) sepia(.28)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 30%,#040c1377 88%),linear-gradient(0deg,#0b121fe6,transparent 23%,transparent 78%,#0b1017c7)',
        }}
      />
      <svg width="1920" height="1080" style={{ position: 'absolute' }}>
        <text
          x="92"
          y="112"
          fontWeight="700"
          fontSize="37"
          fill={ivory}
          letterSpacing="4"
        >
          03 MAY 2023
        </text>
        <text
          x="1826"
          y="112"
          fontWeight="620"
          fontSize="32"
          fill={ivory}
          textAnchor="end"
        >
          STRAIT OF HORMUZ
        </text>
        {!closing && s < 1.94 && (
          <g opacity={ease(s, 0.38)}>
            <ellipse
              cx={1580 - 400 * zoom}
              cy={706 - 55 * s}
              rx={139}
              ry={94}

              fill="none"
              stroke={amber}
              strokeWidth="7"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - ease(s, 0.41, 0.66)}
            />
          </g>
        )}
        {!closing && s > 1.94 && (
          <g opacity={ease(s, 2.05)}>
            <text
              x="93"
              y="921"
              fontSize="132"
              fontWeight="860"
              letterSpacing="-5"
              fill={ivory}
            >
              NIOVI
            </text>
          </g>
        )}
        {closing && (
          <g opacity={ease(s, 3.03)}>
            <text
              x="92"
              y="905"
              fontSize="104"
              fontWeight="830"
              letterSpacing="-5"
              fill={ivory}
            >
              Forced to turn back.
            </text>
          </g>
        )}
        <text x="95" y="996" fontWeight="600" fontSize="30" fill={ivory}>
          Footage courtesy of the U.S. Navy
        </text>
        {closing && (
          <text x="95" y="1040" fontSize="26" fill={ivory}>
            The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.
          </text>
        )}
      </svg>
    </AbsoluteFill>
  );
}

export function NioviTransit() {
  const { fps } = useVideoConfig(),
    t = useCurrentFrame() / fps;
  const reveal = ease(t, 4.14, 0.9),
    exit = ease(t, 23.22, 0.51);
  return (
    <AbsoluteFill
      style={{
        fontFamily: 'Inter Variable, sans-serif',
        background: ink,
        overflow: 'hidden',
      }}
    >
      <Sequence durationInFrames={Math.round(5.1 * fps)}>
        <Archive closing={false} />
      </Sequence>
      {t >= 4.12 && t < 23.8 && (
        <AbsoluteFill
          style={{ clipPath: `circle(${reveal * 77}% at 50% 50%)` }}
        >
          <Relief t={t} />
        </AbsoluteFill>
      )}
      <Sequence from={Math.round(23.2 * fps)}>
        <AbsoluteFill style={{ opacity: exit }}>
          <Archive closing />
        </AbsoluteFill>
      </Sequence>
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: '-30%',
            height: '160%',
            width: 600,
            left: i ? 1880 + ease(t, 0, 2) * 420 : -560 - ease(t, 0, 2) * 420,
            transform: 'rotate(14deg)',
            filter: 'blur(24px)',
            background: '#060b10cc',
          }}
        />
      ))}
      <AbsoluteFill
        style={{
          background: 'url(' + staticFile('maps/v2/film-grain-tile.png') + ')',
          opacity: 0.11,
          mixBlendMode: 'overlay',
        }}
      />
      <AbsoluteFill
        style={{ background: '#060b0e', opacity: ease(t, 29.26, 0.72) }}
      />
    </AbsoluteFill>
  );
}
