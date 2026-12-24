import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Spring } from "../packages/gridcom-ui/src/spring";
import { createTheme, themes, themeVars } from "../packages/gridcom-ui/src/themes";
import { countable } from "../packages/gridcom-ui/src/ticker";
import { toneOf } from "../packages/gridcom-ui/src/tone";
import { ceiling } from "../packages/gridcom-ui/src/trace";

describe("Spring", () => {
  it("lands on its goal without going past it", () => {
    const s = new Spring(0, 500);
    s.goal = 100;
    let most = 0;
    for (let t = 0; t < 1200; t += 16) {
      s.step(16);
      most = Math.max(most, s.value);
    }
    expect(s.done(0.1)).toBe(true);
    expect(most).toBeLessThanOrEqual(100);
  });
  it("is in the same place however often it is drawn", () => {
    const [often, once] = [new Spring(0, 500), new Spring(0, 500)];
    often.goal = once.goal = 100;
    for (let i = 0; i < 30; i++) often.step(10);
    once.step(300);
    expect(often.value).toBeCloseTo(once.value, 6);
  });
  it("keeps its speed when it is sent somewhere else", () => {
    const s = new Spring(0, 500);
    s.goal = 100;
    s.step(100);
    const [at, speed] = [s.value, s.velocity];
    s.goal = 0;
    s.step(0.01);
    expect(s.value).toBeCloseTo(at, 1);
    expect(s.velocity).toBeCloseTo(speed, 2);
  });
});

describe("themes", () => {
  it("white is what the stylesheet has without a theme", () => {
    const css = readFileSync("packages/gridcom-ui/src/styles.css", "utf8");
    for (const [name, colour] of Object.entries(themeVars(themes.white))) expect(css).toContain(`${name}: ${colour};`);
  });
  it("makes a whole theme from one colour, and takes what it is given", () => {
    const theme = createTheme({ light: "#7dffb0", warn: "#00aaff" });
    expect(Object.keys(theme).sort()).toEqual(Object.keys(themes.white).sort());
    for (const colour of Object.values(theme)) expect(colour).toMatch(/^#[0-9a-f]{6}$/);
    expect(theme.warn).toBe("#00aaff");
  });
  it("says what is wrong with a colour it cannot use", () => {
    expect(() => createTheme({ light: "green" })).toThrow(/#rrggbb/);
  });
  it("can be read: every theme has enough contrast for its text", () => {
    const lum = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
    const contrast = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    for (const [name, t] of Object.entries({ ...themes, made: createTheme({ light: "#7dffb0" }) })) {
      for (const on of ["text", "quiet", "light", "warn", "down"] as const) expect(contrast(t[on], t.card), `${name} ${on}`).toBeGreaterThan(4.5);
      expect(contrast(t.onLight, t.light), `${name} onLight`).toBeGreaterThan(4.5);
    }
  });
});

describe("numbers", () => {
  it("counts only between readouts that say the same thing", () => {
    expect(countable("76%", "80%")).toBeTruthy();
    expect(countable("8,617 users", "9,001 users")).toBeTruthy();
    expect(countable("980 KB", "1.2 MB")).toBeNull();
    expect(countable("76%", "76%")).toBeNull();
    expect(countable("76%", "–")).toBeNull();
  });
  it("puts a round number at the top of a scale", () => {
    expect([0, 0.3, 7, 12, 23, 96, 101].map(ceiling)).toEqual([1, 0.5, 10, 20, 25, 100, 200]);
  });
  it("turns amber, then red", () => {
    expect([10, 75, 90].map((n) => toneOf(n))).toEqual(["ok", "warn", "down"]);
    expect(toneOf(50, 40, 45)).toBe("down");
  });
});
