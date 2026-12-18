import '@fontsource-variable/inter';
import { geoMercator, geoOrthographic, geoPath, geoGraticule10 } from 'd3-geo';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../theme/brand';
import { loadWorldCountries, HORMUZ_FEEDER_COORDS } from '../../geo/worldData';

const { background: ink, goldAccent: gold, primaryText: paper } = BRAND.colors;
const aqua = '#91e5d4';
const list = (n: number) => Array.from({ length: n }, (_, i) => i);
const ease = (t: number, start: number, d = 0.65) =>
  BRAND.easing.editorialSettle(Math.min(1, Math.max(0, (t - start) / d)));
const position = HORMUZ_FEEDER_COORDS[0];
const countries = loadWorldCountries('50m').features;
function Label({
  x,
  y,
  size = 42,
  fill = paper,
  children,
  align = 'start',
}: {
  x: number;
  y: number;
  size?: number;
  fill?: string;
  children: string;
  align?: 'start' | 'middle' | 'end';
}) {
  return (
    <text
      x={x}
      y={y}
      fontWeight={size > 65 ? 810 : 620}
      textAnchor={align}
      letterSpacing={size > 65 ? -size * 0.055 : 0}
      fontSize={size}
      fill={fill}
    >
      {children}
    </text>
  );
}
function Ship({ gas = false }: { gas?: boolean }) {
  return (
    <g strokeLinejoin="round">
      <path d="M0 0H1220L1170 89H46Z" fill="#b74734" />
      <path d="M0 0L8 -50H944L1000 -82H1235L1184 56H27Z" fill="#112534" />
      <path d="M24 10H1175" stroke="#5c8094" strokeWidth="4" />
      {list(22).map((i) => (
        <circle key={i} cx={44 + 50 * i} cy="-18" r={4} fill="#f6dc9d" />
      ))}
      <path d="M61 -47V-193H245V-47Z" fill="#d9d8c6" />
      <path d="M180 -193V-47H245V-193" fill="#81939a" />
      <path d="M32 -190L24 -226H258L249 -190Z" fill={paper} />
      {list(9).map((i) => (
        <path key={i} d={`M${45 + i * 23} -219h18v19h-18z`} fill="#224056" />
      ))}
      {list(3).map((i) => (
        <path
          key={i}
          d={`M73 ${-170 + i * 41}h91`}
          stroke={ink}
          strokeWidth="12"
          strokeDasharray="16 10"
        />
      ))}
      <path
        d="M100 -226V-304M65 -268H135M84 -290H115M1130 -82V-163M1101 -130H1159"
        stroke={ink}
        strokeWidth="7"
      />
      <path d="M100 -301l62 11 -62 12Z" fill="#db503b" />
      <path d="M265 -50V-159H324V-50" fill="#b54232" />
      <path d="M265 -159H324V-135H265Z" fill={ink} />
      {gas
        ? list(4).map((i) => (
            <g key={i} transform={`translate(${420 + i * 161} -124)`}>
              <circle r="80" fill="url(#tank)" />
              <path
                d="M-80 -8H80 M0 -80V-106h28"
                fill="none"
                stroke="#546675"
                strokeWidth="6"
              />
            </g>
          ))
        : list(5).map((i) => (
            <g key={i} transform={`translate(${380 + i * 123} -45)`}>
              <path
                d="M0 0V-67H16V0M0 -55L80 -20"
                fill="none"
                stroke="#243641"
                strokeWidth="10"
              />
              <path d="M-41 -18H80" stroke="#e8ae57" strokeWidth="9" />
            </g>
          ))}
      <path
        d="M340 -50H941L1000 -84H1230"
        fill="none"
        stroke="#d6d6c5"
        strokeWidth="6"
      />
      <path
        d="M350 -51H930"
        stroke="#afb5a8"
        strokeWidth="30"
        strokeDasharray="4 23"
      />
      <circle cx="1145" cy="-24" r="14" fill="#040f18" />
      <path d="M0 83Q-260 53 -480 95L1166 96L1212 61L1088 85Z" fill="#d6edef" />
    </g>
  );
}

