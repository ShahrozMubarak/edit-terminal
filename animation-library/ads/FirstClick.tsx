import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { evaluateWeightedInertia as inertia } from "../../src/cinematic/motionPhysics";
import type { CSSProperties, ReactNode } from "react";

const paper = "#f5f2eb",
  ink = "#121419",
  red = "#ef492f",
  blue = "#accbf7",
  white = "#fffefa";
const asset = (f: string) => staticFile("rush/" + f);
const unit = (n: number) => Math.max(0, Math.min(1, n));
const pop = (t: number, a: number, d = 0.54) =>
  inertia(t * 30, a * 30, d * 30, "light");
const glide = (t: number, a: number, d = 0.5) =>
  inertia(t * 30, a * 30, d * 30, "medium");
const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  s = 1,
  r = 0,
): CSSProperties => ({
  position: "absolute",
  width: w,
  height: h,
  left: x - w / 2,
  top: y - h / 2,
  transform: `rotate(${r}deg) scale(${s})`,
});
const center: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};
const surface: CSSProperties = {
  background: white,
  borderRadius: 38,
  boxShadow: "0 35px 75px -30px #0e162747,0 2px 4px #0001",
};
const light =
  "linear-gradient(125deg,transparent 13%,#12171f09 23%,transparent 30%,transparent 68%,#1224390d 79%,transparent 90%)";
const line = (
  y: number,
  txt: ReactNode,
  size: number,
  c = ink,
  p = 1,
  style: CSSProperties = {},
) => (
  <div
    style={{
      ...box(540, y + 70 * (1 - p), 1080, size * 1.35),
      ...center,
      fontSize: size,
      color: c,
      fontWeight: 690,
      letterSpacing: "-.065em",
      whiteSpace: "nowrap",
      opacity: p,
      ...style,
    }}
  >
    {txt}
  </div>
);
const italic = (y: number, text: string, size: number, c = ink, p = 1) =>
  line(y, text, size, c, p, {
    fontFamily: "Editorial",
    fontWeight: 400,
    letterSpacing: "-.047em",
  });
const giant = (y: number, text: string, size: number, c = ink, p = 1) =>
  line(y, text, size, c, p, {
    fontFamily: "Poster",
    fontWeight: 400,
    letterSpacing: "-.021em",
  });
const foot = (y: number, text: string, c = ink, p = 1) =>
  line(y, text, 28, c, p, { letterSpacing: 4, fontWeight: 610 });
