"use client";

const MUTED_KEY = "asius:muted";
const EVENT_NAME = "asius-sound-change";

const PENTATONIC = [440, 493.88, 554.37, 659.25, 739.99, 880, 987.77] as const;

let ctx: AudioContext | null = null;
let unlocked = false;
let buffersLoaded = false;
let clickBuffer: AudioBuffer | null = null;
let switchBuffer: AudioBuffer | null = null;
let mutedCache: boolean | null = null;
let unlockBound = false;
let globalLinksBound = false;
const lastPlayed = new Map<string, number>();

function isBrowser() {
  return typeof window !== "undefined";
}

function reducedMotion() {
  return (
    isBrowser() &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function loadMuted(): boolean {
  if (!isBrowser()) return false;
  if (mutedCache !== null) return mutedCache;
  try {
    mutedCache = window.localStorage.getItem(MUTED_KEY) === "1";
  } catch {
    mutedCache = false;
  }
  return mutedCache;
}

function canPlay(channel: string, gapMs = 45): boolean {
  const now = performance.now();
  const prev = lastPlayed.get(channel) ?? -Infinity;
  if (now - prev < gapMs) return false;
  lastPlayed.set(channel, now);
  return true;
}

async function fetchBuffer(ac: AudioContext, url: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.arrayBuffer();
    return await ac.decodeAudioData(data);
  } catch {
    return null;
  }
}

function preloadBuffers(ac: AudioContext) {
  if (buffersLoaded) return;
  buffersLoaded = true;
  void fetchBuffer(ac, "/click.mp3").then((buf) => {
    if (buf) clickBuffer = buf;
  });
  void fetchBuffer(ac, "/switch-on.mp3").then((buf) => {
    if (buf) switchBuffer = buf;
  });
}

function ensureContext(fromGesture: boolean): AudioContext | null {
  if (!isBrowser() || loadMuted()) return null;
  if (!fromGesture && !unlocked) return null;
  const AudioCtor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtor) return null;
  if (!ctx) {
    try {
      ctx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") {
    if (!fromGesture) return null;
    void ctx.resume().then(() => {
      unlocked = true;
      if (ctx) preloadBuffers(ctx);
    });
  } else if (ctx.state === "running") {
    unlocked = true;
    preloadBuffers(ctx);
  }
  if (fromGesture && ctx) {
    unlocked = true;
    preloadBuffers(ctx);
  }
  return ctx;
}

function playBuffer(
  ac: AudioContext,
  buffer: AudioBuffer | null,
  gainValue: number,
  rate = 1,
): boolean {
  if (!buffer) return false;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.value = rate;
  const gain = ac.createGain();
  gain.gain.value = gainValue;
  src.connect(gain);
  gain.connect(ac.destination);
  src.start();
  return true;
}

function tone(
  ac: AudioContext,
  {
    type = "sine",
    freq,
    endFreq,
    duration = 0.045,
    gain = 0.05,
    delay = 0,
  }: {
    type?: OscillatorType;
    freq: number;
    endFreq?: number;
    duration?: number;
    gain?: number;
    delay?: number;
  },
) {
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, endFreq),
      start + duration,
    );
  }
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(
    gain,
    start + Math.min(0.006, duration * 0.2),
  );
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.01);
}

function noiseBurst(
  ac: AudioContext,
  {
    centerFreq = 1100,
    q = 1.4,
    duration = 0.06,
    gain = 0.05,
    delay = 0,
  }: {
    centerFreq?: number;
    q?: number;
    duration?: number;
    gain?: number;
    delay?: number;
  },
) {
  const length = Math.max(1, Math.floor(ac.sampleRate * duration));
  const buf = ac.createBuffer(1, length, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = centerFreq;
  filter.Q.value = q;
  const amp = ac.createGain();
  const start = ac.currentTime + delay;
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(ac.destination);
  src.start(start);
}

export function bindSoundUnlock() {
  if (!isBrowser()) return;
  if (!unlockBound) {
    unlockBound = true;
    const unlock = () => {
      ensureContext(true);
    };
    for (const type of ["pointerdown", "keydown", "touchstart"] as const) {
      window.addEventListener(type, unlock, { capture: true, passive: true });
    }
  }
  if (!globalLinksBound) {
    globalLinksBound = true;
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0 || !(e.target instanceof Element)) return;
        const anchor = e.target.closest(
          "#top .hero-actions a, #footer-section nav a, #project-section a, #experience-section a",
        );
        if (anchor) sound.click();
      },
      { capture: true, passive: true },
    );
  }
}

