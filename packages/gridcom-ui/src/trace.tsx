"use client";

import { type ComponentProps, useEffect, useRef } from "react";
import { cx } from "./cx";
import { reducedMotion } from "./reduced";
import { rem } from "./rem";

/** A round number at or just above the highest reading, for the top of the scale. */
export function ceiling(peak: number): number {
  if (!(peak > 0)) return 1;
  const size = 10 ** Math.floor(Math.log10(peak));
  return size * ([1, 2, 2.5, 5, 10].find((f) => f * size >= peak) ?? 10);
}

const W = 300;
const H = 100;

type Reading = number | null;
const known = (all: Reading[]) => all.filter((n) => n != null);

/** The stretches without a gap, each with the place where it starts. */
function stretches(all: Reading[]): { from: number; readings: number[] }[] {
  const found: { from: number; readings: number[] }[] = [];
  all.forEach((n, i) => {
    if (n == null) return;
    const last = found.at(-1);
    if (last && last.from + last.readings.length === i) last.readings.push(n);
    else found.push({ from: i, readings: [n] });
  });
  return found.filter((s) => s.readings.length > 1);
}

export interface TraceProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What is drawn, for its caption and for a screen reader: "Traffic". */
  label: string;
  /** Readings from old to new, evenly spaced. Null where there is none: the line has a gap there. */
  points: (number | null)[];
  /** Readings drawn downwards from the same line, on the same scale: sent against received. */
  mirror?: (number | null)[];
  /** What the two are, when there are two: ["down", "up"]. */
  names?: [string, string];
  /** Writes a reading: (n) => `${n.toFixed(1)} Mb/s`. */
  format?: (reading: number) => string;
  /** Bottom of the scale: for a temperature, or a value that only moves a little. Not used with `mirror`. @default 0 */
  min?: number;
  /** Top of the scale. Left out, a round number above the highest reading. */
  max?: number;
  /** A value to keep to, drawn as a broken line. Its number stands beside the latest reading. */
  target?: number;
  /** Height of the drawing in pixels at the normal letter size, or "fill" to take all of a panel. @default 96 */
  height?: number | "fill";
}

/** Readings over time as a filled line, with a second set mirrored below it. */
export function Trace({ label, points, mirror, names, format = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 1 }), min, max, target, height = 96, className, ...rest }: TraceProps) {
  const base = mirror ? 0 : (min ?? 0);
  const peak = Math.max(base, target ?? base, ...known(points));
  const top = max ?? (peak > 0 || base >= 0 ? ceiling(peak) : 0);
  const low = mirror ? (max ?? ceiling(Math.max(0, ...known(mirror)))) : 0;
  // Both ways on one scale, so each gets room by what it needs, but never less than a fifth.
  const share = mirror ? Math.min(0.8, Math.max(0.2, top / (top + low))) : 1;
  const middle = mirror ? H * share : H - 0.5;
  const each = Math.max((top - base) / (middle - 1), mirror ? low / (H - middle - 1) : 0);
  const count = Math.max(points.length, mirror?.length ?? 0);
  const step = W / Math.max(1, count - 1);
  const at = (n: number, way: 1 | -1 = 1) => middle - (way * Math.min(Math.max(n - base, 0), each * H)) / each;
  // The newest is always at the right edge.
  const across = (all: Reading[], i: number) => (W - (all.length - 1 - i) * step).toFixed(2);

  // One new reading at the end: the whole line moves along by one place instead of jumping.
  const drawing = useRef<SVGGElement>(null);
  const before = useRef(points);
  useEffect(() => {
    const old = before.current;
    before.current = points;
    const same = old !== points && old.length === points.length && points.length > 2 && old[1] === points[0] && old[2] === points[1];
    if (same && !reducedMotion()) drawing.current?.animate([{ transform: `translateX(${step}px)` }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [points, step]);

  const latest = [points.at(-1), mirror?.at(-1)];
  const said = names ? names.map((n, i) => `${n} ${latest[i] == null ? "no reading" : format(latest[i])}`).join(", ") : latest[0] == null ? "no reading" : format(latest[0]);
  return (
    <figure {...rest} data-fill={height === "fill" || undefined} className={cx("gc-trace", className)}>
      <figcaption>
        <span className="gc-label">{label}</span>
        {target != null && <span className="gc-trace-goal">{format(target)}</span>}
        {latest.map((n, i) => n !== undefined && (
          // biome-ignore lint/suspicious/noArrayIndexKey: two fixed places
          <span key={i} className="gc-trace-now">{names && <span>{names[i]}</span>}{n == null ? "–" : format(n)}</span>
        ))}
      </figcaption>
      <div className="gc-trace-plot" style={height === "fill" ? undefined : { height: rem(height) }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${label}: ${said}`}>
          <line x1={0} x2={W} y1={0.5} y2={0.5} className="gc-trace-limit" />
          {mirror && <line x1={0} x2={W} y1={H - 0.5} y2={H - 0.5} className="gc-trace-limit" />}
          <g ref={drawing}>
            {[points, mirror].map((all, side) => all && stretches(all).map(({ from, readings }) => {
              const line = readings.map((n, i) => `${across(all, from + i)},${at(n, side ? -1 : 1).toFixed(2)}`).join(" ");
              return (
                <g key={`${side}-${from}`}>
                  <polygon points={`${across(all, from)},${middle} ${line} ${across(all, from + readings.length - 1)},${middle}`} />
                  <polyline points={line} />
                </g>
              );
            }))}
          </g>
          {target != null && <line x1={0} x2={W} y1={at(target)} y2={at(target)} className="gc-trace-target" />}
          <line x1={0} x2={W} y1={middle} y2={middle} className="gc-trace-zero" />
        </svg>
        <span className="gc-trace-top" aria-hidden="true">{format(top)}</span>
        {base !== 0 && <span className="gc-trace-top" data-at="base" aria-hidden="true">{format(base)}</span>}
      </div>
    </figure>
  );
}
