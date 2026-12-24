// The drawing of <Globe>, without React: where the globe is turned to, what is on it, and when to draw it.
//
// It is a solid ball seen from far away. Nothing on its far side shows through. A frame is drawn only when something
// has moved by enough to see, so a globe that stands still costs nothing and a small one that turns costs little.
import { landDots, landOutlines } from "./land";
import { Spring } from "./spring";
import { mix } from "./themes";
import { clamp, type Tone } from "./tone";

export interface LatLon {
  /** Degrees north; south is negative. */
  lat: number;
  /** Degrees east; west is negative. */
  lon: number;
}

export interface Place extends LatLon {
  /** Unique on this globe. */
  id: string;
  /** Short: "Oslo". */
  label: string;
  /** Its state, by shape as well as colour, as in `<Mark>`. @default "ok" */
  tone?: Tone;
}

export interface Arc {
  /** The `id` of a place. */
  from: string;
  /** The `id` of another. */
  to: string;
  /** "down" is drawn broken, "warn" in amber. @default "ok" */
  tone?: Tone;
}

export interface GlobeData {
  places: Place[];
  arcs: Arc[];
  /** What it is turned to; null lets it turn. */
  point: LatLon | null;
  /** The place whose label is lit. */
  picked: string | null;
  /** Seconds for once round; 0 stands still. */
  turn: number;
  land: "dots" | "lines";
  /** Where it faces when nothing is pointed at. */
  start: LatLon;
}

export type Vector = readonly [x: number, y: number, z: number];

const RAD = Math.PI / 180;

/** A place on a ball of radius 1: x to the east of 0°, y to the north, z out of 0°, 0°. */
export function toVector({ lat, lon }: LatLon): Vector {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)];
}

/** The same point as seen by someone over `view`: x to the right, y up, z towards them. Above 0 it is on the near side. */
export function seenFrom(view: LatLon, [x, y, z]: Vector): Vector {
  const [sv, cv, st, ct] = [Math.sin(view.lon * RAD), Math.cos(view.lon * RAD), Math.sin(view.lat * RAD), Math.cos(view.lat * RAD)];
  const near = x * sv + z * cv;
  return [x * cv - z * sv, y * ct - near * st, y * st + near * ct];
}

/** The longitude equal to `lon` that is the shortest way round from `from`. */
export const nearestTurn = (from: number, lon: number) => from + ((((lon - from) % 360) + 540) % 360) - 180;

/** The way from one place to another through the air, higher the further it is. */
export function arcThrough(from: LatLon, to: LatLon, steps = 64): Vector[] {
  const [a, b] = [toVector(from), toVector(to)];
  const angle = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
  const lift = 0.004 + 0.18 * (angle / Math.PI) ** 1.5; // a short hop stays low, or it peeps over the edge as a knot
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    // Two places exactly opposite each other have no shortest way: go straight and let the lift carry it.
    const [p, q] = angle > 1e-4 && angle < Math.PI - 1e-4 ? [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)] : [1 - t, t];
    const r = 1 + lift * 4 * t * (1 - t);
    return [(a[0] * p + b[0] * q) * r, (a[1] * p + b[1] * q) * r, (a[2] * p + b[2] * q) * r];
  });
}

type Box = [left: number, top: number, right: number, bottom: number];
const overlap = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

/** Lines on the ball: three numbers a point, and whether the pen is lifted before it. */
interface Lines { at: Float32Array; lift: Uint8Array }

function toLines(all: LatLon[][]): Lines {
  const points = all.flatMap((line) => line.map((p, i) => ({ v: toVector(p), lift: i === 0 })));
  return { at: Float32Array.from(points.flatMap((p) => [...p.v])), lift: Uint8Array.from(points, (p) => Number(p.lift)) };
}

