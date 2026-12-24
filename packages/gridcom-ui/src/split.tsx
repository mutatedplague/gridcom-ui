import type { ComponentProps, CSSProperties } from "react";
import { cx } from "./cx";

export interface SplitProps extends ComponentProps<"div"> {
  /** Widths of the two, as CSS `grid-template-columns`. @default "2fr 3fr" */
  columns?: string;
}

/** Two things beside each other, one under the other where there is no room: a list, and what is picked in it. */
export function Split({ columns = "2fr 3fr", className, style, ...rest }: SplitProps) {
  return <div {...rest} className={cx("gc-split", className)} style={{ "--gc-split": columns, ...style } as CSSProperties} />;
}
