import { describe, expect, it } from 'vitest';
import {
  evaluate2DCharacterActing,
  evaluateMaritimeBob,
  evaluateStampSettle,
  evaluateWeightedInertia,
  type CharacterActingMode,
  type MotionMassProfile,
} from '../src/cinematic/motionPhysics';

describe('Motion Physics & 2D Character Acting', () => {
  it('evaluates weighted inertia deterministically and clamps bounds across all mass profiles', () => {
    const profiles: MotionMassProfile[] = ['light', 'medium', 'heavy', 'projectile'];
    for (const mass of profiles) {
      expect(evaluateWeightedInertia(-10, 0, 30, mass)).toBe(0);
      expect(evaluateWeightedInertia(0, 0, 30, mass)).toBe(0);
      expect(evaluateWeightedInertia(30, 0, 30, mass)).toBe(1);
      expect(evaluateWeightedInertia(60, 0, 30, mass)).toBe(1);

      const early = evaluateWeightedInertia(5, 0, 30, mass);
      const mid = evaluateWeightedInertia(15, 0, 30, mass);
      const late = evaluateWeightedInertia(25, 0, 30, mass);
      expect(early).toBeGreaterThanOrEqual(0);
      expect(mid).toBeGreaterThan(early);
      expect(late).toBeGreaterThan(mid);
      expect(late).toBeLessThanOrEqual(1);
    }

    // Projectile starts faster than heavy ship inertia at early frame
    expect(evaluateWeightedInertia(5, 0, 30, 'projectile')).toBeGreaterThan(
      evaluateWeightedInertia(5, 0, 30, 'heavy')
    );
  });

  it('evaluates bounded maritime bob and punchy stamp settle', () => {
    for (let f = 0; f < 90; f += 5) {
      const bob = evaluateMaritimeBob(f, 30, { heavePx: 6, rollDeg: 2.0 });
      expect(Number.isFinite(bob.yPx)).toBe(true);
      expect(Math.abs(bob.yPx)).toBeLessThanOrEqual(6.001);
      expect(Math.abs(bob.rollDeg)).toBeLessThanOrEqual(2.001);
    }

    const stampStart = evaluateStampSettle(0, 0, 14);
    const stampSettled = evaluateStampSettle(14, 0, 14);
    expect(stampStart.scale).toBeCloseTo(1.45, 2);
    expect(stampStart.opacity).toBe(0);
    expect(stampSettled.scale).toBeCloseTo(1.0, 4);
    expect(stampSettled.opacity).toBe(1);
  });

  it('evaluates finite organic transforms across all 2D character acting modes', () => {
    const modes: CharacterActingMode[] = ['idle', 'talk', 'point', 'laugh', 'step'];
    for (const mode of modes) {
      const tr = evaluate2DCharacterActing(17, 30, mode, 0.25);
      expect(Number.isFinite(tr.translateX)).toBe(true);
      expect(Number.isFinite(tr.translateY)).toBe(true);
      expect(Number.isFinite(tr.scaleX)).toBe(true);
      expect(Number.isFinite(tr.scaleY)).toBe(true);
      expect(Number.isFinite(tr.rotateDeg)).toBe(true);
    }
  });
});
