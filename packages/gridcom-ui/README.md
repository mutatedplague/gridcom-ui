# Gridcom UI

React components for sci-fi interfaces: panels with cut corners that grow to full screen, a globe, a timeline, rings, meters, traces, and sounds made in code. For dashboards, wall displays, control rooms and game menus.

![A full screen made with Gridcom UI: a turning globe with cable routes between stations, small readouts on both sides, two charts, and a timeline of the day along the bottom.](https://raw.githubusercontent.com/mutatedplague/gridcom-ui/main/.github/boardroom.png)

**[See the demo](https://mutatedplague.github.io/gridcom-ui/)**, or [every component by itself](https://mutatedplague.github.io/gridcom-ui/components.html).

White light on black, thin lines, one calm move at a time. Colour is kept for what it means.

It is not on npm yet. Until it is, make the package from the repository, in the folder above your project:

```bash
git clone https://github.com/mutatedplague/gridcom-ui
cd gridcom-ui
npm install
npm run build -w gridcom-ui
npm pack -w gridcom-ui
```

That makes `gridcom-ui-0.1.0.tgz`. Install it in your project:

```bash
npm install ../gridcom-ui/gridcom-ui-0.1.0.tgz
```

```tsx
import "gridcom-ui/styles.css";
import "gridcom-ui/fonts.css";
import { Board, BoardPanel, Gridcom, Meter, Trace } from "gridcom-ui";

export default function App() {
  return (
    <Gridcom>
      <Board>
        <BoardPanel id="tank" title="Tank" span={4}><Meter label="Level" percent={62} /></BoardPanel>
        <BoardPanel id="flow" title="Flow" span={8}><Trace label="Last hour" points={[31, 34, 40, 38, 45, 52]} height="fill" /></BoardPanel>
      </Board>
    </Gridcom>
  );
}
```

React 19 and one stylesheet. No Tailwind, no Next.js, no audio files, nothing drawn with a chart library.

- **Themes:** white, gold and blue, or one of your own from a single colour.
- **Sound:** one short, dry sound for each kind of event, in step with the motion. Off until someone turns it on.
- **Less motion:** everything stands still for those who ask their system for it.
- **Works in** current Chrome, Safari and Firefox, with the keyboard, and on a phone.

## Build with an AI

The docs are written for people and for AI tools, and they come with the package, so they always fit the version you have. Tell your agent:

> Build the interface with gridcom-ui. First read node_modules/gridcom-ui/AGENTS.md, then the page in node_modules/gridcom-ui/docs/ of each component you use.

For a chat without your files, give it https://mutatedplague.github.io/gridcom-ui/llms-full.txt, or paste what is in it.

## Docs

Start with [docs/start.md](./docs/start.md). Every component has a page in [docs/](./docs) with its props, a complete example, and the mistakes to avoid.

## Thanks

Heavily influenced by [eDEX-UI](https://github.com/GitSquared/edex-ui) by GitSquared, which is now archived. Gridcom UI is written from scratch and has none of its code, sounds, fonts or pictures.

MIT. The fonts, Saira Semi Condensed and IBM Plex Mono, come from Fontsource under the SIL Open Font License. The land on the globe is public domain data from Natural Earth.
