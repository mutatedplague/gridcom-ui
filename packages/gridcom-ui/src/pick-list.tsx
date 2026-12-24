"use client";

import { type ComponentProps, type CSSProperties, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { cx } from "./cx";
import { type Item, Row } from "./list";
import { useSound } from "./gridcom";
import { rem, rootScale } from "./rem";
import { clamp } from "./tone";

export interface PickListProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  items: Item[];
  /** The `id` of the picked item. Leave it out to let the list keep track. */
  pick?: string | null;
  /** The item picked at the start, when `pick` is left out. The first one if left out too. */
  defaultPick?: string;
  /** Called with the `id` of the item the user moves to. */
  onPick?: (id: string) => void;
  /** Rows shown at once; a longer list rolls to keep the picked one in the middle. @default 8 */
  rows?: number;
  /** Height of a row, in pixels at the normal letter size. @default 44 */
  rowHeight?: number;
  /** What the list is of, for a screen reader. */
  label: string;
}

/**
 * A list with a solid light row that glides to the picked item. The light row is a window onto a second, dark copy of
 * the list that glides the other way, so the letters turn dark exactly at its edge.
 */
export function PickList({ items, pick: asked, defaultPick, onPick, rows = 8, rowHeight = 44, label, className, style, ...rest }: PickListProps) {
  const { play } = useSound();
  const id = useId();
  const [own, setOwn] = useState<string | null>(defaultPick ?? null);
  const pick = asked === undefined ? own : asked;
  const found = items.findIndex((i) => i.id === pick);
  const at = found < 0 && asked === undefined ? 0 : found;
  const shown = Math.min(rows, Math.max(1, items.length));
  const first = clamp(at - Math.floor(shown / 2), 0, items.length - shown);

  const go = (to: number) => {
    const item = items[clamp(to, 0, items.length - 1)];
    if (!item || item.id === items[at]?.id) return;
    play("pick");
    if (asked === undefined) setOwn(item.id);
    onPick?.(item.id);
  };
  const press = (e: KeyboardEvent) => {
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1, PageDown: at + shown, PageUp: at - shown }[e.key];
    if (to == null || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    go(to);
  };

  // A list that is longer than what is shown is turned like a dial: by wheel, or by dragging a finger over it.
  const box = useRef<HTMLDivElement>(null);
  const turn = useRef(go);
  useEffect(() => {
    turn.current = (by) => go(Math.max(0, at) + by);
  });
  const long = items.length > shown;
  useEffect(() => {
    const el = box.current;
    if (!el || !long) return;
    let rest = 0;
    let finger: number | null = null;
    const by = (px: number) => {
      rest += px / rootScale();
      const step = Math.trunc(rest / rowHeight);
      if (!step) return;
      rest -= step * rowHeight;
      turn.current(step);
    };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      by(e.deltaMode === 1 ? e.deltaY * rowHeight * rootScale() : e.deltaY);
    };
    const down = (e: TouchEvent) => {
      finger = e.touches[0].clientY;
      rest = 0;
    };
    const drag = (e: TouchEvent) => {
      if (finger == null) return;
      e.preventDefault();
      by(finger - e.touches[0].clientY);
      finger = e.touches[0].clientY;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchmove", drag, { passive: false });
    return () => {
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("touchstart", down);
      el.removeEventListener("touchmove", drag);
    };
  }, [long, rowHeight]);

  const roll = { transform: `translateY(${rem(-first * rowHeight)})` };
  return (
    <div
      {...rest}
      ref={box}
      role="listbox"
      aria-label={label}
      aria-activedescendant={at >= 0 && items.length ? `${id}-${at}` : undefined}
      tabIndex={0}
      onKeyDown={press}
      className={cx("gc-pick", className)}
      style={{ "--gc-row": rem(rowHeight), height: rem(shown * rowHeight), ...style } as CSSProperties}
    >
      <div className="gc-pick-rows" style={roll} role="presentation">
        {items.map((item, i) => (
          // biome-ignore lint/a11y/useKeyWithClickEvents: the list takes the keys
          <div key={item.id} id={`${id}-${i}`} role="option" aria-selected={i === at} className="gc-row" onClick={() => go(i)}>
            <Row item={item} />
          </div>
        ))}
      </div>
      {at >= 0 && items.length > 0 && (
        <div aria-hidden="true" className="gc-pick-bar" style={{ transform: `translateY(${rem((at - first) * rowHeight)})` }}>
          <div className="gc-pick-rows" style={{ transform: `translateY(${rem(-(at - first) * rowHeight)})` }}>
            <div className="gc-pick-rows" style={roll}>
              {items.map((item) => (
                <div key={item.id} className="gc-row"><Row item={item} /></div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
