// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type Moment, Timeline } from "../packages/gridcom-ui/src/timeline";
import { type Flag, gather, placeBars, placeFlags, reach, ticks } from "../packages/gridcom-ui/src/timeline-layout";

const HOUR = 3600_000;
const at = (h: number, m = 0) => Date.UTC(2027, 2, 9, h, m);
const items: Moment[] = [
  { id: "late", title: "Test", at: at(16) },
  { id: "early", title: "Handover", at: at(7) },
  { id: "job", title: "Splice", at: at(9), until: at(12), tone: "warn" },
  { id: "fault", title: "Fault", at: at(8), tone: "down", sub: "611 km out" },
];

afterEach(cleanup);

/** Whether two labels touch, or a stem runs through a label under its own. */
function clashes(flags: Flag[], lanes: number) {
  const placed = placeFlags(flags, lanes);
  const boxes = flags.flatMap((f, i) => (placed[i].lane === null ? [] : [{ x: f.x, from: placed[i].left ? f.x - f.width : f.x, to: placed[i].left ? f.x : f.x + f.width, lane: placed[i].lane! }]));
  return boxes.filter((a) => boxes.some((b) => a !== b && ((a.lane === b.lane && a.from < b.to && a.to > b.from) || (a.lane > b.lane && a.x > b.from && a.x < b.to)))).length;
}

describe("labels in a crowd", () => {
  // The same "random" crowd every time.
  let seed = 11;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const crowd = (n: number) => Array.from({ length: n }, () => ({ x: next() * 1200, width: 40 + next() * 160, rank: Math.floor(next() * 4) }));

  it("never lets two touch, however many there are", () => {
    for (const n of [5, 20, 60]) for (const lanes of [1, 3, 5]) expect(clashes(crowd(n), lanes)).toBe(0);
  });
  it("gives the one that matters most its place first", () => {
    const flags = crowd(40).map((f, i) => ({ ...f, rank: i === 23 ? -1 : f.rank }));
    expect(placeFlags(flags, 1)[23].lane).not.toBeNull();
  });
  it("sets them down like stairs, so four neighbours all fit in four rows", () => {
    const flags = [0, 30, 60, 90].map((x) => ({ x, width: 150, rank: 0 }));
    expect(placeFlags(flags, 4).map((p) => p.lane)).toEqual([3, 2, 1, 0]);
  });
  it("turns one round that would run past the end", () => {
    expect(placeFlags([{ x: 950, width: 100, rank: 0 }], 2, 1000)[0]).toEqual({ lane: 0, left: true });
  });
  it("counts marks that would cover each other as one", () => {
    expect(gather([{ x: 50 }, { x: 0 }, { x: 9 }, { x: 14 }], 15).map((g) => g.length)).toEqual([3, 1]);
  });
});

describe("spans", () => {
  it("lie in the first row with room", () => {
    expect(placeBars([{ from: 0, to: 100 }, { from: 50, to: 80 }, { from: 120, to: 200 }])).toEqual([0, 1, 0]);
  });
});

