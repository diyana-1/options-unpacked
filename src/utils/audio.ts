export type BgmTrack = 'off' | 'adventure' | 'boss' | 'victory';

let sharedAudioCtx: AudioContext | null = null;
let bgmTimer: number | null = null;
let currentTrack: BgmTrack = 'off';
let bgmMuted = false;
let stepIdx = 0;

function getCtx(): AudioContext | null {
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtor();
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playToneAt(
  enabled: boolean,
  freq: number,
  dur = 0.14,
  type: OscillatorType = 'triangle',
  gainVal = 0.06,
  delaySec = 0
): void {
  if (!enabled || freq <= 0) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {
    // Ignore autoplay or Web Audio restrictions
  }
}

/* ====== PROCEDURAL LOOPING BGM TRACKS ====== */
// Cheerful indie-RPG Adventure Theme (C major / G major feel, 132 BPM)
const ADVENTURE_LEAD = [
  523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
  523.25, 587.33, 659.25, 783.99, 698.46, 659.25, 587.33, 0,
  523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33,
  659.25, 587.33, 523.25, 493.88, 523.25, 0, 523.25, 0,
];
const ADVENTURE_BASS = [
  130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0,
  164.81, 0, 220.0, 0, 174.61, 0, 196.0, 0,
  130.81, 0, 196.0, 0, 174.61, 0, 196.0, 0,
  146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0,
];

// High-energy Dramatic Boss Battle Theme (D minor, 164 BPM)
const BOSS_LEAD = [
  293.66, 0, 440.0, 415.3, 392.0, 0, 349.23, 329.63,
  293.66, 349.23, 440.0, 523.25, 493.88, 0, 440.0, 0,
  587.33, 0, 523.25, 466.16, 440.0, 392.0, 349.23, 329.63,
  293.66, 293.66, 440.0, 0, 466.16, 440.0, 329.63, 0,
];
const BOSS_BASS = [
  146.83, 146.83, 146.83, 146.83, 130.81, 130.81, 130.81, 130.81,
  116.54, 116.54, 116.54, 116.54, 110.0, 110.0, 110.0, 110.0,
  146.83, 146.83, 174.61, 174.61, 164.81, 164.81, 146.83, 146.83,
  116.54, 116.54, 110.0, 110.0, 146.83, 110.0, 146.83, 110.0,
];

// Triumphant Victory Dance Theme (F major / C major joyful loop, 146 BPM)
const VICTORY_LEAD = [
  523.25, 659.25, 783.99, 1046.5, 0, 880.0, 1046.5, 0,
  783.99, 659.25, 783.99, 880.0, 1046.5, 0, 0, 0,
  698.46, 880.0, 1046.5, 1174.66, 1046.5, 880.0, 783.99, 659.25,
  783.99, 880.0, 987.77, 1046.5, 1046.5, 0, 783.99, 0,
];
const VICTORY_BASS = [
  174.61, 0, 261.63, 0, 196.0, 0, 261.63, 0,
  130.81, 0, 196.0, 0, 220.0, 0, 261.63, 0,
  174.61, 0, 220.0, 0, 196.0, 0, 246.94, 0,
  196.0, 0, 246.94, 0, 261.63, 0, 196.0, 0,
];

export function suspendAudio(): void {
  if (sharedAudioCtx && sharedAudioCtx.state === 'running') {
    void sharedAudioCtx.suspend().catch(() => {
      // Ignore suspend restrictions
    });
  }
}

export function stopBgm(): void {
  if (bgmTimer !== null) {
    window.clearInterval(bgmTimer);
    bgmTimer = null;
  }
  currentTrack = 'off';
  stepIdx = 0;
  suspendAudio();
}

export function setBgmMuted(muted: boolean): void {
  bgmMuted = muted;
  if (muted) {
    if (bgmTimer !== null) {
      window.clearInterval(bgmTimer);
      bgmTimer = null;
    }
    suspendAudio();
  } else if (currentTrack !== 'off' && bgmTimer === null) {
    const resumeTrack = currentTrack;
    currentTrack = 'off';
    setBgmTrack(resumeTrack);
  }
}

export function setBgmTrack(track: BgmTrack): void {
  if (track === 'off') {
    stopBgm();
    return;
  }
  if (currentTrack === track && bgmTimer !== null) return;

  if (bgmTimer !== null) {
    window.clearInterval(bgmTimer);
    bgmTimer = null;
  }
  currentTrack = track;
  stepIdx = 0;

  if (bgmMuted) return;

  const isBoss = track === 'boss';
  const isVictory = track === 'victory';
  const stepMs = isBoss ? 182 : isVictory ? 205 : 225;

  // Immediate triumphant fanfare chord on switching to victory!
  if (isVictory) {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playToneAt(true, f, 0.34, 'triangle', 0.055, i * 0.08);
    });
  }

  bgmTimer = window.setInterval(() => {
    if (bgmMuted || currentTrack === 'off') return;
    const i = stepIdx % 32;
    stepIdx += 1;

    if (currentTrack === 'adventure') {
      playToneAt(true, ADVENTURE_LEAD[i], 0.16, 'triangle', 0.036);
      playToneAt(true, ADVENTURE_BASS[i], 0.2, 'sine', 0.042);
    } else if (currentTrack === 'boss') {
      playToneAt(true, BOSS_LEAD[i], 0.13, 'square', 0.022);
      playToneAt(true, BOSS_BASS[i], 0.14, 'sawtooth', 0.024);
    } else if (currentTrack === 'victory') {
      playToneAt(true, VICTORY_LEAD[i], 0.18, 'triangle', 0.042);
      playToneAt(true, VICTORY_BASS[i], 0.22, 'sine', 0.045);
    }
  }, stepMs);
}

