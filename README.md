# Gridcom UI

React components for sci-fi interfaces: panels with cut corners that grow to full screen, a globe, a timeline, rings, meters, traces, and sounds made in code.

![A full screen made with Gridcom UI: a turning globe with cable routes between stations, small readouts on both sides, two charts, and a timeline of the day along the bottom.](./.github/boardroom.png)

**[See the demo](https://mutatedplague.github.io/gridcom-ui/)**, or [every component by itself](https://mutatedplague.github.io/gridcom-ui/components.html).

**What it is and how to use it: [the package's README](./packages/gridcom-ui/README.md).** This page is about working on it. It is not on npm yet.

Heavily influenced by [eDEX-UI](https://github.com/GitSquared/edex-ui): see the package's README.

```bash
npm install
npm run dev      # http://localhost:5199
```

| Page | Shows |
|---|---|
| `/` | a control room, everything together |
| `/observatory.html` | another screen, with a start-up sequence |
| `/components.html` | every component by itself |

| Command | Does |
|---|---|
| `npm run build` | the package, the docs, the registry and the site |
| `npm run types` | type checks, the code in the docs included |
| `npm test` | tests that need no browser |
| `npm run test:browsers` | tests in Chrome, Firefox and Safari's engine (`npx playwright install` first) |
| `npm run check` | all of it |

## Where things are

- `packages/gridcom-ui/src`: the library. One component in a file, one stylesheet.
- `packages/gridcom-ui/docs`: the docs. The props and the examples in them come from the code: `npm run docs`.
- `examples`: one file for each component. The docs, the site and the tests all use them.
- `site`: the demo. Every push to `main` puts it on [mutatedplague.github.io/gridcom-ui](https://mutatedplague.github.io/gridcom-ui/).
- `registry.json`: the same components for `npx shadcn add`, for those who want the source in their own project.

MIT
