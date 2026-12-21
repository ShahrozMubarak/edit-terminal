import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cover, cutAt, flight, project, track} from './motion.ts';

test('uneven keys preserve speed at a through point and stop on a hold', () => {
  const f = track([0, 0], [.2, 30], [1, 60], [1.3, 60], [1.6, 0]);
  const h = .000001;
  for (const t of [0, .2, 1, 1.3, 1.6]) {
    const left = (f(t) - f(t - h)) / h, right = (f(t + h) - f(t)) / h;
    assert.ok(Math.abs(left - right) < .01);
    if (t === .2) assert.ok(right > 0);
    else assert.ok(Math.abs(right) < .01);
  }
  assert.deepEqual([1.18, 2, -1, .2, 1.18].map(f), [60, 0, 0, 30, 60]);
  for (let i = 0; i < 200; i++) assert.ok(f(i / 100) >= 0 && f(i / 100) <= 60);
  assert.throws(() => track([0, 1], [0, 2]), RangeError);
});

test('absolute cuts have no duplicate or missing boundary frame at different fps', () => {
  const starts = [0, 2.16, 2.7, 3.1, 3.52];
  for (const fps of [24, 25, 29.97, 30, 60]) {
    starts.forEach((t, index) => {
      const n = Math.round(t * fps);
      assert.deepEqual(cutAt(n, fps, starts), {index, local: 0});
      if (index) assert.equal(cutAt(n - 1, fps, starts).index, index - 1);
    });
  }
  assert.throws(() => cutAt(1, 24, [0, .01]), RangeError);
});

test('projection supports roll, lift and perspective and rejects a point behind the lens', () => {
  const c = {pitch: 0, yaw: 0, roll: 0, zoom: 1, lens: 100};
  assert.deepEqual(project({x: 5, y: 1}, 50, c), {x: 10, y: 2, scale: 2});
  const p = project({x: 10, y: 0}, 0, {...c, roll: 90});
  assert.ok(Math.abs(p.x) < 1e-8 && p.y === 10);
  const q = project({x: 0, y: 10}, 0, {...c, pitch: 30});
  assert.ok(Math.abs(q.y - 10 * Math.cos(Math.PI / 6) * 100 / 95) < 1e-8);
  assert.throws(() => project({x: 0, y: 0}, 100, c), RangeError);
});

test('off-axis matte covers every corner with room to antialias', () => {
  for (const [w, h] of [[1920, 1080], [1080, 1920], [1080, 1080]]) {
    const p = {x: w * .67, y: h * .4};
    for (const x of [0, w]) for (const y of [0, h]) {
      assert.ok(cover(w, h, p) > Math.hypot(x - p.x, y - p.y));
    }
  }
});

test('a curved handoff keeps the exact start and end geometry', () => {
  const a = {x: 0, y: 140, size: 20, radius: 10};
  const b = {x: 50, y: 40, size: 10, radius: 1};
  assert.deepEqual(flight(a, b, 0, 10), a);
  assert.equal(flight(a, b, .5, 10).x, 35);
  assert.deepEqual(flight(a, b, 1, 10), b);
});
