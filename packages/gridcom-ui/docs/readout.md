# Readout

Many small labelled values, close together. When one changes, a thin light line under it says so, and grows shorter with time. Nothing flashes.

For a few values about one thing use `Facts`; for one that must be seen from across the room use `Ticker`.

## Example

<!-- example: readout -->
```tsx
import { Readout, type ReadoutValue } from "gridcom-ui";
import { useEffect, useState } from "react";

// Made-up readings from the power feed of an undersea cable. One of them changes every second or so.
const start: ReadoutValue[] = [
  { label: "Feed", value: "9.84", unit: "kV" },
  { label: "Current", value: "1.10", unit: "A" },
  { label: "Load", value: "71", unit: "%" },
  { label: "Loss", value: "0.21", unit: "dB/km" },
  { label: "Pairs lit", value: "14", unit: "of 16" },
  { label: "Traffic", value: "18.6", unit: "Tb/s" },
  { label: "Delay", value: "61.2", unit: "ms" },
  { label: "Errors", value: "3", unit: "/h", tone: "warn" },
  { label: "Spare pair", value: null },
  { label: "Repeater 41", value: "0.0", unit: "dBm", tone: "down" },
  { label: "Sea floor", value: "2.4", unit: "°C" },
  { label: "Depth", value: "4,118", unit: "m" },
];
const moving = [0, 5, 6, 3, 5, 10, 0, 1];

export default function ReadoutExample() {
  const [values, setValues] = useState(start);
  useEffect(() => {
    let beat = 0;
    const timer = setInterval(() => {
      const which = moving[beat++ % moving.length];
      setValues((all) => all.map((v, i) => {
        if (i !== which) return v;
        const [now, places] = [Number(start[i].value), String(start[i].value).split(".")[1]?.length ?? 0];
        return { ...v, value: (now * (1 + Math.sin(beat * 1.7) * 0.03)).toFixed(places) };
      }));
    }, 1400);
    return () => clearInterval(timer);
  }, []);
  return <Readout label="Cable feed" values={values} cell={104} />;
}
```
<!-- end -->

## Props

It also takes the props of a `div`.

<!-- props: readout ReadoutProps ReadoutValue -->
```ts
interface ReadoutProps extends Omit<ComponentProps<"div">, "children"> {
  /** What the values are of, for a screen reader: "Power plant". */
  label: string;
  values: ReadoutValue[];
  /** The least width of one value, in pixels at the normal letter size. As many stand beside each other as fit. @default 92 */
  cell?: number;
  /** How long a change can be seen, in ms. @default 9000 */
  hold?: number;
  /** "fill" to take all of a panel. Then only the rows that fit whole are shown, so put what matters first. Left out, what its values need. */
  height?: "fill";
}

interface ReadoutValue {
  /** Short; drawn small, in capitals. */
  label: string;
  /** The reading as it is written: 48.1, "1,204". Null when there is none. */
  value: string | number | null;
  /** Drawn quietly after it: "kV". */
  unit?: string;
  /** Its state, by shape as well as colour. @default "ok" */
  tone?: Tone;
  /** Needed only when two have the same label. */
  id?: string;
}
```
<!-- end -->

## Mistakes to avoid

- **The unit inside `value`.** Put it in `unit`, so it is drawn quietly: `{ label: "Feed", value: "9.84", unit: "kV" }`.
- **Numbers with a different count of decimals each time.** The value would jump in width. Write them out: `value: n.toFixed(2)`.
- **Two values with the same `label`.** Give them an `id`.
- **Everything changing at once, every second.** Then the lines under the values say nothing. Update what changed.
- **Values cut off by the panel.** With `height="fill"` only whole rows are drawn, as many as fit. The rest is left out and nothing says so, so put what matters first and show all of them in `detail`.
- **News in a readout.** A screen reader is not told of changes here, on purpose. For something a person must hear about, use `Alert`.
