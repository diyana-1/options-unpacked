import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampFrameDt,
  computeSmartDpr,
  createAdaptivePerfState,
  getActiveParticleCap,
  getActiveRainCount,
  NORMAL_PARTICLE_CAP,
  NORMAL_RAIN_COUNT,
  pushCappedParticle,
  SMOOTH_PARTICLE_CAP,
  SMOOTH_RAIN_COUNT,
  updateAdaptivePerf,
} from './perfHelpers.ts';

test('computeSmartDpr caps touch devices at 1 and desktop at 1.25', () => {
  assert.equal(computeSmartDpr(3, true), 1);
  assert.equal(computeSmartDpr(2, true), 1);
  assert.equal(computeSmartDpr(2, false), 1.25);
  assert.equal(computeSmartDpr(1, false), 1);
  assert.equal(computeSmartDpr(0, false), 1);
});

test('clampFrameDt prevents spikes beyond 0.05s', () => {
  assert.equal(clampFrameDt(0.016), 0.016);
  assert.equal(clampFrameDt(0.25), 0.05);
  assert.equal(clampFrameDt(-0.02), 0);
});

test('Adaptive FPS guard enables Smooth Mode after 1s above 26ms/frame', () => {
  const state = createAdaptivePerfState();
  assert.equal(state.smoothMode, false);
  assert.equal(getActiveRainCount(false), NORMAL_RAIN_COUNT);
  assert.equal(getActiveParticleCap(false), NORMAL_PARTICLE_CAP);

  // Healthy 60fps frames keep Smooth Mode off
  for (let i = 0; i < 60; i++) {
    assert.equal(updateAdaptivePerf(state, 16.5, 0.0165), false);
  }

  // Slow 30fps frames (~33ms) for >1s trigger Smooth Mode
  for (let i = 0; i < 45; i++) {
    updateAdaptivePerf(state, 34, 0.034);
  }
  assert.equal(state.smoothMode, true);
  assert.equal(getActiveRainCount(true), SMOOTH_RAIN_COUNT);
  assert.equal(getActiveParticleCap(true), SMOOTH_PARTICLE_CAP);
});

test('pushCappedParticle keeps pool strictly bounded', () => {
  const pool: number[] = [];
  for (let i = 0; i < 65; i++) {
    pushCappedParticle(pool, i, 40);
  }
  assert.equal(pool.length, 40);
  assert.equal(pool[0], 25);
  assert.equal(pool[39], 64);

  pushCappedParticle(pool, 99, 20);
  assert.equal(pool.length, 20);
  assert.equal(pool[19], 99);
});
