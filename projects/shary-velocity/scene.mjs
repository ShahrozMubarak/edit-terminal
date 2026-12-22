import { createCanvas, Path2D, GlobalFonts } from '@napi-rs/canvas';
import fs from 'node:fs';
import { geoOrthographic, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import { track, mix, unit } from '../../.agents/skills/edit-terminal-motion-recipes/examples/motion.ts';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { palettes } from './colors.mjs';
const require = createRequire(import.meta.url);
const atlas = JSON.parse(fs.readFileSync(require.resolve('world-atlas/land-110m.json'), 'utf8'));
const land = feature(atlas, atlas.objects.land),
  grid = geoGraticule10();
for (const [family, file, alias] of [
  ['barlow-condensed', 'BarlowCondensed', 'Narrow'],
  ['inter', 'Inter', 'Grotesk'],
]) {
  const font = fileURLToPath(
    new URL(
      './node_modules/@expo-google-fonts/' + family + '/700Bold/' + file + '_700Bold.ttf',
      import.meta.url,
    ),
  );
  if (!GlobalFonts.registerFromPath(font, alias))
    throw Error('Missing font ' + font + '. Run npm ci in projects/shary-velocity.');
}
export const fps = 60,
  bpm = 144,
  frames = 600,
  framesPerBeat = (fps * 60) / bpm;
export function createScene(palette = 'cobalt', W = 1080) {
  if (!Object.hasOwn(palettes, palette)) throw Error('Unknown palette');
  const H = (W * 16) / 9,
    canvas = createCanvas(W, H),
    g = canvas.getContext('2d');
  const colors = palettes[palette];
  const { ink: N, paper: P, accent: R, iris: B, rim: G, film: K } = colors;
  const pi = Math.PI,
    tau = 2 * pi,
    sin = Math.sin,
    cos = Math.cos;
  function tr(x, y, a, s, draw) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(s, s);
    draw();
    g.restore();
  }
  function fill(c) {
    g.fillStyle = c;
    g.fill();
  }
  function line(c, l) {
    g.strokeStyle = c;
    g.lineWidth = l;
    g.stroke();
  }
  function rect(x, y, w, h, c, r = 0) {
    g.fillStyle = c;
    if (!r) g.fillRect(x, y, w, h);
    else {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.fill();
    }
  }
  function disc(x, y, r, c, stroke = false) {
    if (r <= 0) return;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    if (stroke) line(c, stroke);
    else fill(c);
  }
  function poly(pts, c, l = 0, close = true) {
    g.beginPath();
    for (const [x, y] of pts) g.lineTo(x, y);
    if (close) g.closePath();
    if (l) line(c, l);
    else fill(c);
  }
  function type(str, x, y, w, h, c, font = 'Narrow', stroke = 0, slant = 0) {
    if (w < 0.5 || h < 0.5) return;
    g.save();
    g.translate(x, y);
    g.font = '300px ' + font;
    const m = g.measureText(str),
      a = m.actualBoundingBoxAscent,
      d = m.actualBoundingBoxDescent;
    g.transform(1, 0, slant, 1, 0, 0);
    g.scale(w / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), h / (a + d));
    if (stroke) {
      g.lineWidth = (stroke * (a + d)) / h;
      g.strokeStyle = c;
      g.strokeText(str, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (a - d) / 2);
    } else {
      g.fillStyle = c;
      g.fillText(str, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (a - d) / 2);
    }
    g.restore();
  }
  function light(stops, x, y, r) {
    const gradient = g.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach((color, i) => gradient.addColorStop(i / 2, color));
    return gradient;
  }
  function bg(c) {
    const stops = c === N ? colors.night : c === R ? colors.blue : null;
    rect(-3500, -3500, 7000, 7000, stops ? light(stops, -310, -280, 1370) : c);
  }
  function star(x, y, r, c, a = 0, n = 10) {
    tr(x, y, a, r, () => {
      for (let i = 0; i < n; i++) {
        g.rotate(pi / n);
        rect(-1, -0.088, 2, 0.176, c);
      }
    });
  }
  function arrow(x, y, size, a, fg = P, bg = N) {
    tr(x, y, a, size / 200, () => {
      const p = [
        [0, 0],
        [1, 204],
        [56, 154],
        [96, 234],
        [137, 214],
        [98, 134],
        [175, 131],
      ];
      g.lineJoin = 'round';
      tr(9, 17, 0, 1, () => poly(p, bg));
      poly(p, fg);
      poly(p, bg, 11);
    });
  }
  function swoop(x, y, r, d, col, ang = -0.19) {
    tr(x, y, ang, r, () => {
      const pts = [],
        back = [];
      for (let i = 0; i <= 110; i++) {
        let q = (d * i) / 110,
          a = 1.33 * pi + tau * q * 1.1,
          dx = cos(a) * (0.96 + 0.08 * q),
          dy = sin(a) * (0.31 + 0.03 * q) - 0.08 * q,
          th = 0.025 * sin(pi * q) ** 0.55;
        pts.push([dx + th * cos(a), dy + th * sin(a)]);
        back.unshift([dx - th * cos(a), dy - th * sin(a)]);
      }
      poly([...pts, ...back], col);
    });
  }
  function home({
    a = 0,
    scale = 1,
    off = 0,
    pen = 1,
    tx = 242,
    ty = 48,
    sz = 184,
    spin = 0,
    rev = false,
  } = {}) {
    const base = rev ? R : N,
      accent = rev ? N : colors.focus;
    bg(base);
    tr(0, 0, -0.117 + a, scale, () => {
      for (let i = -5; i <= 5; i++)
        if (i)
          type(
            'SHARY',
            0,
            i * 328 + off,
            902,
            281,
            rev ? colors.reverseOutline : colors.outline,
            'Narrow',
            3,
            -0.1,
          );
      type('SHARY', 0, 10, 910, 284, accent, 'Narrow', 0, -0.1);
      type('SHARY', 0, -5, 910, 284, P, 'Narrow', 0, -0.1);
      swoop(0, 48, 538, pen, accent, -0.18);
      star(-346, -203, 95, accent, spin, 7);
    });
    arrow(tx, ty, sz, -0.23, P, N);
  }
  function globe(x, y, r, lon, lat, tilt, mode = 0) {
    tr(x, y, tilt, 1, () => {
      let world = geoOrthographic().scale(r).translate([0, 0]).rotate([-lon, -lat]).precision(1.1),
        path = geoPath(world, g);
      disc(0, 0, r, mode ? P : colors.ocean ? light(colors.ocean, -0.45 * r, -0.57 * r, r * 1.65) : N);
      g.beginPath();
      path(land);
      fill(mode ? N : P);
      g.beginPath();
      path(grid);
      line(mode ? colors.landGrid : colors.seaGrid, Math.max(1.45, r / 285));
      disc(0, 0, r, mode ? N : P, 4);
    });
  }
  function place({
    lon = 74,
    lat = 31.5,
    tilt = -0.22,
    r = 690,
    y = 160,
    pin = 1,
    enter = 1,
    angle = 0,
  } = {}) {
    bg(P);
    tr(0, 0, angle, 1, () => {
      globe(0, y, r, lon, lat, tilt);
      let [qx, qy] = geoOrthographic().scale(r).translate([0, 0]).rotate([-lon, -lat])([74.35, 31.55]);
      const x = qx * cos(tilt) - qy * sin(tilt),
        py = y + qx * sin(tilt) + qy * cos(tilt);
      if (pin > 0)
        tr(x, py, 0, pin, () => {
          disc(0, 0, 22, N);
          disc(0, 0, 12, P);
          disc(0, 0, 55, colors.focus, 6);
          const p = new Path2D(
            'M0 0 C-19 -43 -109 -117 -109 -192 A109 109 0 1 1 109 -192 C109 -119 21 -45 0 0Z',
          );
          g.strokeStyle = N;
          g.lineWidth = 11;
          g.stroke(p);
          g.fillStyle = colors.focus;
          g.fill(p);
          disc(0, -192, 45, N);
          disc(0, -192, 31, P);
        });
      tr(0, -512, -0.08, enter, () => {
        rect(-468, -136, 936, 272, P, 3);
        type('LAHORE', 0, 0, 882, 214, N, 'Narrow', 0, -0.12);
        rect(-212, 132, 424, 79, R);
        type('PAKISTAN', 0, 171, 305, 44, P, 'Grotesk');
      });
    });
  }
  function key(x, y, w, letter, hot, press) {
    const c = hot ? colors.focus : P,
      lip = hot ? colors.hotEdge : colors.keyEdge,
      sh = hot ? colors.hotSide : colors.keySide;
    tr(x, y, 0, 1, () => {
      rect(-w / 2 - 6, -107, w + 12, 227, K, 25);
      rect(-w / 2, -103, w, 209, lip, 24);
      rect(-w / 2, -107 + press, w, 179, sh, 24);
      rect(-w / 2 + 9, -117 + press, w - 18, 173, c, 24);
      rect(-w / 2 + 15, -113 + press, w - 30, 4, hot ? colors.hotLight : '#fff', 2);
      if (letter)
        type(
          letter,
          0,
          -27 + press,
          letter.length > 1 ? Math.min(w * 0.64, 214) : 56,
          letter.length > 1 ? 67 : 70,
          hot ? colors.keyText : N,
          'Grotesk',
        );
    });
  }
  function keyboard({ z = 1, a = -0.25, x = 0, y = 0, p = 0, show = 1, mouse = 1 } = {}) {
    bg(R);
    tr(-25, -481, -0.135, show, () => {
      type('CODE', 0, 0, 865, 308, N, 'Narrow', 0, -0.12);
      type('CODE', 0, -13, 865, 308, P, 'Narrow', 0, -0.12);
    });
    tr(x, y + 206, a, z, () => {
      g.transform(1, 0, -0.14, 0.86, 0, 0);
      rect(-1580, -416, 3160, 1760, N, 65);
      rect(-1580, -480, 3160, 1760, G, 65);
      rect(-1560, -465, 3120, 1740, P, 49);
      rect(-1554, -452, 3108, 1718, colors.metal, 48);
      rect(-1450, -355, 2900, 968, N, 31);
      const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
      [...rows[0]].forEach((c, i) => key(-1100 + 224 * i, -228, 207, c, false, 0));
      [...rows[1]].forEach((c, i) => {
        if (i !== 4) key((i - 4) * 224 + (i > 4 ? 102 : -102), 0, 207, c, false, 0);
      });
      [...rows[2]].forEach((c, i) => key(-746 + 224 * i, 228, 207, c, false, 0));
      key(0, 0, 411, '</>', true, p * 42);
      key(0, 456, 1130, '', false, 0);
      rect(-496, 677, 992, 444, colors.groove, 34);
      rect(-491, 682, 982, 433, colors.trackpad, 30);
    });
    if (mouse > 0) arrow(90, 206, mouse * 181, -0.14);
  }
  function filmEye({ rot = 0, open = 1, ball = 1, ap = 0, t = 0 } = {}) {
    bg(R);
    tr(0, 0, rot, 1, () => {
      for (let i = 0; i < 60; i++) {
        g.rotate(tau / 60);
        poly(
          [
            [-7, -510],
            [0, -1370],
            [18, -500],
          ],
          colors.rays,
        );
      }
      g.save();
      g.scale(1, Math.max(0.012, open));
      g.beginPath();
      g.moveTo(-508, 0);
      g.bezierCurveTo(-226, -408, 226, -408, 508, 0);
      g.bezierCurveTo(226, 408, -226, 408, -508, 0);
      g.closePath();
      fill(P);
      line(N, 18);
      g.clip();
      globe(0, 0, 287 * ball, 75 + t, 19, -0.22);
      if (ap > 0)
        tr(0, 0, t * 0.01, ap, () => {
          disc(0, 0, 250, N);
          for (let i = 0; i < 9; i++) {
            g.rotate(tau / 9);
            poly(
              [
                [0, -241],
                [156, -183],
                [98, -17],
                [-67, -76],
              ],
              i % 2 ? B : colors.irisDark,
            );
            poly(
              [
                [0, -241],
                [156, -183],
                [98, -17],
                [-67, -76],
              ],
              N,
              4,
            );
          }
          disc(0, 0, 108, N);
          tr(0, 0, -t * 0.01, 1, () =>
            poly(
              [
                [-32, -60],
                [65, 0],
                [-32, 60],
              ],
              P,
            ),
          );
        });
      g.restore();
      for (let i = -3; i <= 3; i++) {
        let a = i * 0.3;
        poly(
          [
            [411 * sin(a), -338 * cos(a)],
            [483 * sin(a), -432 * cos(a)],
          ],
          N,
          15,
          false,
        );
      }
      star(306, -190, 83, P, t * 0.01, 6);
    });
  }
  function mark({ a = 0, scale = 1, draw = 1, dx = 0 } = {}) {
    bg(N);
    tr(0, -45, a, scale, () => {
      type('THE', -314, -361, 218, 84, colors.focus, 'Grotesk');
      rect(-178, -370, 606, 13, P);
      type('SHAHROZ', dx, -153, 860, 252, P, 'Narrow', 0, -0.085);
      type('MIND', -dx, 181, 846, 359, colors.title, 'Narrow', 0, -0.085);
      swoop(25, 189, 508, draw, P, -0.29);
      star(365, 349, 90, P, a * 2 + 0.31, 6);
    });
  }
  function frame(fn) {
    g.resetTransform();
    g.scale(W / 1080, W / 1080);
    g.translate(540, 960);
    fn();
  }
  const smooth = (a, b, t) => {
    let u = unit(t, a, b);
    return u * u * (3 - 2 * u);
  };
  const snap = (a, b, t) => 1 - (1 - unit(t, a, b)) ** 4;
  const rush = (a, b, t) => unit(t, a, b) ** 3;
  const go = (t, ...p) => track(...p)(t);

  function burst(t, r, clr) {
    if (t <= 0 || t >= 1) return;
    tr(0, 0, t * 0.17, 1, () => {
      for (let i = 0; i < 24; i++) {
        g.rotate(tau / 24);
        let d = r * (0.23 + t * 0.84),
          l = r * (i % 3 ? 0.16 : 0.38) * sin(pi * t);
        poly(
          [
            [-6, d],
            [0, d + l],
            [6, d],
          ],
          clr,
        );
      }
    });
  }
  // Beats 0–4. The cursor accelerates into the foreground as the diagonal covers the cut.
  function opening(b) {
    let s = go(
      b,
      [0, 1.95],
      [0.44, 1.047],
      [0.97, 0.97],
      [2.6, 1.016],
      [3.12, 0.95],
      [3.65, 1.6],
      [4, 4.4],
    );

    home({
      scale: s,
      a: go(b, [0, 0.32], [0.7, -0.025], [2.5, 0], [3.1, 0.03], [4, -0.22]),
      off: 0,
      pen: snap(0.68, 2.6, b),
      tx: go(b, [0, 733], [1.04, 252], [2.24, 161], [2.96, 250], [3.89, 0]),
      ty: go(b, [0, 480], [1.18, 48], [2.56, 93], [3.88, 0]),
      sz: go(b, [0, 138], [1, 216], [1.5, 168], [2.95, 223], [3.2, 167], [4, 1461]),
      spin: b * 0.33,
      rev: b >= 2.5 && b < 3,
    });
    if (b > 3.25) {
      tr(0, 0, -0.9, 1, () => {
        let d = mix(-1370, 1170, smooth(3.25, 4, b));
        rect(-1800, d - 2570, 3600, 2460, P);
        rect(-1800, d - 3100, 3600, 2870, R);
        rect(-1800, d, 3600, 18, P);
      });
    }
  }
  // Beats 4–8. Two presses. Expand the second press into a full-frame matte.
  function keys(b) {
    const t = b - 4;
    const v = go(
      t,
      [0, 1.89],
      [0.74, 1.06],
      [1.32, 0.97],
      [2, 1.12],
      [2.63, 1.93],
      [3.04, 2.05],
      [3.46, 1.86],
      [4, 5.8],
    );
    const px = go(t, [0, 788], [0.7, 44], [1.87, -27], [2.65, 0], [4, 0]),
      py = go(t, [0, -753], [0.78, -3], [1.9, 3], [2.75, -147], [3.45, -164], [4, -98]);
    const click = smooth(2.32, 2.5, t) * (1 - smooth(2.53, 2.8, t)) + smooth(3.38, 3.56, t);
    keyboard({
      a: go(t, [0, 0.5], [0.68, -0.3], [1.8, -0.22], [2.72, 0.08], [3.43, 0.05], [4, -0.55]),
      x: px,
      y: py,
      z: v,
      p: click,
      show: snap(0.01, 0.87, t),
      mouse: snap(0.59, 1.56, t) * (1 - smooth(2.2, 2.61, t)),
    });
    tr(0, 0, 0, 1, () => burst(unit(t, 2.38, 3.08), 548, P));
    const wipe = rush(3.48, 4, t);
    if (wipe > 0) {
      disc(0, 0, 1280 * wipe, P);
      disc(0, 0, 1140 * wipe, N);
      disc(0, 0, 90 * wipe, colors.focus);
    }
  }
  // Beats 8–12. The marker and the globe share one coordinate system.
  function city(b) {
    let t = b - 8,
      roll = go(t, [0, -1.15], [0.86, -0.12], [1.6, -0.22], [3.1, -0.27], [4, 0.31]);
    const pos = go(t, [0, 211], [0.97, 83], [1.68, 74.35], [3, 74.35], [4, 3]);
    const r = go(t, [0, 1350], [0.9, 562], [1.77, 624], [2.95, 681], [3.24, 640], [4, 286]);
    const y = go(t, [0, 0], [1.31, 241], [2.98, 236], [4, 0]);
    place({
      r,
      y,
      lon: pos,
      lat: go(t, [0, -9], [1.36, 31.55], [3, 31.55], [4, 19]),
      tilt: roll,
      pin: snap(0.81, 1.38, t) * (1 - smooth(2.99, 3.52, t)),
      enter: snap(0.26, 1.05, t) * (1 - smooth(3, 3.69, t)),
    });
    if (t > 3.38) {
      let v = smooth(3.38, 4, t);
      g.save();
      g.beginPath();
      g.rect(-1500, -1500, 3000, 3000);
      g.ellipse(0, y, mix(1490, 510, v), mix(1470, 310, v), 0, 0, tau);
      g.clip('evenodd');
      bg(R);
      g.restore();
    }
  }
  // Beats 12–15. Contract the lid around the globe before the shutter appears.
  function eye(b) {
    const t = b - 12;
    let blink = go(t, [0, 1], [0.62, 1], [0.92, 0.035], [1.22, 1], [1.85, 1], [2.12, 0.06], [2.38, 1]);
    filmEye({
      rot: go(t, [0, 0], [1, -0.17], [1.66, -0.1], [2.56, 0.14], [4, -0.16]),
      open: blink,
      ball: 1,
      ap: snap(1.97, 2.72, t),
      t: go(t, [0, -72], [0.99, 9], [1.8, 81], [3.12, 198], [4, 233]),
    });
  }
  // Beats 15–18. Reuse the earlier artwork inside moving film gates.
  function strip(t) {
    bg(N);
    let travel = go(t, [0, 0], [0.66, 330], [1.2, 933], [1.89, 1190], [2.4, 1690], [3, 3050]);
    let sc = go(t, [0, 1.53], [0.76, 0.98], [1.64, 0.94], [2.4, 1.04], [3, 2.33]);
    tr(0, 0, go(t, [0, -0.16], [1, 0.205], [2.46, -0.14], [3, 0.05]), sc, () => {
      rect(-454, -2600, 908, 5200, K);
      for (let q of [-1, 1]) {
        rect(q * 449, -2400, 4, 4800, B);
        for (let j = -20; j <= 20; j++) rect(q * 414 - 19, 140 * j - (travel % 140), 38, 58, P, 8);
      }
      for (let i = -1; i < 7; i++) {
        let y = i * 610 - travel;
        if (Math.abs(y) > 1510) continue;
        tr(0, y, 0, 1, () => {
          g.save();
          rect(-368, -286, 736, 572, P, 12);
          g.clip();
          let j = (i + 5) % 5;
          if (j === 0) tr(0, 0, 0, 0.654, () => filmEye({ rot: -0.16, ap: 1, t: 210 + t * 90 }));
          if (j === 1) tr(0, -40, 0, 0.7, () => keyboard({ z: 1.13, p: 1, mouse: 0 }));
          if (j === 2) tr(0, 0, 0, 0.65, () => home({ spin: t }));
          if (j === 3) {
            bg(P);
            globe(0, 0, 256, t * 80, -10, 0.14);
            swoop(0, 0, 448, 1, R, -0.4);
          }
          if (j === 4) {
            bg(R);
            star(0, 0, 220, P, t * 1.27, 8);
          }
          g.restore();
        });
      }
    });
  }
  function sign(b) {
    let t = b - 20;
    mark({
      a: go(t, [0, 0.21], [0.62, -0.05], [2.21, -0.034], [4, -0.026]),
      scale: go(t, [0, 1.85], [0.59, 0.932], [1.38, 1], [3.96, 1.035]),
      draw: snap(0.9, 2.73, t),
      dx: 360 * (1 - snap(0, 0.78, t)),
    });
  }
  // Cut on beat boundaries. The two half-beats become 13 and 12 frames at 60 fps.
  function shot(b) {
    if (b < 4) return opening(b);
    if (b < 8) return keys(b);
    if (b < 12) return city(b);
    if (b < 15) {
      const v = 1 + smooth(14.1, 14.65, b) * 0.2 - 0.2 * smooth(14.58, 15, b);
      return tr(0, 0, 0, v, () => eye(b));
    }
    if (b < 18) return strip(b - 15);
    if (b < 18.5) {
      bg(P);
      type('</>', 0, 0, 760, 456, N, 'Grotesk', 0, -0.1);
      return;
    }
    if (b < 19) {
      bg(N);
      globe(0, 0, 369 + 58 * snap(18.5, 19, b), 30 + (b - 18.5) * 148, 15, -0.3, 1);
      swoop(0, 0, 544, 1, colors.focus, -0.49);
      return;
    }
    if (b < 20) {
      bg(R);
      let v = snap(19, 19.38, b) + rush(19.44, 20, b) * 6;
      tr(0, 0, 0, 0.46 + v * 0.55, () => {
        disc(0, 0, 311, N);
        poly(
          [
            [-96, -151],
            [161, 0],
            [-96, 151],
          ],
          P,
        );
        burst(unit(b, 19, 19.65), 566, P);
      });
      return;
    }
    sign(b);
  }

  const prev = createCanvas(W, H),
    c = prev.getContext('2d');
  function render(f) {
    if (!Number.isInteger(f) || f < 0 || f >= frames) throw RangeError('Frame must be 0–599');
    const b = f / framesPerBeat;
    // Only moving passages sample a partial shutter. Always stay inside the current frame.
    const fast =
      b < 0.45 ||
      (b > 3.32 && b < 4.68) ||
      (b > 6.1 && b < 6.64) ||
      (b > 7.51 && b < 8.88) ||
      (b > 11.13 && b < 12) ||
      (b >= 14.7 && b < 18) ||
      (b >= 19.45 && b < 20.54);
    if (fast) {
      const samples = (b > 16.93 && b < 18) || (b > 3.48 && b < 4.29) || (b > 7.64 && b < 8.45) ? 5 : 3;
      for (let j = 0; j < samples; j++) {
        const x = f + (j * 0.59) / samples;
        frame(() => shot(x / framesPerBeat));
        c.globalAlpha = 1 / (j + 1);
        c.drawImage(canvas, 0, 0);
      }
    } else frame(() => shot(b));

    return fast ? prev : canvas;
  }
  return { render, width: W, height: H };
}
