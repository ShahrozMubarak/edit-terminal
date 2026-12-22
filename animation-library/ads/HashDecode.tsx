import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { evaluateWeightedInertia as inertia } from "../../src/cinematic/motionPhysics";
import type { ReactNode } from "react";
const cream = "#f2efe6",
  ink = "#101418",
  gold = "#eac38b",
  mint = "#9ed5bb",
  blue = "#9fbad6";
const clip = (x: number) => Math.max(0, Math.min(1, x));
const go = (t: number, a: number, d = 0.65) =>
  inertia(t * 30, a * 30, d * 30, "light");
const ease = (t: number, a: number, d = 0.65) =>
  Easing.inOut(Easing.cubic)(clip((t - a) / d));
const move = (x: number, y: number, s = 1, r = 0) =>
  `translate(${x} ${y}) rotate(${r}) scale(${s})`;
const txt = (
  x: number,
  y: number,
  s: number,
  text: string,
  color = cream,
  anchor: "start" | "middle" | "end" = "start",
  weight = 630,
) => (
  <text
    x={x}
    y={y}
    fill={color}
    fontSize={s}
    fontWeight={weight}
    letterSpacing={-s * 0.054}
    textAnchor={anchor}
  >
    {text}
  </text>
);
const micro = (x: number, y: number, str: string, color = cream) => (
  <text
    x={x}
    y={y}
    fill={color}
    fontSize={23}
    letterSpacing={3}
    fontWeight={600}
  >
    {str}
  </text>
);
const frame = (w: number, h: number, c = gold) => (
  <path
    d={`M0 50V21Q0 0 21 0H62 M${w - 62} 0H${w - 21}Q${w} 0 ${w} 21V50 M0 ${h - 50}V${h - 21}Q0 ${h} 21 ${h}H62 M${w - 62} ${h}H${w - 21}Q${w} ${h} ${w} ${h - 21}V${h - 50}`}
    stroke={c}
    strokeWidth={4}
    fill="none"
  />
);
const tick = (p: number, color = ink) => (
  <path
    d="M-22 0L-6 16L24 -16"
    stroke={color}
    strokeWidth="8"
    pathLength="1"
    strokeDasharray="1"
    strokeDashoffset={1 - p}
    strokeLinecap="round"
    strokeLinejoin="round"
    fill="none"
  />
);
const layer = (
  x: number,
  y: number,
  w: number,
  h: number,
  body: ReactNode,
  c = gold,
) => (
  <g transform={move(x, y)}>
    <rect
      width={w}
      height={h}
      rx="22"
      fill="#191f25"
      stroke="#41474c"
      strokeWidth={2}
    />
    {frame(w, h, c)}
    {body}
  </g>
);
function Checkout({ t }: { t: number }) {
  const pull = ease(t, 1.46, 1.1),
    press = go(t, 1.18, 0.23) - go(t, 1.4, 0.39),
    done = go(t, 1.38, 0.4),
    leave = ease(t, 4.38, 0.65);
  const button = (0.11 + 0.89 * go(t, -0.04, 0.62)) * (1 - 0.065 * press);
  return (
    <>
      <rect width="1920" height="1080" fill={cream} opacity={pull} />
      <g
        transform={move(
          960 + 403 * pull - 1600 * leave,
          540 - 3 * pull,
          1.48 - 0.55 * pull + (0.06 * t) / 5,
          -5 * pull + 7 * leave,
        )}
      >
        <g transform={move(-421, -455)} opacity={go(t, 1.65, 0.52)}>
          <rect
            width="842"
            height="910"
            rx="50"
            fill="#000"
            opacity=".1"
            transform="translate(9,19)"
          />
          <rect width="842" height="910" rx="50" fill={ink} />
          {txt(60, 104, 53, "Checkout")}
          {micro(627, 95, "01 / 01", gold)}
          <rect
            x="55"
            y="157"
            width="732"
            height="388"
            rx="27"
            fill="#a8b8b2"
          />
          <g
            transform={move(
              420,
              356,
              1 + go(t, 1.78) * 0.06,
              -9 + 5 * ease(t, 2, 2.5),
            )}
          >
            <ellipse cy="140" rx="243" ry="22" fill="#162120" opacity=".2" />
            <rect
              x="-218"
              y="-128"
              width="436"
              height="264"
              rx="55"
              fill="#252b2b"
            />
            <rect
              x="-218"
              y="-138"
              width="436"
              height="260"
              rx="55"
              fill="url(#alloy)"
              stroke="#fcf6dc"
              strokeWidth="3"
            />
            <rect
              x="-196"
              y="-116"
              width="265"
              height="216"
              rx="38"
              fill="url(#grille)"
            />
            <g transform={move(136, -45, 1, go(t, 2.3, 1.65) * 160 - 110)}>
              <circle r="51" fill="#262724" />
              <circle r="44" fill="url(#knob)" />
              <path d="M0 -39V-17" stroke={ink} strokeWidth="5" />
            </g>
            <circle cx="136" cy="51" r="7" fill="#304237" />
          </g>
          {txt(60, 621, 43, "Mono   /   Speaker")}
          {txt(782, 621, 43, "$ 89", cream, "end")}
          <path d="M60 670H782" stroke="#585858" strokeWidth="2" />
        </g>
        <g transform={move(0, 320 * pull, button)}>
          <rect
            width="724"
            height="133"
            x="-362"
            y="-66"
            rx="66"
            fill={done > 0.2 ? mint : cream}
          />
          <g opacity={go(t, 0.17, 0.3) * (1 - clip(done * 2))}>
            {txt(-283, 22, 62, "Place order", ink)}
            <path
              d="M224 0H295M265 -29L295 0L265 29"
              stroke={ink}
              fill="none"
              strokeWidth="6"
            />
          </g>
          <g opacity={clip(done * 2 - 1)}>
            {txt(-275, 21, 59, "Order placed", ink)}
            <g transform="translate(253 0)">{tick(done)}</g>
          </g>
        </g>
      </g>
      <g
        transform={move(
          1730 - 390 * go(t, 0.36, 0.91) + 710 * pull,
          1110 - 535 * go(t, 0.36, 0.91) + 250 * pull,
          1 - 0.15 * press,
        )}
        opacity={1 - pull}
      >
        <circle
          r={8 + 145 * go(t, 1.21, 0.72)}
          stroke={gold}
          fill="none"
          opacity={press}
          strokeWidth="4"
        />
        <path
          d="M0 0L33 111L54 70L103 65Z"
          fill={ink}
          stroke={cream}
          strokeWidth="6"
        />
      </g>
      <g
        transform={move(130 - 1100 * leave, 427 + 100 * (1 - go(t, 2, 0.75)))}
        opacity={go(t, 2, 0.7)}
      >
        {micro(6, -108, "THE CUSTOMER SEES", ink)}
        {txt(0, 42, 162, "One tap.", ink)}
        <g
          opacity={go(t, 3.02)}
          transform={move(0, 94 + 50 * (1 - go(t, 3.02)))}
        >
          {txt(5, 66, 59, "What happens next?", ink)}
        </g>
      </g>
      <rect x={1920 * (1 - leave)} width={1920} height={1080} fill={ink} />
    </>
  );
}
const paths = [
  "M-620 0H-90",
  "M95 0H241Q305 0 305 -64V-221Q305 -285 369 -285H599",
  "M95 0H599",
  "M95 0H241Q305 0 305 64V221Q305 285 369 285H599",
];
function Network({ t }: { t: number }) {
  const end = ease(t, 8.3, 0.7),
    shift = ease(t, 5.08, 1.46);
  return (
    <g
      transform={move(
        1190 - 197 * shift - 2966 * end,
        520 + 1544 * end,
        0.76 + 0.18 * shift + 4.46 * end + 0.032 * ease(t, 6.58, 2.1),
      )}
    >
      {paths.map((d, i) => {
        const p = ease(t, [5.05, 5.69, 6.01, 6.35][i], 0.91);
        return (
          <g key={i}>
            <path d={d} stroke="#374148" strokeWidth="4" fill="none" />
            <path
              d={d}
              stroke={[cream, mint, gold, blue][i]}
              strokeWidth="5"
              fill="none"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - p}
            />
            <path
              d={d}
              stroke={cream}
              strokeWidth="16"
              strokeLinecap="round"
              fill="none"
              pathLength="1"
              strokeDasharray=".002 1"
              strokeDashoffset={-p}
              opacity={p > 0 && p < 1 ? 1 : 0}
            />
            <path
              d={d}
              stroke={cream}
              strokeWidth={11}
              fill="none"
              pathLength="1"
              strokeDasharray=".05 1.2"
              strokeLinecap="round"
              strokeDashoffset={
                0.06 -
                1.1 * clip((t - 6.65 - (i === 0 ? 0 : 0.65 + i * 0.067)) / 0.78)
              }
              opacity={ease(t, 6.65, 0.09) * (1 - ease(t, 8.28, 0.08))}
            />
          </g>
        );
      })}
      <g transform={move(-775, 0, go(t, 4.95))}>
        {layer(
          -150,
          -76,
          300,
          152,
          <>
            {micro(35, 55, "CART", gold)}
            {txt(33, 114, 46, "Order  048")}
          </>,
        )}
      </g>
      <g
        transform={move(0, 0, 0.1 + 0.9 * go(t, 5.33), -45 * (1 - go(t, 5.33)))}
      >
        {layer(
          -122,
          -122,
          244,
          244,
          <>
            <path
              d="M43 88L122 48L201 88L122 128Z M43 121L122 161L201 121M43 154L122 194L201 154"
              stroke={gold}
              fill="none"
              strokeWidth="9"
              strokeLinejoin="round"
            />
          </>,
        )}
      </g>
      {["Payment", "Inventory", "Shipping"].map((l, i) => {
        const p = go(t, 6.25 + i * 0.36, 0.6),
          col = [mint, gold, blue][i];
        return (
          <g
            key={l}
            transform={move(665, (i - 1) * 285, 0.78 + 0.22 * p)}
            opacity={go(t, 5.52 + i * 0.18, 0.65)}
          >
            {layer(
              -187,
              -82,
              374,
              164,
              <>
                <circle cx={65} cy={82} r={32} fill={p > 0.2 ? col : "#555"} />
                <g transform="translate(65 82) scale(.68)">{tick(p)}</g>
                {txt(120, 98, 45, l)}
              </>,
              col,
            )}
          </g>
        );
      })}
    </g>
  );
}
function Vault({ t }: { t: number }) {
  const z = go(t, 9, 0.85),
    unlock = ease(t, 9.52, 0.56),
    ok = go(t, 10.67, 0.48);
  return (
    <g transform={move(960, 540, (1 + 0.1 * (t - 9)) * (2.1 - 1.1 * z))}>
      <g transform={move(-448 + 365 * (1 - z), 0, 1, -28 * (1 - z))}>
        {[300, 340, 380, 420].map((r, i) => (
          <circle
            key={r}
            r={r}
            stroke={i === 1 ? gold : "#3d4d50"}
            fill="none"
            strokeWidth={i === 1 ? 5 : 2}
            strokeDasharray={i === 1 ? "2 14" : "8 5 28 20"}
            transform={"rotate(" + t * (i % 2 ? -10 : 12) + ")"}
          />
        ))}
        <circle
          r="252"
          stroke={mint}
          strokeWidth="8"
          fill="#182326"
          strokeDasharray="1"
          pathLength="1"
          strokeDashoffset={1 - ease(t, 9, 1.8)}
          transform="rotate(-90)"
        />
        <g transform={move(0, 18)}>
          <path
            d="M-78 -30V-95A78 78 0 0 1 78 -95V-30"
            stroke={cream}
            fill="none"
            strokeWidth="25"
            transform={move(0, -63 * (1 - unlock))}
          />
          <rect
            x="-118"
            y="-66"
            width="236"
            height="176"
            rx="33"
            fill={ok > 0.4 ? mint : cream}
          />
          <g transform="translate(0 24) scale(1.7)">{tick(ok)}</g>
          <circle cy="20" r={20 * (1 - ok)} fill={ink} />
        </g>
      </g>
      <g opacity={z} transform={move(64 + 120 * (1 - z), -164, 0.95)}>
        {micro(3, -15, "SECURITY REVIEW", mint)}
        {txt(0, 112, 98, "Who gets")}
        {txt(0, 213, 98, "access?")}
        <g opacity={ok}>{txt(3, 318, 45, "Verified user", mint)}</g>
      </g>
    </g>
  );
}
const curve = (q: number) => [
  2160 - 669 * q - 100 * Math.sin(q * Math.PI),
  814 + 689 * q - 56 * Math.sin(q * Math.PI),
];
function Transit({ t }: { t: number }) {
  const q = ease(t, 13.1, 4.55),
    phone = ease(t, 17.92, 1.46),
    arrival = go(t, 19.17, 0.7);
  const z =
    2.05 -
    1.04 * ease(t, 12.8, 4.8) -
    0.24 * phone +
    0.17 * ease(t, 19.14, 2.6);
  const cx = 2160 - 335 * ease(t, 12.5, 4.6) - 331 * phone,
    cy = 814 + 338 * ease(t, 12.65, 4.63) + 351 * phone;
  const rot = -13 * (1 - ease(t, 12.1, 4.8));
  const [x, y] = curve(q),
    mx = 960 - 436 * phone,
    my = 540 - 49 * phone,
    w = 1920 - 1446 * phone,
    h = 1080 - 179 * phone;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: cream,
        transform: "scale(" + (1 + 0.062 * ease(t, 19, 2.63)) + ")",
        clipPath: "circle(" + ease(t, 11.8, 0.91) * 145 + "% at 22% 50%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: mx - w / 2 - 18,
          top: my - h / 2 - 18,
          width: w + 36,
          height: h + 36,
          borderRadius: 85,
          background: ink,
          boxShadow: "0 27px 50px #11232140",
          opacity: phone,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: mx - w / 2,
          top: my - h / 2,
          width: w,
          height: h,
          borderRadius: phone * 68,
          overflow: "hidden",
          backgroundColor: "#162837",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: w / 2,
            top: h / 2,
            transform:
              "rotate(" +
              rot +
              "deg) scale(" +
              z +
              ") translate(" +
              -cx +
              "px," +
              -cy +
              "px)",
            transformOrigin: "0 0",
          }}
        >
          <Img
            src={staticFile("hash/relief.jpg")}
            style={{
              width: 3328,
              height: 2560,
              maxWidth: "none",
              display: "block",
            }}
          />
          <svg
            width="3328"
            height="2560"
            style={{ position: "absolute", left: 0, top: 0 }}
          >
            <rect width="3328" height="2560" fill="url(#cross)" />
            <polyline
              points={Array.from({ length: 121 }, (_, i) =>
                curve((q * i) / 120).join(","),
              ).join(" ")}
              stroke={gold}
              strokeWidth={8 / z}
              fill="none"
              strokeLinecap="round"
            />
            {[
              [2160, 814],
              [1491, 1503],
            ].map(([a, b], i) => (
              <g key={i} transform={move(a, b, 1 / z)}>
                <circle r="23" fill={ink} stroke={cream} strokeWidth="4" />
                <circle r="9" fill={gold} />
                <g
                  opacity={1 - ease(t, 17.9, 0.42)}
                  transform={move(i ? -40 : 38, 0, 1, -rot)}
                >
                  {txt(
                    0,
                    17,
                    57,
                    i ? "Karachi" : "Lahore",
                    cream,
                    i ? "end" : "start",
                  )}
                </g>
              </g>
            ))}
            <g transform={move(x, y, 1 / z, -rot)}>
              <circle
                r={26 + 66 * ((t * 1.4) % 1)}
                stroke={gold}
                strokeWidth={3}
                fill="none"
                opacity={1 - ((t * 1.4) % 1)}
              />
              <circle r="18" fill={gold} stroke={ink} strokeWidth="5" />
            </g>
          </svg>
        </div>
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(0deg,#07132190,transparent 30%, transparent 70%,#07132188)",
          }}
        />
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g opacity={1 - go(t, 17.84, 0.56)}>
          {micro(92, 107, "ORDER   /   048", gold)}
          {txt(87, 192, 78, "In transit")}
          {micro(95, 989, "ILLUSTRATIVE ROUTE", cream)}
          <g transform={move(1620, 86)}>
            {frame(198, 78)}
            {txt(100, 54, 40, Math.floor(q * 100) + "%", cream, "middle")}
          </g>
        </g>
        <g opacity={phone}>
          <rect x="438" y="64" width="173" height="46" rx="24" fill={ink} />
          <rect x="428" y="907" width="192" height="7" rx="4" fill={cream} />
          <g transform={move(318, 693 + 186 * (1 - arrival))} opacity={arrival}>
            <rect width="412" height="161" fill={cream} rx="36" />
            <circle cx="70" cy="80" r="42" fill={mint} />
            <g transform={move(70, 80)}>{tick(arrival)}</g>
            {txt(132, 75, 41, "Delivered", ink)}
            {txt(133, 119, 30, "Karachi", ink)}
          </g>
        </g>
        <g
          transform={move(918, 418 + 100 * (1 - phone))}
          opacity={ease(t, 18.88, 0.5)}
        >
          {micro(5, -51, "THE CUSTOMER SEES", ink)}
          {txt(0, 114, 148, "A simple", ink)}
          <g opacity={arrival} transform={move(0, 60 * (1 - arrival))}>
            {txt(0, 269, 148, "update.", ink)}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
}
function Weave({ t }: { t: number }) {
  const a = t - 21.5,
    m = ease(a, 2.47, 1.52),
    turn = a * 0.81,
    exit = ease(a, 4.15, 0.65);
  const paths = ["", "", "", ""];
  for (let i = 0; i < 64; i++)
    for (let j = 0; j < 18; j++) {
      const u = (i / 32) * Math.PI,
        v = (j / 9) * Math.PI + turn + u * 2;
      const r = 307 + 118 * Math.cos(v),
        X = r * Math.cos(u),
        Y = r * Math.sin(u),
        Z = 118 * Math.sin(v);
      const y = Y * Math.cos(turn) + Z * Math.sin(turn),
        z = Z * Math.cos(turn) - Y * Math.sin(turn);
      const k = 1200 / (1200 + z),
        b = i % 4,
        across = Math.floor(i / 4);
      const bar = ((b % 2) - 0.5) * 264,
        along = (across - 7.5) * 44,
        off = (j - 8.5) * 6.1;
      const tx = b < 2 ? along : bar + off - along * 0.19,
        ty = b < 2 ? bar + off : along;
      const px = (X * 0.84 + y * 0.47) * k * (1 - m) + tx * m,
        py = (y * 0.84 - X * 0.47) * k * (1 - m) + ty * m;
      const bin = Math.max(0, Math.min(3, Math.floor((z + 445) / 218)));
      paths[bin] += "M" + px.toFixed(1) + " " + py.toFixed(1) + "h.1";
    }
  const headings = [
    ["Web", "platforms."],
    ["Mobile", "apps."],
    ["Security", "reviews."],
  ];
  return (
    <g>
      <g transform={move(1400 - 440 * exit, 540, 0.75 + 0.1 * a + 2.6 * exit)}>
        {paths.map((d, i) => (
          <path
            d={d}
            key={i}
            stroke={i === 0 ? gold : cream}
            fill="none"
            strokeWidth={[8, 6, 4, 3][i]}
            strokeLinecap="round"
            opacity={[1, 0.86, 0.63, 0.46][i]}
          />
        ))}
      </g>
      {headings.map(([l, s], i) => {
        const p = go(a, i * 1.4, 0.53),
          o = ease(a, i * 1.4 + 1.14, 0.32);
        return (
          <g
            key={s}
            opacity={p * (1 - o)}
            transform={move(127, 470 + 110 * (1 - p) - 82 * o)}
          >
            {micro(7, -164, "HASH DECODE    /    0" + (i + 1), gold)}
            {txt(0, 24, 154, l)}
            {txt(0, 181, 154, s)}
          </g>
        );
      })}
    </g>
  );
}
function Signature({ t }: { t: number }) {
  const a = t - 25.71,
    p = go(a, 0.13, 1.05),
    lock = ease(a, 1.08, 0.82),
    end = go(a, 1.88, 0.64);
  return (
    <AbsoluteFill
      style={{ backgroundColor: "black", opacity: ease(a, 0, 0.49) }}
    >
      <div
        style={{
          position: "absolute",
          left: 960 - 451 * lock,
          top: 525 - 46 * lock,
          transform: "scale(" + (1.55 - 0.65 * lock) + ")",
        }}
      >
        {[
          "26% 0,45% 0,45% 46%,36% 56%,36% 100%,24% 100%",
          "45% 0,80% 0,80% 100%,36% 100%,36% 56%,45% 46%",
        ].map((poly, i) => (
          <Img
            key={i}
            src={staticFile("hash/hd.png")}
            style={{
              position: "absolute",
              width: 640,
              height: 640,
              left: -323,
              top: -308,
              clipPath: p > 0.999 && i === 1 ? "none" : "polygon(" + poly + ")",
              transform:
                "translate(" +
                (1 - p) * (i ? 250 : -250) +
                "px," +
                (1 - p) * (i ? -119 : 119) +
                "px)",
              opacity: p,
            }}
          />
        ))}
      </div>
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        <g opacity={1 - lock} transform={move(662 + 50 * p, 307 + 44 * p)}>
          {frame(596 - 100 * p, 430 - 88 * p)}
        </g>
        <g transform={move(705, 532 + 40 * (1 - lock))} opacity={lock}>
          {txt(0, 0, 147, "Hash Decode", cream, "start", 610)}
        </g>
        <g opacity={end} transform={move(960, 704 + 45 * (1 - end))}>
          {txt(0, 0, 50, "Start your project", gold, "middle", 490)}
          {txt(0, 71, 49, "contact@hashdecode.com", cream, "middle", 470)}
        </g>
      </svg>
    </AbsoluteFill>
  );
}
export function HashDecode() {
  const { width, fps } = useVideoConfig(),
    t = useCurrentFrame() / fps;
  return (
    <AbsoluteFill
      style={{ background: ink, fontFamily: "HashInter,sans-serif" }}
    >
      <style>{`@font-face{font-family:HashInter;src:url("${staticFile("hash/inter.woff2")}");font-weight:100 900}`}</style>
      <div
        style={{
          width: 1920,
          height: 1080,
          position: "absolute",
          transformOrigin: "0 0",
          transform: "scale(" + width / 1920 + ")",
        }}
      >
        <svg width="1920" height="1080" style={{ position: "absolute" }}>
          <defs>
            <pattern
              id="cross"
              width="92"
              height="92"
              patternUnits="userSpaceOnUse"
            >
              <path d="M0 5H10M5 0V10" stroke="#ffffff3d" strokeWidth="1.5" />
            </pattern>
            <pattern
              id="grille"
              width="9"
              height="9"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="4.5" cy="4.5" r="3.4" fill="#272c2b" />
            </pattern>
            <linearGradient id="alloy" x2=".8" y2="1">
              <stop stopColor="#ede9d9" />
              <stop offset="1" stopColor="#aaa69b" />
            </linearGradient>
            <linearGradient id="knob" x2="1" y2=".32">
              <stop stopColor="#92714d" />
              <stop offset=".55" stopColor={gold} />
              <stop offset="1" stopColor="#a58660" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#cross)" opacity=".45" />
          {t < 5 && <Checkout t={t} />}
          {t >= 5 && t < 9 && <Network t={t} />}
          {t >= 9 && t < 12.8 && <Vault t={t} />}
        </svg>
        {t < 1.92 && (
          <div
            style={{
              position: "absolute",
              left: 76,
              top: 54,
              display: "flex",
              alignItems: "center",
              gap: 14,
              color: cream,
              fontSize: 36,
              fontWeight: 610,
              letterSpacing: -1.7,
              opacity: go(t, 0, 0.4) * (1 - ease(t, 1.38, 0.4)),
              mixBlendMode: "screen",
            }}
          >
            <div style={{ width: 79, height: 60, overflow: "hidden" }}>
              <Img
                src={staticFile("hash/hd.png")}
                style={{
                  width: 157,
                  maxWidth: "none",
                  marginLeft: -40,
                  marginTop: -45,
                }}
              />
            </div>
            Hash Decode
          </div>
        )}
        {t >= 11.8 && t < 21.9 && <Transit t={t} />}
        {t >= 21.16 && (
          <svg
            width={1920}
            height={1080}
            style={{
              position: "absolute",
              background: ink,
              clipPath:
                "inset(0 0 0 " + (100 - 100 * ease(t, 21.16, 0.51)) + "%)",
            }}
          >
            {t < 26.35 && <Weave t={t} />}
          </svg>
        )}
        {t >= 25.71 && <Signature t={t} />}
      </div>
    </AbsoluteFill>
  );
}
