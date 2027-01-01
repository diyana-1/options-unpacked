import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_PHASE1_ATTACK_INTERVAL,
  BOSS_PHASE2_ATTACK_INTERVAL,
  computeFireballVelocities,
  DRAGON_TELEGRAPH_SEC,
  FIREBALL_SPEED,
  HEART_PICKUP_RESPAWN_SEC,
  HERO_INVINCIBLE_SEC,
  isSafeHeartSpot,
  resolveFireballHit,
  resolveHeartPickup,
} from './bossMechanics.ts';

test('Boss timing and speed constants match design spec', () => {
  assert.equal(BOSS_PHASE1_ATTACK_INTERVAL, 2.8);
  assert.equal(BOSS_PHASE2_ATTACK_INTERVAL, 2.2);
  assert.equal(DRAGON_TELEGRAPH_SEC, 0.7);
  assert.equal(FIREBALL_SPEED, 210);
  assert.equal(HERO_INVINCIBLE_SEC, 1.5);
  assert.equal(HEART_PICKUP_RESPAWN_SEC, 8.0);
});

test('Phase 1 fires 1 aimed fireball; Phase 2 fires 2 spread fireballs at ~210 px/s', () => {
  const from = { x: 800, y: 400 };
  const to = { x: 400, y: 400 };

  const p1 = computeFireballVelocities(from, to, 1);
  assert.equal(p1.length, 1);
  assert.ok(Math.abs(Math.hypot(p1[0].vx, p1[0].vy) - FIREBALL_SPEED) < 0.01);
  assert.ok(p1[0].vx < -209);

  const p2 = computeFireballVelocities(from, to, 2);
  assert.equal(p2.length, 2);
  assert.ok(Math.abs(Math.hypot(p2[0].vx, p2[0].vy) - FIREBALL_SPEED) < 0.01);
  assert.ok(Math.abs(Math.hypot(p2[1].vx, p2[1].vy) - FIREBALL_SPEED) < 0.01);
  assert.ok(p2[0].vy !== p2[1].vy, 'Phase 2 spread should diverge vertically');
});

test('Fireball collision respects dash dodge and 1.5s invincibility frames', () => {
  // Normal hit deducts 1 heart and grants 1.5s i-frames
  const hit = resolveFireballHit(3, 0, 0);
  assert.deepEqual(hit, {
    damaged: true,
    nextHearts: 2,
    nextInvincible: 1.5,
    gameOver: false,
  });

  // Dash grants dodge invulnerability
  const dodged = resolveFireballHit(2, 0.18, 0);
  assert.deepEqual(dodged, {
    damaged: false,
    nextHearts: 2,
    nextInvincible: 0,
    gameOver: false,
  });

  // Active i-frames prevent double damage
  const iframe = resolveFireballHit(2, 0, 0.9);
  assert.deepEqual(iframe, {
    damaged: false,
    nextHearts: 2,
    nextInvincible: 0.9,
    gameOver: false,
  });

  // Final heart loss triggers Game Over
  const lethal = resolveFireballHit(1, 0, 0);
  assert.deepEqual(lethal, {
    damaged: true,
    nextHearts: 0,
    nextInvincible: 1.5,
    gameOver: true,
  });
});

test('Heart pickup only consumes below 3 hearts and schedules 8s respawn', () => {
  const full = resolveHeartPickup(3);
  assert.deepEqual(full, { consumed: false, nextHearts: 3, respawnDelay: 0 });

  const healed = resolveHeartPickup(2);
  assert.deepEqual(healed, { consumed: true, nextHearts: 3, respawnDelay: 8.0 });

  const healedFromOne = resolveHeartPickup(1);
  assert.deepEqual(healedFromOne, { consumed: true, nextHearts: 2, respawnDelay: 8.0 });
});

test('Safe heart pickup rejects spots too close to Dragon, Hero, or other pickup', () => {
  const dragon = { x: 960, y: 420 };
  const hero = { x: 240, y: 440 };
  assert.equal(isSafeHeartSpot({ x: 930, y: 420 }, 1280, 720, dragon, hero, []), false);
  assert.equal(isSafeHeartSpot({ x: 250, y: 440 }, 1280, 720, dragon, hero, []), false);
  assert.equal(
    isSafeHeartSpot({ x: 500, y: 360 }, 1280, 720, dragon, hero, [{ x: 520, y: 370 }]),
    false
  );
  assert.equal(isSafeHeartSpot({ x: 500, y: 360 }, 1280, 720, dragon, hero, []), true);
});
