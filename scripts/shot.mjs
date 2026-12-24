// Pictures of a page, for looking at it while working: node scripts/shot.mjs <url> <out-prefix> [steps]
// Steps, separated by spaces: wait:800  click:<text>  key:Escape  size:390x844  shot:name  reduce
import { chromium, firefox, webkit } from "@playwright/test";

const [url, out, ...steps] = process.argv.slice(2);
const kinds = (process.env.BROWSERS ?? "chromium").split(",");
await Promise.all(
  kinds.map(async (kind) => {
    const browser = await { chromium, firefox, webkit }[kind].launch();
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, reducedMotion: steps.includes("reduce") ? "reduce" : "no-preference" });
    page.on("pageerror", (e) => console.log(kind, "page error:", e.message));
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(kind, m.type(), m.text()));
    await page.goto(url);
    for (const step of steps) {
      const [what, ...rest] = step.split(":");
      const arg = rest.join(":").replaceAll("_", " ");
      if (what === "wait") await page.waitForTimeout(Number(arg));
      if (what === "click") await page.getByText(arg, { exact: true }).first().click();
      if (what === "button") await page.getByRole("button", { name: arg, exact: true }).first().click();
      if (what === "key") await page.keyboard.press(arg);
      if (what === "size") await page.setViewportSize({ width: Number(arg.split("x")[0]), height: Number(arg.split("x")[1]) });
      if (what === "shot") await page.screenshot({ path: `${out}-${kind}-${arg}.png` });
      if (what === "full") await page.screenshot({ path: `${out}-${kind}-${arg}.png`, fullPage: true });
    }
    await browser.close();
  }),
);
