// Builds packages/gridcom-ui/dist: one plain JavaScript file and one type file per source file, and the styles.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const pkg = `${root}packages/gridcom-ui/`;
const dist = `${pkg}dist/`;
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
try {
  execFileSync(`${root}node_modules/.bin/tsc`, ["-p", pkg, "--noEmit", "false", "--rootDir", `${pkg}src`, "--declaration", "--outDir", dist], { stdio: "inherit" });
} catch {
  process.exit(1); // tsc has said why
}
// The sources import "./frame"; plain JavaScript modules need the whole file name.
for (const file of readdirSync(dist)) {
  const text = readFileSync(dist + file, "utf8");
  writeFileSync(dist + file, text.replace(/(from |import\()"(\.\/[\w-]+)"/g, '$1"$2.js"'));
}
for (const file of ["styles.css", "fonts.css"]) cpSync(`${pkg}src/${file}`, dist + file);
