/**
 * What a colour says, everywhere in the library:
 * "ok" is plain light, "warn" says look at this, "down" says something is wrong, "idle" is quiet.
 */
export type Tone = "ok" | "warn" | "down" | "idle";

/** The tone of a percentage that is worse the higher it gets. */
export function toneOf(percent: number, warnAt = 75, downAt = 90): Tone {
  return percent >= downAt ? "down" : percent >= warnAt ? "warn" : "ok";
}

export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
