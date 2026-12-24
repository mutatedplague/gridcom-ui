import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

let problems: string[] = [];
test.beforeEach(({ page }) => {
  problems = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
});
test.afterEach(() => expect(problems).toEqual([]));

for (const [name, path, ready] of [["control room", "/index.html", ".gc-globe"], ["observatory", "/observatory.html", ".gc-home"], ["gallery", "/components.html", "#theme"]] as const) {
  for (const [size, width, height] of [["desktop", 1400, 860], ["tablet", 900, 1100], ["phone", 390, 844]] as const) {
    test(`${name}: nothing sticks out on a ${size}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await page.keyboard.press("Shift"); // past the start-up, where there is one
      await expect(page.locator(ready).first()).toBeVisible({ timeout: 12_000 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }
}

test("from every page there is a way to the others, and to GitHub", async ({ page, request }) => {
  for (const path of ["/index.html", "/observatory.html", "/components.html"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: "GitHub" })).toBeVisible();
    const links = await page.locator("a").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    const own = links.filter((l) => l.startsWith("http://localhost"));
    expect(own.length).toBeGreaterThan(1);
    for (const link of new Set(own.map((l) => l.split("#")[0]))) expect((await request.get(link)).ok(), link).toBe(true);
  }
});

test("the docs are on the site as Markdown, and the registry as JSON", async ({ request }) => {
  const llms = await (await request.get("/llms.txt")).text();
  const links = [...llms.matchAll(/\]\(\.\/([^)]+)\)/g)].map((m) => m[1]);
  expect(links.length).toBeGreaterThan(20);
  for (const link of links) expect((await request.get(`/${link}`)).ok(), link).toBe(true);
  expect((await (await request.get("/r/board.json")).json()).files.length).toBeGreaterThan(5);
});

test("sound is off until it is turned on, and then follows what happens", async ({ page }) => {
  await page.addInitScript(() => {
    const heard: number[] = [];
    Object.assign(window, { heard });
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      heard.push(when ?? 0);
      return start.call(this, when);
    };
  });
  const heard = () => page.evaluate(() => (window as unknown as { heard: number[] }).heard.length);
  await page.goto("/components.html");
  const list = page.getByRole("listbox", { name: "Channels" });
  await list.focus();
  await page.keyboard.press("ArrowDown");
  expect(await heard()).toBe(0);
  const top = page.locator(".top");
  await expect(top.getByRole("slider")).toBeDisabled();
  await top.getByRole("button", { name: "Sound" }).click();
  await expect(top.getByRole("slider")).toBeEnabled();
  // A machine without a sound card never lets the page play; then there is nothing to hear.
  const can = await page.evaluate(async () => {
    const ctx = new AudioContext();
    await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 1500))]);
    return ctx.state === "running";
  });
  test.skip(!can, "this browser has nothing to play sound with");
  await expect.poll(heard).toBeGreaterThan(0);
  const before = await heard();
  await list.focus();
  await page.keyboard.press("ArrowDown");
  expect(await heard()).toBe(before + 1);
  await top.getByRole("button", { name: "Sound" }).click();
  await list.focus();
  await page.keyboard.press("ArrowDown");
  expect(await heard()).toBe(before + 1);
});

test("every sound is short, dry and high, and never too loud", async ({ page }) => {
  await page.route("**/sound.js", (route) => route.fulfill({ contentType: "text/javascript", body: readFileSync("packages/gridcom-ui/dist/sound.js", "utf8") }));
  await page.goto("/components.html");
  const sounds = await page.evaluate(async () => {
    const { renderSound } = await import(/* @vite-ignore */ `${location.origin}/sound.js`);
    const measure = async (play: (ctx: OfflineAudioContext) => void) => {
      const ctx = new OfflineAudioContext(1, 48_000 * 1.6, 48_000);
      play(ctx);
      const data = (await ctx.startRendering()).getChannelData(0);
      const peak = data.reduce((most, v) => Math.max(most, Math.abs(v)), 0);
      let last = data.length - 1;
      while (last > 0 && Math.abs(data[last]) < peak / 1000) last--;
      return { peak, ms: last / 48 };
    };
    const kinds = ["appear", "pick", "open", "close", "alert"];
    const one = Object.fromEntries(await Promise.all(kinds.map(async (kind) => [kind, await measure((ctx) => renderSound(ctx, ctx.destination, kind, 0))])));
    return { one, all: await measure((ctx) => kinds.forEach((kind) => renderSound(ctx, ctx.destination, kind, 0))) };
  });
  for (const [kind, { peak, ms }] of Object.entries(sounds.one as Record<string, { peak: number; ms: number }>)) {
    expect(peak, kind).toBeGreaterThan(0.05);
    expect(peak, kind).toBeLessThan(0.3);
    expect(ms, kind).toBeLessThan(500);
  }
  expect(sounds.all.peak).toBeLessThan(0.6);
});
