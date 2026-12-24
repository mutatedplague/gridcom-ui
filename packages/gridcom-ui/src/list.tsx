import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";
import { Mark } from "./mark";
import type { Tone } from "./tone";

export interface Item {
  /** Unique in the list. */
  id: string;
  title: ReactNode;
  /** A few quiet words after the title. */
  sub?: ReactNode;
  /** A reading at the right. */
  value?: ReactNode;
  /** Draws its state in front of it. */
  tone?: Tone;
}

/** What is in a row, here and in `<PickList>`. */
export function Row({ item }: { item: Item }) {
  return (
    <>
      {item.tone && <Mark tone={item.tone} />}
      <span className="gc-row-title">{item.title}</span>
      {item.sub != null && <span className="gc-row-sub">{item.sub}</span>}
      {item.value != null && <span className="gc-row-value" data-tone={item.tone}>{item.value}</span>}
    </>
  );
}

export interface ListProps extends Omit<ComponentProps<"ul">, "children"> {
  items: Item[];
  /** Shows this many, and says how many more there are. */
  limit?: number;
}

/** Rows to read, with the same items a `<PickList>` takes: the short version of a list, on the board. */
export function List({ items, limit = items.length, className, ...rest }: ListProps) {
  const more = items.length - limit;
  return (
    <ul {...rest} className={cx("gc-list", className)}>
      {items.slice(0, limit).map((item) => (
        <li key={item.id}><Row item={item} /></li>
      ))}
      {more > 0 && <li className="gc-list-more">{more} more</li>}
    </ul>
  );
}
