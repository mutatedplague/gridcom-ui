import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cx } from "./cx";
import type { Tone } from "./tone";

export interface Fact {
  label: string;
  value: ReactNode;
  /** Colours the value. */
  tone?: Tone;
}

export interface FactsProps extends Omit<ComponentProps<"dl">, "children"> {
  facts: Fact[];
  /** How many beside each other. On a phone there are never more than two. @default 3 */
  columns?: number;
}

/** Labelled values in columns: the usual content of a panel at full size. */
export function Facts({ facts, columns = 3, className, style, ...rest }: FactsProps) {
  return (
    <dl {...rest} className={cx("gc-facts", className)} style={{ "--gc-columns": columns, ...style } as CSSProperties}>
      {facts.map((f) => (
        <div key={f.label} data-tone={f.tone}>
          <dt className="gc-label">{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
