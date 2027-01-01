export const NORMAL_RAIN_COUNT = 38;
export const SMOOTH_RAIN_COUNT = 18;
export const NORMAL_PARTICLE_CAP = 40;
export const SMOOTH_PARTICLE_CAP = 20;
export const SMOOTH_TRIGGER_FRAME_MS = 26;
export const SMOOTH_TRIGGER_DURATION_SEC = 1.0;

/** Caps canvas DPR to 1 on touch/mobile/tablet devices and max 1.25 on desktop. */
export function computeSmartDpr(rawDpr: number, isTouchDevice: boolean): number {
  if (isTouchDevice) return 1;
  const safe = Number.isFinite(rawDpr) && rawDpr > 0 ? rawDpr : 1;
  return Math.min(safe, 1.25);
}

/** Clamps frame delta time to prevent Hero/fireball teleporting after browser hiccups. */
export function clampFrameDt(rawDtSec: number, maxDtSec = 0.05): number {
  if (!Number.isFinite(rawDtSec) || rawDtSec < 0) return 0;
  return Math.min(maxDtSec, rawDtSec);
}

export interface AdaptivePerfState {
  avgFrameMs: number;
  slowDurationSec: number;
  smoothMode: boolean;
}

export function createAdaptivePerfState(): AdaptivePerfState {
  return {
    avgFrameMs: 16.6,
    slowDurationSec: 0,
    smoothMode: false,
  };
}

/** Updates rolling frame time and activates Smooth Mode after 1s below ~38fps (>26ms/frame). */
export function updateAdaptivePerf(
  state: AdaptivePerfState,
  frameMs: number,
  dtSec: number
): boolean {
  if (state.smoothMode) return true;
  const clampedMs = Math.max(4, Math.min(100, frameMs));
  state.avgFrameMs = state.avgFrameMs * 0.85 + clampedMs * 0.15;
  if (state.avgFrameMs > SMOOTH_TRIGGER_FRAME_MS) {
    state.slowDurationSec += Math.max(0, dtSec);
    if (state.slowDurationSec >= SMOOTH_TRIGGER_DURATION_SEC) {
      state.smoothMode = true;
    }
  } else {
    state.slowDurationSec = Math.max(0, state.slowDurationSec - dtSec * 0.5);
  }
  return state.smoothMode;
}

export function getActiveParticleCap(smoothMode: boolean): number {
  return smoothMode ? SMOOTH_PARTICLE_CAP : NORMAL_PARTICLE_CAP;
}

export function getActiveRainCount(smoothMode: boolean): number {
  return smoothMode ? SMOOTH_RAIN_COUNT : NORMAL_RAIN_COUNT;
}

/** Pushes a particle into a bounded pool by recycling the oldest slot when at cap. */
export function pushCappedParticle<T>(pool: T[], item: T, cap: number): void {
  if (cap <= 0) {
    pool.length = 0;
    return;
  }
  if (pool.length >= cap) {
    const excess = pool.length - cap + 1;
    pool.splice(0, excess);
  }
  pool.push(item);
}