const shoe = (x: number, y: number, w: number, r: number, alpha = 1) => (
  <Img
    src={asset("shoe.png")}
    style={{
      ...box(x, y, w, (w * 2) / 3, 1, r),
      opacity: alpha,
      filter: "drop-shadow(5px 38px 25px #11152231)",
    }}
  />
);
const pointer = (x: number, y: number, s = 1) => (
  <svg
    style={box(x + 52 * s, y + 66 * s, 125, 151, s, -7)}
    viewBox="0 0 125 151"
  >
    <path
      d="M8 7L12 134L45 100L67 145L91 133L69 89L116 87Z"
      stroke="white"
      strokeWidth="6"
      strokeLinejoin="round"
      fill={ink}
    />
  </svg>
);
const matte = (
  color: string,
  content: ReactNode,
  style: CSSProperties = {},
) => (
  <AbsoluteFill style={{ background: color, overflow: "hidden", ...style }}>
    {content}
  </AbsoluteFill>
);
const loupe = (
  <svg width="58" height="58" viewBox="0 0 60 60">
    <circle
      cx="24"
      cy="24"
      r="18"
      stroke="currentColor"
      fill="none"
      strokeWidth="5"
    />
    <path d="M38 38L56 56" stroke="currentColor" strokeWidth="6" />
  </svg>
);
const keys = [
  0.74, 0.82, 0.88, 0.99, 1.08, 1.16, 1.25, 1.44, 1.51, 1.62, 1.72, 1.81, 1.89,
];
function Search({ t }: { t: number }) {
  const open = pop(t, 0.24, 0.56),
    show = glide(t, 2.06, 0.54),
    close = glide(t, 3.68, 0.54),
    slide = glide(t, 4.19, 0.52);
  const query = "running shoes".slice(0, keys.filter((k) => k <= t).length);
  return matte(
    paper,
    <>
      {line(675, "Right now.", 112, ink, pop(t, -0.05, 0.39) * (1 - show))}
      <div
        style={{
          ...box(
            540,
            942 - 260 * show,
            158 + 737 * open,
            154,
            1 - 0.052 * Math.sin(Math.PI * glide(t, 2.04, 0.31)),
          ),
          ...surface,
          borderRadius: 90,
          display: "flex",
          alignItems: "center",
          paddingLeft: 50,
          gap: 31,
          color: ink,
          overflow: "hidden",
        }}
      >
        <span style={{ display: "flex", color: red }}>{loupe}</span>
        {open > 0.7 && (
          <div
            style={{
              fontSize: 58,
              fontWeight: 520,
              letterSpacing: -2,
              whiteSpace: "nowrap",
            }}
          >
            {query}
            <span
              style={{
                borderRight: "4px solid " + red,
                opacity: t < 2.13 ? 1 : 0,
              }}
            />
          </div>
        )}
      </div>
      <div
        style={{
          ...box(
            540 - 1240 * close,
            1129 + 180 * (1 - show),
            888,
            630,
            0.9 + 0.1 * show,
            -8 * close,
          ),
          ...surface,
          opacity: show,
          overflow: "hidden",
        }}
      >
        <div style={{ ...box(444, 195, 888, 390), background: blue }} />
        {shoe(435, 183, 510 + 30 * t, -5 + 4 * t)}
        <div
          style={{
            ...box(440, 501, 771, 140),
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 680,
            fontSize: 56,
            letterSpacing: -3,
          }}
        >
          Pace 01
          <span
            style={{
              border: "8px solid #ddd",
              borderTopColor: red,
              borderRadius: 60,
              ...box(715, 70, 81, 81, 1, t * 405),
            }}
          />
        </div>
      </div>
      {line(1160, "Gone.", 175, red, close)}
      {pointer(
        1260 - 414 * pop(t, 1.42, 0.75) + 380 * close,
        1330 - 355 * pop(t, 1.42, 0.75) + 352 * show,
        1 - 0.19 * glide(t, 2, 0.25),
      )}
      <div
        style={{
          ...box(1925 - 1600 * slide, 960, 1550, 2600, 1, -15),
          background: red,
        }}
      />
    </>,
  );
}
function Product({ t }: { t: number }) {
  const swap = glide(t, 6.15, 0.43),
    exit = glide(t, 7.36, 0.44),
    strike = pop(t, 5.81, 0.28);
  return matte(
    red,
    <>
      {italic(543, "It’s not your", 85, white, pop(t, 4.49))}
      <div style={{ transform: `translateX(${-1080 * swap}px)` }}>
        {giant(849, "PRICE", 413, white, pop(t, 4.82))}
        <div
          style={{
            ...box(540, 852, 822 * strike, 23, 1, -11),
            background: ink,
          }}
        />
      </div>
      <div style={{ transform: `translateX(${1080 * (1 - swap)}px)` }}>
        {giant(818, "PRODUCT", 286, white)}
      </div>
      <div
        style={{
          ...box(
            540,
            1210 + 300 * (1 - pop(t, 4.5)),
            530,
            293,
            1 - swap * 0.4,
            -12 + 28 * swap,
          ),
          opacity: 1 - swap,
          ...center,
          background: paper,
          borderRadius: 24,
          boxShadow: "0 16px 42px #59241744",
          fontWeight: 730,
          fontSize: 126,
          letterSpacing: -10,
        }}
      >
        $89
        <div
          style={{ ...box(459, 61, 38, 38), background: red, borderRadius: 55 }}
        />
      </div>
      {shoe(
        1350 - 786 * swap,
        1185 - 100 * exit,
        736 + 420 * exit,
        47 - 41 * swap - 16 * exit,
        swap,
      )}
      <div
        style={{
          ...box(540, 2940 - 2000 * exit, 1310, 2000, 1, 5 * (1 - exit)),
          background: ink,
        }}
      />
    </>,
  );
}
function Check({ t }: { t: number }) {
  const q = pop(t, 7.8),
    p = glide(t, 8.58, 0.75);
  return matte(
    ink,
    <>
      {italic(734, "Something you", 85, paper, q)}
      {line(867, "never checked.", 110, paper, pop(t, 8.09))}
      <div
        style={{
          ...box(
            340 + 382 * p,
            876,
            382,
            382,
            1 + 5 * glide(t, 9.19, 0.5),
            -20 + 42 * p,
          ),
          ...center,
          borderRadius: "50%",
          border: "16px solid " + blue,
          background: "#aaccff18",
          opacity: q,
        }}
      >
        <div
          style={{
            ...box(183, 469, 43, 246),
            borderRadius: 30,
            background: blue,
          }}
        />
      </div>
    </>,
  );
}
function Broken({ t }: { t: number }) {
  const title = pop(t, 9.49, 0.45),
    load = glide(t, 10.5, 0.49),
    old = glide(t, 11.68, 0.29),
    mobile = glide(t, 12.54, 0.59);
  const label =
    t < 10.65
      ? "Your website."
      : t < 11.77
        ? "Slow."
        : t < 12.86
          ? "Outdated."
          : "Broken on mobile.";
  const w = 900 - 313 * mobile;
  return matte(
    blue,
    <>
      {line(
        409,
        label,
        mobile > 0.2 ? 96 : 123,
        ink,
        pop(
          t,
          t < 10.65 ? 9.49 : t < 11.77 ? 10.65 : t < 12.86 ? 11.77 : 12.86,
          0.36,
        ),
      )}
      <div
        style={{
          ...box(
            540,
            1050 + 178 * (1 - title),
            w,
            756 + 249 * mobile,
            0.88 + 0.12 * title + (t - 10) * 0.019,
            6 - 7 * title - 5 * mobile,
          ),
          ...surface,
          overflow: "hidden",
          border: 2 + 15 * mobile + "px solid " + ink,
          borderRadius: 34 + 45 * mobile,
        }}
      >
        <div
          style={{
            position: "relative",
            height: 89,
            background: "#e4e6e9",
            display: "flex",
            alignItems: "center",
            gap: 13,
            paddingLeft: 35,
          }}
        >
          {[red, "#bdc1c7", "#bdc1c7"].map((c, i) => (
            <b
              key={i}
              style={{
                width: 19,
                height: 19,
                borderRadius: "50%",
                background: c,
              }}
            />
          ))}
          <div
            style={{
              background: white,
              ...center,
              borderRadius: 30,
              width: "65%",
              height: 51,
              fontSize: 26,
            }}
          >
            Pace Store
          </div>
        </div>
        <div
          style={{
            background: red,
            height: 9,
            width: 100 - 81 * load + 6 * (t - 11) + "%",
          }}
        />
        <div
          style={{
            opacity: 1 - load + old,
            width: 894,
            height: 693,
            padding: "70px 55px",
            background: old > 0.5 ? "#eae9df" : paper,
            fontFamily: old > 0.5 ? "serif" : "AdSans",
          }}
        >
          <div
            style={{
              fontWeight: 780,
              letterSpacing: -5,
              fontSize: 90,
              marginTop: mobile * 110,
            }}
          >
            Running shoes
          </div>
          <div
            style={{
              width: 230,
              textAlign: "center",
              padding: 24,
              marginTop: 58,
              background: old > 0.5 ? "#6e75ac" : ink,
              color: white,
              fontSize: 35,
              borderRadius: old > 0.5 ? 0 : 42,
              transform: "translateX(" + 348 * mobile + "px)",
            }}
          >
            Shop now
          </div>
          {shoe(611, 466 + mobile * 222, 540, 18 - 24 * mobile)}
        </div>
        <div
          style={{
            ...box(w / 2, 407, 148, 148, load * (1 - old), t * 408),
            border: "14px solid #eaeaea",
            borderTopColor: red,
            borderRadius: "50%",
          }}
        />
      </div>
      {mobile > 0.1 && (
        <div
          style={{
            ...box(810, 1314, 135, 135, mobile, 10),
            background: red,
            borderRadius: 90,
            ...center,
            fontSize: 110,
            color: white,
          }}
        >
          ×
        </div>
      )}
    </>,
  );
}
function Timepiece({ t }: { t: number }) {
  const a = pop(t, 14.42, 0.55),
    b = glide(t, 16.08, 0.53),
    out = glide(t, 17.65, 0.62);
  return matte(
    paper,
    <>
      {italic(393, "People decide in", 79, ink, a)}
      {giant(645, "SECONDS", 281, ink, pop(t, 14.84))}
      <div
        style={{
          ...box(
            540,
            1265 - 201 * b,
            740,
            740,
            a * (1 + 0.24 * b + 3 * out),
            -18 + 13 * a,
          ),
          ...surface,
          borderRadius: "50%",
          border: "14px solid #232327",
        }}
      >
        <svg viewBox="0 0 740 740" width="100%" height="100%">
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={"M370 22V" + (i % 5 ? 49 : 79)}
              stroke={ink}
              strokeWidth={i % 5 ? 3 : 9}
              transform={"rotate(" + i * 6 + " 370 370)"}
            />
          ))}
          <path
            d="M370 372L235 234M370 372L501 210"
            stroke={ink}
            strokeWidth="27"
            strokeLinecap="round"
          />
          <path
            d="M370 431V84"
            stroke={red}
            strokeWidth="12"
            transform={"rotate(" + (t - 14.5) * 155 + " 370 370)"}
          />
          <circle cx="370" cy="370" r={23 + 508 * out} fill={red} />
        </svg>
      </div>
      <div
        style={{
          ...box(540, 924, 1080, 1920, 1, 0),
          background: ink,
          opacity: b * (1 - out) * 0.83,
        }}
      />
      <div style={{ opacity: b * (1 - out) }}>
        {italic(822, "No second", 102, paper, b)}
        {line(1003, "look.", 202, blue, pop(t, 16.61))}
      </div>
    </>,
    { clipPath: "circle(" + glide(t, 14.27, 0.48) * 122 + "% at 75% 68%)" },
  );
}
function Mark({ t }: { t: number }) {
  const p = pop(t, 0, 0.77);
  return (
    <div
      style={{
        ...box(540, 775, 640, 640, 1.1 + 0.13 * p),
        mixBlendMode: "screen",
      }}
    >
      {[
        "polygon(0 0,46% 0,46% 46%,36% 56%,36% 100%,0 100%)",
        "polygon(46% 0,100% 0,100% 100%,36% 100%,36% 56%,46% 46%)",
      ].map((clip, i) => (
        <Img
          key={i}
          src={asset("hd.png")}
          style={{
            ...box(
              320 + (i ? 1 : -1) * 350 * (1 - p),
              320 + (i ? -1 : 1) * 120 * (1 - p),
              640,
              640,
            ),
            opacity: p,
            clipPath: p > 0.998 && i === 1 ? "none" : clip,
          }}
        />
      ))}
    </div>
  );
}
function Site({ t }: { t: number }) {
  const a = pop(t, 19.19, 0.81),
    b = glide(t, 20.84, 0.68),
    tap = pop(t, 20.74, 0.41);
  return matte(
    paper,
    <>
      {line(368, "Fast. Clean.", 124, ink, pop(t, 19.35))}
      {italic(513, "Websites.", 108, ink, pop(t, 19.75))}
      <div
        style={{
          ...box(
            540,
            1139 + 500 * (1 - a),
            686,
            1008,
            a + 0.04 * (t - 20),
            11 - 17 * a - 7 * b,
          ),
          ...surface,
          background: "#fdfdfb",
          border: "14px solid " + ink,
          borderRadius: 73,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            ...box(329, 88, 534, 94),
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 51,
            fontWeight: 820,
            letterSpacing: -3,
          }}
        >
          Pace.<span style={{ fontSize: 49 }}>＝</span>
        </div>
        <div
          style={{
            ...box(329, 374, 610, 464),
            background: blue,
            borderRadius: 42,
          }}
        />
        {shoe(332, 359, 606, 10 - 14 * glide(t, 19.5, 1.5))}
        <div
          style={{
            ...box(330, 701, 550, 110),
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 58,
            fontWeight: 710,
            letterSpacing: -3,
          }}
        >
          Pace 01<span>$89</span>
        </div>
        <div
          style={{
            ...box(329, 847, 554, 116, 1 - 0.08 * Math.sin(tap * Math.PI)),
            background: tap > 0.5 ? red : ink,
            color: white,
            borderRadius: 70,
            ...center,
            fontSize: 43,
            fontWeight: 660,
          }}
        >
          {tap > 0.5 ? "Added ✓" : "Add to bag"}
        </div>
      </div>
      {pointer(
        1222 - 502 * pop(t, 19.91, 0.89),
        1488 - 49 * pop(t, 19.91, 0.89),
      )}
    </>,
    {
      clipPath: "inset(" + 100 * (1 - a) + "% 0 0 0)",
      transform: "translateY(" + -1920 * b + "px)",
    },
  );
}
function Tools({ t }: { t: number }) {
  const a = pop(t, 21.16, 0.78),
    swap = glide(t, 23.74, 0.57),
    grow = glide(t, 24.94, 0.74);
  return matte(
    blue,
    <>
      {line(456, "Custom", 138, ink, a)}
      {italic(594, "software.", 123, ink, pop(t, 21.48))}
      {[1, 0].map((i) => {
        const p = i ? swap : 1 - swap;
        return (
          <div
            key={i}
            style={{
              ...box(
                540 + (i ? 960 : -960) * (1 - p),
                1160 + 550 * (1 - a) + 138 * (1 - p),
                812,
                713,
                1 + grow * 0.62,
                (1 - p) * (i ? 13 : -15) + (-4 + 2 * (t - 21.4)),
              ),
              ...surface,
              background: i ? ink : white,
              color: i ? white : ink,
              padding: 59,
              overflow: "hidden",
            }}
          >
            <div style={{ fontSize: 46, fontWeight: 630, letterSpacing: -2 }}>
              {i ? "Business overview" : "Gym check-ins"}
            </div>
            <div
              style={{
                fontSize: 127,
                fontWeight: 710,
                letterSpacing: -10,
                marginTop: 18,
              }}
            >
              {i ? "Orders" : Math.floor(128 * pop(t, 21.81, 1.51))}
            </div>
            {i ? (
              <>
                {["Packed", "Shipped", "Delivered"].map((s, k) => (
                  <div
                    key={s}
                    style={{
                      display: "flex",
                      gap: 25,
                      alignItems: "center",
                      fontSize: 43,
                      padding: "24px 0",
                      opacity: pop(t, 23.88 + k * 0.18),
                      borderBottom: "1px solid #ffffff45",
                    }}
                  >
                    <span
                      style={{
                        ...center,
                        width: 50,
                        height: 50,
                        borderRadius: 50,
                        color: ink,
                        background: blue,
                      }}
                    >
                      ✓
                    </span>
                    {s}
                  </div>
                ))}
              </>
            ) : (
              <div
                style={{
                  height: 342,
                  display: "flex",
                  alignItems: "end",
                  gap: 19,
                }}
              >
                {[38, 56, 45, 88, 75, 97, 72].map((h, k) => (
                  <div
                    key={k}
                    style={{
                      borderRadius: 19,
                      background: k === 5 ? red : blue,
                      width: 82,
                      height: h * pop(t, 21.83 + k * 0.115, 0.73) + "%",
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </>,
    { transform: "translateY(" + 1920 * (1 - glide(t, 20.84, 0.68)) + "px)" },
  );
}
function Convert({ t }: { t: number }) {
  const p = glide(t, 26.47, 0.49),
    exit = glide(t, 27.72, 0.55);
  return matte(
    ink,
    <>
      {italic(600, "Turn", 100, paper, pop(t, 25.42))}
      <div style={{ ...box(540, 840, 1080, 386), overflow: "hidden" }}>
        <div style={{ transform: "translateY(" + -385 * p + "px)" }}>
          {giant(175, "VISITORS", 267, blue, pop(t, 25.7))}
          {giant(560, "CUSTOMERS", 221, paper)}
        </div>
      </div>
      <div
        style={{
          ...box(540, 1171, 670, 189, pop(t, 25.72), -6 + 6 * p),
          ...center,
          gap: 17,
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              ...box(153 + i * 184, 98, 154, 154, 1 - p * 0.48, 0),
              background: blue,
              borderRadius: "50%",
              opacity: 1 - p,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                ...box(77, 51, 51, 51),
                background: ink,
                borderRadius: "50%",
              }}
            />
            <div
              style={{
                ...box(77, 144, 110, 110),
                background: ink,
                borderRadius: "50%",
              }}
            />
          </div>
        ))}
        <div
          style={{
            ...box(335, 97, 172, 172, p + exit * 16),
            background: red,
            borderRadius: 200,
            ...center,
            color: paper,
            fontSize: 116,
          }}
        >
          ✓
        </div>
      </div>
    </>,
    { clipPath: "circle(" + glide(t, 25.28, 0.48) * 124 + "% at 37% 64%)" },
  );
}
function CTA({ t, short }: { t: number; short: boolean }) {
  const a = pop(t, 28, 0.5),
    b = pop(t, 29.08, 0.63),
    free = pop(t, 32.02, 0.36),
    turn = short ? 0 : glide(t, 32.78, 0.46);
  return matte(
    "#090b10",
    <>
      <div
        style={{
          transform: "translateY(-260px) scale(.84)",
          transformOrigin: "540px 775px",
          mixBlendMode: "screen",
        }}
      >
        <Mark t={t - 27.91} />
      </div>
      {line(720, "Hash Decode", 111, paper, a)}
      <div style={{ opacity: 1 - turn }}>
        {italic(976, "Message us for a", 72, paper, a)}
        {line(1091, "website review.", 105, paper, b)}
        <div
          style={{
            ...box(820, 905, 246, 103, free, -10),
            ...center,
            fontSize: 56,
            fontWeight: 720,
            background: red,
            color: white,
            borderRadius: 15,
          }}
        >
          FREE
        </div>
      </div>
      <div style={{ opacity: turn }}>
        {t < 34.8 ? (
          <>
            {italic(964, "Where did", 85, paper, pop(t, 33))}
            {line(1090, "they go?", 131, blue, pop(t, 33.53))}
          </>
        ) : (
          <>
            {italic(949, "To the site that", 74, paper, pop(t, 34.81))}
            {line(1085, "loaded first.", 128, blue, pop(t, 35.51))}
          </>
        )}
      </div>
      <div
        style={{
          ...box(540, 1359, 832, 139, a),
          ...center,
          borderRadius: 78,
          background: blue,
          fontWeight: 610,
          fontSize: 52,
          letterSpacing: -2.5,
        }}
      >
        contact@hashdecode.com
      </div>
    </>,
    { clipPath: "inset(0 0 " + (100 - 100 * glide(t, 27.89, 0.41)) + "% 0)" },
  );
}
export function FirstClick() {
  const { durationInFrames, fps } = useVideoConfig(),
    now = useCurrentFrame() / fps;
  const short = durationInFrames === 900;
  const t = short ? now * 1.03 + (now >= 7.6 ? 1.9 : 0) : now;
  return (
    <AbsoluteFill
      style={{
        fontFamily: "AdSans,sans-serif",
        overflow: "hidden",
        backgroundColor: ink,
      }}
    >
      <style>{`@font-face{font-family:AdSans;src:url("${asset("inter.woff2")}");font-weight:100 900}
 @font-face{font-family:Poster;src:url("${asset("BebasNeue_400Regular.ttf")}")}
 @font-face{font-family:Editorial;src:url("${asset("PlayfairDisplay_400Regular_Italic.ttf")}")}`}</style>
      {t < 4.6 && <Search t={t} />}
      {t >= 4.6 && (short ? now < 7.6 : t < 7.66) && <Product t={t} />}
      {!short && t >= 7.66 && t < 9.48 && <Check t={t} />}
      {t >= 9.48 && t < 14.8 && <Broken t={t} />}
      {t >= 14.27 && t < 18.12 && <Timepiece t={t} />}
      {t >= 18.12 &&
        t < 19.99 &&
        matte(
          "#07090d",
          <>
            <Mark t={t - 18.07} />
            {line(1088, "Hash Decode", 116, paper, pop(t, 18.34))}
          </>,
        )}
      {t >= 19.19 && t < 21.53 && <Site t={t} />}
      {t >= 20.84 && t < 25.8 && <Tools t={t} />}
      {t >= 25.28 && t < 28.38 && <Convert t={t} />}
      {t >= 27.89 && <CTA t={t} short={short} />}
      <AbsoluteFill
        style={{
          background: light,
          backgroundSize: "135% 110%",
          backgroundPosition: t * 4 + "% 50%",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
}
