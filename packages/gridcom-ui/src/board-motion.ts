import { reducedMotion } from "./reduced";
import { Spring } from "./spring";
import { clamp } from "./tone";

// What a board does when a panel is asked for: one move, on one spring.
//
//   A panel opens    it grows out of its own place to the whole stage. Its title is the same title, in the same spot,
//                    all the way; the board behind it sinks back a little.
//   Another panel    comes in over it, from the side it is on.
//   Back             the panel goes into its place the way it came.
//
// The edge of what moves is a line of light that cools to an ordinary border as it comes to rest. Nothing is see-through
// on the way. Everything that moves has its own springs, so a press in the middle of a move sends things somewhere else
// from where they are, at the speed they have.

const OPEN = 520;
const CLOSE = 440;
const PUSH = 480;
const HOLD = 60; // what is in a panel is put away before it goes back
const SINK = 0.03; // how far the board goes back
const UNDER = 0.28; // how far a panel moves aside for the one that covers it
const COOLS = 780; // the edge is an ordinary border by then
const FRAME = 34; // a frame that takes longer than this is a slow one
const PATIENCE = 120; // how long a move waits for slow frames, all in all, before it goes on without them

interface Box { x: number; y: number; w: number; h: number; scale: number }
const SIDES = ["x", "y", "w", "h", "scale"] as const;

interface Body {
  id: string;
  el: HTMLElement;
  at: Record<(typeof SIDES)[number], Spring>;
  /** Where it came from, to be sent back there if it is no longer wanted. */
  origin: Box;
  /** Up, going back into its place, or making way for another. */
  part: "up" | "home" | "aside";
  resting: boolean;
  hold: number;
  /** Since its move began, in ms. */
  age: number;
  edge: SVGPolygonElement;
  /** Covers its two cut corners while it moves: a plain rectangle is far cheaper to clip to than the real shape. */
  corners: SVGPathElement;
}

export interface BoardParts {
  stage: HTMLElement;
  board: HTMLElement;
  light: SVGSVGElement;
  /** Size of the cut corners on the board, in px. Asked at the start of each move: it follows the page's letter size. */
  cut: () => number;
  /** How much bigger things are drawn in a panel that is up. */
  zoom: number;
  /** A panel's place on the board. */
  home: (id: string) => HTMLElement | undefined;
  /** The full-size view of a panel. */
  view: (id: string) => HTMLElement | undefined;
  /** Only these views are still needed. */
  keep: (ids: string[]) => void;
  /** Everything is where it belongs. */
  rest: () => void;
}

export class BoardMotion {
  parts: BoardParts;
  cut = 0;
  private bodies = new Map<string, Body>();
  private sink = new Spring(0, OPEN);
  private up: string | null;
  private frame = 0;
  private last = 0;
  private patience = 0;
  private late = 0;

  constructor(parts: BoardParts, up: string | null) {
    this.parts = parts;
    this.up = up;
    this.sink.value = this.sink.goal = up ? 1 : 0;
    document.addEventListener("visibilitychange", this.unseen);
  }

  dispose() {
    this.finish();
    document.removeEventListener("visibilitychange", this.unseen);
  }

