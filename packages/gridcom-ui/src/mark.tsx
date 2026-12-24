import type { ComponentProps } from "react";
import { cx } from "./cx";
import type { Tone } from "./tone";

const SAYS: Record<Tone, string> = { ok: "OK", warn: "Needs attention", down: "Down", idle: "Idle" };

export interface MarkProps extends Omit<ComponentProps<"span">, "children"> {
  /** "ok" is a dot, "warn" a broken ring, amber or, in the gold theme, blue, "down" a red triangle, "idle" a small quiet dot. @default "ok" */
  tone?: Tone;
  /** What a screen reader says. Pass "" when the text beside it already says it. */
  label?: string;
}

/** The state of something, by shape as well as colour. */
export function Mark({ tone = "ok", label = SAYS[tone], className, ...rest }: MarkProps) {
  return (
    <span {...rest} data-tone={tone} className={cx("gc-mark", className)} role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 12 12" aria-hidden="true">
        {tone === "down" ? <path d="M6 .6 11.7 11.2H.3z" /> : tone === "warn" ? <circle cx={6} cy={6} r={4.7} pathLength={6} strokeDasharray="1.3 .7" /> : <circle cx={6} cy={6} r={tone === "ok" ? 3.8 : 2.4} />}
      </svg>
    </span>
  );
}
