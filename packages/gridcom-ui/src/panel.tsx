import { type ComponentProps, type ReactNode, useId } from "react";
import { cx } from "./cx";
import type { Tone } from "./tone";

export interface PanelProps extends Omit<ComponentProps<"section">, "title"> {
  /** Short; drawn in capitals along the top. */
  title: ReactNode;
  /** At the right of the title: a reading, a count, a button. */
  aside?: ReactNode;
  /** Colours the edge when what is in it needs attention. @default "idle" */
  tone?: Tone;
  /** No padding round the content, for a list or a picture that goes to the edges. @default false */
  flush?: boolean;
}

/** A framed box with a title along the top. */
export function Panel({ title, aside, tone = "idle", flush = false, className, children, ...rest }: PanelProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} {...rest} data-tone={tone} className={cx("gc-frame gc-panel", className)}>
      <header className="gc-panel-head">
        <h2 id={id} className="gc-panel-title">{title}</h2>
        {aside != null && <div className="gc-panel-aside">{aside}</div>}
      </header>
      <div className={cx("gc-panel-body", flush && "gc-flush")}>{children}</div>
    </section>
  );
}
