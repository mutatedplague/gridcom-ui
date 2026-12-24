// Type-checks every tsx and ts block in the docs that is a program of its own (it has an import). The big examples are
// files in examples/, which the site's own type check covers.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const docs = `${root}packages/gridcom-ui/docs/`;
const out = `${root}site/.tmp/`;
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const files = [];
for (const file of readdirSync(docs)) {
  const text = readFileSync(docs + file, "utf8").replace(/<!-- (?:example|props): [\s\S]*?<!-- end -->/g, "");
  for (const [, kind, code] of text.matchAll(/```(tsx?)\n([\s\S]*?)```/g)) {
    if (!/^import /m.test(code)) throw new Error(`docs/${file}: a ${kind} block without an import cannot be checked, and cannot be copied`);
    files.push(`${file.replace(".md", "")}-${files.length + 1}.${kind}`);
    writeFileSync(out + files.at(-1), code);
  }
}
writeFileSync(`${out}tsconfig.json`, JSON.stringify({ extends: "../tsconfig.json", files, include: [] }));
try {
  execFileSync(`${root}node_modules/.bin/tsc`, ["-p", out], { stdio: "inherit" });
} catch {
  process.exit(1);
}
rmSync(out, { recursive: true, force: true });
console.log(`${files.length} blocks in the docs pass their type check`);
