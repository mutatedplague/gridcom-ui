import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const src = new URL("./packages/gridcom-ui/src/", import.meta.url).pathname;

export default defineConfig({
  plugins: [react()],
  resolve: { alias: [{ find: /^gridcom-ui$/, replacement: `${src}index.ts` }, { find: /^gridcom-ui\/(.*\.css)$/, replacement: `${src}$1` }] },
  test: { include: ["tests/*.test.{ts,tsx}"], environment: "happy-dom", css: false, testTimeout: 20_000 },
});