describe("the scale", () => {
  it("marks whole hours, and the day where one begins", () => {
    const all = ticks(at(20), at(28), (8 * HOUR) / 1000, "UTC").filter((t) => t.label);
    expect(all.map((t) => t.at % HOUR)).toEqual(all.map(() => 0));
    expect(all.find((t) => t.label === "day")?.at).toBe(at(24));
  });
  it("keeps to the clock on the wall when the clocks change", () => {
    // New York goes from 1:59 to 3:00 on 14 March 2027.
    const from = Date.UTC(2027, 2, 14, 5);
    const all = ticks(from, from + 6 * HOUR, (6 * HOUR) / 600, "America/New_York").filter((t) => t.label);
    const hours = all.map((t) => new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", hourCycle: "h23" }).format(t.at));
    expect(hours).not.toContain("02");
    expect(new Set(hours).size).toBe(hours.length);
  });
  it("counts months and years", () => {
    const all = ticks(Date.UTC(2026, 9, 5), Date.UTC(2027, 4, 5), (212 * 24 * HOUR) / 900, "UTC").filter((t) => t.label);
    expect(all.map((t) => new Date(t.at).getUTCDate())).toEqual(all.map(() => 1));
    expect(all.find((t) => t.label === "year")?.at).toBe(Date.UTC(2027, 0, 1));
  });
  it("never has more marks than there is room for", () => {
    for (const long of [10_000, HOUR, 30 * HOUR, 9000 * HOUR, 500_000 * HOUR]) {
      const labels = ticks(0, long, long / 1000, "UTC").filter((t) => t.label);
      expect(labels.length).toBeLessThanOrEqual(13);
      expect(labels.length).toBeGreaterThan(1);
    }
  });
});

describe("moving into view", () => {
  it("moves no further than it has to", () => {
    expect(reach(0, 100, 50)).toBe(0);
    expect(reach(0, 100, 130)).toBeCloseTo(42);
    expect(reach(0, 100, -10)).toBeCloseTo(-22);
  });
});

describe("<Timeline>", () => {
  const props = { label: "Repair", items, now: at(10), timeZone: "UTC", hour12: false };
  it("says every item in words, in the order of time", () => {
    render(<Timeline {...props} />);
    const said = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(said.map((s) => /Handover|Fault|Splice|Test/.exec(s!)![0])).toEqual(["Handover", "Fault", "Splice", "Test"]);
    expect(said[1]).toContain("Fault, down, 611 km out");
    expect(said[2]).toContain("09:00 – 12:00, Splice, needs attention");
  });
  it("is moved along by the keys", () => {
    const pick = vi.fn();
    render(<Timeline {...props} onPick={pick} />);
    const list = screen.getByRole("listbox", { name: "Repair" });
    // With nothing picked, forwards is what comes next and backwards is what was last.
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(pick).toHaveBeenLastCalledWith("late");
    fireEvent.keyDown(list, { key: "ArrowLeft" });
    expect(pick).toHaveBeenLastCalledWith("job");
    fireEvent.keyDown(list, { key: "Home" });
    expect(pick).toHaveBeenLastCalledWith("early");
    fireEvent.keyDown(list, { key: "ArrowLeft" });
    expect(pick).toHaveBeenCalledTimes(3);
    expect(screen.getByRole("option", { selected: true }).textContent).toContain("Handover");
  });
  it("brings a picked item outside its ends into view", () => {
    const strip = (c: HTMLElement) => (c.querySelector(".gc-time-strip") as HTMLElement).style.transform;
    const { container, rerender } = render(<Timeline {...props} from={at(7)} to={at(11)} pick="early" />);
    const before = strip(container);
    rerender(<Timeline {...props} from={at(7)} to={at(11)} pick="late" />);
    expect(strip(container)).not.toBe(before);
    expect(Number.parseFloat(/-?[\d.]+/.exec(strip(container))![0])).toBeLessThan(-100);
  });
  it("takes over from a server's page without a word of complaint", () => {
    const complaint = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const page of [<Timeline {...props} defaultPick="fault" />, <Timeline label="Rolling" items={items} behind={2} ahead={4} />]) {
      const container = document.createElement("div");
      container.innerHTML = renderToString(page);
      render(page, { container, hydrate: true });
      expect(container.querySelector(".gc-time-tick span")).toBeTruthy();
    }
    expect(complaint).not.toHaveBeenCalled();
    complaint.mockRestore();
  });
  it("has nothing on it and does not fall over", () => {
    render(<Timeline label="Empty" items={[]} now={null} onPick={() => {}} />);
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "ArrowRight" });
  });
  it("gives its sizes in rem, so they grow with the page", () => {
    const { container } = render(<Timeline label="Tonight" items={items} height={200} />);
    expect((container.querySelector(".gc-time") as HTMLElement).style.height).toBe("12.5rem");
    expect(container.querySelector(".gc-time")!.outerHTML).not.toMatch(/\d(\.\d+)?px/);
  });
});
