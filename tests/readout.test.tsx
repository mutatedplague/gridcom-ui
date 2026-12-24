// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Readout, type ReadoutValue } from "../packages/gridcom-ui/src/readout";

const values: ReadoutValue[] = [
  { label: "Feed", value: "9.84", unit: "kV" },
  { label: "Load", value: 71, unit: "%" },
  { label: "Errors", value: 3, tone: "warn" },
  { label: "Spare", value: null },
];
const change = (label: string, value: string) => values.map((v) => (v.label === label ? { ...v, value } : v));
const fresh = (c: HTMLElement) => [...c.querySelectorAll(".gc-read-fresh")];

afterEach(cleanup);

describe("<Readout>", () => {
  it("is a list of terms and values with a name", () => {
    render(<Readout label="Power" values={values} />);
    expect(screen.getByRole("group", { name: "Power" })).toBeTruthy();
    expect(screen.getAllByRole("term").map((t) => t.textContent)).toEqual(["Feed", "Load", "Errors", "Spare"]);
    expect(screen.getByRole("img", { name: "9.84" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Needs attention" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "–" })).toBeTruthy();
  });
  it("marks only the value that changed, and which way it went", () => {
    const { container, rerender } = render(<Readout label="Power" values={values} />);
    expect(fresh(container)).toHaveLength(0);
    rerender(<Readout label="Power" values={change("Feed", "10.1")} />);
    expect(fresh(container).map((f) => [f.parentElement!.querySelector("dt")!.textContent, f.getAttribute("data-way")])).toEqual([["Feed", "up"]]);
    rerender(<Readout label="Power" values={change("Feed", "9.2")} />);
    expect(fresh(container)[0].getAttribute("data-way")).toBe("down");
  });
  it("does not start anew when the same values are given again", () => {
    const { container, rerender } = render(<Readout label="Power" values={values} />);
    rerender(<Readout label="Power" values={change("Load", "68")} />);
    const line = fresh(container)[0];
    rerender(<Readout label="Power" values={change("Load", "68")} />);
    expect(fresh(container)[0]).toBe(line);
  });
  it("keeps every value for a screen reader when it fills a panel", () => {
    const { container } = render(<Readout label="Power" values={values} height="fill" />);
    expect(container.querySelector(".gc-read")!.hasAttribute("data-fill")).toBe(true);
    expect(screen.getAllByRole("term")).toHaveLength(4);
  });
  it("gives its sizes in rem, so they grow with the page", () => {
    const { container } = render(<Readout label="Power" values={values} cell={92} />);
    expect((container.querySelector(".gc-read") as HTMLElement).style.getPropertyValue("--gc-cell")).toBe("5.75rem");
  });
});