function coasts(): Lines {
  const lines: LatLon[][] = [];
  for (const ring of landOutlines()) {
    let line: LatLon[] = [];
    for (let i = 0; i <= ring.length; i++) {
      const [lon, lat] = ring[i % ring.length];
      const before = line.at(-1);
      // The map is cut at 180° and at the south pole; the land is not.
      const cut = before && ((Math.abs(before.lon) > 179.9 && Math.abs(lon) > 179.9) || (before.lat < -89.9 && lat < -89.9));
      if (cut) {
        lines.push(line);
        line = [];
      } else if (before) {
        const parts = Math.ceil(Math.max(Math.abs(lon - before.lon) * Math.cos(lat * RAD), Math.abs(lat - before.lat)) / 3);
        for (let n = 1; n < parts; n++) line.push({ lon: before.lon + ((lon - before.lon) * n) / parts, lat: before.lat + ((lat - before.lat) * n) / parts });
      }
      line.push({ lon, lat });
    }
    lines.push(line);
  }
  return toLines(lines.filter((l) => l.length > 1));
}

function graticule(): Lines {
  const lines: LatLon[][] = [];
  for (let lon = -180; lon < 180; lon += 15) lines.push(Array.from({ length: 51 }, (_, i) => ({ lon, lat: -75 + i * 3 })));
  for (let lat = -75; lat <= 75; lat += 15) lines.push(Array.from({ length: 121 }, (_, i) => ({ lon: -180 + i * 3, lat })));
  return toLines(lines);
}

// Worked out the first time a globe is drawn, and shared by all of them.
let wires: Lines | undefined;
let shore: Lines | undefined;
let ground: Float32Array | undefined;

const settle = (k: number) => 1 - (1 - clamp(k)) ** 4;
const POINTING = 1900; // ms
const NEW = 6000; // ms a new place keeps its ring
const PRIORITY: Record<Tone, number> = { down: 0, warn: 1, ok: 2, idle: 3 };

interface PlaceState {
  place: Place;
  at: Vector;
  /** 0 to 1: how much of the mark there is. */
  size: number;
  /** ms since it was first seen as new; -1 while it is still on the far side; Infinity when it is not new. */
  age: number;
  /** 0 to 1: how much of the label is uncovered. */
  open: number;
  side: 1 | -1;
  gone: boolean;
  /** Where it was drawn last, for a click: the mark, and the label. */
  hit: { x: number; y: number; box: Box | null } | null;
}

interface ArcState { arc: Arc; path: Vector[]; age: number; gone: boolean; left: number }

interface Colours { ball: string; wire: string; ring: string; light: string; onLight: string; text: string; quiet: string; warn: string; down: string }

export class GlobeView {
  private data: GlobeData = { places: [], arcs: [], point: null, picked: null, turn: 0, land: "dots", start: { lat: 20, lon: 0 } };
  private places = new Map<string, PlaceState>();
  private arcs = new Map<string, ArcState>();
  private lon = new Spring(0, POINTING);
  private lat = new Spring(20, POINTING);
  /** Share of its turning speed. */
  private speed = new Spring(0, 2600);
  private frame = 0;
  private last = 0;
  private drawn: LatLon | null = null;
  private stale = true;
  private started = false;
  private seen = false;
  private width = 0;
  private height = 0;
  private scale = 1;
  private radius = 0;
  private letter = 13;
  /** How much larger than normal its letters are: every line and distance grows with them. */
  private unit = 1;
  private font = "13px sans-serif";
  private colours: Colours | null = null;
  private inks: { ground: CanvasGradient; shore: CanvasGradient } | null = null;
  private widths = new Map<string, number>();

  constructor(
    private canvas: HTMLCanvasElement,
    private ctx: CanvasRenderingContext2D,
    private still: () => boolean,
  ) {}

  /** Which way it faces now. */
  get view(): LatLon {
    return { lat: this.lat.value, lon: this.lon.value };
  }

