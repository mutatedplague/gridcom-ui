import type { ComponentProps } from "react";
import { cx } from "./cx";

export type BarProps = ComponentProps<"header">;

/** A framed band along the top of a screen. Each child is a cell, with a rule between one and the next. */
export function Bar({ className, ...rest }: BarProps) {
  return <header {...rest} className={cx("gc-frame gc-bar", className)} />;
}
