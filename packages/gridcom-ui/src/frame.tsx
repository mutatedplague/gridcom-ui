import type { ComponentProps, CSSProperties } from "react";
import { cx } from "./cx";
import { rem } from "./rem";
import type { Tone } from "./tone";

export interface FrameProps extends ComponentProps<"div"> {
  /** Colours the edge: "warn" for look at this, "down" for something is wrong. @default "idle" */
  tone?: Tone;
  /** Filled with light, with dark letters: the one thing that is picked. @default false */
  lit?: boolean;
  /** Size of the two cut corners, in pixels at the normal letter size. @default 14 */
  cut?: number;
}

/** A box with two corners cut off and a thin edge that follows the cut. */
export function Frame({ tone = "idle", lit = false, cut, className, style, ...rest }: FrameProps) {
  return (
    <div
      {...rest}
      data-tone={tone}
      data-lit={lit || undefined}
      className={cx("gc-frame", className)}
      style={cut == null ? style : ({ "--gc-cut": rem(cut), ...style } as CSSProperties)}
    />
  );
}