export const sound = {
  isMuted(): boolean {
    return loadMuted();
  },
  setMuted(muted: boolean) {
    mutedCache = muted;
    if (!isBrowser()) return;
    try {
      if (muted) window.localStorage.setItem(MUTED_KEY, "1");
      else window.localStorage.removeItem(MUTED_KEY);
    } catch {
      /* Ignore storage failure. */
    }
    if (!muted) ensureContext(true);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { muted } }));
  },
  toggleMuted(): boolean {
    const next = !loadMuted();
    sound.setMuted(next);
    if (!next) sound.pop(true);
    return next;
  },
  subscribe(cb: (muted: boolean) => void) {
    if (!isBrowser()) return () => {};
    const handler = () => cb(loadMuted());
    window.addEventListener(EVENT_NAME, handler);
    return () => window.removeEventListener(EVENT_NAME, handler);
  },

  key(rate = 1, gain = 0.2) {
    const ac = ensureContext(true);
    if (!ac || !canPlay("key", 28)) return;
    if (!playBuffer(ac, clickBuffer, gain, rate)) {
      tone(ac, {
        type: "triangle",
        freq: 720 * rate,
        endFreq: 210,
        duration: 0.022,
        gain: 0.09,
      });
    }
  },

  theme(toDark: boolean) {
    const ac = ensureContext(true);
    if (!ac || !canPlay("theme", 120)) return;
    playBuffer(ac, switchBuffer, 0.22, toDark ? 0.88 : 1.05);
    tone(ac, {
      type: "sine",
      freq: toDark ? 420 : 320,
      endFreq: toDark ? 240 : 540,
      duration: 0.11,
      gain: 0.045,
    });
  },

  click(pitch = 1) {
    const ac = ensureContext(true);
    if (!ac || !canPlay("click", 40)) return;
    tone(ac, {
      type: "triangle",
      freq: 540 * pitch,
      endFreq: 240 * pitch,
      duration: 0.026,
      gain: 0.055,
    });
  },

  tab(index = 0) {
    const ac = ensureContext(true);
    if (!ac || !canPlay("tab", 40)) return;
    const freq = PENTATONIC[Math.abs(index) % PENTATONIC.length];
    tone(ac, {
      type: "sine",
      freq,
      endFreq: freq * 1.02,
      duration: 0.045,
      gain: 0.05,
    });
  },

  hover(index = 0) {
    if (reducedMotion()) return;
    const ac = ensureContext(false);
    if (!ac || !canPlay("hover", 70)) return;
    const rate = 0.94 + (Math.abs(index) % 4) * 0.03;
    if (!playBuffer(ac, clickBuffer, 0.045, rate)) {
      tone(ac, {
        type: "sine",
        freq: 220 * rate,
        endFreq: 145 * rate,
        duration: 0.022,
        gain: 0.016,
      });
    }
  },

  step(intensity = 0.5) {
    const ac = ensureContext(false);
    if (!ac || !canPlay("step", 48)) return;
    const clamped = Math.max(0, Math.min(1, intensity));
    const idx = Math.min(
      PENTATONIC.length - 1,
      Math.floor(clamped * PENTATONIC.length),
    );
    const freq = PENTATONIC[idx];
    tone(ac, {
      type: "triangle",
      freq,
      endFreq: freq * 0.96,
      duration: 0.038,
      gain: 0.036,
    });
  },

  selectStep(intensity = 0.5) {
    const ac = ensureContext(true);
    if (!ac || !canPlay("selectStep", 42)) return;
    const clamped = Math.max(0, Math.min(1, intensity));
    const idx = Math.min(
      PENTATONIC.length - 1,
      Math.floor(clamped * PENTATONIC.length),
    );
    const freq = PENTATONIC[idx];
    tone(ac, {
      type: "triangle",
      freq,
      endFreq: freq * 1.04,
      duration: 0.044,
      gain: 0.048,
    });
  },

  rotate() {
    const ac = ensureContext(true);
    if (!ac || !canPlay("rotate", 45)) return;
    tone(ac, {
      type: "triangle",
      freq: 760,
      endFreq: 410,
      duration: 0.018,
      gain: 0.04,
    });
  },

  zoom(dir: 1 | -1) {
    const ac = ensureContext(true);
    if (!ac || !canPlay("zoom", 45)) return;
    tone(ac, {
      type: "sine",
      freq: dir > 0 ? 520 : 660,
      endFreq: dir > 0 ? 780 : 460,
      duration: 0.032,
      gain: 0.045,
    });
  },

  pop(opening = true) {
    const ac = ensureContext(true);
    if (!ac || !canPlay("pop", 60)) return;
    tone(ac, {
      type: "sine",
      freq: opening ? 440 : 540,
      endFreq: opening ? 660 : 380,
      duration: 0.052,
      gain: 0.048,
    });
  },

  copy() {
    const ac = ensureContext(true);
    if (!ac || !canPlay("copy", 90)) return;
    tone(ac, { type: "sine", freq: 659.25, duration: 0.055, gain: 0.05 });
    tone(ac, {
      type: "sine",
      freq: 987.77,
      duration: 0.08,
      gain: 0.055,
      delay: 0.05,
    });
  },

  paperSnap() {
    const ac = ensureContext(true);
    if (!ac || !canPlay("paper", 90)) return;
    noiseBurst(ac, { centerFreq: 1450, q: 1.2, duration: 0.07, gain: 0.055 });
    tone(ac, {
      type: "sine",
      freq: 185,
      endFreq: 95,
      duration: 0.045,
      gain: 0.04,
      delay: 0.015,
    });
  },

  packet(stage: 1 | 2 | 4) {
    const ac = ensureContext(false);
    if (!ac || !canPlay(`packet-${stage}`, 80)) return;
    if (stage === 1) {
      tone(ac, {
        type: "sine",
        freq: 493.88,
        endFreq: 659.25,
        duration: 0.045,
        gain: 0.038,
      });
    } else if (stage === 2) {
      tone(ac, {
        type: "triangle",
        freq: 659.25,
        endFreq: 739.99,
        duration: 0.04,
        gain: 0.035,
      });
    } else {
      tone(ac, { type: "sine", freq: 587.33, duration: 0.06, gain: 0.04 });
      tone(ac, {
        type: "sine",
        freq: 880,
        duration: 0.085,
        gain: 0.042,
        delay: 0.055,
      });
    }
  },

  boop() {
    const ac = ensureContext(true);
    if (!ac || !canPlay("boop", 90)) return;
    tone(ac, {
      type: "sine",
      freq: 330,
      endFreq: 620,
      duration: 0.065,
      gain: 0.065,
    });
    tone(ac, {
      type: "sine",
      freq: 560,
      endFreq: 420,
      duration: 0.055,
      gain: 0.04,
      delay: 0.055,
    });
  },

  land() {
    const ac = ensureContext(false);
    if (!ac || !canPlay("land", 140)) return;
    tone(ac, {
      type: "sine",
      freq: 145,
      endFreq: 68,
      duration: 0.055,
      gain: 0.038,
    });
  },

  splash() {
    const ac = ensureContext(true);
    if (!ac || !canPlay("splash", 70)) return;
    const base = 480 + Math.random() * 140;
    tone(ac, {
      type: "sine",
      freq: base,
      endFreq: base * 1.65,
      duration: 0.075,
      gain: 0.05,
    });
    noiseBurst(ac, { centerFreq: 1900, q: 2.2, duration: 0.05, gain: 0.025 });
  },

  cast() {
    const ac = ensureContext(true);
    if (!ac || !canPlay("cast", 180)) return;
    noiseBurst(ac, { centerFreq: 950, q: 1.0, duration: 0.09, gain: 0.045 });
    tone(ac, {
      type: "sine",
      freq: 520,
      endFreq: 860,
      duration: 0.07,
      gain: 0.045,
      delay: 0.14,
    });
  },
};
