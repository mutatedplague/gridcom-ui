"use client";

import { type ComponentProps, type CSSProperties, type KeyboardEvent, useEffect, useId, useRef } from "react";
import { cx } from "./cx";
import { type Arc, GlobeView, type LatLon, type Place } from "./globe-view";
import { reducedMotion, useReducedMotion } from "./reduced";
import { rem } from "./rem";
import { useSound } from "./gridcom";
import type { Tone } from "./tone";

export type { Arc, LatLon, Place } from "./globe-view";

export interface GlobeProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is on it, for a screen reader: "Landing stations". */
  label: string;
  /** Marked on the globe, each with its name where there is room. */
  places?: Place[];
  /** Lines through the air from one place to another. */
  arcs?: Arc[];
  /** Turns to a place, by its `id` or by where it is, and stays there. Its label is lit. Null or left out, the globe turns by itself. */
  point?: string | LatLon | null;
  /** Called with the `id` of a place that was pressed, or gone to with the arrow keys. Without it the globe is only to look at. */
  onPick?: (id: string) => void;
  /** Seconds for once round when nothing is pointed at; 0 stands still. @default 180 */
  turn?: number;
  /** The land as dots, or as its outline. @default "dots" */
  land?: "dots" | "lines";
  /** Where it faces when it comes on, and how far north it looks from while it turns. @default { lat: 20, lon: 0 } */
  start?: LatLon;
  /** Height of the drawing in pixels at the normal letter size, or "fill" to take all of a panel. @default 360 */
  height?: number | "fill";
}

const NONE: never[] = [];
const FRONT: LatLon = { lat: 20, lon: 0 };
const SAYS: Record<Tone, string> = { ok: "", warn: ", needs attention", down: ", down", idle: ", idle" };
const degrees = (n: number, [plus, minus]: string) => `${Math.abs(n).toFixed(1)}° ${n < 0 ? minus : plus}`;
const say = (p: Place) => `${p.label}, ${degrees(p.lat, "NS")} ${degrees(p.lon, "EW")}${SAYS[p.tone ?? "ok"]}`;

/** A turning globe with places marked on it and arcs between them. It draws only while it is on screen. */
export function Globe({ label, places = NONE, arcs = NONE, point = null, onPick, turn = 180, land = "dots", start = FRONT, height = 360, className, style, ...rest }: GlobeProps) {
  const { play } = useSound();
  const id = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<GlobeView>(null);
  const still = useReducedMotion();
  const at = typeof point === "string" ? places.findIndex((p) => p.id === point) : -1;
  const target = typeof point === "string" ? places[at] : point;
  const names = new Map(places.map((p) => [p.id, p.label]));

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const globe = new GlobeView(el, ctx, reducedMotion);
    view.current = globe;

    const size = new ResizeObserver(([entry]) => {
      const [wide, high] = [el.clientWidth, el.clientHeight];
      if (!wide || !high) return;
      // What the browser really paints, where it says: then a line is as sharp as the screen. A pretend screen, as in
      // a browser's device toolbar, is left out of it, and then the ratio of the page is right.
      const box = entry.devicePixelContentBoxSize?.[0];
      const real = box && box.inlineSize / wide > devicePixelRatio - 0.02 ? box : null;
      const scale = real ? real.inlineSize / wide : devicePixelRatio;
      // The page's letters can grow with the window.
      globe.restyle();
      globe.resize(real?.inlineSize ?? Math.round(wide * scale), real?.blockSize ?? Math.round(high * scale), scale);
    });
    try {
      size.observe(el, { box: "device-pixel-content-box" });
    } catch {
      size.observe(el);
    }
    const seen = new IntersectionObserver((entries) => globe.show(entries.at(-1)!.isIntersecting));
    seen.observe(el);

    globe.restyle();
    const restyle = () => globe.restyle();
    // A canvas doesn't follow a theme by itself.
    const theme = new MutationObserver(restyle);
    const root = el.closest(".gc");
    if (root) theme.observe(root, { attributes: true, attributeFilter: ["style", "class"] });
    let there = true;
    void document.fonts?.load(`500 13px ${getComputedStyle(el).fontFamily}`).then(() => there && restyle(), () => {});
    return () => {
      there = false;
      view.current = null;
      globe.stop();
      size.disconnect();
      seen.disconnect();
      theme.disconnect();
    };
  }, []);

  // Every time, because places and arcs are usually written in place and so are new each time; it is cheap.
  useEffect(() => {
    view.current?.set({ places, arcs, point: target ?? null, picked: at >= 0 ? places[at].id : null, turn, land, start });
  });
  useEffect(() => view.current?.restyle(), [still, className, style]);

  const go = (to: string | undefined) => {
    if (to === undefined || to === places[at]?.id) return;
    play("pick");
    onPick?.(to);
  };
  const press = (e: KeyboardEvent) => {
    const last = places.length - 1;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const to = step ? (at < 0 ? (step > 0 ? 0 : last) : at + step) : { Home: 0, End: last }[e.key];
    if (to === undefined || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    go(places[Math.min(last, Math.max(0, to))]?.id);
  };
  const under = (e: { clientX: number; clientY: number; currentTarget: Element }) => {
    const box = e.currentTarget.getBoundingClientRect();
    // Inside something that is zoomed, a pixel of the page is not one of the drawing's.
    const zoom = box.width / (e.currentTarget.clientWidth || 1) || 1;
    return view.current?.placeAt((e.clientX - box.left) / zoom, (e.clientY - box.top) / zoom) ?? undefined;
  };

  return (
    <div {...rest} role="group" aria-label={label} data-fill={height === "fill" || undefined} className={cx("gc-globe", className)} style={height === "fill" ? style : ({ height: rem(height), ...style } as CSSProperties)}>
      <canvas ref={canvas} aria-hidden="true" />
      {onPick ? (
        <div
          role="listbox"
          aria-label={label}
          aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined}
          tabIndex={0}
          className="gc-globe-keys"
          onKeyDown={press}
          onClick={(e) => go(under(e))}
          onPointerMove={(e) => {
            e.currentTarget.style.cursor = under(e) ? "pointer" : "";
          }}
        >
          {places.map((p, i) => (
            // biome-ignore lint/a11y/useKeyWithClickEvents: the list takes the keys
            <div key={p.id} id={`${id}-${i}`} role="option" aria-selected={i === at} className="gc-hidden" onClick={(e) => { e.stopPropagation(); go(p.id); }}>{say(p)}</div>
          ))}
        </div>
      ) : (
        places.length > 0 && <ul className="gc-hidden">{places.map((p) => <li key={p.id}>{say(p)}</li>)}</ul>
      )}
      {arcs.length > 0 && (
        <ul className="gc-hidden" aria-label={`${label}: between them`}>
          {arcs.map((a) => <li key={`${a.from}>${a.to}`}>{`${names.get(a.from) ?? a.from} to ${names.get(a.to) ?? a.to}${SAYS[a.tone ?? "ok"]}`}</li>)}
        </ul>
      )}
    </div>
  );
}
