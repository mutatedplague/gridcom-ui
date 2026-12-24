import { expect, type Page, test } from "@playwright/test";

let problems: string[] = [];
test.beforeEach(({ page }) => {
  problems = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
});
test.afterEach(() => expect(problems).toEqual([]));

/** The observatory, with its start-up skipped. */
async function observatory(page: Page) {
  await page.goto("/observatory.html");
  await expect(page.locator(".gc-boot")).toBeVisible();
  await page.keyboard.press("Shift");
  await expect(page.locator(".gc-home")).toHaveCount(6);
}
const title = (page: Page, name: string) => page.locator(".gc-board").getByRole("button", { name, exact: true });
const layers = (page: Page) => page.locator(".gc-layer");
/** Nothing is moving, and nothing of a move is left behind. (Behind a panel that is up the board stays a little back, unseen.) */
const still = (page: Page) =>
  expect
    .poll(
      () =>
        page.evaluate(() => {
          const all = [...document.querySelectorAll<HTMLElement>(".gc-layer")];
          if (!all.length) all.push(document.querySelector<HTMLElement>(".gc-board")!);
          return all.map((e) => e.style.transform + e.style.clipPath).join("") + [...document.querySelectorAll(".gc-light > [points], .gc-light > [d]")].length;
        }),
      { timeout: 15_000 },
    )
    .toBe("0");

test("a panel opens to the whole board and goes back into its place", async ({ page }) => {
  await observatory(page);
  await title(page, "Tonight").click();
  await still(page);
  const [stage, layer] = await Promise.all([page.locator(".gc-stage").boundingBox(), layers(page).boundingBox()]);
  expect(layer).toEqual(stage);
  await expect(page.getByRole("listbox", { name: "Targets" })).toBeFocused();
  await expect(page.locator(".gc-board")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(layers(page)).toHaveCount(0, { timeout: 15_000 });
  await still(page);
  await expect(title(page, "Tonight")).toBeFocused();
});

test("the arrow keys go to the panel beside it, and round", async ({ page }) => {
  await observatory(page);
  await title(page, "Data link").click();
  await still(page);
  await page.keyboard.press("ArrowRight");
  await expect(layers(page)).toHaveCount(1, { timeout: 15_000 });
  await expect(page.getByRole("group", { name: "Computers" })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await still(page);
  await expect(layers(page)).toHaveCount(1, { timeout: 15_000 });
  await expect(page.getByRole("group", { name: "Tonight" })).toBeVisible();
});

test("it can be pressed as fast as anyone likes", async ({ page }) => {
  await observatory(page);
  const keys = ["ArrowRight", "ArrowRight", "Escape", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowLeft", "Escape", "ArrowRight"];
  for (let round = 0; round < 4; round++) {
    await title(page, "Storage").evaluate((b: HTMLElement) => b.click());
    for (const key of keys) {
      await page.keyboard.press(key);
      await page.waitForTimeout(round * 45);
    }
    await page.keyboard.press("Escape");
  }
  await expect(layers(page)).toHaveCount(0, { timeout: 15_000 });
  await still(page);
  await expect(page.locator(".gc-board")).toBeVisible();
  // and it still works
  await title(page, "Sky").click();
  await expect(page.getByRole("group", { name: "Sky" })).toBeVisible();
  await still(page);
  await expect(layers(page)).toHaveCount(1);
});

test("Escape closes the alert, and not the panel behind it as well", async ({ page }) => {
  await observatory(page);
  await title(page, "Instruments").click();
  await page.getByRole("button", { name: "Reset the motor" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Instruments" })).toBeVisible();
});

test("the start-up plays through by itself", async ({ page }) => {
  await page.goto("/observatory.html");
  await expect(page.getByText("Good evening. The sky is clear.")).toBeVisible({ timeout: 12_000 });
  await expect(page.locator(".gc-home")).toHaveCount(6, { timeout: 12_000 });
});

test.describe("with less motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("everything is at its end at once", async ({ page }) => {
    await page.goto("/observatory.html");
    await expect(page.locator(".gc-home")).toHaveCount(6);
    await title(page, "Instruments").click();
    const now = await page.evaluate(() => {
      const [stage, layer] = [".gc-stage", ".gc-layer"].map((s) => document.querySelector(s)!.getBoundingClientRect().toJSON());
      return { stage, layer, moving: document.getAnimations().filter((a) => a.playState === "running").length };
    });
    expect(now.layer).toEqual(now.stage);
    expect(now.moving).toBe(0);
    await page.getByRole("button", { name: "Reset the motor" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("alert")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(layers(page)).toHaveCount(0);
  });
});

test("on a 4K screen that is not scaled, rows, corners and lines grow with the letters", async ({ page }) => {
  const sizes = () =>
    page.evaluate(() => {
      const letters = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
      const row = document.querySelector(".gc-layer .gc-row")!;
      const zoom = row.getBoundingClientRect().height / (row as HTMLElement).offsetHeight;
      return { letters, row: Math.round((row.getBoundingClientRect().height / zoom / letters) * 100) / 100, line: Number.parseFloat(getComputedStyle(document.querySelector(".gc-frame")!).paddingTop) };
    });
  await observatory(page);
  await title(page, "Tonight").click();
  await still(page);
  expect(await sizes()).toMatchObject({ letters: 16, row: 2.75, line: 1 });
  await page.setViewportSize({ width: 3840, height: 2160 });
  const large = await sizes();
  expect(large.letters).toBeGreaterThan(32);
  expect(large.row).toBeCloseTo(2.75, 1);
  expect(large.line).toBe(2);
});
