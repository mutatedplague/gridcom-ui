// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Globe } from "../packages/gridcom-ui/src/globe";
import { Readout } from "../packages/gridcom-ui/src/readout";
import { Timeline } from "../packages/gridcom-ui/src/timeline";

// No window, no document, no canvas: as in a server that renders React.
describe("on a server", () => {
  it("there is no browser", () => expect(typeof window).toBe("undefined"));
  it("Globe comes with its places in words", () => {
    const html = renderToString(<Globe label="Stations" places={[{ id: "a", label: "Porto", lat: 41.1, lon: -8.6 }]} point="a" onPick={() => {}} />);
    expect(html).toContain("Porto, 41.1° N 8.6° W");
  });
  it("Timeline comes with its items, and without times that would differ in the browser", () => {
    const html = renderToString(<Timeline label="Today" items={[{ id: "a", title: "Handover", at: 0 }, { id: "b", title: "Shift", at: 0, until: 3600_000 }]} defaultPick="a" />);
    expect(html).toContain("Handover");
    expect(html).not.toMatch(/\d:\d\d/);
    expect(renderToString(<Timeline label="Rolling" items={[{ id: "a", title: "Handover", at: 0 }]} behind={1} ahead={2} />)).toContain("Handover");
  });
  it("Readout comes whole", () => {
    expect(renderToString(<Readout label="Power" values={[{ label: "Feed", value: "9.84", unit: "kV" }]} />)).toContain("kV");
  });
});
