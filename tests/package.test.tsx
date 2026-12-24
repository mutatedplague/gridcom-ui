// @vitest-environment node
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import * as library from "gridcom-ui";
import type { ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url).pathname;
const docs = `${root}packages/gridcom-ui/docs/`;
const examples = import.meta.glob<{ default: ComponentType }>("../examples/*.tsx", { eager: true });

describe("on a server, without a window", () => {
  for (const [path, { default: Example }] of Object.entries(examples)) {
    it(`${path.split("/").at(-1)} renders`, () => {
      expect(typeof window).toBe("undefined");
      expect(renderToString(<library.Gridcom><Example /></library.Gridcom>)).toContain("gc-");
    });
  }
});

it("a server never writes a false reading", () => {
  const { Gridcom, Meter, Ticker } = library;
  const page = renderToString(<Gridcom><Ticker value="3.4 m" /><Meter label="Battery" percent={88} /></Gridcom>);
  expect(page).toContain("3.4 m");
  expect(page).toContain("88%");
});

describe("the docs", () => {
  it("are up to date with the code", () => {
    execFileSync("node", ["scripts/docs.mjs", "--check"], { cwd: root });
    execFileSync("node", ["scripts/registry.mjs", "--check"], { cwd: root });
  });
  it("speak of everything the package exports", () => {
    const all = readdirSync(docs).map((f) => readFileSync(docs + f, "utf8")).join("\n");
    for (const name of Object.keys(library).filter((n) => n !== "toneOf" && n !== "themes")) expect(all, name).toMatch(new RegExp(`\\b${name}\\b`));
  });
  it("have an example, the props and the mistakes on every page", () => {
    for (const file of readdirSync(docs).filter((f) => f !== "start.md")) {
      const text = readFileSync(docs + file, "utf8");
      for (const part of ["## Example\n\n<!-- example: ", "<!-- props: ", "## Mistakes to avoid\n\n- **"]) expect(text, `${file}: ${part}`).toContain(part);
    }
  });
});

describe("the look", () => {
  it("has no coloured bar down the left side, no glow and no see-through fades", () => {
    const css = readdirSync(`${root}packages/gridcom-ui/src`).filter((f) => f.endsWith(".css")).map((f) => readFileSync(`${root}packages/gridcom-ui/src/${f}`, "utf8")).join("\n");
    expect(css).not.toMatch(/border-left|border-inline-start: [2-9]|backdrop-filter|filter:|text-shadow|opacity:|box-shadow: (?!(?:inset )?0 0 0 )/);
  });
});
