"use client";

import { type ComponentProps, useEffect, useState, useSyncExternalStore } from "react";
import { cx } from "./cx";
import { reducedMotion } from "./reduced";
import type { Tone } from "./tone";

interface Parsed { pre: string; post: string; n: number; decimals: number; commas: boolean }

/** The first number in a readout ("76%", "8,617", "7.3 Mb/s") and what is around it. */
function parse(text: string): Parsed | null {
  const m = /-?\d[\d,]*(?:\.\d+)?/.exec(text);
  if (!m) return null;
  const raw = m[0];
  return { pre: text.slice(0, m.index), post: text.slice(m.index + raw.length), n: Number(raw.replace(/,/g, "")), decimals: raw.split(".")[1]?.length ?? 0, commas: raw.includes(",") };
}

const format = (n: number, like: Parsed) =>
  like.pre + n.toLocaleString("en-US", { minimumFractionDigits: like.decimals, maximumFractionDigits: like.decimals, useGrouping: like.commas }) + like.post;

/** Whether a readout can count from one text to the other: the same words round a number that changed. */
export function countable(from: string | null, to: string): [Parsed, Parsed] | null {
  const a = from == null ? null : parse(from);
  const b = parse(to);
  return a && b && a.pre === b.pre && a.post === b.post && a.n !== b.n ? [a, b] : null;
}

const never = () => () => {};
/** True on a server, and while the browser takes its page over. */
const useServerPage = () => useSyncExternalStore(never, () => false, () => true);

export interface TickerProps extends Omit<ComponentProps<"span">, "children"> {
  /** The reading, with its unit: 42, "76%", "8,617", "7.3 Mb/s". */
  value: string | number;
  /** For the one number a panel is about: large, light digits of one width. @default false */
  big?: boolean;
  /** Its colour. Left out, that of the text round it. */
  tone?: Tone;
  /** How long a count takes, in ms. @default 900 */
  ms?: number;
}

/** A readout that counts to its new value, and from zero when it comes on. When the words round the number change, it shows the new text at once. */
export function Ticker({ value, big = false, tone, ms = 900, className, ...rest }: TickerProps) {
  const text = String(value);
  const given = useServerPage(); // A page from a server has the reading in it already: a zero there would be a false one.
  const [run, setRun] = useState(() => {
    const p = given ? null : parse(text);
    const from = p ? format(0, p) : null;
    return { target: text, from, shown: from ?? text };
  });
  // A new value: count to it from whatever is on screen right now, in the middle of a count too.
  if (run.target !== text) setRun({ target: text, from: run.shown, shown: run.shown });

  useEffect(() => {
    const pair = countable(run.from, run.target);
    if (!pair) return;
    const [from, to] = pair;
    const { target } = run;
    const start = performance.now();
    const length = reducedMotion() ? 0 : ms;
    let frame = 0;
    const step = (now: number) => {
      const k = length ? Math.min(1, Math.max(0, now - start) / length) : 1;
      const shown = k < 1 ? format(from.n + (to.n - from.n) * (1 - (1 - k) ** 3), to) : target;
      setRun((r) => (r.target === target ? { ...r, shown } : r));
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // biome-ignore lint/correctness/useExhaustiveDependencies: only a new target starts a count
  }, [run.from, run.target, ms]);

  return <span {...rest} data-big={big || undefined} data-tone={tone} className={cx("gc-ticker", className)}>{countable(run.from, run.target) ? run.shown : run.target}</span>;
}

export interface FlipTextProps extends Omit<ComponentProps<"span">, "children"> {
  text: string;
}

/** Text whose characters come up into place one by one as they change, like the digits of a clock. */
export function FlipText({ text, className, ...rest }: FlipTextProps) {
  return (
    <span {...rest} className={cx("gc-flip", className)} role="img" aria-label={text}>
      {[...text].map((ch, i) => (
        // A character that changed has a new key, so it comes in anew; the others stay put.
        <span key={`${i}-${ch}`} aria-hidden="true">{ch}</span>
      ))}
    </span>
  );
}
