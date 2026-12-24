"use client";

import { type ComponentProps, type CSSProperties, memo, useState } from "react";
import { cx } from "./cx";
import { Mark } from "./mark";
import { rem } from "./rem";
import { FlipText } from "./ticker";
import type { Tone } from "./tone";

export interface ReadoutValue {
  /** Short; drawn small, in capitals. */
  label: string;
  /** The reading as it is written: 48.1, "1,204". Null when there is none. */
  value: string | number | null;
  /** Drawn quietly after it: "kV". */
  unit?: string;
  /** Its state, by shape as well as colour. @default "ok" */
  tone?: Tone;
  /** Needed only when two have the same label. */
  id?: string;
}

export interface ReadoutProps extends Omit<ComponentProps<"div">, "children"> {
  /** What the values are of, for a screen reader: "Power plant". */
  label: string;
  values: ReadoutValue[];
  /** The least width of one value, in pixels at the normal letter size. As many stand beside each other as fit. @default 92 */
  cell?: number;
  /** How long a change can be seen, in ms. @default 9000 */
  hold?: number;
  /** "fill" to take all of a panel. Then only the rows that fit whole are shown, so put what matters first. Left out, what its values need. */
  height?: "fill";
}

const SAYS: Record<Tone, string> = { ok: "", warn: "Needs attention", down: "Down", idle: "" };
const number = (value: string) => Number(/-?\d[\d,]*(?:\.\d+)?/.exec(value.replace("−", "-"))?.[0].replace(/,/g, "") ?? Number.NaN);

/** One value. It draws itself anew only when it is the one that changed. */
const Cell = memo(function Cell({ label, value, unit, tone = "ok", hold }: Omit<ReadoutValue, "id"> & { hold: number }) {
  const text = value == null ? "–" : String(value);
  const [last, setLast] = useState({ text, changes: 0, way: "up" });
  if (last.text !== text) setLast({ text, changes: last.changes + 1, way: number(text) < number(last.text) ? "down" : "up" });
  return (
    <div data-tone={value == null ? "idle" : tone}>
      <dt>{label}</dt>
      <dd>
        <FlipText text={text} />
        {unit && value != null && <span className="gc-read-unit">{unit}</span>}
        {(tone === "warn" || tone === "down") && <Mark tone={tone} label={SAYS[tone]} />}
      </dd>
      {last.changes > 0 && <i key={last.changes} aria-hidden="true" className="gc-read-fresh" data-way={last.way} style={{ "--gc-hold": `${hold}ms` } as CSSProperties} />}
    </div>
  );
});

/** Many small labelled values, close together. A light line under one says it changed, and how lately. */
export function Readout({ label, values, cell = 92, hold = 9000, height, className, style, ...rest }: ReadoutProps) {
  return (
    <div {...rest} role="group" aria-label={label} data-fill={height === "fill" || undefined} className={cx("gc-read", className)} style={{ "--gc-cell": rem(cell), ...style } as CSSProperties}>
      <dl>
        {values.map((v) => <Cell key={v.id ?? v.label} label={v.label} value={v.value} unit={v.unit} tone={v.tone} hold={hold} />)}
      </dl>
    </div>
  );
}