// Short reaction cutaway, seen from the bridge through foreground framing.
function WatchOfficer({ t }: { t: number }) {
  const blink = Math.abs(t - 1.2) < 0.07;
  return (
    <g
      transform={`translate(${1420 - 84 * ease(t, 0)} ${460 + Math.cos(t * 3) * 6}) scale(1.32)`}
      stroke="#091625"
      strokeWidth="8"
      strokeLinejoin="round"
    >
      <path
        d="M-980 -400H245V-360H-980ZM-965 -400H-891L-1110 560H-1184ZM-1210 274H800V330H-1210Z"
        fill="#122739"
      />
      <path
        d="M-325 600L-288 226Q-270 157 -104 138H99Q277 161 308 240L395 610Z"
        fill="#244359"
      />
      <path
        d="M-104 130L-6 351L114 141L135 240L70 256L99 297L-12 441L-134 276L-94 244L-148 223Z"
        fill="#447088"
      />
      <path d="M-83 111L-17 320L71 143L53 40H-70Z" fill="#ba7759" />
      <g transform={`rotate(${-6 + 5 * ease(t, 0.7)} 0 110)`}>
        <path
          d="M-159 -158Q-203 -64 -179 -33L-218 12L-173 26Q-153 124 -77 140Q82 165 112 16L163 -127Z"
          fill="#e8a77b"
        />
        <path
          d="M72 -118Q31 -31 75 52Q-12 118 -118 97Q-58 183 66 118L151 -28L136 -148Z"
          fill="#ca825e"
          stroke="none"
        />
        <path
          d="M-177 32Q-148 65 -117 51Q-53 18 -6 56L41 10L53 -96L152 -130Q196 52 111 80Q75 185 -88 157Q-166 146 -177 32Z"
          fill="#172837"
        />
        <path d="M44 -50C118 -113 155 10 61 10" fill="#e8a77b" />
        <path
          d="M73 -24Q114 -54 86 -13M-148 93L-87 89"
          stroke="#a55e48"
          fill="none"
        />
        <path
          d="M-168 -78L-107 -64M-60 -73L6 -90"
          strokeWidth="17"
          strokeLinecap="round"
        />
        {[-140, -42].map((x) => (
          <g
            key={x}
            transform={`translate(${x} -28) scale(1 ${blink ? 0.1 : 1})`}
          >
            <ellipse rx="25" ry="28" fill={paper} />
            <circle cx={-10 + 14 * ease(t, 1.28)} cy="3" r="10" fill={ink} />
          </g>
        ))}
        <path
          d="M-173 -107L-231 -188Q-92 -330 133 -231Q194 -222 149 -122Z"
          fill="#f1eee0"
        />
        <path
          d="M-185 -151L150 -162L145 -103L-245 -86Q-256 -104 -185 -151Z"
          fill="#172838"
        />
        <path d="M-181 -139L129 -148" stroke={gold} strokeWidth="9" />
        <circle cx="-61" cy="-193" r="26" fill={gold} />
      </g>
      <path
        d="M-267 211L-163 178M165 186L279 214"
        stroke={gold}
        strokeWidth="23"
      />
      <g transform={`translate(-172 ${316 - 172 * ease(t, 0.14)}) rotate(-8)`}>
        <path d="M-21 17V-109M-56 -36H14V108H-56Z" fill="#151f28" />
        <path d="M-38 -16V31" stroke={gold} strokeWidth="17" />
        <path
          d="M-67 38Q-119 -39 -112 86L-63 158L2 123L12 49Z"
          fill="#e7a475"
        />
        <path d="M-79 125L9 102L107 340L-46 368Z" fill="#244359" />
      </g>
    </g>
  );
}

