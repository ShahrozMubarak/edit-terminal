// All time arguments are seconds. Sample from the composition clock, even when seeking.
export type Key = readonly [seconds: number, value: number];
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const unit = (t: number, start: number, end: number) =>
  Math.max(0, Math.min(1, (t - start) / (end - start)));

// Monotone cubic Hermite. Interior tangents share velocity across adjacent segments.
// A repeated value creates a true hold. A reversal brakes to zero before turning.
export function track(...keys: Key[]) {
  if (keys.length < 2 || keys.some(([x, y], i) =>
    !Number.isFinite(x) || !Number.isFinite(y) || (i > 0 && x <= keys[i - 1][0]))) {
    throw new RangeError('Use at least two finite keys in strictly increasing time order');
  }
  const slope = (i: number) =>
    (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]);
  const velocities = keys.map((_, i) => {
    if (i === 0 || i === keys.length - 1) return 0;
    const a = slope(i - 1), b = slope(i);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  });
  return (t: number) => {
    if (t <= keys[0][0]) return keys[0][1];
    const j = keys.findIndex(([x]) => x >= t);
    if (j < 0) return keys[keys.length - 1][1];
    const [start, from] = keys[j - 1], [end, to] = keys[j];
    const dt = end - start, u = (t - start) / dt;
    return mix(from, to, u * u * (3 - 2 * u))
      + dt * u * (1 - u) * ((1 - u) * velocities[j - 1] - u * velocities[j]);
  };
}

// Quantize absolute beat boundaries once. A cut belongs to the incoming shot.
export function cutAt(frame: number, fps: number, starts: readonly number[]) {
  if (!Number.isFinite(fps) || fps <= 0 || starts[0] !== 0) throw new RangeError('Start at zero with positive fps');
  const frames = starts.map(s => Math.round(s * fps));
  if (frames.some((f, i) => !Number.isFinite(f) || (i && f <= frames[i - 1]))) {
    throw new RangeError('Every beat needs at least one frame');
  }
  const index = frames.reduce((last, start, i) => frame >= start ? i : last, 0);
  return {index, local: Math.max(0, frame - frames[index])};
}

export type Point = {x: number; y: number};
export type Camera = {pitch: number; yaw: number; roll: number; zoom: number; lens: number};
export const radians = (deg: number) => deg * Math.PI / 180;

// Centered coordinates in px. The order matches the CSS transform in CameraPlane.
// Use this projection to pin flat annotations to points on a tilted plane.
export function project({x, y}: Point, z: number, c: Camera) {
  const [a, b, r] = [c.pitch, c.yaw, c.roll].map(radians);
  const y1 = y * Math.cos(a) - z * Math.sin(a);
  const z1 = y * Math.sin(a) + z * Math.cos(a);
  const x2 = x * Math.cos(b) + z1 * Math.sin(b);
  const depth = z1 * Math.cos(b) - x * Math.sin(b);
  if (c.lens <= depth || c.lens <= 0) throw new RangeError('Point crossed camera plane');
  const scale = c.zoom * c.lens / (c.lens - depth);
  return {
    x: scale * (x2 * Math.cos(r) - y1 * Math.sin(r)),
    y: scale * (x2 * Math.sin(r) + y1 * Math.cos(r)),
    scale,
  };
}

// The farthest corner sets the cover radius, including off-center reveals.
export function cover(width: number, height: number, p: Point) {
  return Math.hypot(Math.max(Math.abs(p.x), Math.abs(width - p.x)),
    Math.max(Math.abs(p.y), Math.abs(height - p.y))) + 2;
}

export type Box = Point & {size: number; radius: number};
export function flight(from: Box, to: Box, u: number, bend: number): Box {
  return {
    x: mix(from.x, to.x, u) + 4 * u * (1 - u) * bend,
    y: mix(from.y, to.y, u),
    size: mix(from.size, to.size, u),
    radius: mix(from.radius, to.radius, u),
  };
}
