import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const here = (path: string) => new URL(path, import.meta.url).pathname;

export default defineConfig(({ command }) => ({
  base: "./",
  plugins: [react()],
  // While working on it, the site runs on the library's sources; the built site uses the built package, as others will.
  resolve: { alias: command === "serve" ? [{ find: /^gridcom-ui$/, replacement: here("../packages/gridcom-ui/src/index.ts") }, { find: /^gridcom-ui\/(.*\.css)$/, replacement: here("../packages/gridcom-ui/src/$1") }] : [] },
  build: { rollupOptions: { input: [here("index.html"), here("observatory.html"), here("components.html")] } },
  server: { port: 5199, fs: { allow: [here("..")] } },
  preview: { port: 5198 },
}));
