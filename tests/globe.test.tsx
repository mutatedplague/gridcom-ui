// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Globe, type Place } from "../packages/gridcom-ui/src/globe";
import { arcThrough, type GlobeData, GlobeView, nearestTurn, seenFrom, toVector } from "../packages/gridcom-ui/src/globe-view";
import { landDots, landOutlines } from "../packages/gridcom-ui/src/land";

const places: Place[] = [
  { id: "bergen", label: "Bergen", lat: 60.4, lon: 5.3 },
  { id: "recife", label: "Recife", lat: -8.1, lon: -34.9, tone: "warn" },
  { id: "suva", label: "Suva", lat: -18.1, lon: 178.4, tone: "down" },
];

afterEach(cleanup);

describe("where things are", () => {
  it("puts what it is turned to in the middle, facing out", () => {
    for (const place of places) {
      const [x, y, z] = seenFrom(place, toVector(place));
      expect(x).toBeCloseTo(0);
      expect(y).toBeCloseTo(0);
      expect(z).toBeCloseTo(1);
    }
  });
  it("has east to the right, north up, and the other side behind", () => {
    expect(seenFrom({ lat: 0, lon: 0 }, toVector({ lat: 0, lon: 30 }))[0]).toBeGreaterThan(0.4);
    expect(seenFrom({ lat: 0, lon: 0 }, toVector({ lat: 30, lon: 0 }))[1]).toBeGreaterThan(0.4);
    expect(seenFrom({ lat: 0, lon: 0 }, toVector({ lat: 0, lon: 180 }))[2]).toBeCloseTo(-1);
  });
  it("turns the short way round", () => {
    expect(nearestTurn(170, -170)).toBe(190);
    expect(nearestTurn(-725, 0)).toBe(-720);
    expect(Math.abs(nearestTurn(1234, 56) - 1234)).toBeLessThanOrEqual(180);
  });
  it("starts and ends an arc on the ground, with its middle in the air", () => {
    const path = arcThrough(places[0], places[1]);
    const height = (v: readonly number[]) => Math.hypot(v[0], v[1], v[2]);
    expect(height(path[0])).toBeCloseTo(1);
    expect(height(path.at(-1)!)).toBeCloseTo(1);
    expect(height(path[32])).toBeGreaterThan(1.03);
  });
  it("draws an arc between opposite places without a gap", () => {
    for (const v of arcThrough({ lat: 0, lon: 0 }, { lat: 0, lon: 180 })) for (const n of v) expect(Number.isFinite(n)).toBe(true);
  });
});

describe("the land", () => {
  const land = (lat: number, lon: number) => landDots(1.5).some(([x, y]) => Math.hypot(x - lon, y - lat) < 1.6);
  it("unpacks to closed outlines on the map", () => {
    expect(landOutlines()).toHaveLength(128);
    for (const [lon, lat] of landOutlines().flat()) expect(Math.abs(lon) <= 180 && Math.abs(lat) <= 90).toBe(true);
  });
  it("has ground where there is ground and sea where there is sea", () => {
    expect([land(47, 2), land(-25, 134), land(40, -100), land(-10, -55)]).toEqual([true, true, true, true]);
    expect([land(0, -30), land(30, -45), land(-30, 80), land(10, -150)]).toEqual([false, false, false, false]);
  });
});

