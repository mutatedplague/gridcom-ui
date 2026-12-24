import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Alert, Boot, Button, Gridcom, List, Meter, PickList, Rings, Ticker, Trace } from "gridcom-ui";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const items = Array.from({ length: 20 }, (_, i) => ({ id: `i${i}`, title: `Item ${i}` }));
let less = false;

beforeEach(() => {
  less = false;
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: less && query.includes("reduce"), addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("<PickList>", () => {
  it("moves with the keys, and stops at the ends", () => {
    const onPick = vi.fn();
    render(<PickList label="Things" items={items} onPick={onPick} />);
    const list = screen.getByRole("listbox", { name: "Things" });
    for (const key of ["ArrowUp", "ArrowDown", "End", "ArrowDown", "Home"]) fireEvent.keyDown(list, { key });
    expect(onPick.mock.calls.flat()).toEqual(["i1", "i19", "i0"]);
  });
  it("shows what it is told when it is told", () => {
    const onPick = vi.fn();
    render(<PickList label="Things" items={items} pick="i3" onPick={onPick} />);
    fireEvent.click(screen.getByRole("option", { name: "Item 5" }));
    expect(onPick).toHaveBeenCalledWith("i5");
    expect(screen.getByRole("option", { selected: true }).textContent).toBe("Item 3");
  });
  it("can be empty", () => {
    render(<PickList label="Things" items={[]} />);
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "ArrowDown" });
    expect(screen.queryAllByRole("option")).toEqual([]);
  });
});

describe("<Boot>", () => {
  const screenOf = (props = {}) => <Boot title="Aurora" log={["one", "two"]} greeting="Hello" {...props}><p>the screen</p></Boot>;
  it("plays through to the screen", () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(screenOf({ onDone }));
    expect(screen.queryByText("the screen")).toBeNull();
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByText("the screen")).toBeTruthy();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
  it("stays skipped once a key is pressed", () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(screenOf({ onDone }));
    act(() => vi.advanceTimersByTime(200));
    fireEvent.keyDown(document.body, { key: "Shift" });
    for (let i = 0; i < 40; i++) {
      expect(screen.getByText("the screen")).toBeTruthy();
      act(() => vi.advanceTimersByTime(200));
    }
    expect(onDone).toHaveBeenCalledTimes(1);
  });
  it("goes straight to the screen for less motion, or when it is told to", () => {
    render(screenOf({ skip: true }));
    expect(screen.getByText("the screen")).toBeTruthy();
    cleanup();
    less = true;
    render(screenOf());
    expect(screen.getByText("the screen")).toBeTruthy();
  });
});

describe("<Alert>", () => {
  const alertOf = (props: Partial<React.ComponentProps<typeof Alert>>) => <Gridcom><Alert open onClose={() => {}} title="Rain" {...props}>Soon</Alert></Gridcom>;
  it("asks to be closed after a while, but not while it is being looked at", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(alertOf({ onClose, hold: 1000 }));
    fireEvent.pointerEnter(screen.getByRole("alert"));
    act(() => vi.advanceTimersByTime(5000));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.pointerLeave(screen.getByRole("alert"));
    act(() => vi.advanceTimersByTime(1000));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it("stays until it is closed with hold={null}, and closes on Escape", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(alertOf({ onClose, hold: null }));
    act(() => vi.advanceTimersByTime(60_000));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("readings", () => {
  it("say their value to a screen reader", () => {
    render(<Meter label="Wind" percent={35} text="5.2 m/s" />);
    expect(screen.getByRole("meter", { name: "Wind" }).getAttribute("aria-valuetext")).toBe("5.2 m/s");
    render(<Trace label="Link" points={[1, 2, 3]} mirror={[1, 1, 1]} names={["down", "up"]} format={(n) => `${n} Mb/s`} />);
    expect(screen.getByRole("img", { name: "Link: down 3 Mb/s, up 1 Mb/s" })).toBeTruthy();
    render(<Rings legend={false} readings={[{ label: "CPU", percent: 40 }, { label: "Disk", percent: null }]} />);
    expect(screen.getByRole("img", { name: "CPU 40%, Disk –" })).toBeTruthy();
  });
  it("Trace draws without readings", () => {
    render(<Trace label="Nothing" points={[]} />);
    expect(screen.getByRole("img", { name: "Nothing: no reading" })).toBeTruthy();
  });
  it("Trace can have a scale that does not start at zero, and a value to keep to", () => {
    const { container } = render(<Trace label="Freezer" points={[-20, -15, -30]} min={-25} max={-15} target={-20} format={(n) => `${n} °C`} />);
    const y = container.querySelector("polyline")!.getAttribute("points")!.split(" ").map((p) => Number(p.split(",")[1]));
    expect(y[0]).toBeCloseTo((y[1] + y[2]) / 2, 1); // half way
    expect(y[2]).toBeCloseTo(99.5, 1); // below the scale: on its lower edge
    expect(Number(container.querySelector(".gc-trace-target")!.getAttribute("y1"))).toBeCloseTo(y[0], 1);
    expect(screen.getByText("-25 °C")).toBeTruthy();
    expect(screen.getByText("-20 °C")).toBeTruthy();
  });
  it("Trace leaves a gap where there is no reading", () => {
    const { container } = render(<Trace label="Buoy" points={[4, 5, 6, null, null, 5, 4, null]} max={10} />);
    const lines = [...container.querySelectorAll("polyline")].map((l) => l.getAttribute("points")!.split(" ").length);
    expect(lines).toEqual([3, 2]);
    expect(screen.getByText("–")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Buoy: no reading" })).toBeTruthy();
  });
  it("sizes given in pixels follow the page's letter size", () => {
    const { container } = render(<><Rings readings={[{ label: "CPU", percent: 10 }]} size={160} /><Trace label="Link" points={[1, 2]} height={160} /><PickList label="Items" items={items} rows={4} rowHeight={40} /></>);
    expect(container.querySelector<SVGElement>(".gc-rings svg")!.style.width).toBe("10rem");
    expect(container.querySelector<HTMLElement>(".gc-trace-plot")!.style.height).toBe("10rem");
    expect(screen.getByRole("listbox").style.height).toBe("10rem");
  });
  it("Trace puts the newest reading at the right edge", () => {
    const { container } = render(<Trace label="Link" points={[1, 2, 4]} max={4} />);
    expect(container.querySelector("polyline")?.getAttribute("points")?.split(" ").at(-1)).toMatch(/^300\.00,/);
  });
  it("Ticker shows the new text at once for less motion", async () => {
    less = true;
    const { rerender } = render(<Ticker value="10%" />);
    rerender(<Ticker value="90%" />);
    expect(await screen.findByText("90%")).toBeTruthy();
  });
  it("List says how many more there are", () => {
    render(<List items={items} limit={5} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(screen.getByText("15 more")).toBeTruthy();
  });
});

describe("sound", () => {
  it("no audio is made until someone turns it on", () => {
    const made = vi.fn();
    vi.stubGlobal("AudioContext", class { constructor() { made(); } });
    render(<Gridcom><Button>Press</Button><PickList label="Things" items={items} /><Alert open onClose={() => {}} title="Rain">Soon</Alert></Gridcom>);
    fireEvent.click(screen.getByRole("button", { name: "Press" }));
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "ArrowDown" });
    expect(made).not.toHaveBeenCalled();
  });
});
