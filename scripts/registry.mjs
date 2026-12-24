// Writes registry.json: the library as items for `npx shadcn add`, one for each component and one with everything.
// Each item has every file it needs, so it installs from a link with nothing set up first; files that are there
// already and the same are skipped.
//   node scripts/registry.mjs [--check]
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { pages } from "../site/src/pages.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const folder = "packages/gridcom-ui/src/";
const src = root + folder;
const files = readdirSync(src);
const fonts = JSON.parse(readFileSync(`${root}packages/gridcom-ui/package.json`, "utf8")).dependencies;
const nameOf = (file) => file.replace(/\.tsx?$/, "");
const read = (file) => readFileSync(src + file, "utf8");
const inside = (file) => [...read(file).matchAll(/(?:from|import) "\.\/([\w-]+)"/g)].map((m) => files.find((f) => nameOf(f) === m[1]));

function needs(file, found = new Set()) {
  if (!found.has(file)) {
    found.add(file);
    for (const other of inside(file)) needs(other, found);
  }
  return found;
}

// Everything needs the theme and the stylesheet.
const always = [...needs("gridcom.tsx"), "styles.css", "fonts.css"];
const item = (name, title, description, wanted, use) => ({
  name,
  type: "registry:component",
  title,
  description,
  dependencies: Object.entries(fonts).map(([n, v]) => `${n}@${v}`),
  files: [...new Set([...wanted, ...always])].map((file) => ({
    path: folder + file,
    type: file.endsWith(".css") ? "registry:file" : file.endsWith(".tsx") ? "registry:component" : "registry:lib",
    target: `@components/gridcom/${file}`,
  })),
  docs: `Import components/gridcom/styles.css once (with Tailwind 4: @import it in your main stylesheet, after tailwindcss, with layer(components)), and components/gridcom/fonts.css for the fonts. Put one <Gridcom> from components/gridcom/gridcom round everything. ${use}`,
});

const components = files.filter((f) => f.endsWith(".tsx") && f !== "gridcom.tsx");
const about = (name) => pages.find((p) => p.file === name || p.also?.includes(name))?.summary ?? /\/\*\* (.*?) \*\/\nexport function/.exec(read(`${name}.tsx`))?.[1];
const title = (name) => name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "gridcom",
  homepage: "https://github.com/mutatedplague/gridcom-ui",
  items: [
    item("all", "Gridcom UI", "Every component of Gridcom UI.", [...needs("index.ts")], 'Then import from components/gridcom, where the docs say "gridcom-ui".'),
    ...components.map((f) => {
      const name = nameOf(f);
      const summary = about(name);
      if (!summary) throw new Error(`registry: ${f} has no description`);
      return item(name, title(name), summary, [...needs(f)], `Then import from components/gridcom/${name}.`);
    }),
  ],
};
const text = `${JSON.stringify(registry, null, 2)}\n`;
const path = `${root}registry.json`;
if (process.argv.includes("--check")) {
  if (!existsSync(path) || readFileSync(path, "utf8") !== text) {
    console.error("registry.json is out of date, run npm run docs");
    process.exit(1);
  }
} else {
  writeFileSync(path, text);
  console.log(`registry: ${registry.items.length} items`);
}
