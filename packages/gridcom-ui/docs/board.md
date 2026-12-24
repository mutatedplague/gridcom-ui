# Board

Panels in a grid. Press one and it grows out of its own place to fill the board; the panel you were on goes back into its place the same way. This is the centre of a Gridcom screen.

Escape goes back to the board. The left and right arrow keys go to the panel before or after, which slides in from the side it is on. What has the focus comes first: in a `Globe`, a `Timeline`, a slider or a field the arrow keys are its own. A press in the middle of a move sends things somewhere else from where they are.

## Example

<!-- example: board -->
```tsx
import { Board, BoardPanel, Facts, type Item, List, Meter, PickList, Rings, Split } from "gridcom-ui";
import { useState } from "react";

const pumps: Item[] = [
  { id: "intake", title: "Intake", value: "41 l/s", tone: "ok" },
  { id: "filter", title: "Filter", value: "38 l/s", tone: "ok" },
  { id: "return", title: "Return", value: "12 l/s", tone: "warn" },
  { id: "drain", title: "Drain", value: "off", tone: "idle" },
];

export default function BoardExample() {
  const [open, setOpen] = useState<string | null>(null);
  const [pump, setPump] = useState("return");
  const picked = pumps.find((p) => p.id === pump);
  return (
    <Board open={open} onOpenChange={setOpen} columns={6} style={{ height: 420 }}>
      <BoardPanel
        id="pumps"
        title="Pumps"
        span={3}
        detail={
          <Split>
            <PickList label="Pumps" items={pumps} pick={pump} onPick={setPump} />
            <Facts columns={2} facts={[{ label: "Pump", value: picked?.title }, { label: "Flow", value: picked?.value, tone: picked?.tone }]} />
          </Split>
        }
      >
        <List items={pumps} />
      </BoardPanel>
      <BoardPanel id="tanks" title="Tanks" span={3} detail={<Rings size={220} readings={[{ label: "North", percent: 62 }, { label: "South", percent: 81 }]} />}>
        <Rings readings={[{ label: "North", percent: 62 }, { label: "South", percent: 81 }]} />
      </BoardPanel>
      <BoardPanel id="power" title="Power" span={6}>
        <Meter label="Load" percent={57} sub="6.8 of 12 kW" />
      </BoardPanel>
    </Board>
  );
}
```
<!-- end -->

## Props

`<Board>` also takes every prop of a `div`.

<!-- props: board BoardProps BoardPanelProps -->
```ts
interface BoardProps extends ComponentProps<"div"> {
  /** The `id` of the panel shown at full size, or null for the whole board. Leave it out to let the board keep track. */
  open?: string | null;
  /** The panel that is up at the start, when `open` is left out. @default null */
  defaultOpen?: string | null;
  /** Called when a panel is asked for, or with null for the board. */
  onOpenChange?: (id: string | null) => void;
  /** Columns in the grid. A panel's `span` counts these. @default 12 */
  columns?: number;
  /** The rows, as CSS `grid-template-rows`: "1fr 14rem". Left out, all rows are the same height. */
  rows?: string;
  /** How much bigger things are drawn in a panel that is up. Use 1.5 for a wall seen from across a room. @default 1.25 */
  zoom?: number;
  /** Escape goes back, the left and right arrow keys go to the panel beside it. @default true */
  keys?: boolean;
}

interface BoardPanelProps extends Omit<ComponentProps<"div">, "title" | "id"> {
  /** Unique on this board. It is what `open` and `onOpenChange` use. */
  id: string;
  /** Short; drawn in capitals along the top, in the same place on the board and at full size. */
  title: string;
  /** What the panel shows at full size. Left out, its `children` are shown bigger. */
  detail?: ReactNode;
  /** At the right of the title. */
  aside?: ReactNode;
  /** Colours the edge when what is in it needs attention. @default "idle" */
  tone?: Tone;
  /** How many of the board's columns it takes. @default 3 */
  span?: number;
  /** How many rows it takes. @default 1 */
  rowSpan?: number;
  /** No padding round the content. @default false */
  flush?: boolean;
  /** Whether it can be opened. @default true */
  opens?: boolean;
}
```
<!-- end -->

## From inside a panel

`useBoard()` works in any component inside a `<Board>`. Use it for a button that opens another panel.

<!-- props: board BoardState -->
```ts
interface BoardState {
  /** The panel that is up, or null for the board. */
  open: string | null;
  setOpen(id: string | null): void;
  /** Moves to the next (1) or previous (-1) panel that can be opened, in the order they are written. */
  move(by: number): void;
}
```
<!-- end -->

## Layout