  set(data: GlobeData) {
    const first = !this.started;
    this.started = true;
    const was = this.data;
    this.data = data;
    if (first) {
      const at = data.point ?? data.start;
      this.lon = new Spring(at.lon, POINTING);
      this.lat = new Spring(at.lat, POINTING);
    }

    const ids = new Set<string>();
    for (const place of data.places) {
      ids.add(place.id);
      const old = this.places.get(place.id);
      if (old) Object.assign(old, { place, at: toVector(place), gone: false });
      else this.places.set(place.id, { place, at: toVector(place), size: first ? 1 : 0, age: first ? Number.POSITIVE_INFINITY : -1, open: 0, side: 1, gone: false, hit: null });
    }
    for (const [id, state] of this.places) state.gone = !ids.has(id);

    const ways = new Set<string>();
    const where = new Map(data.places.map((p) => [p.id, p]));
    for (const arc of data.arcs) {
      const [from, to] = [where.get(arc.from), where.get(arc.to)];
      if (!from || !to) continue;
      const key = `${arc.from}>${arc.to}`;
      ways.add(key);
      const old = this.arcs.get(key);
      if (old) Object.assign(old, { arc, path: arcThrough(from, to), gone: false, left: 0 });
      else this.arcs.set(key, { arc, path: arcThrough(from, to), age: first ? Number.POSITIVE_INFINITY : 0, gone: false, left: 0 });
    }
    for (const [key, state] of this.arcs) state.gone = !ways.has(key);

    // The speed it turns with goes over into the move, so nothing jerks.
    if (data.point) {
      if (!was.point) {
        this.lon.velocity = this.turning();
        this.speed.value = this.speed.velocity = 0;
      }
      this.lon.goal = nearestTurn(this.lon.value, data.point.lon);
      this.lat.goal = clamp(data.point.lat, -55, 55);
    } else {
      this.lat.goal = data.start.lat;
      if (was.point) this.lon.goal = this.lon.value;
    }
    this.speed.goal = data.point ? 0 : 1;
    this.stale = true;
    this.wake();
  }

  /** The size of the drawing in real pixels, and how many of them make one CSS pixel. */
  resize(width: number, height: number, scale: number) {
    if (width === this.width && height === this.height && scale === this.scale) return;
    [this.width, this.height, this.scale] = [width, height, scale];
    this.canvas.width = width;
    this.canvas.height = height;
    // Room for an arc that stands out past the edge.
    const least = Math.min(width, height) / scale;
    this.radius = Math.max(0, least / 2 - Math.max(6, least * 0.035));
    this.inks = null;
    this.stale = true;
    // A canvas is empty once its size changes: draw at once, not a frame later.
    if (this.seen) this.draw();
    this.wake();
  }

  /** Reads the theme's colours and the letters from the stylesheet. */
  restyle() {
    const css = getComputedStyle(this.canvas);
    const colour = (name: string, or: string) => {
      this.ctx.fillStyle = or;
      this.ctx.fillStyle = css.getPropertyValue(name).trim() || or;
      const read = String(this.ctx.fillStyle);
      return /^#[0-9a-f]{6}$/i.test(read) ? read : or;
    };
    const card = colour("--gc-card", "#0a0c0f");
    const light = colour("--gc-light", "#f1f4f7");
    this.colours = {
      ball: card, wire: mix(card, light, 0.13), ring: mix(card, light, 0.42), light,
      onLight: colour("--gc-on-light", "#07090b"), text: colour("--gc-text", "#dfe3e7"), quiet: colour("--gc-quiet", "#8b929a"),
      warn: colour("--gc-warn", "#ffab2e"), down: colour("--gc-down", "#ff4438"),
    };
    this.letter = Number.parseFloat(css.fontSize) || 13;
    this.unit = this.letter / 13;
    this.font = `500 ${this.letter}px ${css.fontFamily || "sans-serif"}`;
    this.inks = null;
    this.widths.clear();
    this.stale = true;
    this.wake();
  }

  /** Whether any of it is on screen. Off screen nothing runs at all. */
  show(seen: boolean) {
    this.seen = seen;
    if (seen) this.wake();
    else this.stop();
  }

  wake() {
    if (this.seen && !this.frame) this.frame = requestAnimationFrame(this.tick);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = this.last = 0;
  }

  /** The place at a point of the drawing, in CSS pixels from its corner. */
  placeAt(x: number, y: number): string | null {
    let best: string | null = null;
    let nearest = 22 * this.unit;
    for (const [id, { hit, gone }] of this.places) {
      if (!hit || gone) continue;
      if (hit.box && x >= hit.box[0] && x <= hit.box[2] && y >= hit.box[1] && y <= hit.box[3]) return id;
      const far = Math.hypot(hit.x - x, hit.y - y);
      if (far < nearest) [best, nearest] = [id, far];
    }
    return best;
  }

