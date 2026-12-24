# List

Rows to read, with the same items a `PickList` takes. It is the short version of a list, for a panel on the board.

## Example

<!-- example: list -->
```tsx
import { List } from "gridcom-ui";

export default function ListExample() {
  return (
    <List
      limit={3}
      items={[
        { id: "a", title: "Greenhouse", value: "21.4 °C", tone: "ok" },
        { id: "b", title: "Cold store", sub: "door open", value: "6.1 °C", tone: "warn" },
        { id: "c", title: "Workshop", value: "no signal", tone: "down" },
        { id: "d", title: "Attic", value: "18.0 °C", tone: "ok" },
      ]}
    />
  );
}
```
<!-- end -->

## Props

It also takes the props of a `ul`.

<!-- props: list ListProps Item -->
```ts
interface ListProps extends Omit<ComponentProps<"ul">, "children"> {
  items: Item[];
  /** Shows this many, and says how many more there are. */
  limit?: number;
}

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

- **More rows than the panel shows.** A row is 1.8rem high, about 29 pixels at the normal letter size. Set `limit`; it says how many more there are. Put the ones that need attention first.
- **`tone: "ok"` on every row of a plain list.** Leave `tone` out where there is no state to show.
- **`tone` on some rows only.** The titles then no longer line up. Give one to every row or to none: `"idle"` for what is done or has nothing to say, and the word in `sub` ("done").
- **The state as text in `title`.** `tone` draws it, `value` says it: `{ title: "Pump 3", value: "stopped", tone: "down" }`.
