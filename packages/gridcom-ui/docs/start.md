# Start

Gridcom UI is a set of React components for sci-fi interfaces: dashboards, wall displays, control rooms, game menus.

## Set up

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

It needs React 19. It does not need Tailwind, Next.js or a plugin for your bundler.

Import the stylesheet once, anywhere in the app. Without it nothing has a shape or a colour. The fonts are optional; import them too for the intended look.

```ts
import "gridcom-ui/styles.css";
import "gridcom-ui/fonts.css";
```

Put `body { margin: 0; background: #050608; }` in the page, so nothing flashes white before React starts.

## A whole screen

This is a complete app. Copy it, then change the readings.

```tsx
import "gridcom-ui/styles.css";
import "gridcom-ui/fonts.css";
import { Bar, Board, BoardPanel, Clock, Facts, Gridcom, type Item, List, Mark, Meter, PickList, Rings, SoundControl, Split, Trace } from "gridcom-ui";
import { useState } from "react";

const pumps: Item[] = [
  { id: "p1", title: "Pump 1", value: "2,140 l/min", tone: "ok" },
  { id: "p2", title: "Pump 2", sub: "running hot", value: "1,960 l/min", tone: "warn" },
  { id: "p3", title: "Pump 3", value: "stopped", tone: "down" },
];

export default function App() {
  const [pump, setPump] = useState("p2");
  const picked = pumps.find((p) => p.id === pump);
  return (
    <Gridcom>
      <Bar>
        <Clock />
        <div style={{ flexGrow: 1 }}>
          <h1>North waterworks</h1>
          <span><Mark tone="down" label="" /> Pump 3 has stopped</span>
        </div>
        <SoundControl />
      </Bar>
      <Board rows="3fr 2fr">
        <BoardPanel
          id="pumps"
          title="Pumps"
          span={7}
          tone="down"
          detail={
            <Split>
              <PickList label="Pumps" items={pumps} pick={pump} onPick={setPump} />
              <Facts columns={2} facts={[{ label: "Pump", value: picked?.title }, { label: "Flow", value: picked?.value, tone: picked?.tone }]} />
            </Split>
          }
        >
          <List items={pumps} />
        </BoardPanel>
        <BoardPanel id="tank" title="Tank" span={5}>
          <Meter label="Level" percent={62} sub="310 of 500 m³" />
        </BoardPanel>
        <BoardPanel id="flow" title="Flow" span={8}>
          <Trace label="Last hour" points={[31, 34, 40, 38, 45, 52, 49, 57, 61, 58]} format={(n) => `${n.toFixed(0)} m³/h`} height="fill" />
        </BoardPanel>
        <BoardPanel id="power" title="Power" span={4}>
          <Rings readings={[{ label: "Mains", percent: 48 }, { label: "Battery", percent: 91, tone: "ok" }]} />
        </BoardPanel>
      </Board>
    </Gridcom>
  );
}
```

## How a screen is put together

```text
<Gridcom>            once, round everything: theme, background, sound
  <Boot>             optional: a start-up sequence, then what is in it
    <Bar>            optional: a band along the top
    <Board>          takes the height that is left
      <BoardPanel>   as many as fit; each grows to the whole board when pressed
  <Alert>            anywhere inside <Gridcom>; it comes up over everything
```

- On the board a panel shows the short version: a `List`, one `Meter`, a `Trace`. Its `detail` is the long version: a `PickList` beside `Facts` in a `Split`, or the same `Trace` with `height="fill"`.
- The name in the `Bar` is the page's `<h1>`, and looks right by itself. Put a `<main>` round `<Gridcom>`, so a screen reader finds the screen.
- The spans of the panels in one row add up to `columns`, which is 12. There are as many rows as the panels need, unless you set `rows`.
- `<Gridcom>` fills the window. To use the components in a part of a page, set `full={false}` and give each `<Board>` a height.

## What the colours mean

Everything is drawn in one light colour. Another colour always says something, and it is set with `tone`:

