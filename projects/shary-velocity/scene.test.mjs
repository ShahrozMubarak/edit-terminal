import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createScene, frames, fps, bpm, framesPerBeat } from './scene.mjs';
import { palettes } from './colors.mjs';

test('the 10 second edit lands 24 beats, including both half-beat cuts', () => {
  assert.equal(frames / fps, 10);
  assert.equal(bpm, 144);
  assert.equal(frames / framesPerBeat, 24);
  assert.deepEqual(
    [0, 4, 8, 12, 15, 18, 18.5, 19, 20, 24].map((b) => Math.ceil(b * framesPerBeat)),
    [0, 100, 200, 300, 375, 450, 463, 475, 500, 600],
  );
});
test('both palettes scrub deterministically across wipes and hard cuts', () => {
  for (const palette of Object.keys(palettes)) {
    const { render, width, height } = createScene(palette, 144);
    assert.equal(width / height, 9 / 16);
    const samples = [
      0, 37, 91, 99, 100, 165, 199, 200, 247, 299, 300, 374, 375, 439, 449, 450, 462, 463, 474, 475, 499,
      500, 599,
    ];
    const before = samples.map((f) => Buffer.from(render(f).data()));
    for (let i = samples.length - 1; i >= 0; i--) {
      const pixels = render(samples[i]).data();
      assert.ok(before[i].equals(pixels), 'changed on seek at ' + samples[i]);
      if (samples[i] === 462) assert.ok(before[i - 1].equals(pixels), 'code hold must stay still');
      else if (i) assert.ok(!before[i - 1].equals(pixels), 'identical at ' + samples[i]);
    }
    assert.throws(() => render(600), RangeError);
  }
});
test('the accent changes color without changing the drawing', () => {
  const original = createScene('original', 180),
    cobalt = createScene('cobalt', 180);
  const a = original.render(453).data(),
    b = cobalt.render(453).data();
  // The code insert uses just dark ink on paper. Threshold away the antialiased outline.
  for (let i = 0; i < a.length; i += 4) {
    if (a[i] > 220) assert.ok(b[i] > 210);
    if (a[i] < 30) assert.ok(b[i] < 35);
  }
  assert.ok(!Buffer.from(a).equals(b));
  assert.throws(() => createScene('typo'));
});