function Sea({ t, gas, dusk }: { t: number; gas: boolean; dusk: boolean }) {
  const scale = dusk
    ? 1.01 - t * 0.043
    : gas
      ? 1.02 - 0.18 * ease(t, 0, 4)
      : 1.78 - 1.0 * ease(t, 0, 2.4);
  const x = 960 + (t - 5) * 52;
  return (
    <>
      <rect
        width="1920"
        height="1080"
        fill={dusk ? 'url(#sunset)' : 'url(#sky)'}
      />
      <circle
        cx={1470 - t * 7}
        cy={(dusk ? 485 : 548) + t * 6}
        r={dusk ? 222 : 149}
        fill="#ffdf9d"
      />
      {list(3).map((k) => (
        <path
          key={k}
          fill={['#777785', '#435465', '#203c50'][k]}
          opacity={0.68 + k * 0.14}
          d={
            `M-200 826` +
            list(64)
              .map(
                (i) =>
                  'L' +
                  (i * 40 - 200 - t * (k + 1) * 4) +
                  ' ' +
                  (572 +
                    k * 68 +
                    66 * Math.sin(i * 0.35 + k) +
                    22 * Math.cos(i * 1.4) +
                    15 * Math.sin(i * 2.2)),
              )
              .join(' ') +
            'V840H-200Z'
          }
        />
      ))}
      <rect y={747} width="1920" height={333} fill="url(#ocean)" />
      {list(145).map((i) => (
        <path
          key={i}
          d={`M${((i * 347 + 3000 - t * (29 + (i % 43))) % 2280) - 200} ${754 + ((i * 61) % 324)}h${30 + (i % 8) * 20}`}
          stroke={i % 5 ? '#94ced5' : gold}
          opacity={0.09 + (i % 6) * 0.035}
          strokeWidth={2 + (i % 4)}
        />
      ))}
      {list(36).map((i) => (
        <path
          key={i}
          d={`M${1390 - t * 7 - 7 * i + Math.sin(i * 4 + t * 2) * 56} ${750 + i * 9}h${83 + i * 14}`}
          stroke="#ffb76c"
          opacity={0.44 - i * 0.011}
          strokeWidth="5"
        />
      ))}
      <g
        transform={`translate(${x} ${812 + 4 * Math.sin(t * 1.4)}) scale(${scale}) translate(-610 -90)`}
      >
        <Ship gas={gas} />
      </g>
      {list(5).map((i) => (
        <path
          key={i}
          fill="none"
          stroke="#a6cbce"
          opacity=".48"
          strokeWidth={3 + i}
          d={`M${x - 760 - i * 66 - t * 22} ${816 + i * 13}q130 -10 230 0t340 0`}
        />
      ))}
    </>
  );
}

const project = geoMercator()
  .center(position)
  .translate([960, 540])
  .scale(10300);
const region = countries
  .filter((c) =>
    ['364', '512', '784', '682', '634', '048', '368', '414'].includes(
      String(c.id),
    ),
  )
  .map((c) => ({ id: c.id, d: geoPath(project)(c) ?? '' }));
const globe = geoOrthographic()
  .rotate([-79, -25])
  .scale(632)
  .translate([1290, 592]);
const globePath = geoPath(globe);
const world = loadWorldCountries('110m').features.map((c) => ({
  id: String(c.id),
  d: globePath(c) ?? '',
}));
const grid = globePath(geoGraticule10()) ?? '';
const [gx, gy] = globe(position)!;
const destinations = [
  ['156', 'China'],
  ['356', 'India'],
  ['392', 'Japan'],
  ['410', 'South Korea'],
];