  /** Degrees per ms, eastwards places to the right, as the Earth goes. */
  private turning() {
    return this.data.turn > 0 && !this.still() ? (-360 / (this.data.turn * 1000)) * this.speed.value : 0;
  }

  private tick = (now: number) => {
    this.frame = 0;
    // A panel that is up covers the board without taking it off the page: then there is nothing to draw either.
    const covered = this.canvas.checkVisibility?.({ visibilityProperty: true }) === false;
    const ms = this.last ? Math.min(100, now - this.last) : 16;
    this.last = now;
    const moving = covered || this.step(ms);
    if (!covered && (this.stale || this.moved())) this.draw();
    if (moving) this.wake();
    else this.last = 0;
  };

  /** Whether it has turned by a quarter of a real pixel since it was drawn: less than that can't be seen. */
  private moved() {
    if (!this.drawn) return true;
    const far = Math.abs(this.lon.value - this.drawn.lon) + Math.abs(this.lat.value - this.drawn.lat);
    return far * RAD * this.radius * this.scale >= 0.25;
  }

  /** Moves everything on by `ms`. False once nothing is left to move. */
  private step(ms: number): boolean {
    const { data, lon, lat, speed } = this;
    let moving = false;
    if (this.still()) {
      if (lon.value !== lon.goal || lat.value !== lat.goal) this.stale = true;
      Object.assign(lon, { value: lon.goal, velocity: 0 });
      Object.assign(lat, { value: lat.goal, velocity: 0 });
      Object.assign(speed, { value: 0, velocity: 0 });
    } else {
      speed.step(ms);
      if (data.point) {
        if (lon.done(0.02)) lon.value = lon.goal;
        else {
          lon.step(ms);
          moving = true;
        }
      } else if (data.turn > 0) {
        // What is left of a move dies out while the turning takes over.
        lon.velocity *= Math.exp(-ms / 400);
        lon.value += (this.turning() + lon.velocity) * ms;
        lon.goal = lon.value;
        moving = true;
      }
      if (lat.done(0.02)) lat.value = lat.goal;
      else {
        lat.step(ms);
        moving = true;
      }
    }

    const quick = this.still() ? 1 : ms / 420;
    const toward = (from: number, to: number) => (from < to ? Math.min(to, from + quick) : Math.max(to, from - quick));
    const change = (state: PlaceState, key: "size" | "open", to: number) => {
      if (state[key] === to) return;
      state[key] = toward(state[key], to);
      this.stale = moving = true;
    };
    for (const [id, state] of this.places) {
      const near = seenFrom(this.view, state.at)[2] > 0.15;
      if (state.age < 0 && (near || this.still())) state.age = this.still() ? Number.POSITIVE_INFINITY : 0;
      if (state.age >= 0 && state.age < Number.POSITIVE_INFINITY) {
        state.age += ms;
        if (state.age < 1000 || state.age > NEW) this.stale = true;
        if (state.age > NEW + 900) state.age = Number.POSITIVE_INFINITY;
        moving = true;
      }
      change(state, "size", state.gone || state.age < 0 ? 0 : 1);
      if (state.gone && !state.size) {
        this.places.delete(id);
        this.stale = true;
      }
    }
    for (const [key, state] of this.arcs) {
      if (state.gone) {
        state.left = this.still() ? 1 : Math.min(1, state.left + ms / 700);
        if (state.left === 1) this.arcs.delete(key);
        this.stale = moving = true;
      } else if (state.age < 1400) {
        state.age = this.still() ? Number.POSITIVE_INFINITY : state.age + ms;
        this.stale = moving = true;
      }
    }

    for (const [id, open] of this.labels()) change(this.places.get(id)!, "open", open);
    return moving;
  }

  private where(v: Vector) {
    const [x, y, z] = seenFrom(this.view, v);
    return { x: this.width / this.scale / 2 + x * this.radius, y: this.height / this.scale / 2 - y * this.radius, z };
  }

