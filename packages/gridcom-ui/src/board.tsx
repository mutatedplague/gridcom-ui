"use client";

import { type ComponentProps, createContext, type CSSProperties, type ReactNode, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BoardMotion } from "./board-motion";
import { cx } from "./cx";
import { rootScale } from "./rem";
import { Panel } from "./panel";
import { reducedMotion } from "./reduced";
import { useSound } from "./gridcom";
import type { Tone } from "./tone";

interface Layer {
  id: string;
  /** Grown out of the board, slid in over another, or simply there from the start. */
  came: "open" | "push" | "there";
}

export interface BoardState {
  /** The panel that is up, or null for the board. */
  open: string | null;
  setOpen(id: string | null): void;
  /** Moves to the next (1) or previous (-1) panel that can be opened, in the order they are written. */
  move(by: number): void;
}

interface Context extends BoardState {
  layers: Layer[];
  overlay: HTMLElement | null;
  homes: Map<string, HTMLElement>;
  views: Map<string, HTMLElement>;
}

const BoardContext = createContext<Context | null>(null);

/** Which panel is up, and ways to change it. Use it in a component inside a `<Board>`. */
export function useBoard(): BoardState {
  const board = useContext(BoardContext);
  if (!board) throw new Error("gridcom-ui: useBoard must be used inside <Board>");
  return board;
}

export interface BoardProps extends ComponentProps<"div"> {
  /** The `id` of the panel shown at full size, or null for the whole board. Leave it out to let the board keep track. */
  open?: string | null;
  /** The panel that is up at the start, when `open` is left out. @default null */
  defaultOpen?: string | null;
  /** Called when a panel is asked for, or with null for the board. */
  onOpenChange?: (id: string | null) => void;
  /** Columns in the grid. A panel's `span` counts these. @default 12 */
  columns?: number;
  /** The rows, as CSS `grid-template-rows`: "1fr 14rem". Left out, all rows are the same height. */
  rows?: string;
  /** How much bigger things are drawn in a panel that is up. Use 1.5 for a wall seen from across a room. @default 1.25 */
  zoom?: number;
  /** Escape goes back, the left and right arrow keys go to the panel beside it. @default true */
  keys?: boolean;
}

const ENTERS = 0.07; // seconds between one panel and the next, as in styles.css
const TYPING = "input, textarea, select, [contenteditable]:not([contenteditable=false]), [role=slider], [role=tablist]";
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Panels in a grid. One that is opened grows out of its place to fill the board, and goes back into it. */
export function Board({ open: asked, defaultOpen = null, onOpenChange, columns = 12, rows, zoom = 1.25, keys = true, className, style, children, ...rest }: BoardProps) {
  const { play } = useSound();
  const [own, setOwn] = useState(defaultOpen);
  const open = asked === undefined ? own : asked;

  const [last, setLast] = useState(open);
  const [layers, setLayers] = useState<Layer[]>(() => (open ? [{ id: open, came: "there" }] : []));
  const [moving, setMoving] = useState(false);
  if (open !== last) {
    setLast(open);
    setMoving(true);
    if (open && !layers.some((l) => l.id === open)) setLayers([...layers, { id: open, came: last ? "push" : "open" }]);
  }

  const [overlay, setOverlay] = useState<HTMLElement | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const light = useRef<SVGSVGElement>(null);
  const [homes] = useState(() => new Map<string, HTMLElement>());
  const [views] = useState(() => new Map<string, HTMLElement>());
  const motion = useRef<BoardMotion>(null);
  const shown = useRef(open);

  useIsoLayoutEffect(() => {
    const m = new BoardMotion(
      {
        stage: stage.current!, board: board.current!, light: light.current!, zoom,
        cut: () => {
          const size = getComputedStyle(stage.current!).getPropertyValue("--gc-cut");
          return (Number.parseFloat(size) || 0) * (size.trim().endsWith("rem") ? 16 * rootScale() : 1);
        },
        home: (id) => homes.get(id),
        view: (id) => views.get(id),
        keep: (ids) => setLayers((all) => (all.every((l) => ids.includes(l.id)) ? all : all.filter((l) => ids.includes(l.id)))),
        rest: () => setMoving(false),
      },
      shown.current,
    );
    motion.current = m;
    return () => m.dispose();
  }, [homes, views, zoom]);

  useIsoLayoutEffect(() => {
    const before = shown.current;
    if (before === open) return;
    shown.current = open;
    // Whoever was working in the board goes along with the panel; whoever was working elsewhere is left alone.
    const inside = document.activeElement === document.body || !!stage.current?.contains(document.activeElement);
    motion.current?.go(open);
    play(open ? "open" : "close");
    if (!inside) return;
    const view = open ? views.get(open) : undefined;
    const target = open ? (view?.querySelector<HTMLElement>("[role=listbox]") ?? view) : homes.get(before!)?.querySelector<HTMLElement>(".gc-panel-open");
    target?.focus({ preventScroll: true });
  }, [open, play, homes, views]);

  // The board comes on panel by panel, each with its own sound.
  const entered = useRef(false);
  useEffect(() => {
    if (entered.current) return;
    entered.current = true;
    if (shown.current) return;
    const count = reducedMotion() ? 1 : Math.min(12, homes.size);
    for (let i = 0; i < count; i++) play("appear", { delay: i * ENTERS, step: i });
  }, [homes, play]);

  const state = useMemo<BoardState>(() => {
    const setOpen = (id: string | null) => {
      if (asked === undefined) setOwn(id);
      onOpenChange?.(id);
    };
    return {
      open,
      setOpen,
      move(by) {
        const order = [...homes].sort(([, a], [, b]) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)).map(([id]) => id);
        const at = open ? order.indexOf(open) : by > 0 ? -1 : 0;
        if (order.length) setOpen(order[(at + by + order.length) % order.length]);
      },
    };
  }, [open, asked, onOpenChange, homes]);

  useEffect(() => {
    if (!keys || !open) return;
    const press = (e: KeyboardEvent) => {
      const at = e.target;
      if (!(at instanceof Element) || !(at === document.body || stage.current?.contains(at))) return;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (e.key === "Escape") state.setOpen(null);
      else if (at.closest(TYPING)) return;
      else if (e.key === "ArrowRight") state.move(1);
      else if (e.key === "ArrowLeft") state.move(-1);
      else return;
      e.preventDefault();
    };
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  }, [keys, open, state]);

  const context = useMemo(() => ({ ...state, layers, overlay, homes, views }), [state, layers, overlay, homes, views]);
  return (
    <BoardContext value={context}>
      <div {...rest} ref={stage} className={cx("gc-stage", className)} style={{ "--gc-zoom": zoom, ...style } as CSSProperties}>
        <div
          ref={board}
          className="gc-board"
          data-fine={columns >= 8 || undefined}
          inert={open !== null}
          // Still there behind a panel that is up, so the panel can go back into it; not drawn while it can't be seen.
          data-covered={(open !== null && !moving) || undefined}
          style={{ "--gc-columns": columns, "--gc-rows": rows } as CSSProperties}
        >
          {children}
        </div>
        <div ref={setOverlay} className="gc-overlay" />
        <svg ref={light} className="gc-light" aria-hidden="true" />
      </div>
    </BoardContext>
  );
}

