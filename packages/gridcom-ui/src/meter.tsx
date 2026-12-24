import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";
import { Ticker } from "./ticker";
import { clamp, type Tone, toneOf } from "./tone";

export interface MeterProps extends Omit<ComponentProps<"div">, "children"> {
  label: string;
  /** 0 to 100. */
  percent: number;
  /** Shown in place of the percentage: "12.4 GB". */
  text?: string;
  /** A quiet line under the scale: "12.4 of 16 GB". */
  sub?: ReactNode;
  /** Percentage where it turns amber. @default 75 */
  warnAt?: number;
  /** Percentage where it turns red. @default 90 */
  downAt?: number;
  /** Sets the colour yourself, in place of warnAt and downAt. */
  tone?: Tone;
}

/** A labelled reading over a scale cut into segments. */
export function Meter({ label, percent, text, sub, warnAt, downAt, tone, className, ...rest }: MeterProps) {
  const share = clamp(percent, 0, 100);
  const said = text ?? `${Math.round(percent)}%`;
  return (
    <div {...rest} data-tone={tone ?? toneOf(percent, warnAt, downAt)} className={cx("gc-meter", className)}>
      <div className="gc-meter-head">
        <span className="gc-label">{label}</span>
        <Ticker value={said} className="gc-meter-value" />
      </div>
      <div className="gc-meter-track" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share)} aria-valuetext={said}>
        <div style={{ width: `${share}%` }} />
      </div>
      {sub != null && <div className="gc-meter-sub">{sub}</div>}
    </div>
  );
}