  /** Room round a mark for its label, on one side of it. */
  private box(state: PlaceState, side: 1 | -1, spare = 0): Box {
    const { x, y } = this.where(state.at);
    const { letter } = this;
    let width = this.widths.get(state.place.label);
    if (width === undefined) {
      this.ctx.font = this.font;
      width = this.ctx.measureText(state.place.label).width;
      this.widths.set(state.place.label, width);
    }
    const full = width + letter * 1.1;
    // A picked one has a ring round it.
    const from = x + side * letter * (state.place.id === this.data.picked ? 1.3 : 0.75);
    return [Math.min(from, from + side * full) - spare, y - letter * 0.85 - spare, Math.max(from, from + side * full) + spare, y + letter * 0.85 + spare];
  }

  /** The side of a mark where its arcs are not. */
  private side(state: PlaceState): 1 | -1 {
    let lean = 0;
    for (const { arc, path } of this.arcs.values()) {
      const next = arc.from === state.place.id ? path[4] : arc.to === state.place.id ? path[path.length - 5] : null;
      if (next) lean += Math.sign(this.where(next).x - this.where(state.at).x);
    }
    return lean > 0 ? -1 : 1;
  }

  /** Which labels there is room for, the ones that matter first. A label that is up keeps its place a little longer. */
  private labels(): Map<string, 0 | 1> {
    const { picked } = this.data;
    const states = [...this.places.values()];
    const order = states.sort((a, b) => Number(b.place.id === picked) - Number(a.place.id === picked) || PRIORITY[a.place.tone ?? "ok"] - PRIORITY[b.place.tone ?? "ok"]);
    const marks = states.map((s) => ({ s, ...this.where(s.at) })).filter((m) => m.z > 0.02 && !m.s.gone);
    const half = this.letter * 0.5;
    const taken: Box[] = [];
    const result = new Map<string, 0 | 1>();
    const width = this.width / this.scale;
    const free = (state: PlaceState, side: 1 | -1, spare: number) => {
      const box = this.box(state, side, spare);
      return (
        box[0] >= 0 && box[2] <= width && !taken.some((t) => overlap(box, t)) &&
        (state.place.id === picked || !marks.some((m) => m.s !== state && overlap(box, [m.x - half, m.y - half, m.x + half, m.y + half])))
      );
    };
    for (const state of order) {
      const up = state.open > 0;
      const near = !!this.radius && seenFrom(this.view, state.at)[2] > (up ? 0.12 : 0.2) && !state.gone && state.size === 1;
      let open = near && up && free(state, state.side, this.unit);
      if (near && !up) {
        const wish = this.side(state);
        for (const side of [wish, -wish as 1 | -1]) {
          if (open || !free(state, side, 7 * this.unit)) continue;
          state.side = side;
          open = true;
        }
      }
      if (open) taken.push(this.box(state, state.side));
      result.set(state.place.id, open ? 1 : 0);
    }
    return result;
  }

  private draw() {
    const { ctx, width, height, scale } = this;
    const r = this.radius;
    if (!r) return;
    if (!this.colours) this.restyle();
    const c = this.colours!;
    const [w, h] = [width / scale, height / scale];
    if (!this.inks) {
      const ink = (middle: number, edge: number) => {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, mix(c.ball, c.light, middle));
        g.addColorStop(0.55, mix(c.ball, c.light, middle));
        g.addColorStop(1, mix(c.ball, c.light, edge));
        return g;
      };
      this.inks = { ground: ink(0.62, 0.2), shore: ink(0.6, 0.25) };
    }

    ctx.setTransform(scale, 0, 0, scale, width / 2, height / 2);
    ctx.clearRect(-w / 2, -h / 2, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = c.ball;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.fill();

    wires ??= graticule();
    this.trace(wires);
    ctx.strokeStyle = c.wire;
    ctx.lineWidth = this.unit;
    ctx.stroke();
    if (this.data.land === "lines") {
      shore ??= coasts();
      this.trace(shore);
      ctx.strokeStyle = this.inks.shore;
      ctx.lineWidth = 1.1 * this.unit;
      ctx.stroke();
    } else this.dots(r);

    ctx.strokeStyle = c.ring;
    ctx.lineWidth = this.unit;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.stroke();

    for (const state of this.arcs.values()) this.arc(state, c);
    // The picked one lies on top.
    const states = [...this.places.values()];
    const over = states.filter((s) => s.place.id === this.data.picked);
    for (const some of [states.filter((s) => !over.includes(s)), over]) {
      for (const state of some) this.label(state, c);
      for (const state of some) this.mark(state, c);
    }

    this.drawn = this.view;
    this.stale = false;
  }