export interface BoardPanelProps extends Omit<ComponentProps<"div">, "title" | "id"> {
  /** Unique on this board. It is what `open` and `onOpenChange` use. */
  id: string;
  /** Short; drawn in capitals along the top, in the same place on the board and at full size. */
  title: string;
  /** What the panel shows at full size. Left out, its `children` are shown bigger. */
  detail?: ReactNode;
  /** At the right of the title. */
  aside?: ReactNode;
  /** Colours the edge when what is in it needs attention. @default "idle" */
  tone?: Tone;
  /** How many of the board's columns it takes. @default 3 */
  span?: number;
  /** How many rows it takes. @default 1 */
  rowSpan?: number;
  /** No padding round the content. @default false */
  flush?: boolean;
  /** Whether it can be opened. @default true */
  opens?: boolean;
}

/** One panel on a `<Board>`. */
export function BoardPanel({ id, title, detail, aside, tone, span = 3, rowSpan = 1, flush, opens = true, className, style, children, ...rest }: BoardPanelProps) {
  const board = useContext(BoardContext);
  if (!board) throw new Error("gridcom-ui: <BoardPanel> must be inside <Board>");
  const { open, setOpen, layers, overlay, homes, views } = board;
  const layer = layers.findIndex((l) => l.id === id);

  return (
    <div
      {...rest}
      ref={(el) => {
        if (!el || !opens) return;
        homes.set(id, el);
        return () => void homes.delete(id);
      }}
      className={cx("gc-home", className)}
      style={{ "--gc-span": span, "--gc-row-span": rowSpan, ...style } as CSSProperties}
      // Anywhere on it opens it, except on something that has a use of its own.
      onClick={(e) => {
        const at = e.target as HTMLElement;
        if (opens && e.currentTarget.contains(at) && !at.closest("a, button, input, select, textarea, label, [role=listbox]")) setOpen(id);
        rest.onClick?.(e);
      }}
      data-opens={opens || undefined}
    >
      <Panel
        title={opens ? <button type="button" className="gc-panel-open" onClick={() => setOpen(id)}>{title}</button> : title}
        aside={aside}
        tone={tone}
        flush={flush}
      >
        {children}
      </Panel>
      {layer >= 0 && overlay &&
        createPortal(
          <div
            ref={(el) => {
              if (!el) return;
              views.set(id, el);
              return () => void views.delete(id);
            }}
            className="gc-layer"
            role="group"
            aria-label={title}
            tabIndex={-1}
            inert={open !== id}
            data-came={layers[layer].came}
            data-leaving={open === null || undefined}
            style={{ zIndex: layer + 1 }}
          >
            <Panel
              title={title}
              tone={tone}
              flush={flush && detail === undefined}
              aside={
                <>
                  {aside}
                  <button type="button" className="gc-back" aria-label="Back to the board" onClick={() => setOpen(null)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h5.5V4M20 9.5h-5.5V4M4 14.5h5.5V20M20 14.5h-5.5V20" /></svg>
                  </button>
                </>
              }
            >
              {detail === undefined ? children : detail}
            </Panel>
          </div>,
          overlay,
        )}
    </div>
  );
}