  /** Shows a panel at full size, or the board (null). */
  go(to: string | null) {
    const from = this.up;
    if (from === to) return;
    this.up = to;
    const { stage, view } = this.parts;
    this.cut = this.parts.cut();
    const size = { w: stage.offsetWidth, h: stage.offsetHeight };
    const el = to ? view(to) : undefined;
    if (reducedMotion() || document.hidden || !size.w || !size.h || (to && !el)) return this.finish();

    const whole: Box = { x: 0, y: 0, ...size, scale: 1 };
    const shifted = (way: { x: number; y: number }, share: number): Box => ({ ...whole, x: way.x * share * size.w, y: way.y * share * size.h });
    // The one that was up before there was anything to move.
    if (from && !this.bodies.has(from)) {
      const old = view(from);
      if (old) this.add(from, old, whole, this.homeBox(from));
    }
    for (const b of this.bodies.values()) if (b.resting) this.put(b, whole);

    if (!to) {
      for (const b of this.bodies.values()) {
        this.send(b, this.homeBox(b.id), CLOSE, "home");
        b.hold = HOLD;
      }
    } else {
      const back = this.bodies.get(to);
      if (back) {
        // Still on its way out: it comes back, and what was replacing it goes the way it came.
        for (const b of this.bodies.values()) if (b !== back) this.send(b, b.origin, PUSH, b.origin.scale < 1 ? "home" : "aside");
        this.send(back, whole, OPEN, "up");
      } else if (from) {
        const way = this.toward(from, to);
        for (const b of this.bodies.values()) if (b.part !== "home") this.send(b, shifted(way, -UNDER), PUSH, "aside");
        const side = shifted(way, 1);
        this.send(this.add(to, el!, side, side), whole, PUSH, "up");
      } else {
        const home = this.homeBox(to);
        this.send(this.add(to, el!, home, home), whole, OPEN, "up");
      }
    }
    this.sink.goal = to ? 1 : 0;
    this.sink.response = to ? OPEN : CLOSE;

    this.last = 0;
    this.patience = PATIENCE;
    this.draw(0); // drawn at its start before the page is next shown
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(this.tick);
    // A page nobody is showing draws no frames; it still has to get there.
    clearTimeout(this.late);
    this.late = window.setTimeout(() => this.finish(), 2500);
  }

  // ---- where things are -----------------------------------------------------------------------------

  /** A panel's place on the board, as the window its full-size view is seen through. */
  private homeBox(id: string): Box {
    const { stage, board, home, zoom } = this.parts;
    const [w, h] = [stage.offsetWidth, stage.offsetHeight];
    const el = home(id);
    if (!el) return { x: w / 4, y: h / 4, w: w / 2, h: h / 2, scale: 1 / zoom };
    const sunk = board.style.transform;
    board.style.transform = ""; // measured where it belongs
    const s = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    board.style.transform = sunk;
    const k = s.width / w || 1; // the page itself may be scaled
    return { x: (r.x - s.x) / k, y: (r.y - s.y) / k, w: r.width / k, h: r.height / k, scale: 1 / zoom };
  }

  /** The side one panel is on, seen from another: straight across or straight up, never on a slant. */
  private toward(from: string, to: string) {
    const [a, b] = [this.homeBox(from), this.homeBox(to)];
    const x = b.x + b.w / 2 - (a.x + a.w / 2);
    const y = b.y + b.h / 2 - (a.y + a.h / 2);
    return Math.abs(x) >= Math.abs(y) ? { x: Math.sign(x) || 1, y: 0 } : { x: 0, y: Math.sign(y) };
  }

  private add(id: string, el: HTMLElement, at: Box, origin: Box): Body {
    const edge = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    const corners = document.createElementNS("http://www.w3.org/2000/svg", "path");
    this.parts.light.append(corners, edge);
    const springs = Object.fromEntries(SIDES.map((k) => [k, new Spring(at[k])])) as Body["at"];
    const body: Body = { id, el, at: springs, origin, part: "up", resting: false, hold: 0, age: 0, edge, corners };
    this.bodies.set(id, body);
    return body;
  }

  private put(b: Body, box: Box) {
    for (const k of SIDES) {
      b.at[k].value = b.at[k].goal = box[k];
      b.at[k].velocity = 0;
    }
  }

  private send(b: Body, box: Box, response: number, part: Body["part"]) {
    for (const k of SIDES) {
      b.at[k].goal = box[k];
      b.at[k].response = response;
    }
    Object.assign(b, { part, resting: false, hold: 0, age: 0 });
  }

  private remove(b: Body) {
    b.edge.remove();
    b.corners.remove();
    this.bodies.delete(b.id);
  }

  // ---- moving them ----------------------------------------------------------------------------------

  private tick = (now: number) => {
    // The first frames of a move are the slowest: they hold it up a little rather than making it jump. A computer that is
    // slow all the way gets fewer steps, not a longer move.
    const took = this.last ? Math.max(0, now - this.last) : 0;
    const wait = Math.min(this.patience, Math.max(0, took - FRAME));
    this.patience -= wait;
    const ms = took - wait;
    this.last = now;
    this.draw(ms);
    if (this.moving()) this.frame = requestAnimationFrame(this.tick);
    else clearTimeout(this.late);
  };

  private moving() {
    if (!this.sink.done(0.002)) return true;
    return [...this.bodies.values()].some((b) => !b.resting || b.age < COOLS);
  }

