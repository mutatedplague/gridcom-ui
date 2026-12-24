"use client";

import { type ComponentProps, type CSSProperties, type KeyboardEvent, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cx } from "./cx";
import { Mark } from "./mark";
import { useSound } from "./gridcom";
import { rem, rootScale } from "./rem";
import { gather, placeBars, placeFlags, reach, ticks, type Tick, URGENCY } from "./timeline-layout";
import { clamp, type Tone } from "./tone";

/** A moment: a Date, or milliseconds as `Date.now()` gives them. */
export type Time = Date | number;

export interface Moment {
  /** Unique on this timeline. */
  id: string;
  title: string;
  /** When it happens, or starts. */
  at: Time;
  /** When it ends. With it this is a span, drawn as a bar; without it an event, drawn as a mark. */
  until?: Time;
  /** A few more words, shown when it is picked. */
  sub?: string;
  /** Its state, by shape as well as colour. @default "ok" */
  tone?: Tone;
}

export interface TimelineProps extends Omit<ComponentProps<"div">, "children"> {
  /** What it is of, for a screen reader: "Tonight". */
  label: string;
  /** In any order. */
  items: Moment[];
  /** The left end. Left out, the first item. */
  from?: Time;
  /** The right end. Left out, the end of the last item. */
  to?: Time;
  /** Hours shown before now. With `ahead`, in place of `from` and `to`: the line for now stays put and time passes behind it. */
  behind?: number;
  /** Hours shown after now. */
  ahead?: number;
  /** Where the line for now is. Left out, it follows the clock; null leaves it out. */
  now?: Time | null;
  /** The `id` of the picked item, or null. An item outside the ends is moved into view. */
  pick?: string | null;
  /** The item picked at the start, when `pick` is left out. */
  defaultPick?: string;
  /** Called with the `id` of the item the user moves to. With none of the three pick props, the timeline is only to look at. */
  onPick?: (id: string) => void;
  /** 5 PM, or 17:00 when false. Left out, what is usual where the reader is. */
  hour12?: boolean;
  /** An IANA time zone: "Asia/Tokyo". Left out, the reader's own. */
  timeZone?: string;
  /** The most rows of labels over the scale. More let more labels show where events crowd. @default 3 */
  lanes?: number;
  /** In pixels at the normal letter size, or "fill" to take all of a panel: then there are only as many rows of labels as fit. Left out, what it needs. */
  height?: number | "fill";
}

const HOUR = 3600_000;
// All sums are in pixels at the normal letter size: what is measured is brought to it, and what is drawn is given in rem.
const ROW = 24; // px, a row of labels
const BAR = 27; // px, a row of bars
const HEAD = 34; // px, for the picked item
const SCALE = 42; // px, the line, its marks and the times
const NEAR = 22; // px, marks closer than this become one with a number
const MOST = 220; // px, the widest a label gets
const SAYS: Record<Tone, string> = { ok: "", warn: ", needs attention", down: ", down", idle: ", idle" };
const ms = (t: Time) => +t;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The clock, once the page is running and only when it is needed; to the minute, or finer when a pixel is worth less. */
function useClock(on: boolean, every: number): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!on) return;
    let timer: ReturnType<typeof setTimeout>;
    const beat = () => {
      setNow(Date.now());
      timer = setTimeout(beat, every - (Date.now() % every) + 5);
    };
    beat();
    return () => clearTimeout(timer);
  }, [on, every]);
  return now;
}

function writer(hour12: boolean | undefined, timeZone: string | undefined) {
  const make = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(undefined, { timeZone, ...options });
    return (at: number) => format.format(at);
  };
  const twelve = hour12 ?? new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12;
  const time = make({ hour: "numeric", minute: "2-digit", hour12 });
  const hour = make({ hour: "numeric", hour12: true });
  return {
    time,
    day: make({ weekday: "short", day: "numeric", month: "short" }),
    tick: {
      seconds: make({ hour: "numeric", minute: "2-digit", second: "2-digit", hour12 }),
      time: (at: number) => (twelve && at % HOUR === 0 ? hour(at) : time(at)),
      day: make({ weekday: "short", day: "numeric", month: "short" }),
      month: make({ month: "short" }),
      year: make({ year: "numeric" }),
    } satisfies Record<NonNullable<Tick["label"]>, (at: number) => string>,
  };
}

