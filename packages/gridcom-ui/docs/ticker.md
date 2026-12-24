# Ticker and FlipText

`Ticker` is a number that counts to its new value. `FlipText` is text whose characters come up into place one by one as they change, like the digits of a clock.

`Meter`, `Rings` and `Clock` use them already.

A `Ticker` counts up from zero when it comes on, but not in a page that comes from a server: that has the reading in it from the start. Text without a number, "Silent", is shown as it is.

## Example

<!-- example: ticker -->
```tsx
import { Button, FlipText, Ticker } from "gridcom-ui";
import { useState } from "react";

export default function TickerExample() {
  const [visitors, setVisitors] = useState(8617);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 32px", fontFamily: "var(--gc-mono)" }}>
      <Ticker big value={visitors.toLocaleString("en-US")} />
      <FlipText text={visitors.toLocaleString("en-US")} style={{ fontSize: "2.75rem", fontWeight: 300 }} />
      <Button onClick={() => setVisitors((n) => n + 137)}>Count on</Button>
    </div>
  );
}
```
<!-- end -->

## Props

Both also take the props of a `span`.

<!-- props: ticker TickerProps FlipTextProps -->
```ts
interface TickerProps extends Omit<ComponentProps<"span">, "children"> {
  /** The reading, with its unit: 42, "76%", "8,617", "7.3 Mb/s". */
  value: string | number;
  /** For the one number a panel is about: large, light digits of one width. @default false */
  big?: boolean;
  /** Its colour. Left out, that of the text round it. */
  tone?: Tone;
  /** How long a count takes, in ms. @default 900 */
  ms?: number;
}

interface FlipTextProps extends Omit<ComponentProps<"span">, "children"> {
  text: string;
}
```
<!-- end -->

## Mistakes to avoid

- **Only the number, with the unit after it.** Pass them together: `<Ticker value="7.3 Mb/s" />`. It finds the number, and keeps the unit from jumping.
- **A unit that changes.** From `"980 KB"` to `"1.2 MB"` it cannot count, so it shows the new text at once.
- **A comma as the decimal point.** It reads `1,234.5`. Text like `1.234,5` is shown, but counts wrong.
- **`FlipText` for a sentence, or for something that changes many times a second.** It is for a few characters.
- **No size.** Both take the size of the text round them. The one number a panel is about is `<Ticker big value="0.72″" />`; another size is `style={{ fontSize: "4rem" }}` as well.
- **`big` for everything.** One in a panel, or one in each cell.
