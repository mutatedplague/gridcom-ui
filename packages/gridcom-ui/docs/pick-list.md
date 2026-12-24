# PickList

A list with a solid light row that glides to the picked item. For choosing one thing out of several, with its details beside it: see `Split`.

Arrow keys, Home, End, Page Up and Page Down move the pick. A list longer than `rows` rolls, so the picked row stays in the middle; a mouse wheel or a finger turns it.

## Example

<!-- example: pick-list -->
```tsx
import { type Item, PickList } from "gridcom-ui";
import { useState } from "react";

const channels: Item[] = Array.from({ length: 24 }, (_, i) => ({
  id: `ch-${i + 1}`,
  title: `Channel ${i + 1}`,
  sub: i % 5 === 3 ? "weak" : undefined,
  value: `${(88 + i * 0.8).toFixed(1)} MHz`,
  tone: i % 5 === 3 ? "warn" : "ok",
}));

export default function PickListExample() {
  const [channel, setChannel] = useState("ch-4");
  return <PickList label="Channels" items={channels} pick={channel} onPick={setChannel} rows={7} />;
}
```
<!-- end -->

## Props

It also takes the props of a `div`.

<!-- props: pick-list PickListProps -->
```ts
interface PickListProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  items: Item[];
  /** The `id` of the picked item. Leave it out to let the list keep track. */
  pick?: string | null;
  /** The item picked at the start, when `pick` is left out. The first one if left out too. */
  defaultPick?: string;
  /** Called with the `id` of the item the user moves to. */
  onPick?: (id: string) => void;
  /** Rows shown at once; a longer list rolls to keep the picked one in the middle. @default 8 */
  rows?: number;
  /** Height of a row, in pixels at the normal letter size. @default 44 */
  rowHeight?: number;
  /** What the list is of, for a screen reader. */
  label: string;
}
```
<!-- end -->

<!-- props: list Item -->
```ts
interface Item {
  /** Unique in the list. */
  id: string;
  title: ReactNode;
  /** A few quiet words after the title. */
  sub?: ReactNode;
  /** A reading at the right. */
  value?: ReactNode;
  /** Draws its state in front of it. */
  tone?: Tone;
}
```
<!-- end -->

## Mistakes to avoid

- **`pick` without `onPick`.** Then it cannot move. Use both, or `defaultPick`, or neither.
- **`pick` as an index or a whole item.** It is the item's `id`.
- **Making the items in a new order on every render.** Sort them once. The light row glides to where the item is now.
- **Buttons or links in a row.** A row is one thing to pick. Put the buttons beside the list, about the picked item.
- **Its own scroll bar, or a height.** Set `rows`.
- **No `label`.** It is required: a screen reader says it.
