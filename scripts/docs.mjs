// Keeps the docs true. In packages/*/docs/*.md, what is between two markers comes from the code:
//
//   <!-- example: frame -->      the whole of examples/frame.tsx
//   <!-- props: frame FrameProps -->   the interfaces of that name in src/frame.tsx, with their comments
//
// It also writes llms.txt and llms-full.txt, and copies everything to the site without the markers.
//   node scripts/docs.mjs          brings them up to date
//   node scripts/docs.mjs --check  only says what is out of date
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { groups, pages } from "../site/src/pages.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const pkg = `${root}packages/gridcom-ui/`;
const site = `${root}site/public/`;
const check = process.argv.includes("--check");
const stale = [];

function save(path, text) {
  if (existsSync(path) && readFileSync(path, "utf8") === text) return;
  if (check) stale.push(path.slice(root.length));
  else writeFileSync(path, text);
}

/** An exported interface or type as it is in the source, comments and all. */
function declaration(file, name) {
  const path = [`${pkg}src/${file}.tsx`, `${pkg}src/${file}.ts`].find(existsSync);
  if (!path) throw new Error(`docs: there is no src/${file}`);
  const found = new RegExp(`^((?:/\\*\\*(?:(?!\\*/)[\\s\\S])*\\*/\\n)?)export ((?:interface ${name}\\b[\\s\\S]*?^}|type ${name}\\b[^\\n]*;))`, "m").exec(readFileSync(path, "utf8"));
  if (!found) throw new Error(`docs: src/${file} has no exported ${name}`);
  return found[1] + found[2];
}

const fill = {
  example: ([name]) => `\`\`\`tsx\n${readFileSync(`${root}examples/${name}.tsx`, "utf8").trim()}\n\`\`\``,
  props: ([file, ...names]) => `\`\`\`ts\n${names.map((n) => declaration(file, n)).join("\n\n")}\n\`\`\``,
};
const MARKED = /<!-- (example|props): ([^>]*?) -->\n[\s\S]*?<!-- end -->/g;
const filled = (text) => text.replace(MARKED, (_, kind, args) => `<!-- ${kind}: ${args} -->\n${fill[kind](args.split(" "))}\n<!-- end -->`);
const plain = (text) => text.replace(/<!-- (?:(?:example|props): [^>]*?|end) -->\n?/g, "");

const docs = {};
for (const file of readdirSync(`${pkg}docs`).filter((f) => f.endsWith(".md"))) {
  const text = filled(readFileSync(`${pkg}docs/${file}`, "utf8"));
  save(`${pkg}docs/${file}`, text);
  docs[file.slice(0, -3)] = plain(text);
}
const missing = pages.filter((p) => !docs[p.file]).map((p) => p.file);
const unlisted = Object.keys(docs).filter((d) => d !== "start" && !pages.some((p) => p.file === d));
if (missing.length || unlisted.length) throw new Error(`docs: no page for ${missing.join(", ") || "-"}; not in site/src/pages.ts: ${unlisted.join(", ") || "-"}`);

const rules = readFileSync(`${pkg}AGENTS.md`, "utf8");
const top = `# Gridcom UI

> React components for sci-fi interfaces: panels with cut corners that grow to full screen, a globe, a timeline, rings, meters, traces, and sounds made in code. For dashboards, wall displays, control rooms and game menus. React 19, one stylesheet, no Tailwind or Next.js needed.
`;
const llms = `${top}
Read "Start" first: it has the setup, how a screen is put together, and a whole small app. Then read the page of each component you use. Every page has the props as they are in the source, a complete example, and the mistakes to avoid. Everything in one file: [llms-full.txt](./llms-full.txt).

## Start

- [Start](./docs/start.md): install, the one stylesheet, a whole screen, colours, Next.js, Tailwind, big screens
- [Rules for agents](./AGENTS.md): the short list of what to do and what not to do
${groups.map((g) => `\n## ${g}\n\n${pages.filter((p) => p.group === g).map((p) => `- [${p.title}](./docs/${p.file}.md): ${p.summary}`).join("\n")}\n`).join("")}`;
// One file to paste into a chat: one title, and every page one level down.
const lower = (text) => text.split("```").map((part, i) => (i % 2 ? part : part.replace(/^#/gm, "##"))).join("```");
const linked = (text) => text.replace(/\]\(\.\/([\w-]+)\.md(#[\w-]+)?\)/g, "]");
const full = `${top}\n${[rules, docs.start, ...groups.flatMap((g) => pages.filter((p) => p.group === g).map((p) => docs[p.file]))].map((t) => linked(lower(t.trim()))).join("\n\n")}\n`;
save(`${pkg}llms.txt`, llms);
save(`${pkg}llms-full.txt`, full);

if (check) {
  if (stale.length) {
    console.error(`Out of date, run npm run docs:\n  ${stale.join("\n  ")}`);
    process.exit(1);
  }
} else {
  rmSync(`${site}docs`, { recursive: true, force: true });
  mkdirSync(`${site}docs`, { recursive: true });
  for (const [name, text] of Object.entries(docs)) writeFileSync(`${site}docs/${name}.md`, text);
  writeFileSync(`${site}llms.txt`, llms);
  writeFileSync(`${site}llms-full.txt`, full);
  writeFileSync(`${site}AGENTS.md`, rules);
  console.log(`docs: ${Object.keys(docs).length} pages, llms-full.txt ${(full.length / 1024).toFixed(0)} KB`);
}