function MapShot({
  t,
  asia,
  headline,
}: {
  t: number;
  asia: boolean;
  headline: string;
}) {
  if (asia || t < 2.1)
    return (
      <>
        <g
          transform={`translate(${gx} ${gy}) scale(${asia ? 1 + t * 0.008 : 1 + 0.12 * t + 0.65 * ease(t, 1, 1.1)}) translate(${-gx} ${-gy})`}
        >
          <circle cx="1290" cy="592" r="632" fill="#10354b" />
          {world.map(({ d, id }, i) => {
            const index = destinations.findIndex((a) => a[0] === id);
            return (
              <path
                key={i}
                d={d}
                fill={
                  asia && index >= 0 && t > 4 + index * 0.83 ? gold : '#587477'
                }
                stroke="#172f42"
                strokeWidth="1.3"
              />
            );
          })}
          <path d={grid} stroke="#d1e4eb" opacity=".18" fill="none" />
          <circle cx="1290" cy="592" r="632" fill="url(#shade)" />
          <circle cx={gx} cy={gy} r="11" fill={aqua} />
          <circle
            cx={gx}
            cy={gy}
            r={15 + ((t * 21) % 52)}
            fill="none"
            stroke={aqua}
            strokeWidth="3"
          />
        </g>
        <rect width="1920" height="1080" fill="url(#scrim)" />
        <Label x={98} y={334} size={asia ? 223 : 129} fill={gold}>
          {asia ? headline : 'Strait of'}
        </Label>
        <Label x={101} y={asia ? 421 : 477} size={asia ? 64 : 159}>
          {asia ? 'to Asia' : 'Hormuz'}
        </Label>
        {asia && (
          <>
            <Label x={104} y={492} size={36}>
              Crude oil and condensate
            </Label>
            {destinations.map(([, name], i) => (
              <g key={name} opacity={ease(t, 4 + i * 0.83)}>
                <Label x={104} y={615 + i * 73} size={47} fill={gold}>
                  {name}
                </Label>
              </g>
            ))}
          </>
        )}
      </>
    );
  if (t < 6.1) {
    const zoom = 0.58 + 0.6 * ease(t, 2.1, 4);
    return (
      <>
        <g transform={`translate(960 540) scale(${zoom}) translate(-960 -540)`}>
          {region.map(({ d, id }) => (
            <path
              d={d}
              key={id}
              stroke={paper}
              strokeOpacity=".4"
              strokeWidth="2.5"
              fill={
                String(id) === '364'
                  ? '#8b4843'
                  : String(id) === '512'
                    ? '#407670'
                    : '#304457'
              }
            />
          ))}
          <circle
            cx="960"
            cy="540"
            r={75 + 12 * Math.sin(t * 4)}
            fill="none"
            stroke={gold}
            strokeWidth="6"
            strokeDasharray="12 7"
          />
        </g>
        <Label x={960} align="middle" y={214} size={69}>
          IRAN
        </Label>
        <path
          d={`M${960 - 15 * zoom} ${540 + 92 * zoom} L1110 784 H1160`}
          stroke={paper}
          strokeWidth={4}
          fill="none"
        />
        <Label x={1182} y={802} size={54}>
          OMAN
        </Label>
        <g opacity={ease(t, 3.3)}>
          <path d="M1044 540h115" stroke={gold} strokeWidth={5} />
          <Label x={1180} y={562} size={88} fill={gold}>
            21 nmi
          </Label>
          <Label x={1184} y={626} size={41}>
            ≈ 39 km across
          </Label>
        </g>
      </>
    );
  }
  return (
    <>
      <Label x={96} y={242} size={103}>
        Two shipping lanes
      </Label>
      {list(3).map((i) => (
        <g key={i} transform={`translate(0 ${324 + i * 193})`}>
          <rect
            width="1920"
            height="182"
            fill={i === 1 ? 'url(#hatch)' : '#123448'}
          />
          <Label x={99} y={108} size={44}>
            {['Inbound', 'Buffer', 'Outbound'][i]}
          </Label>
          <Label x={1820} align="end" y={110} size={52} fill={gold}>
            2 nmi
          </Label>
          {i !== 1 && (
            <g
              transform={`translate(${960 + (i - 1) * (t - 8) * 198} 90) scale(${i - 1} 1)`}
            >
              <path
                d="M-330 0H-100"
                stroke={aqua}
                strokeDasharray="15 13"
                strokeWidth="5"
              />
              <path
                d="M-128 -39H65Q125 -36 150 0Q125 36 65 39H-128Z"
                fill={paper}
              />
              <rect x="-111" y="-33" width="46" height="66" fill={gold} />
              <path
                d="M-48 0H77"
                stroke="#436574"
                strokeDasharray="34 10"
                strokeWidth="53"
              />
            </g>
          )}
        </g>
      ))}
    </>
  );
}