/* ====== CRISP ONE-SHOT SFX ====== */
export function playCoinSfx(enabled: boolean): void {
  playToneAt(enabled, 784, 0.09, 'triangle', 0.075);
  playToneAt(enabled, 1046, 0.13, 'triangle', 0.075, 0.065);
}

export function playSlashSfx(enabled: boolean): void {
  playToneAt(enabled, 320, 0.08, 'sawtooth', 0.045);
  playToneAt(enabled, 520, 0.09, 'triangle', 0.06, 0.04);
}

export function playWinSfx(enabled: boolean): void {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    playToneAt(enabled, freq, 0.18, 'triangle', 0.08, i * 0.085);
  });
}

export function playUpgradeSfx(enabled: boolean): void {
  [587.33, 783.99, 987.77, 1174.66].forEach((freq, i) => {
    playToneAt(enabled, freq, 0.22, 'triangle', 0.085, i * 0.075);
  });
}

export function playWrongSfx(enabled: boolean): void {
  playToneAt(enabled, 210, 0.18, 'sawtooth', 0.055);
}

export function playHeartbreakSfx(enabled: boolean): void {
  playToneAt(enabled, 290, 0.13, 'sawtooth', 0.06);
  playToneAt(enabled, 195, 0.22, 'sawtooth', 0.065, 0.095);
}

export function playGameOverSfx(enabled: boolean): void {
  [293.66, 261.63, 220.0, 174.61].forEach((freq, i) => {
    playToneAt(enabled, freq, 0.26, 'sawtooth', 0.05, i * 0.14);
  });
}

export function playThunderSfx(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const dur = 1.45;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Warm rumble-weighted noise (brownish noise for natural thunder body)
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.06 * white) / 1.06;
      const crack = i < sampleRate * 0.12 ? white * 0.55 : white * 0.15;
      data[i] = (last * 2.4 + crack) * Math.exp(-i / (sampleRate * 0.62));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(95, now + dur);
    filter.Q.setValueAtTime(1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur + 0.05);
  } catch {
    // Ignore autoplay or Web Audio restrictions
  }
}

export function playDragonChargeSfx(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(245, now + 0.58);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(760, now + 0.58);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.68);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  } catch {
    // Ignore autoplay or Web Audio restrictions
  }
}

export function playFireHitSfx(enabled: boolean): void {
  if (!enabled) return;
  playToneAt(enabled, 190, 0.14, 'sawtooth', 0.085);
  playToneAt(enabled, 128, 0.24, 'square', 0.06, 0.05);
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const dur = 0.28;
    const length = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.09));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(ctx.currentTime);
    noise.stop(ctx.currentTime + dur + 0.02);
  } catch {
    // Ignore autoplay or Web Audio restrictions
  }
}

export function playHealSfx(enabled: boolean): void {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
    playToneAt(enabled, freq, 0.18, 'triangle', 0.075, i * 0.055);
  });
}