/** A band of time with events, spans and a line for now. Where events crowd, the ones that matter keep their labels. */
export function Timeline({ label, items, from, to, behind, ahead, now: asked, pick: askedPick, defaultPick, onPick, hour12, timeZone, lanes = 3, height, className, style, ...rest }: TimelineProps) {
  const { play } = useSound();
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  // How wide words are in the timeline's own letters. On a server, a guess.
  const [measure, setMeasure] = useState<(text: string) => number>(() => (text: string) => text.length * 6.6);
  const [ready, setReady] = useState(false);

  useIsoLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    setReady(true);
    let unit = 0;
    const letters = () => {
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      const css = getComputedStyle(el);
      ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      const known = new Map<string, number>();
      const one = unit;
      setMeasure(() => (text: string) => {
        let wide = known.get(text);
        if (wide === undefined) known.set(text, (wide = Math.ceil(ctx.measureText(text).width / one)));
        return wide;
      });
    };
    const read = () => {
      // The page's letters can grow with the window.
      if (unit !== rootScale()) {
        unit = rootScale();
        letters();
      }
      const [width, height] = [el.clientWidth / unit, el.clientHeight / unit];
      setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
    };
    read();
    let there = true;
    void document.fonts?.load(`${getComputedStyle(el).fontSize} ${getComputedStyle(el).fontFamily}`).then(() => there && letters(), () => {});
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => {
      there = false;
      watch.disconnect();
    };
  }, []);

  const rolling = behind != null || ahead != null;
  const all = useMemo(() => items.map((m) => ({ m, at: ms(m.at), until: m.until == null ? null : Math.max(ms(m.at), ms(m.until)), tone: m.tone ?? ("ok" as Tone) })).sort((a, b) => a.at - b.at || (a.until ?? 0) - (b.until ?? 0)), [items]);

  // ---- the ends, and the scale between them
  const width = size.width || 1000;
  const [first, last] = all.length ? [all[0].at, Math.max(...all.map((a) => a.until ?? a.at))] : [0, HOUR];
  const spare = Math.max((last - first) * 0.03, 1);
  const long = rolling ? ((behind ?? 0) + (ahead ?? 0)) * HOUR || HOUR : Math.max(1, (to == null ? last + spare : ms(to)) - (from == null ? first - spare : ms(from)));
  const perPixel = long / width;
  const clock = useClock(asked === undefined, clamp(Math.round(perPixel / 1000) * 1000, 1000, 60_000));
  const now = asked === undefined ? clock : asked === null ? null : ms(asked);
  const start = rolling ? (now ?? first) - (behind ?? 0) * HOUR : from == null ? first - spare : ms(from);

  const [own, setOwn] = useState<string | null>(defaultPick ?? null);
  const pick = askedPick === undefined ? own : askedPick;
  const active = askedPick !== undefined || defaultPick !== undefined || onPick !== undefined;
  const at = all.findIndex((a) => a.m.id === pick);
  const picked = at < 0 ? null : all[at];
  const view = start + (picked ? reach(start, start + long, picked.at) : 0);

  // Everything has its place on one long strip, and the strip moves. So nothing is laid out anew while time passes.
  const [origin, setOrigin] = useState(view);
  const known = !rolling || now != null;
  const [anchored, setAnchored] = useState(known);
  if (known && !anchored) {
    setAnchored(true);
    setOrigin(view);
  }
  const x = (t: number) => (t - origin) / perPixel;
  const share = (px: number) => `${(px / width) * 100}%`;

  // ---- what goes where
  const events = all.filter((a) => a.until === null);
  const spans = all.filter((a) => a.until !== null);
  const passed = now == null ? 0 : events.filter((e) => e.at <= now).length;
  const end = x(start + long);

  const bars = useMemo(() => {
    const made = spans.map((s) => {
      const [a, b] = [(s.at - origin) / perPixel, Math.max((s.at - origin) / perPixel + 4, (s.until! - origin) / perPixel)];
      const words = Math.min(MOST, measure(s.m.title)) + (s.tone === "warn" || s.tone === "down" ? 18 : 0) + 20;
      const place = words <= b - a ? "in" : b + words > end && a - words > 0 ? "before" : "after";
      return { ...s, a, b, words, place, from: place === "before" ? a - words : a, to: place === "after" ? b + words : b };
    });
    const rows = placeBars(made);
    return made.map((m, i) => ({ ...m, row: rows[i] }));
  }, [all, origin, perPixel, measure, end]); // spans come from `all`
  const barRows = bars.reduce((n, b) => Math.max(n, b.row + 1), 0);

  const above = (active ? HEAD : 6) + SCALE + barRows * BAR;
  const high = height === undefined ? above + lanes * ROW : height === "fill" ? size.height : height;
  const rows = clamp(Math.floor((high - above) / ROW + 0.05), 1, lanes);
  // In more room than it can use it stays together, in the middle.
  const over = Math.max(0, high - above - rows * ROW) / 2;
  const flags = useMemo(() => {
    const groups = gather(events.map((e, i) => ({ ...e, i, x: (e.at - origin) / perPixel })), NEAR).map((group) => {
      const lead = group.reduce((a, b) => (URGENCY[b.tone] < URGENCY[a.tone] ? b : a));
      const words = group.length > 1 ? `${lead.m.title}, ${group.length - 1} more` : lead.m.title;
      return {
        group, lead, words,
        x: group.reduce((sum, g) => sum + g.x, 0) / group.length,
        width: Math.min(MOST, measure(words)) + 4,
        // Of two that matter the same, the one nearer to now.
        rank: URGENCY[lead.tone] * 10_000 + Math.abs(lead.i - passed + 0.5),
      };
    });
    const placed = placeFlags(groups, rows, end);
    return groups.map((g, i) => ({ ...g, ...placed[i] }));
  }, [all, origin, perPixel, measure, end, rows, passed]); // events come from `all`

  const write = useMemo(() => (ready ? writer(hour12, timeZone) : null), [ready, hour12, timeZone]);
  const marks = useMemo(() => (ready && known ? ticks(view - long, view + long * 2, perPixel, timeZone) : []), [ready, known, view, long, perPixel, timeZone]);

  // ---- moving along
  const go = (to: number) => {
    const next = all[clamp(to, 0, all.length - 1)];
    if (!next || next.m.id === picked?.m.id) return;
    play("pick");
    if (askedPick === undefined) setOwn(next.m.id);
    onPick?.(next.m.id);
  };
  const press = (e: KeyboardEvent) => {
    // With nothing picked, start at what comes next.
    const next = all.findIndex((a) => a.at >= (now ?? start));
    const from = at >= 0 ? at : next < 0 ? all.length : next - 0.5;
    const to = { ArrowRight: Math.floor(from + 1), ArrowDown: Math.floor(from + 1), ArrowLeft: Math.ceil(from - 1), ArrowUp: Math.ceil(from - 1), Home: 0, End: all.length - 1 }[e.key];
    if (to == null || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    go(to);
  };
  const pickId = (which: string) => active && go(all.findIndex((a) => a.m.id === which));

  const time = (a: (typeof all)[number]) => (write ? `${write.time(a.at)}${a.until === null ? "" : ` – ${write.time(a.until)}`}` : "");
  const say = (a: (typeof all)[number]) => [write && `${write.day(a.at)}, ${time(a)}`, `${a.m.title}${SAYS[a.tone]}`, a.m.sub].filter(Boolean).join(", ");
  const left = x(view);
  const tag = picked && write ? { time: time(picked), x: x(picked.at) } : null;
  // A time that would be cut off at an end, or lies under the one for now, is left out.
  const shows = (t: Tick) => {
    const [from, wide] = [x(t.at) + 6, (write && t.label ? write.tick[t.label](t.at).length : 0) * 7.3];
    const half = now == null || !write ? 0 : write.time(now).length * 3.7 + 10;
    if (now != null && from < x(now) + half && from + wide > x(now) - half) return false;
    return from + wide <= left || from >= left && (from + wide <= left + width || from >= left + width);
  };
  const tagWidth = picked ? Math.min(width, measure(`${time(picked)}  ${picked.m.title}  ${picked.m.sub ?? ""}`) * 1.06 + 48) : 0;

  return (
    <div
      {...rest}
      ref={box}
      role={active ? "listbox" : "group"}
      aria-label={label}
      aria-orientation={active ? "horizontal" : undefined}
      aria-activedescendant={active && at >= 0 ? `${id}-${at}` : undefined}
      tabIndex={active ? 0 : undefined}
      onKeyDown={active ? press : undefined}
      data-picks={active || undefined}
      data-fill={height === "fill" || undefined}
      className={cx("gc-time", className)}
      // In a panel that grows with what is in it, room for what is there and one row of labels.
      style={{ ...(height === "fill" ? { minHeight: rem(above + ROW) } : { height: rem(high) }), ...style }}
    >
      {active ? (
        // biome-ignore lint/a11y/useKeyWithClickEvents: the list takes the keys
        all.map((a, i) => <div key={a.m.id} id={`${id}-${i}`} role="option" aria-selected={i === at} className="gc-hidden" onClick={() => go(i)}>{say(a)}</div>)
      ) : (
        <ul className="gc-hidden">{all.map((a) => <li key={a.m.id}>{say(a)}</li>)}</ul>
      )}

      {known && (
        <div aria-hidden="true" className="gc-time-strip" style={{ transform: `translateX(${share(-left)})`, "--gc-bars": rem(barRows * BAR), top: rem(over), bottom: rem(over) } as CSSProperties}>
          {marks.map((t) => (
            <div key={t.at} className="gc-time-tick" data-kind={t.label ?? undefined} style={{ left: share(x(t.at)) }}>
              {t.label && write && shows(t) && <span>{write.tick[t.label](t.at)}</span>}
            </div>
          ))}

          <div className="gc-time-line" style={{ left: share(x(view - long)), width: "300%" }} />
          {now != null && <div className="gc-time-past" style={{ left: share(x(now)) }} />}
          {/* Behind the words, so neither line runs through one. */}
          {now != null && <div className="gc-time-now" style={{ transform: `translateX(${share(x(now))})` }}><i /></div>}
          {tag && active && <div className="gc-time-pick" style={{ transform: `translateX(${share(tag.x)})` }}><i /></div>}

          {bars.map((b) => {
            const done = now == null ? 0 : clamp((now - b.at) / Math.max(1, b.until! - b.at));
            // A bar that began before the left end keeps its words in view.
            const inset = b.place === "in" ? clamp(left - b.a, 0, b.b - b.a - b.words) : 0;
            return (
              // biome-ignore lint/a11y/noStaticElementInteractions: the list takes the keys
              // biome-ignore lint/a11y/useKeyWithClickEvents: the list takes the keys
              <div
                key={b.m.id}
                className="gc-time-bar"
                data-tone={b.tone}
                data-lit={(active && b.m.id === pick) || undefined}
                data-words={b.place}
                onClick={() => pickId(b.m.id)}
                style={{ left: share(b.a), width: share(b.b - b.a), bottom: rem((barRows - 1 - b.row) * BAR), "--gc-done": `${done * 100}%` } as CSSProperties}
              >
                <span style={inset ? { transform: `translateX(${rem(inset)})` } : undefined}>
                  {(b.tone === "warn" || b.tone === "down") && <Mark tone={b.tone} label="" />}
                  <span>{b.m.title}</span>
                </span>
              </div>
            );
          })}

          {flags.map((f) => (
            // biome-ignore lint/a11y/noStaticElementInteractions: the list takes the keys
            // biome-ignore lint/a11y/useKeyWithClickEvents: the list takes the keys
            <div key={f.group[0].m.id} className="gc-time-event" data-tone={f.lead.tone} style={{ left: share(f.x) }} onClick={() => pickId(f.lead.m.id)}>
              {/* One that would be cut off, because its mark has left at the left, has gone with it. */}
              {f.lane !== null && (f.x >= left - 1 || f.x + f.width <= left) && (
                <>
                  <i style={{ height: rem(f.lane * ROW + 9) }} />
                  <span data-left={f.left || undefined} style={{ bottom: rem(f.lane * ROW + 13) }}>{f.words}</span>
                </>
              )}
              {f.group.length > 1 ? <b>{f.group.length}</b> : <Mark tone={f.lead.tone} label="" />}
            </div>
          ))}

          {now != null && <div className="gc-time-now" style={{ transform: `translateX(${share(x(now))})` }}><span>{write?.time(now)}</span></div>}

          {active && tag && picked && (
            <div className="gc-time-pick" style={{ transform: `translateX(${share(tag.x)})` }}>
              <div style={{ maxWidth: rem(width), transform: `translateX(${rem(clamp(-14, left - tag.x, left + width - tagWidth - tag.x))})` }}>
                {picked.tone !== "ok" && <Mark tone={picked.tone} label="" />}
                <span>{tag.time}</span>
                <strong>{picked.m.title}</strong>
                {picked.m.sub && <em>{picked.m.sub}</em>}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
