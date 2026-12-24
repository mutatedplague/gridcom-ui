# Frame

The box everything is made of: two corners cut off, and a thin edge that follows the cut. Use it for your own parts; `Panel`, `Button`, `Bar` and `Alert` are frames already.

## Example

<!-- example: frame -->
```tsx
import { Frame } from "gridcom-ui";

export default function FrameExample() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))", gap: 12 }}>
      <Frame style={{ padding: 20 }}>Ordinary</Frame>
      <Frame lit style={{ padding: 20 }}>Picked</Frame>
      <Frame tone="warn" style={{ padding: 20 }}>Look at this</Frame>
      <Frame tone="down" cut={24} style={{ padding: 20 }}>Down</Frame>
    </div>
  );
}
```
<!-- end -->

## Props

It also takes every prop of a `div`.

<!-- props: frame FrameProps -->
```ts
interface FrameProps extends ComponentProps<"div"> {
  /** Colours the edge: "warn" for look at this, "down" for something is wrong. @default "idle" */
  tone?: Tone;
  /** Filled with light, with dark letters: the one thing that is picked. @default false */
  lit?: boolean;
  /** Size of the two cut corners, in pixels at the normal letter size. @default 14 */
  cut?: number;
}
```
<!-- end -->

## Mistakes to avoid

- **`border`, `border-radius` or `background` on it.** They follow the box, not the cut. To change its colours set `--edge` and `--fill`: `style={{ "--fill": "var(--gc-hull)" } as React.CSSProperties}`.
- **`::before` or `::after` of your own on it.** The frame is drawn with both. Put yours on a child.
- **No padding.** A frame has none. `style={{ padding: 16 }}` is a good start.
- **`lit` for several things at once.** One thing is filled with light: the one that is picked.