describe("drawing", () => {
  let frames: FrameRequestCallback[] = [];
  let clock = 0;
  const run = (ms: number) => {
    for (const until = clock + ms; clock < until && frames.length; ) {
      clock += 16;
      for (const f of frames.splice(0)) f(clock);
    }
  };
  let drawn = 0;
  /** Every label drawn, and from where to where it can be seen: one that opens or closes is partly covered. */
  let words: { text: string; from: number; to: number }[] = [];
  let window = [0, 0];
  const make = (still = false) => {
    const canvas = document.createElement("canvas");
    document.body.append(canvas);
    const ctx = new Proxy({} as Record<string, unknown>, {
      get: (all, name) => name in all ? all[name as string]
        : name === "measureText" ? (t: string) => ({ width: t.length * 7 })
        : name === "createRadialGradient" ? () => ({ addColorStop() {} })
        : name === "fillText" ? (text: string, x: number) => { words.push({ text, from: Math.max(x, window[0]), to: Math.min(x + text.length * 7, window[1]) }); }
        : name === "rect" ? (x: number, _y: number, w: number) => { window = [x, x + w]; }
        : name === "clearRect" ? () => { drawn++; }
        : () => {},
    });
    const view = new GlobeView(canvas, ctx as unknown as CanvasRenderingContext2D, () => still);
    view.resize(800, 800, 2);
    return view;
  };
  const data = (more: Partial<GlobeData> = {}): GlobeData => ({ places, arcs: [{ from: "bergen", to: "recife" }], point: null, picked: null, turn: 60, land: "dots", start: { lat: 20, lon: 0 }, ...more });

  beforeEach(() => {
    [frames, clock, drawn, words] = [[], 0, 0, []];
    vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => frames.push(f));
    vi.stubGlobal("cancelAnimationFrame", () => { frames = []; });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  it("does nothing at all until it is on screen, and stops when it leaves", () => {
    const globe = make();
    globe.set(data());
    expect(frames).toHaveLength(0);
    globe.show(true);
    run(1000);
    expect(drawn).toBeGreaterThan(5);
    globe.show(false);
    expect(frames).toHaveLength(0);
  });
  it("turns by itself, with places going to the right", () => {
    const globe = make();
    globe.set(data());
    globe.show(true);
    run(8000);
    expect(globe.view.lon).toBeLessThan(-20);
  });
  it("turns to a place, stays there, and then stops drawing", () => {
    const globe = make();
    globe.set(data());
    globe.show(true);
    run(500);
    globe.set(data({ point: places[1], picked: "recife" }));
    run(9000);
    expect(globe.view.lon).toBeCloseTo(-34.9, 1);
    expect(globe.view.lat).toBeCloseTo(-8.1, 1);
    expect(frames).toHaveLength(0);
  });
  it("is still for someone who wants less motion: one move, no turning", () => {
    const globe = make(true);
    globe.set(data());
    globe.show(true);
    run(5000);
    expect(globe.view.lon).toBe(0);
    expect(frames).toHaveLength(0);
    const before = drawn;
    globe.set(data({ point: places[0], picked: "bergen", places: [...places, { id: "new", label: "New", lat: 50, lon: 5 }] }));
    run(5000);
    expect(globe.view.lon).toBeCloseTo(5.3);
    expect(drawn - before).toBeLessThanOrEqual(3);
    expect(frames).toHaveLength(0);
  });
  it("finds a place under the pointer only on the near side", () => {
    const globe = make();
    globe.set(data({ point: places[0], picked: "bergen", turn: 0 }));
    globe.show(true);
    run(3000);
    // Bergen is further north than the globe tips, so it stands a little over the middle.
    expect(globe.placeAt(200, 180)).toBe("bergen");
    expect(globe.placeAt(20, 20)).toBe(null);
  });
  it("never writes a label past the edge of the drawing", () => {
    const globe = make();
    const long = { id: "long", label: "A place with quite a long name", lat: 5, lon: 10 };
    globe.set(data({ places: [...places, long], turn: 20 }));
    globe.show(true);
    run(20_000);
    expect(new Set(words.map((w) => w.text)).size).toBe(4);
    expect(Math.min(...words.map((w) => w.from))).toBeGreaterThanOrEqual(0);
    expect(Math.max(...words.map((w) => w.to))).toBeLessThanOrEqual(400);
  });
  it("lets go of a place that is taken away", () => {
    const globe = make();
    globe.set(data({ turn: 0 }));
    globe.show(true);
    run(3000);
    globe.set(data({ turn: 0, places: [places[0]] }));
    run(3000);
    expect(frames).toHaveLength(0);
  });
});

describe("<Globe>", () => {
  it("says in words what is on it", () => {
    render(<Globe label="Stations" places={places} arcs={[{ from: "bergen", to: "recife", tone: "down" }]} />);
    expect(screen.getByRole("group", { name: "Stations" })).toBeTruthy();
    expect(screen.getByText("Bergen, 60.4° N 5.3° E")).toBeTruthy();
    expect(screen.getByText("Suva, 18.1° S 178.4° E, down")).toBeTruthy();
    expect(screen.getByText("Bergen to Recife, down")).toBeTruthy();
    expect(screen.queryByRole("listbox")).toBeNull();
  });
  it("goes from place to place with the keys", () => {
    const pick = vi.fn();
    const { rerender } = render(<Globe label="Stations" places={places} onPick={pick} />);
    const list = screen.getByRole("listbox", { name: "Stations" });
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(pick).toHaveBeenLastCalledWith("bergen");
    rerender(<Globe label="Stations" places={places} onPick={pick} point="bergen" />);
    expect(screen.getByRole("option", { selected: true }).textContent).toContain("Bergen");
    fireEvent.keyDown(list, { key: "ArrowLeft" });
    expect(pick).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(list, { key: "End" });
    expect(pick).toHaveBeenLastCalledWith("suva");
  });
});