- The `span`s of the panels in a row add up to `columns` (12). Panels fill the rows in the order they are written.
- Rows share the height equally. `rows="3fr 2fr"` sets them, one value for each row.
- `rowSpan={2}` makes a panel two rows high. Its span counts in both rows.
- In a full-window `<Gridcom>` the board takes the height that is left. Anywhere else, give it a height: `<Board style={{ height: 480 }}>`.
- Content that is higher than its panel scrolls inside it, on the board and when it is open. On a wall nobody scrolls: leave things out until it fits.
- An open panel is drawn larger, by `zoom`: everything in it, pictures and pixels too. With `zoom={1.5}` two thirds of the room are left. For a wall, that is a good value.
- In a narrow window the panels go under each other and the board scrolls. You have nothing to set.

## What fits

Heights in `rem`, to work out `rows` without looking. At the normal letter size 1rem is 16 pixels.

| What | High |
|---|---|
| the `Bar`, and the space round the screen and under the bar | 5.5, and 3 |
| a panel's title, edges and inner space, before anything is in it | 4 |
| a row of a `List`, of a `PickList` | 1.8, 2.75 |
| a row of `Facts`, of a `Readout` | 2.75, 2.6 |
| `Meter`, with a line of `sub` | 2.8, 4.3 |
| `<Ticker big>` | 3.1 |
| `Rings` | 5.5, or `size` / 16 |
| `Trace` | 7.4 at the least, and 1.4 more than its `height` / 16 |
| `Timeline` | 4.8, and 1.5 for each row of labels and 1.7 for each row of bars |
| the gap between two panels | 0.75 |

A 16:9 television with `font-size: 1.05vw` is 95rem wide and 53rem high, whatever its pixels; 45rem of that are for the board. In an open panel divide by `zoom`.

## What a press does

A press anywhere on a panel opens it, except on something in it that takes the press itself: a link, a button, a field, a `PickList`, or a `Globe` or `Timeline` that has `onPick`. The title always opens it.

## Several things with a reading each

Four tanks, three rooms, five machines: one panel, with a cell for each. This is the usual middle of a dashboard. Pick one of them in `detail`, with a `PickList`. To show in the cells which one is picked, fill its name with light, `background: "var(--gc-light)", color: "var(--gc-on-light)"`, and leave the `Mark` outside of that. With four readings each or more, give each thing a `Readout`.

```tsx
import { BoardPanel, Mark, Meter, Ticker, type Tone } from "gridcom-ui";

const rooms: { name: string; degrees: number; wanted: number; humidity: number; tone: Tone }[] = [
  { name: "Hall", degrees: 19.2, wanted: 19, humidity: 44, tone: "ok" },
  { name: "Archive", degrees: 21.8, wanted: 18, humidity: 61, tone: "down" },
  { name: "Workshop", degrees: 17.1, wanted: 17, humidity: 48, tone: "ok" },
];

export function Rooms() {
  return (
    <BoardPanel id="rooms" title="Rooms" span={12} tone={rooms.some((r) => r.tone === "down") ? "down" : undefined}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(9.5rem, 1fr))", gap: "1rem 1.5rem" }}>
        {rooms.map((r) => (
          <div key={r.name}>
            <div><Mark tone={r.tone} /> {r.name}</div>
            <Ticker big tone={r.tone} value={`${r.degrees.toFixed(1)}°`} />
            <div style={{ color: "var(--gc-quiet)" }}>wanted {r.wanted}°</div>
            <Meter label="Humidity" percent={r.humidity} tone="ok" />
          </div>
        ))}
      </div>
    </BoardPanel>
  );
}
```

## A chart and something else in one panel

`height="fill"` takes what is left when its box has a height. In a layout of your own that is a grid row of `minmax(0, 1fr)`, or `flex: 1` with `minHeight: 0`:

```tsx
import { Facts, Trace } from "gridcom-ui";

export const ColdRoom = ({ points }: { points: number[] }) => (
  <div style={{ display: "grid", gridTemplateRows: "minmax(0, 1fr) auto", gap: "1.5rem", height: "100%" }}>
    <Trace label="Last four hours" points={points} min={0} max={8} target={3} format={(n) => `${n.toFixed(1)} °C`} height="fill" />
    <Facts columns={4} facts={[{ label: "Highest", value: `${Math.max(...points)} °C` }, { label: "Lowest", value: `${Math.min(...points)} °C` }]} />
  </div>
);
```

## Mistakes to avoid

- **Two panels with the same `id`.** Each `id` is unique on its board.
- **`open` without `onOpenChange`.** Then nothing can open or close. Use both, or neither: the board keeps track by itself.
- **`open=""` or `open={undefined}` for "nothing is open".** The board itself is `null`.
- **The long version as `children`.** `children` is what fits on the board. What is worth a whole screen goes in `detail`. Without `detail` the same children are shown larger.
- **A `PickList` on the board.** Pressing a panel opens it, so put the read-only `List` on the board and the `PickList` in `detail`.
- **State inside `detail`.** It is unmounted when the panel closes. Keep what must stay, such as the picked item, in the component that draws the `<Board>`.
- **Your own animation for opening or closing.** The board does it.
- **A heading in the panel.** `title` is the heading.
