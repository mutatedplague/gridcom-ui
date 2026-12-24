# Working on Gridcom UI

This is for changing the library. To build something with it, read `packages/gridcom-ui/AGENTS.md`.

- `npm run check` must pass. It builds, checks types, and runs the tests in three browsers.
- After changing a prop, its comment, an example or a file in `docs/`: `npm run docs`. What is between `<!-- example -->` or `<!-- props -->` and `<!-- end -->` is written by it, so do not edit that by hand. Also written by it: `llms.txt`, `llms-full.txt`, `registry.json`, `site/public`.
- A new component needs: `src/<name>.tsx`, a line in `src/index.ts`, its styles in `src/styles.css`, `examples/<name>.tsx`, `docs/<name>.md`, and a line in `site/src/pages.ts`.
- Sources import each other as `"./frame"`, without an extension, so that they also work when copied into a project by shadcn. No path aliases, no new dependency without a strong reason.
- Classes start with `gc-`, variables with `--gc-`. Colours come from the theme and are never written out in a component.

## The look

Thin lines, one light colour on near-black, and calm. Colour only says something: amber is look at this, red is down.

- One move per press, on one curve, that starts and ends exactly where things belong, and that can be interrupted at any moment.
- Everything solid. No fades, shimmer, glow, blur or gradients, and nothing that shows through something else.
- No coloured bar down the left side of a row, a card or a quote.
- A sound is short, dry, high, and exactly in step with what moves. No audio files.
- With reduced motion everything is at its end at once.

## Do not copy

eDEX-UI is GPL-3.0: take no code, sounds, fonts or pictures from it. No names, logos or pictures from films.
