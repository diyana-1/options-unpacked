export const BOSS_PHASE1_ATTACK_INTERVAL = 2.8;
export const BOSS_PHASE2_ATTACK_INTERVAL = 2.2;
export const DRAGON_TELEGRAPH_SEC = 0.7;
export const FIREBALL_SPEED = 210;
export const HERO_INVINCIBLE_SEC = 1.5;
export const HEART_PICKUP_RESPAWN_SEC = 8.0;
export const MAX_HEARTS = 3;

export interface Point2D {
  x: number;
  y: number;
}

export interface FireballVelocity {
  vx: number;
  vy: number;
}

/** Computes dodgeable fireball velocities aimed from the Dragon mouth toward the Hero. */
export function computeFireballVelocities(
  from: Point2D,
  to: Point2D,
  phase: 1 | 2,
  speed = FIREBALL_SPEED
): FireballVelocity[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const baseAngle = Math.hypot(dx, dy) < 1 ? Math.PI : Math.atan2(dy, dx);
  // Phase 1 fires 1 aimed fireball; Phase 2 fires 2 fireballs in a slight ±0.21 rad spread
  const offsets = phase === 2 ? [-0.21, 0.21] : [0];
  return offsets.map((off) => {
    const ang = baseAngle + off;
    return {
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
    };
  });
}

/** Determines whether a fireball hit damages the Hero (respecting dash dodge and i-frames). */
export function resolveFireballHit(
  hearts: number,
  dashTimer: number,
  invincibleTimer: number
): { damaged: boolean; nextHearts: number; nextInvincible: number; gameOver: boolean } {
  if (dashTimer > 0 || invincibleTimer > 0 || hearts <= 0) {
    return {
      damaged: false,
      nextHearts: hearts,
      nextInvincible: invincibleTimer,
      gameOver: false,
    };
  }
  const nextHearts = Math.max(0, hearts - 1);
  return {
    damaged: true,
    nextHearts,
    nextInvincible: HERO_INVINCIBLE_SEC,
    gameOver: nextHearts === 0,
  };
}

/** Resolves walking over a heart pickup: only consumes when below MAX_HEARTS. */
export function resolveHeartPickup(hearts: number): {
  consumed: boolean;
  nextHearts: number;
  respawnDelay: number;
} {
  if (hearts >= MAX_HEARTS || hearts <= 0) {
    return { consumed: false, nextHearts: hearts, respawnDelay: 0 };
  }
  return {
    consumed: true,
    nextHearts: Math.min(MAX_HEARTS, hearts + 1),
    respawnDelay: HEART_PICKUP_RESPAWN_SEC,
  };
}

/** Checks if a candidate heart pickup spot stays safely reachable and clear of Dragon & Hero. */
export function isSafeHeartSpot(
  candidate: Point2D,
  w: number,
  h: number,
  dragon: Point2D,
  hero: Point2D,
  existing: Point2D[]
): boolean {
  const minX = 88;
  const maxX = Math.max(minX + 10, w - 88);
  const minY = Math.max(198, h * 0.34);
  const maxY = Math.max(minY + 10, h - 108);
  if (candidate.x < minX || candidate.x > maxX || candidate.y < minY || candidate.y > maxY) {
    return false;
  }
  if (w >= 640 && candidate.x > dragon.x - 80) return false;
  if (Math.hypot(candidate.x - dragon.x, candidate.y - dragon.y) < 135) return false;
  if (Math.hypot(candidate.x - hero.x, candidate.y - hero.y) < 95) return false;
  for (const other of existing) {
    if (Math.hypot(candidate.x - other.x, candidate.y - other.y) < 120) return false;
  }
  return true;
}

/** Picks a safe meadow coordinate for a boss health pickup with deterministic fallback. */
export function pickSafeHeartSpot(
  w: number,
  h: number,
  dragon: Point2D,
  hero: Point2D,
  existing: Point2D[]
): Point2D {
  const minX = 88;
  const maxX = Math.max(minX + 10, w - 88);
  const minY = Math.max(198, h * 0.34);
  const maxY = Math.max(minY + 10, h - 108);

  for (let i = 0; i < 40; i++) {
    const candidate = {
      x: minX + Math.random() * (maxX - minX),
      y: minY + Math.random() * (maxY - minY),
    };
    if (isSafeHeartSpot(candidate, w, h, dragon, hero, existing)) {
      return candidate;
    }
  }

  // Fallback corners opposite the dragon
  const fallbacks: Point2D[] = [
    { x: Math.max(minX, w * 0.32), y: Math.max(minY, h * 0.39) },
    { x: Math.max(minX, w * 0.42), y: Math.min(maxY, h * 0.78) },
    { x: Math.max(minX, w * 0.22), y: Math.max(minY, h * 0.62) },
  ];
  for (const fb of fallbacks) {
    if (existing.every((o) => Math.hypot(fb.x - o.x, fb.y - o.y) >= 90)) {
      return fb;
    }
  }
  return fallbacks[0];
}