function Pipes({ t, headline }: { t: number; headline: string }) {
  if (t < 4.9)
    return (
      <>
        <rect width="1920" height="1080" fill="#eee7d7" />
        <Label x={96} y={280} size={136} fill={ink}>
          {headline}
        </Label>
        {['Saudi Arabia', 'UAE'].map((country, i) => (
          <g
            key={country}
            transform={`translate(100 ${505 + i * 246})`}
            opacity={ease(t, i * 1.85)}
          >
            <Label x={0} y={15} size={55} fill={ink}>
              {country}
            </Label>
            <path d="M402 0H1280" stroke="#c4baa6" strokeWidth="62" />
            <path
              d="M402 0H1280"
              stroke="#11445b"
              strokeWidth="48"
              pathLength={100}
              strokeDasharray={`${100 * ease(t, 0.2 + i * 1.85, 2.8)} 100`}
            />
            <path
              d="M402 0H1280"
              stroke={gold}
              strokeWidth="9"
              strokeDasharray="34 80"
              strokeDashoffset={-t * 155}
              opacity={ease(t, 1.2 + i * 1.85)}
            />
            {list(8).map((k) => (
              <rect
                key={k}
                x={417 + k * 118}
                y={-39}
                width="16"
                height="78"
                fill="#97754c"
              />
            ))}
            <Label x={1320} y={18} size={57} fill={ink}>
              {i ? 'Fujairah' : 'Red Sea'}
            </Label>
          </g>
        ))}
      </>
    );
  t -= 4.9;
  return (
    <>
      <rect width="1920" height="1080" fill="#eee7d7" />
      <Label x={97} y={285} size={146} fill={ink}>
        {headline}
      </Label>
      <Label x={106} y={373} size={46} fill={ink}>
        Saudi East–West pipeline / UAE to Fujairah
      </Label>
      {list(2).map((i) => (
        <g key={i} transform={`translate(104 ${462 + i * 244})`}>
          <rect width="1690" height="85" rx="6" fill="#d2cdbe" />
          <rect
            width={1690 * (i ? 0.13 : 1) * ease(t, 0.05 + i * 1.7, 2.4)}
            height="85"
            rx="6"
            fill={i ? '#a63b26' : '#144459'}
          />
          {list(19).map((k) => (
            <path
              d={`M${84.5 * (k + 1)} 0v85`}
              key={k}
              stroke={paper}
              strokeWidth="3"
              opacity=".7"
            />
          ))}
          <Label x={0} y={151} size={41} fill={ink}>
            {i
              ? 'Potential spare pipeline capacity'
              : 'Oil through Hormuz in 2024'}
          </Label>
          <g opacity={ease(t, 0.45 + i * 1.25)}>
            <Label
              x={1686}
              align="end"
              y={151}
              size={54}
              fill={i ? '#a63b26' : ink}
            >
              {i ? '~2.6 million b/d' : '20 million b/d'}
            </Label>
          </g>
        </g>
      ))}
    </>
  );
}

