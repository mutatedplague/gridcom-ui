# Trace

Readings over time as a filled line. A second set can be drawn downwards from the same line, on the same scale: received against sent. The latest reading is written at the top right.

When one reading is added at the end and one is dropped at the start, the whole line moves along by one place. Any other change is drawn at once.

The top of the scale is written on it, and the bottom when that is not zero. Where a reading is missing put `null`: the line has a gap there, and when the newest is missing a dash stands for it.

## Example

<!-- example: trace -->
```tsx
import { Trace } from "gridcom-ui";
import { useEffect, useState } from "react";

const wave = (i: number, big: number) => Math.max(0, big * (0.5 + 0.3 * Math.sin(i / 4) + 0.2 * Math.sin(i / 1.7)));

export default function TraceExample() {
  const [end, setEnd] = useState(60);
  useEffect(() => {
    const timer = setInterval(() => setEnd((n) => n + 1), 2000);
    return () => clearInterval(timer);
  }, []);
  const at = Array.from({ length: 60 }, (_, i) => end - 60 + i);
  return (
    <div style={{ display: "grid", gap: 32 }}>
      <Trace
        label="Data link, last two minutes"
        names={["down", "up"]}
        points={at.map((i) => wave(i, 84))}
        mirror={at.map((i) => wave(i + 9, 21))}
        format={(n) => `${n.toFixed(0)} Mb/s`}
        height={120}
      />
      <Trace
        label="Freezer, last hour"
        points={at.map((i) => wave(i, 5) - 21)}
        min={-25}
        max={-10}
        target={-18}
        format={(n) => `${n.toFixed(1)} °C`}
      />
    </div>
  );
}
```
<!-- end -->

## Props

It also takes the props of a `figure`.

<!-- props: trace TraceProps -->
```ts
interface TraceProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What is drawn, for its caption and for a screen reader: "Traffic". */
  label: string;
  /** Readings from old to new, evenly spaced. Null where there is none: the line has a gap there. */
  points: (number | null)[];
  /** Readings drawn downwards from the same line, on the same scale: sent against received. */
  mirror?: (number | null)[];
  /** What the two are, when there are two: ["down", "up"]. */
  names?: [string, string];
  /** Writes a reading: (n) => `${n.toFixed(1)} Mb/s`. */
  format?: (reading: number) => string;
  /** Bottom of the scale: for a temperature, or a value that only moves a little. Not used with `mirror`. @default 0 */
  min?: number;
  /** Top of the scale. Left out, a round number above the highest reading. */
  max?: number;
  /** A value to keep to, drawn as a broken line. Its number stands beside the latest reading. */
  target?: number;
  /** Height of the drawing in pixels at the normal letter size, or "fill" to take all of a panel. @default 96 */
  height?: number | "fill";
}
```
<!-- end -->

## Mistakes to avoid

- **Objects as `points`.** It takes plain numbers, oldest first, evenly spaced in time: `points={rows.map((r) => r.value)}`.
- **Adding readings for ever.** Keep a fixed number: `setPoints((p) => [...p.slice(1), latest])`. That is also what makes the line glide.
- **Changing the array itself.** `push` on the same array does not redraw. Make a new one.
- **A temperature on a scale from zero.** From 20 to 23 °C looks flat. Set both ends: `min={15} max={25}`, and `target={20}` for the value to keep to. Below zero works the same way: `min={-25} max={-10}`.
- **Expecting times along the bottom.** There are none: say it in the `label`, "Last four hours".
- **More than two sets, or something to read exact values from.** Use a chart library for that. This is for the shape of the last few minutes.
- **`height="fill"` where nothing has a height.** It takes the height of a `BoardPanel`. In a layout of your own, see "A chart and something else in one panel" in `board.md`. Elsewhere give a number.