  private draw(ms: number) {
    const { board } = this.parts;
    this.sink.step(ms);
    board.style.transform = this.sink.done(0.002) && this.sink.goal === 0 ? "" : `scale(${1 - SINK * this.sink.value})`;

    const gone: Body[] = [];
    let settled = false;
    for (const b of this.bodies.values()) {
      b.age += ms;
      if (!b.resting) {
        const step = Math.max(0, ms - b.hold);
        b.hold = Math.max(0, b.hold - ms);
        for (const k of SIDES) b.at[k].step(step);
        this.fit(b);
        // Going back, the board takes over a hair before the edge has landed: its panel is right underneath by then.
        const near = b.part === "home" ? 1.5 : 0.4;
        const there = ms > 0 && b.hold === 0 && b.at.scale.done(0.004) && (["x", "y", "w", "h"] as const).every((k) => b.at[k].done(near));
        if (there && b.part === "up") {
          this.loose(b);
          b.resting = settled = true;
        } else if (there && (b.part === "home" || (b.at.x.goal === b.origin.x && b.at.y.goal === b.origin.y))) gone.push(b);
      }
      this.edge(b);
    }
    if (settled) for (const b of this.bodies.values()) if (b.part === "aside") gone.push(b);
    if (gone.length) {
      for (const b of gone) {
        this.remove(b);
        if (b.part === "home") this.arrive(b.id);
      }
      this.parts.keep([...this.bodies.keys()]);
    }
    if ((settled || gone.length) && [...this.bodies.values()].every((b) => b.resting)) this.parts.rest();
  }

  /** Draws a full-size view through a smaller window: moved to its corner, scaled, and cut off at its edges. */
  private fit(b: Body) {
    const { cut } = this;
    const { stage, zoom } = this.parts;
    const [x, y, w, h, s] = SIDES.map((k) => b.at[k].value);
    b.el.style.transformOrigin = "0 0";
    b.el.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    b.el.style.clipPath = `inset(0 ${stage.offsetWidth - w / s}px ${stage.offsetHeight - h / s}px 0)`;
    const c = cut * zoom * s;
    // One that makes way is drawn whole, so its own corners show.
    if (b.part === "aside") b.corners.removeAttribute("d");
    else b.corners.setAttribute("d", `M${x + w - c},${y}h${c}v${c}zM${x},${y + h - c}v${c}h${c}z`);
  }

  private loose(b: Body) {
    for (const p of ["transform", "transform-origin", "clip-path"]) b.el.style.removeProperty(p);
    b.corners.removeAttribute("d");
  }

  private edge(b: Body) {
    const cooled = clamp((b.age - 300) / 460);
    if (cooled === 1 || b.part === "aside") {
      b.edge.removeAttribute("points");
      return;
    }
    const wide = 2 - cooled;
    const cut = this.cut * this.parts.zoom * b.at.scale.value;
    const [x, y] = [b.at.x.value + wide / 2, b.at.y.value + wide / 2];
    const [r, d] = [b.at.x.value + b.at.w.value - wide / 2, b.at.y.value + b.at.h.value - wide / 2];
    b.edge.setAttribute("points", `${x},${y} ${r - cut},${y} ${r},${y + cut} ${r},${d} ${x + cut},${d} ${x},${d - cut}`);
    b.edge.style.strokeWidth = String(wide);
    b.edge.style.stroke = `color-mix(in srgb, var(--gc-line) ${Math.round(cooled * 100)}%, var(--gc-light))`;
  }

  /** A panel back in its place: what is in it comes on from the top. */
  private arrive(id: string) {
    this.parts
      .home(id)
      ?.querySelector(".gc-panel-body")
      ?.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }

  /** Straight to the end of whatever is going on. */
  private finish() {
    cancelAnimationFrame(this.frame);
    clearTimeout(this.late);
    for (const b of [...this.bodies.values()]) {
      this.loose(b);
      this.remove(b);
    }
    this.sink.value = this.sink.goal = this.up ? 1 : 0;
    this.sink.velocity = 0;
    this.parts.board.style.transform = "";
    this.parts.keep(this.up ? [this.up] : []);
    this.parts.rest();
  }

  private unseen = () => {
    if (document.hidden && this.moving()) this.finish();
  };
}