| `tone` | Means | Looks |
|---|---|---|
| `"ok"` | fine | the theme's light |
| `"warn"` | look at this | amber (blue in the gold theme) |
| `"down"` | something is wrong | red |
| `"idle"` | off, or nothing to say | grey |

The type is exported: `import type { Tone } from "gridcom-ui"`. In the gold theme "look at this" is blue, because amber would not stand out. Blue says nothing about cold there; when something is too warm, say it in words or use `"down"`.

`Meter` and `Rings` choose their own tone from the percentage: amber from 75, red from 90. Set `warnAt` and `downAt`, or `tone` when high is good, as with a battery.

## Your own parts

Use the theme's variables, so your parts follow the theme:

| Variable | For |
|---|---|
| `--gc-light` | lines and shapes that matter, big numbers |
| `--gc-on-light` | letters on top of `--gc-light` |
| `--gc-text` | ordinary text |
| `--gc-quiet` | labels, secondary text |
| `--gc-warn`, `--gc-down` | only for their meaning |
| `--gc-line` | borders and rules |
| `--gc-card`, `--gc-hull` | inside a panel, behind everything |
| `--gc-font`, `--gc-mono` | words, readings |

The class `gc-label` makes the small quiet capitals that go over a reading. Set numbers in `--gc-mono`.

To keep the look: one light colour on near-black, thin lines, one thing moving at a time. No glow, no gradients, no shimmer, no text that fades, no rounded corners, no coloured bar down the left side of a row or a card. A picked thing is filled with light.

## Big screens

A page that has both ordinary parts and a full-window Gridcom screen, or an app where only one page is one, keeps its other pages as they are with `:has()`:

```css
html:has(.gc-full) { font-size: clamp(100%, 1.05vw, 250%); }
body:has(.gc-full) { margin: 0; background: #050608; }
```

Everything grows with the page's letter size, also what you give in pixels, such as `rowHeight` or `size`: those are pixels at the normal size of 16. So one line fits a screen to a wall or a television:

```css
html { font-size: clamp(100%, 1.05vw, 250%); }
```

## Next.js

The components work in the App Router. Import the two stylesheets in `app/layout.tsx`, or with Tailwind in its stylesheet, as below: one or the other. A file that uses state, or that passes a function (`format`, `onPick`, `onOpenChange`), needs `"use client"` at the top; that is nearly every screen. `Clock` is empty on the server and fills in when the page runs, so it causes no mismatch. `createTheme` works in a server component too.

A screen that shows this moment, with today's plan, live readings or a remembered setting, has nothing true to say on a server: the page may have been built last week, in another time zone. Let the browser draw it, and dates, `Date.now()` and `localStorage` work as usual in it:

```jsx
// app/page.jsx, with the whole screen in app/screen.jsx
"use client";
import dynamic from "next/dynamic";

const Screen = dynamic(() => import("./screen"), { ssr: false });

export default function Page() {
  return <Screen />;
}
```

## Tailwind

Put the stylesheet in a layer, so Tailwind's classes can change what it sets:

```css
@import "tailwindcss";
@import "gridcom-ui/styles.css" layer(components);
@import "gridcom-ui/fonts.css";
```

Then leave out both imports in the code.

## One component, as source

Those who would rather have the source in their own project can copy single components with shadcn. The demo site serves them as `/r/<component>.json`. There is no public demo site yet, so this address works only while the demo runs on your own computer: in the cloned repository, `npm run docs` and then `npm run dev`. Then, in your project:

```bash
npx shadcn@latest add http://localhost:5199/r/board.json
```

The files land in `components/gridcom/`, each component with everything it needs. Import from there in place of `"gridcom-ui"`: `import { Board, BoardPanel } from "@/components/gridcom/board"`. `/r/all.json` has everything. Use one way or the other, not both: a `Board` from the package does not know a `Gridcom` that was copied.

## Less motion

When someone's system asks for less motion, everything appears at its end at once. You have nothing to set. `useReducedMotion()` tells your own parts.
