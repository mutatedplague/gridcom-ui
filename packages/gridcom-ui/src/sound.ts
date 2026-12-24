// The library's sounds, made as they are played: there are no audio files. Each is short, dry and high (about 3 to
// 7 kHz), so it sits above speech and music instead of covering them.

/** One sound for each kind of thing that happens. */
export type SoundKind = "appear" | "pick" | "open" | "close" | "alert";

export interface PlayOptions {
  /** Seconds from now, to land in step with something that moves later. */
  delay?: number;
  /** Which one in a row this is: each is a step higher than the one before. */
  step?: number;
}

const LADDER = [0, 2, 4, 7, 9, 12]; // semitones: any of them sound right after any other
const higher = (hz: number, step: number) => hz * 2 ** (LADDER[Math.max(0, Math.floor(step)) % LADDER.length] / 12);

/** A pure tone that starts at once and dies away; `to` bends it on the way. */
function tone(ctx: BaseAudioContext, out: AudioNode, at: number, hz: number, to: number, seconds: number, level: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(hz, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + seconds);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + 0.0015);
  gain.gain.exponentialRampToValueAtTime(level / 1000, at + seconds);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + seconds);
}

const hisses = new WeakMap<BaseAudioContext, AudioBuffer>();

/** A few milliseconds of noise round one pitch: the edge that makes a tone sound like a thing being touched. */
function tick(ctx: BaseAudioContext, out: AudioNode, at: number, hz: number, level: number) {
  let hiss = hisses.get(ctx);
  if (!hiss) {
    hiss = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.012), ctx.sampleRate);
    const data = hiss.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < data.length; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 1073741823.5 - 1) * Math.exp((-7 * i) / data.length);
    }
    hisses.set(ctx, hiss);
  }
  const source = ctx.createBufferSource();
  source.buffer = hiss;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = hz;
  band.Q.value = 1.4;
  const gain = ctx.createGain();
  gain.gain.value = level;
  source.connect(band).connect(gain).connect(out);
  source.start(at);
}

/** Follows the board's own spring: the pitch is where the panel is, the loudness is how fast it is going. */
function glide(ctx: BaseAudioContext, out: AudioNode, at: number, from: number, to: number, response: number, level: number) {
  const points = 64;
  const seconds = response * 0.8;
  const pitch = new Float32Array(points);
  const loud = new Float32Array(points);
  for (let i = 0; i < points; i++) {
    const w = (Math.PI * 2 * seconds * i) / (points - 1) / response;
    pitch[i] = from + (to - from) * (1 - (1 + w) * Math.exp(-w));
    loud[i] = i === points - 1 ? 0 : level * w * Math.exp(1 - w);
  }
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  gain.gain.value = 0;
  osc.frequency.setValueCurveAtTime(pitch, at, seconds);
  gain.gain.setValueCurveAtTime(loud, at, seconds);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + seconds);
}

/** Puts one sound on any audio context, starting at `at` seconds on its clock. */
export function renderSound(ctx: BaseAudioContext, out: AudioNode, kind: SoundKind, at: number, step = 0) {
  switch (kind) {
    case "appear": {
      const hz = higher(3300, step);
      tick(ctx, out, at, 6200, 0.16);
      tone(ctx, out, at, hz, hz * 1.12, 0.045, 0.11);
      break;
    }
    case "pick":
      tick(ctx, out, at, 5200, 0.3);
      tone(ctx, out, at, 3900, 3500, 0.022, 0.07);
      break;
    case "open":
      tick(ctx, out, at, 4200, 0.2);
      glide(ctx, out, at, 2700, 5600, 0.52, 0.075);
      break;
    case "close":
      // The board holds the panel a moment before it goes back (board-motion.ts).
      glide(ctx, out, at + 0.06, 5200, 2700, 0.44, 0.07);
      tick(ctx, out, at + 0.36, 3600, 0.16);
      break;
    case "alert":
      for (const again of [0, 0.24]) {
        tone(ctx, out, at + again, 3150, 3150, 0.09, 0.16);
        tone(ctx, out, at + again + 0.085, 4200, 4200, 0.12, 0.16);
      }
      break;
  }
}

export interface Sounds {
  /** Turn sound on from a click or a key press: browsers keep a page silent until then. */
  setOn(on: boolean): void;
  /** 0 to 1. */
  setVolume(volume: number): void;
  play(kind: SoundKind, options?: PlayOptions): void;
}

/** The sounds on their own, without React. Off until `setOn(true)`. */
export function createSounds(volume = 0.5): Sounds {
  let on = false;
  let ctx: AudioContext | undefined;
  let out: GainNode | undefined;
  const loudness = () => Math.min(1, Math.max(0, volume)) ** 2; // even steps to the ear

  const wake = () => {
    if (on && ctx && ctx.state !== "running") void ctx.resume();
  };
  const play: Sounds["play"] = (kind, { delay = 0, step = 0 } = {}) => {
    // Nothing is saved up while the page may not make a sound yet.
    if (!on || !ctx || !out || ctx.state !== "running") return;
    renderSound(ctx, out, kind, ctx.currentTime + 0.004 + Math.max(0, delay), step);
  };

  return {
    play,
    setOn(next) {
      if (next === on || typeof AudioContext === "undefined") return;
      on = next;
      if (!on) {
        removeEventListener("pointerdown", wake, true);
        removeEventListener("keydown", wake, true);
        void ctx?.suspend();
        return;
      }
      if (!ctx) {
        ctx = new AudioContext({ latencyHint: "interactive" });
        out = ctx.createGain();
        out.gain.value = loudness();
        out.connect(ctx.destination);
      }
      // If this was not a click (a remembered setting, say), the next one wakes it.
      addEventListener("pointerdown", wake, true);
      addEventListener("keydown", wake, true);
      void ctx.resume().then(() => play("appear"));
    },
    setVolume(next) {
      volume = next;
      if (ctx && out) out.gain.setTargetAtTime(loudness(), ctx.currentTime, 0.01);
    },
  };
}
