// Where things go on a <Timeline>, without React: the marks of the scale, and how labels share the room there is.
import type { Tone } from "./tone";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Steps a scale can be read in. Months and years are counted, not measured. */
const STEPS: { ms: number; months?: number }[] = [
  ...[1, 5, 15, 30].map((n) => ({ ms: n * SECOND })),
  ...[1, 2, 5, 10, 15, 30].map((n) => ({ ms: n * MINUTE })),
  ...[1, 2, 3, 6, 12].map((n) => ({ ms: n * HOUR })),
  ...[1, 2, 7].map((n) => ({ ms: n * DAY })),
  ...[1, 3, 6, 12, 24, 60, 120, 240, 600, 1200].map((n) => ({ ms: n * 30.44 * DAY, months: n })),
];

/** The clock on the wall at a moment, as if it were UTC. */
export function wallClock(timeZone?: string): (at: number) => number {
  if (!timeZone) return (at) => at - new Date(at).getTimezoneOffset() * MINUTE;
  const format = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" });
  return (at) => {
    const p = Object.fromEntries(format.formatToParts(at).map((x) => [x.type, Number(x.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) + (((at % SECOND) + SECOND) % SECOND);
  };
}

export interface Tick {
  at: number;
  /** What is written beside it: the time, a day, a month or a year. Null for the fine marks between. */
  label: "seconds" | "time" | "day" | "month" | "year" | null;
}

function along(from: number, to: number, step: { ms: number; months?: number }, wall: (at: number) => number): { at: number; wall: number }[] {
  const found: { at: number; wall: number }[] = [];
  const add = (w: number) => {
    // The moment when the wall clock says this; asked twice, as the clocks may have changed in between.
    let at = w - (wall(from) - from);
    at = w - (wall(at) - at);
    if (at >= from && at <= to && at > (found.at(-1)?.at ?? Number.NEGATIVE_INFINITY)) found.push({ at, wall: w });
  };
  const [first, last] = [wall(from) - HOUR, wall(to) + HOUR];
  if (step.months) {
    const date = new Date(first);
    for (let m = Math.floor((date.getUTCFullYear() * 12 + date.getUTCMonth()) / step.months) * step.months; ; m += step.months) {
      const w = new Date(0);
      w.setUTCFullYear(Math.floor(m / 12), ((m % 12) + 12) % 12, 1);
      if (w.getTime() > last) break;
      add(w.getTime());
    }
  } else {
    const monday = step.ms === 7 * DAY ? 4 * DAY : 0; // 1 January 1970 was a Thursday
    for (let w = Math.ceil((first - monday) / step.ms) * step.ms + monday; w <= last; w += step.ms) add(w);
  }
  return found;
}

/** The marks of a scale between two moments. `perPixel` is how many ms one pixel is worth. */
export function ticks(from: number, to: number, perPixel: number, timeZone?: string, room = 84): Tick[] {
  const wall = wallClock(timeZone);
  const main = STEPS.find((s) => s.ms / perPixel >= room) ?? STEPS[STEPS.length - 1];
  const fine = STEPS.find((s) => s.ms < main.ms && s.ms / perPixel >= 7 && (main.months ? !!s.months && main.months % s.months === 0 : main.ms % s.ms === 0));
  const all = new Map<number, Tick>();
  if (fine) for (const { at } of along(from, to, fine, wall)) all.set(at, { at, label: null });
  for (const { at, wall: w } of along(from, to, main, wall)) {
    const date = new Date(w);
    const label = main.months ? (date.getUTCMonth() === 0 ? "year" : "month") : w % DAY === 0 ? "day" : main.ms < MINUTE ? "seconds" : "time";
    all.set(at, { at, label });
  }
  return [...all.values()].sort((a, b) => a.at - b.at);
}

/** How soon a label is given room: what is down first, then what needs a look. */
export const URGENCY: Record<Tone, number> = { down: 0, warn: 1, ok: 2, idle: 3 };

/** Things nearer to each other than `near` pixels become one, so no mark covers another. In order of `x`. */
export function gather<T extends { x: number }>(all: T[], near: number): T[][] {
  const groups: T[][] = [];
  for (const one of [...all].sort((a, b) => a.x - b.x)) {
    const last = groups.at(-1);
    if (last && one.x - last[0].x < near) last.push(one);
    else groups.push([one]);
  }
  return groups;
}

export interface Flag {
  /** Where its stem stands. */
  x: number;
  /** Width of its label. */
  width: number;
  /** Given room in this order, the lowest first. */
  rank: number;
}

export interface Placed {
  /** Its row, 0 nearest the scale; null when there is no room for its label. */
  lane: number | null;
  /** The label ends at the stem instead of starting there. */
  left: boolean;
}

/**
 * Gives labels on stems a row each. No label touches another, and no stem runs through a label below its own, so in a
 * crowd they go down like stairs. Where there is no room for all, those with the lowest `rank` get theirs; the others
 * keep only their mark on the scale.
 */
export function placeFlags(flags: Flag[], lanes: number, end = Number.POSITIVE_INFINITY, gap = 14): Placed[] {
  const left = flags.map((f) => f.x + f.width > end);
  const reach = flags.map((f, i) => (left[i] ? [f.x - f.width, f.x] : [f.x, f.x + f.width]));
  const clear = (i: number, lane: number, o: number, other: number) =>
    lane === other ? reach[i][0] >= reach[o][1] + gap || reach[i][1] <= reach[o][0] - gap
    : lane > other ? flags[i].x < reach[o][0] - 5 || flags[i].x > reach[o][1] + 5
    : flags[o].x < reach[i][0] - 5 || flags[o].x > reach[i][1] + 5;

  /** Rows for some of them, from right to left, each as low as it can be; null when they don't all fit. */
  const stairs = (some: number[]): Map<number, number> | null => {
    const placed = new Map<number, number>();
    for (const i of some) {
      let lane = 0;
      while (lane < lanes && ![...placed].every(([o, other]) => clear(i, lane, o, other))) lane++;
      if (lane === lanes) return null;
      placed.set(i, lane);
    }
    return placed;
  };

  let shown: number[] = [];
  let rows = new Map<number, number>();
  for (const i of flags.map((_, n) => n).sort((a, b) => flags[a].rank - flags[b].rank || flags[a].x - flags[b].x)) {
    const more = [...shown, i].sort((a, b) => flags[b].x - flags[a].x);
    const fit = stairs(more);
    if (fit) [shown, rows] = [more, fit];
  }
  return flags.map((_, i) => ({ lane: rows.get(i) ?? null, left: left[i] }));
}

/** Gives bars a row each, the first one with room. As many rows as it takes. */
export function placeBars(bars: { from: number; to: number }[], gap = 10): number[] {
  const ends: number[] = [];
  const lanes: number[] = new Array(bars.length);
  for (const i of bars.map((_, n) => n).sort((a, b) => bars[a].from - bars[b].from || bars[b].to - bars[a].to)) {
    let lane = ends.findIndex((end) => bars[i].from >= end + gap);
    if (lane < 0) lane = ends.length;
    ends[lane] = bars[i].to;
    lanes[i] = lane;
  }
  return lanes;
}

/** How far a view has to move so that `at` is in it and not at its very edge. */
export function reach(from: number, to: number, at: number, margin = 0.12): number {
  const edge = (to - from) * margin;
  return at < from + edge ? at - from - edge : at > to - edge ? at - to + edge : 0;
}
