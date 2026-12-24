import type { ComponentProps } from "react";
import { cx } from "./cx";
import { rem } from "./rem";
import { Ticker } from "./ticker";
import { clamp, type Tone, toneOf } from "./tone";

export interface Reading {
  /** Short: "CPU". */
  label: string;
  /** 0 to 100; null when there is no reading. */
  percent: number | null;
  /** Shown in place of the percentage. */
  text?: string;
  /** Percentage where it turns amber. @default 75 */
  warnAt?: number;
  /** Percentage where it turns red. @default 90 */
  downAt?: number;
  /** Sets the colour yourself, in place of warnAt and downAt. */
  tone?: Tone;
}

export interface RingsProps extends Omit<ComponentProps<"div">, "children"> {
  /** One to four, the first outermost. */
  readings: Reading[];
  /** Width of the rings, in pixels at the normal letter size. @default 88 */
  size?: number;
  /** The numbers beside the rings. Rings alone are hard to compare. @default true */
  legend?: boolean;
}

const toneFor = (r: Reading) => r.tone ?? (r.percent == null ? "idle" : toneOf(r.percent, r.warnAt, r.downAt));
const say = (r: Reading) => r.text ?? (r.percent == null ? "–" : `${Math.round(r.percent)}%`);

/** Up to four percentages as rings, with the numbers beside them. */
export function Rings({ readings, size = 88, legend = true, className, ...rest }: RingsProps) {
  const all = readings.slice(0, 4);
  return (
    <div {...rest} className={cx("gc-rings", className)}>
      <svg viewBox="0 0 100 100" style={{ width: rem(size), height: rem(size) }} role="img" aria-label={legend ? undefined : all.map((r) => `${r.label} ${say(r)}`).join(", ")} aria-hidden={legend || undefined}>
        {all.map((r, i) => {
          const share = clamp(r.percent ?? 0, 0, 100);
          const ring = { cx: 50, cy: 50, r: 45.5 - i * 12, pathLength: 100 };
          return (
            <g key={r.label} data-tone={toneFor(r)}>
              <circle {...ring} className="gc-ring-track" />
              {share >= 0.5 && <circle {...ring} className="gc-ring" style={{ strokeDasharray: `${share} 100` }} />}
            </g>
          );
        })}
      </svg>
      {legend && (
        <dl className="gc-rings-legend">
          {all.map((r) => (
            <div key={r.label} data-tone={toneFor(r)}>
              <dt>{r.label}</dt>
              <dd><Ticker value={say(r)} /></dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
