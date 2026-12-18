import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
const gold = "#ffbc54",
  white = "#fff8e8";
const asset = (name: string) => staticFile("return/" + name);
const ease = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};
const cuts: [number, number, string][] = [
  [0, 4, "dream"],
  [4, 6.4, "load"],
  [6.4, 8, "aim"],
  [8, 9.8, "bang"],
  [9.8, 13.3, "eye"],
  [13.3, 16.3, "edge"],
  [16.3, 17.7, "drop"],
  [17.7, 22.4, "crew"],
  [26.4, 29.1, "engine"],
  [29.1, 34, "launch"],
  [34, 37, "moon"],
  [44, 48, "walk"],
  [67.6, 72.3, "meet"],
  [72.3, 75.3, "inside"],
  [77.3, 82.5, "sea"],
  [82.5, 85.5, "splash"],
  [85.5, 90, "end"],
];
const label = (
  str: string,
  x: number,
  y: number,
  size: number,
  color = white,
  opacity = 1,
) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      fontSize: size,
      fontWeight: 800,
      letterSpacing: -size * 0.045,
      color,
      opacity,
      whiteSpace: "nowrap",
      textShadow: "0 3px 18px #0009",
    }}
  >
    {str}
  </div>
);
function Orbit({ u, join }: { u: number; join: boolean }) {
  const theta = -2.64 + u * 0.5,
    point = (a: number, r: number) => [
      945 + r * Math.cos(a),
      915 + r * Math.sin(a),
    ];
  const [x, y] = point(theta, 692),
    p = ease(u / 3.45),
    [xx, yy] = point(theta - 0.17 * (1 - p), 458 + 234 * p);
  return (
    <AbsoluteFill
      style={{ transform: "scale(" + (1 + 0.075 * ease(u / 4)) + ")" }}
    >
      <div
        style={{
          position: "absolute",
          left: 495,
          top: 465,
          width: 900,
          height: 900,
          borderRadius: "50%",
          background:
            "linear-gradient(135deg,#0000,#000b 72%),url(" +
            asset("terrain.jpg") +
            ") center/cover",
          boxShadow: "inset -90px -70px 120px #020812",
        }}
      />
      <svg width="1920" height="1080">
        <circle
          cx="945"
          cy="915"
          r="692"
          fill="none"
          stroke="#ffffff88"
          strokeWidth="3"
          strokeDasharray="9 12"
        />
        {join && (
          <polyline
            fill="none"
            stroke={gold}
            strokeWidth="5"
            points={Array.from({ length: 80 }, (_, i) => {
              const t = (u * i) / 79,
                q = ease(t / 3.45);
              return point(
                -2.64 + t * 0.5 - 0.17 * (1 - q),
                458 + 234 * q,
              ).join(",");
            }).join(" ")}
          />
        )}
        <g
          transform={`translate(${x} ${y}) rotate(${90 + theta * 57.296})`}
          fill={white}
          stroke="#07131c"
          strokeWidth="3"
        >
          <path d="M-56 -24H1L45 0 1 24H-56Z" />
          <path d="M-56 -9L-80 -17V17L-56 9Z" />
          <path d="M0 -24V24M-28 -24V24M-56 7H-3" />
        </g>
        {join && (
          <g
            transform={`translate(${xx} ${yy})`}
            opacity={1 - ease((u - 3.16) / 0.3)}
            fill={gold}
          >
            <rect x="-26" y="-20" width="52" height="40" />
            <circle cx="-24" r="17" />
            <circle cx="24" r="17" />
            <path d="M-8 19L-19 36H19L8 19Z" />
          </g>
        )}
      </svg>
      {label(join ? "Rendezvous" : "Columbia", 106, 716, 116)}
      {label(
        join ? "Two craft. One orbit." : "The ride home",
        110,
        856,
        56,
        gold,
      )}
    </AbsoluteFill>
  );
}
function Eagle({ u }: { u: number }) {
  const zoom = ease((u - 1) / 3.4),
    split = ease((u - 7.35) / 1.4),
    fly = ease((u - 12.5) / 3.3);
  const w = 1370 + 370 * zoom - 610 * split;
  const top = -40 - 425 * zoom + 620 * split;
  const style = {
    position: "absolute" as const,
    width: w,
    left: 1060 - w / 2 - 275 * split,
    top,
  };
  return (
    <AbsoluteFill>
      <Img
        src={asset("as11-40-5927.jpg")}
        style={{
          ...style,
          maskImage: "linear-gradient(90deg,transparent,black 11%,black 87%,transparent)",
          clipPath: "inset(36.7% 0 0 0)",
          filter: "brightness(" + (1 - 0.34 * fly) + ")",
        }}
      />
      <Img
        src={asset("as11-40-5927.jpg")}
        style={{
          ...style,
          clipPath: "inset(0 0 63.3% 0)",
          transform: "translateY(" + (-125 * split - 670 * fly) + "px)",
        }}
      />
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        {[0.13, 0.855].map((k) => (
          <circle
            key={k}
            cx={style.left + w * k}
            cy={top + w * 0.7}
            r={72}
            fill="none"
            stroke={gold}
            strokeWidth="7"
            strokeDasharray={460}
            strokeDashoffset={460 * (1 - ease((u - 1.7) / 0.85))}
            opacity={1 - split}
          />
        ))}
        <path
          d="M865 650H1210L1300 560H1710"
          stroke={gold}
          strokeWidth={4}
          strokeDasharray={1000}
          strokeDashoffset={1000 * (1 - ease((u - 8.6) / 0.8))}
          fill="none"
        />
      </svg>
      {label("Eagle", 90, 98, 128, white, 1 - split)}
      {label("Descent stage", 1250, 465, 72, gold, ease((u - 8.9) / 0.5))}
      {label(
        "Ascent stage",
        1250,
        275 - 250 * fly,
        72,
        white,
        ease((u - 10.85) / 0.5) * (1 - fly),
      )}
    </AbsoluteFill>
  );
}
export function LunarReturn() {
  const { fps } = useVideoConfig(),
    t = useCurrentFrame() / fps;
  const film = t < 17.7 || (t >= 82.5 && t < 85.5);
  const orbit = (t >= 22.4 && t < 26.4) || (t >= 63.8 && t < 67.6);
  const portraits = t >= 37 && t < 44;
  const land = t >= 48 && t < 63.8;
  const photo = t >= 75.3 && t < 77.3;
  return (
    <AbsoluteFill
      style={{
        background: land ? "black" : "#060c13",
        fontFamily: "Inter, sans-serif",
        color: white,
        overflow: "hidden",
      }}
    >
      {cuts.map(([a, b, k]) => (
        <Sequence
          key={k}
          from={Math.round(a * fps)}
          durationInFrames={Math.round((b - a) * fps)}
        >
          <OffthreadVideo
            muted
            src={asset(k + ".mp4")}
            startFrom={0}
            endAt={Math.round((b - a) * fps)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: film ? "contain" : "cover",
              transform: "scale(" + (1 + 0.075 * ease((t - a) / (b - a))) + ")",
              filter: film
                ? "sepia(.42) contrast(1.08)"
                : "saturate(.8) contrast(1.06)",
            }}
          />
        </Sequence>
      ))}
      {film &&
        [174, 1697].map((left) => (
          <div
            key={left}
            style={{
              position: "absolute",
              left,
              top: -100 + ((t * 50) % 94),
              width: 48,
              height: 1300,
              background:
                "repeating-linear-gradient(#948362 0 37px,transparent 37px 94px)",
              opacity: 0.55,
            }}
          />
        ))}
      {orbit && <Orbit u={t - (t < 30 ? 22.4 : 63.8)} join={t > 30} />}
      {land && <Eagle u={t - 48} />}
      {portraits &&
        [2, 1, 3].map((id, i) => {
          const u = t - [37, 40.7, 41.8][i],
            p = ease(u / 0.65),
            s = ease((t - 40.5) / 1);
          return (
            <div
              key={id}
              style={{
                position: "absolute",
                left: i === 0 ? 770 - 700 * s : i === 1 ? 680 : 1290,
                top: 110 + 340 * (1 - p) - u * 5,
                width: i === 0 ? 820 - 270 * s : 550,
                opacity: p,
                transform: "rotate(" + (i - 1) * 3 * (1 - p) + "deg)",
              }}
            >
              <Img
                src={asset("S69-3174" + id + ".jpg")}
                style={{
                  width: "100%",
                  height: 726,
                  objectFit: "cover",
                  objectPosition: "center 24%",
                  border: "9px solid #e8decb",
                }}
              />
              {label(["Collins", "Armstrong", "Aldrin"][i], 24, 600, 76)}
            </div>
          );
        })}
      {portraits &&
        label("In orbit", 114, 424, 134, gold, 1 - ease((t - 40.25) / 0.4))}
      {photo && (
        <Img
          src={asset("as11-44-6642.jpg")}
          style={{
            position: "absolute",
            width: 2000,
            top: -860 + (t - 75.3) * 40,
            left: -40,
          }}
        />
      )}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(0deg,#020710bd,transparent 24%,transparent 85%,#0004)",
        }}
      />
      {(
        [
          [0, 4, "1902"],
          [10.35, 13.3, "How do you get home?"],
          [17.7, 22.4, "67 years later"],
          [29.1, 34, "Apollo 11"],
          [34, 37, "Four days later"],
          [77.3, 82.5, "24 July 1969"],
          [85.5, 90, "The way home"],
        ] as [number, number, string][]
      ).map(([a, b, s]) =>
        t >= a && t < b ? (
          <div
            key={s}
            style={{
              position: "absolute",
              left: 104,
              top: 745 + 70 * (1 - ease((t - a) / 0.53)),
              fontSize: 124,
              fontWeight: 850,
              letterSpacing: -6,
              textShadow: "0 4px 20px #000",
              opacity: ease((t - a) / 0.4) * (1 - ease((t - b + 0.4) / 0.4)),
            }}
          >
            {s}
          </div>
        ) : null,
      )}
      {label(
        film
          ? "GEORGES MÉLIÈS    /    A TRIP TO THE MOON"
          : orbit
            ? "ORBITAL DIAGRAM    /    NOT TO SCALE"
            : land
              ? "STAGE SEPARATION    /    ILLUSTRATION FROM NASA PHOTO"
              : "NASA    /    APOLLO 11",
        film ? 267 : 108,
        972,
        29,
      )}
      <AbsoluteFill
        style={{
          background: "#03070b",
          opacity: Math.max(
            ease((t - 89) / 1),
            1 - ease(t / 0.25),
            1 - ease(Math.abs(t - 17.65) / 0.32),
          ),
        }}
      />
    </AbsoluteFill>
  );
}