  /** Puts lines on the ball into the path, cut off exactly at its edge. */
  private trace({ at, lift }: Lines) {
    const { ctx, radius: r } = this;
    const { lat, lon } = this.view;
    const [sv, cv, st, ct] = [Math.sin(lon * RAD), Math.cos(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD)];
    let [px, py, pz] = [0, 0, 0];
    ctx.beginPath();
    for (let i = 0, n = 0; i < lift.length; i++, n += 3) {
      const near = at[n] * sv + at[n + 2] * cv;
      const x = at[n] * cv - at[n + 2] * sv;
      const y = at[n + 1] * ct - near * st;
      const z = at[n + 1] * st + near * ct;
      if (lift[i]) {
        if (z >= 0) ctx.moveTo(x * r, -y * r);
      } else if (z >= 0 && pz >= 0) ctx.lineTo(x * r, -y * r);
      else if (z >= 0 || pz >= 0) {
        const t = pz / (pz - z);
        const [ex, ey] = [px + (x - px) * t, py + (y - py) * t];
        const long = Math.hypot(ex, ey) || 1;
        if (z >= 0) {
          ctx.moveTo((ex / long) * r, (-ey / long) * r);
          ctx.lineTo(x * r, -y * r);
        } else ctx.lineTo((ex / long) * r, (-ey / long) * r);
      }
      [px, py, pz] = [x, y, z];
    }
  }

  private dots(r: number) {
    ground ??= Float32Array.from(landDots(1.5).flatMap(([lon, lat]) => [...toVector({ lat, lon })]));
    const { ctx } = this;
    const at = ground;
    const { lat, lon } = this.view;
    const [sv, cv, st, ct] = [Math.sin(lon * RAD), Math.cos(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD)];
    const size = Math.max(0.9, r * 0.0068);
    ctx.fillStyle = this.inks!.ground;
    for (let n = 0; n < at.length; n += 3) {
      const near = at[n] * sv + at[n + 2] * cv;
      if (at[n + 1] * st + near * ct < 0.02) continue;
      ctx.fillRect((at[n] * cv - at[n + 2] * sv) * r - size / 2, -(at[n + 1] * ct - near * st) * r - size / 2, size, size);
    }
  }

