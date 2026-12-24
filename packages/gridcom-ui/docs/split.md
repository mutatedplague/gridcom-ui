# Split

Two things beside each other, and one under the other where there is no room. The usual inside of a panel at full size: a `PickList`, and what is picked in it.

## Example

<!-- example: split -->
```tsx
import { Facts, type Item, PickList, Split } from "gridcom-ui";
import { useState } from "react";

const rooms: Item[] = [
  { id: "kitchen", title: "Kitchen", value: "21.0 °C", tone: "ok" },
  { id: "study", title: "Study", value: "19.2 °C", tone: "ok" },
  { id: "cellar", title: "Cellar", value: "8.4 °C", tone: "warn" },
];

export default function SplitExample() {
  const [room, setRoom] = useState("cellar");
  const picked = rooms.find((r) => r.id === room);
  return (
    <Split>
      <PickList label="Rooms" items={rooms} pick={room} onPick={setRoom} />
      <Facts columns={2} facts={[{ label: "Room", value: picked?.title }, { label: "Now", value: picked?.value, tone: picked?.tone }]} />
    </Split>
  );
}
```
<!-- end -->

## Props

It also takes every prop of a `div`.

<!-- props: split SplitProps -->
```ts
interface SplitProps extends ComponentProps<"div"> {
  /** Widths of the two, as CSS `grid-template-columns`. @default "2fr 3fr" */
  columns?: string;
}
```
<!-- end -->

## Mistakes to avoid

- **More than two children.** The third goes on a new row. Put what belongs together in one `div`.
- **Your own grid for this.** It would stay side by side on a phone.
- **A `Trace` with `height="fill"` in it, without a height.** Give the split the height of the panel: `<Split style={{ height: "100%", alignItems: "stretch" }}>`.