export function HormuzAtlas({
  shot,
  headline,
}: {
  shot?: string;
  headline: string;
}) {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const gas = shot === 'gas',
    dusk = shot === 'dusk',
    pipes = shot === 'pipes';
  const color = pipes ? ink : paper;
  return (
    <svg
      viewBox="0 0 1920 1080"
      width="100%"
      height="100%"
      style={{ background: ink, fontFamily: 'Inter Variable, sans-serif' }}
    >
      <defs>
        {(
          [
            ['sky', '#081827', '#35566a', '#ffc48a'],
            ['sunset', '#151526', '#ab5046', '#ffbb65'],
            ['ocean', '#386576', '#0c3043', ink],
          ] as const
        ).map(([id, a, b, c]) => (
          <linearGradient key={id} id={id} x2="0%" y2="100%">
            <stop stopColor={a} />
            <stop offset=".52" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        ))}
        <radialGradient id="tank" cx=".27" cy=".2" r=".86">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#6c8091" />
        </radialGradient>
        <radialGradient id="shade" cx=".38" cy=".33" r=".66">
          <stop stopColor="#000" stopOpacity="0" />
          <stop offset=".68" stopOpacity=".04" />
          <stop offset="1" stopColor="#020c18" stopOpacity=".9" />
        </radialGradient>
        <linearGradient id="scrim">
          <stop stopColor={ink} />
          <stop offset=".32" stopColor={ink} />
          <stop offset=".62" stopColor={ink} stopOpacity="0" />
        </linearGradient>
        <pattern
          id="hatch"
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(40)"
        >
          <rect width="8" height="28" fill="#ffffff13" />
        </pattern>
      </defs>
      {shot === 'lanes' || shot === 'asia' ? (
        <MapShot t={t} asia={shot === 'asia'} headline={headline} />
      ) : pipes ? (
        <g
          transform={`translate(960 540) scale(${1 + t * 0.003}) translate(-960 -540)`}
        >
          <Pipes t={t} headline={headline} />
        </g>
      ) : (
        <>
          <Sea t={t} gas={gas} dusk={dusk} />
          {gas && t >= 8 && <WatchOfficer t={t - 8} />}
          <g
            transform={`translate(0 ${50 * (1 - ease(t, 0))})`}
            opacity={ease(t, shot === 'tanker' ? 0.88 : 0)}
          >
            <Label x={93} y={300} size={dusk ? 198 : 156}>
              {gas && t < 3 ? 'Persian Gulf' : headline}
            </Label>
            <Label x={103} y={389} size={57} fill="#ffe6b1">
              {gas
                ? t < 3
                  ? 'to the open ocean'
                  : 'of global LNG trade'
                : dusk
                  ? 'The narrow gate'
                  : 'barrels of oil per day'}
            </Label>
          </g>
          {!dusk && !(gas && t >= 8) && (
            <g opacity={ease(t, gas ? 4 : 3.4)} transform="translate(1540 240)">
              <circle r="128" fill="none" stroke="#ffffff44" strokeWidth="22" />
              <circle
                r="128"
                stroke={gold}
                strokeWidth="22"
                fill="none"
                pathLength="100"
                strokeDasharray={`${20 * ease(t, gas ? 4 : 3.4, 1.5)} 100`}
                transform="rotate(-90)"
              />
              <Label x={0} y={24} align="middle" size={72}>
                20%
              </Label>
            </g>
          )}
          {shot === 'tanker' && (
            <g opacity={ease(t, 4)}>
              <Label x={1540} y={416} align="middle" size={38}>
                of global oil use
              </Label>
            </g>
          )}
        </>
      )}
      <Label x={100} y={95} size={32} fill={color}>
        {shot === 'lanes'
          ? 'GEOGRAPHY    /    HORMUZ'
          : pipes
            ? 'ENERGY    /    CAPACITY'
            : 'ENERGY    /    2024'}
      </Label>
      <Label x={100} y={1000} size={30} fill={color}>
        {shot === 'lanes'
          ? 'IEA    /    Nautical miles   ·   Schematic'
          : pipes
            ? 'U.S. EIA    /    June 2025 estimate   ·   Barrels per day'
            : 'U.S. EIA    /    2024 trade data'}
      </Label>
      {dusk && (
        <rect
          width="1920"
          height="1080"
          fill={ink}
          opacity={Math.min(1, Math.max(0, (t - 7.87) * 1.65))}
        />
      )}
    </svg>
  );
}