  private arc({ arc, path, age, gone, left }: ArcState, c: Colours) {
    const { ctx, radius: r, view } = this;
    const tone = arc.tone ?? "ok";
    const end = settle(age / 1400) * (path.length - 1);
    const start = gone ? settle(left) * (path.length - 1) : 0;
    // On the far side and inside the edge of the ball, it is behind it.
    const hidden = ([x, y, z]: Vector) => z < 0 && x * x + y * y < 1;
    const at = (t: number): Vector => {
      const i = Math.min(path.length - 2, Math.floor(t));
      const k = t - i;
      return seenFrom(view, [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k, path[i][2] + (path[i + 1][2] - path[i][2]) * k]);
    };
    const edge = (a: number, b: number) => {
      const from = hidden(at(a));
      for (let i = 0; i < 7; i++) {
        const middle = (a + b) / 2;
        if (hidden(at(middle)) === from) a = middle;
        else b = middle;
      }
      return at(b);
    };
    ctx.beginPath();
    let before = start;
    let was = at(start);
    if (!hidden(was)) ctx.moveTo(was[0] * r, -was[1] * r);
    for (let t = Math.floor(start) + 1; before < end; t++) {
      const next = Math.min(t, end);
      const now = at(next);
      if (hidden(now) !== hidden(was)) {
        const [x, y] = edge(before, next);
        if (hidden(now)) ctx.lineTo(x * r, -y * r);
        else ctx.moveTo(x * r, -y * r);
      }
      if (!hidden(now)) ctx.lineTo(now[0] * r, -now[1] * r);
      [before, was] = [next, now];
    }
    ctx.strokeStyle = tone === "down" ? c.down : tone === "warn" ? c.warn : tone === "idle" ? c.quiet : c.light;
    ctx.lineWidth = this.letter * 0.1;
    ctx.setLineDash(tone === "down" ? [this.letter * 0.35, this.letter * 0.4] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  private mark(state: PlaceState, c: Colours) {
    const { ctx, radius: r, letter } = this;
    const [x, y, z] = seenFrom(this.view, state.at);
    const { x: left, y: top } = this.where(state.at);
    state.hit = z > 0.02 && state.size ? { x: left, y: top, box: state.open ? this.box(state, state.side) : null } : null;
    // Flat on the ball, so it narrows as it comes to the edge instead of vanishing there.
    if (z < 0.02 || !state.size) return;
    const tone = state.place.tone ?? "ok";
    const ink = tone === "down" ? c.down : tone === "warn" ? c.warn : tone === "idle" ? c.quiet : c.light;
    const size = letter * 0.34 * settle(state.size);
    ctx.save();
    ctx.translate(x * r, -y * r);
    const turn = Math.atan2(-y, x);
    const flat = Math.min(1, z / 0.35);
    ctx.rotate(turn);
    ctx.scale(flat, 1);
    ctx.rotate(-turn);
    // Dark round it, so it reads over the land.
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.75, 0, 7);
    ctx.fillStyle = c.ball;
    ctx.fill();
    ctx.beginPath();
    if (tone === "down") {
      ctx.moveTo(0, -size * 1.3);
      ctx.lineTo(size * 1.25, size * 0.95);
      ctx.lineTo(-size * 1.25, size * 0.95);
      ctx.closePath();
    } else ctx.arc(0, 0, tone === "idle" ? size * 0.6 : tone === "warn" ? size * 1.1 : size, 0, 7);
    if (tone === "warn") {
      ctx.strokeStyle = ink;
      ctx.lineWidth = size * 0.55;
      const sixth = (size * 1.1 * Math.PI) / 3;
      ctx.lineCap = "butt";
      ctx.setLineDash([sixth * 0.68, sixth * 0.32]);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.fillStyle = ink;
      ctx.fill();
    }
    // A new place has a ring drawn round it once, which goes again after a while. A picked one keeps its ring.
    const picked = state.place.id === this.data.picked;
    const share = picked ? 1 : state.age < Number.POSITIVE_INFINITY ? settle((state.age - 150) / 1000) - settle((state.age - NEW) / 900) : 0;
    if (share > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, letter * 0.95, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.25 * this.unit;
      ctx.stroke();
    }
    ctx.restore();
  }

  private label(state: PlaceState, c: Colours) {
    if (!state.open) return;
    const { ctx, letter } = this;
    const [left, top, right, bottom] = this.box(state, state.side);
    const lit = state.place.id === this.data.picked;
    const tone = state.place.tone ?? "ok";
    const shown = (right - left) * settle(state.open);
    ctx.save();
    ctx.translate(-this.width / this.scale / 2, -this.height / this.scale / 2);
    ctx.beginPath();
    ctx.rect(state.side > 0 ? left : right - shown, top, shown, bottom - top);
    ctx.clip();
    const cut = letter * 0.4;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(right - cut, top);
    ctx.lineTo(right, top + cut);
    ctx.lineTo(right, bottom);
    ctx.lineTo(left + cut, bottom);
    ctx.lineTo(left, bottom - cut);
    ctx.closePath();
    ctx.fillStyle = lit ? c.light : c.ball;
    ctx.fill();
    ctx.font = this.font;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = lit ? c.onLight : tone === "down" ? c.down : tone === "warn" ? c.warn : tone === "idle" ? c.quiet : c.text;
    ctx.fillText(state.place.label, left + letter * 0.55, (top + bottom) / 2 + letter * 0.06);
    ctx.restore();
  }
}
