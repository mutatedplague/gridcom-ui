# Rings

One to four percentages as rings, with the numbers beside them. For a few loads that belong together: processor, memory, disk.

## Example

<!-- example: rings -->
```tsx
import { Rings } from "gridcom-ui";

export default function RingsExample() {
  return (
    <Rings
      size={120}
      readings={[
        { label: "CPU", percent: 38 },
        { label: "Memory", percent: 82, warnAt: 90, downAt: 97 },
        { label: "Disk", percent: 91 },
      ]}
    />
  );
}
```
<!-- end -->

## Props

It also takes the props of a `div`.

<!-- props: rings RingsProps Reading -->
```ts
interface RingsProps extends Omit<ComponentProps<"div">, "children"> {
  /** One to four, the first outermost. */
  readings: Reading[];
  /** Width of the rings, in pixels at the normal letter size. @default 88 */
  size?: number;
  /** The numbers beside the rings. Rings alone are hard to compare. @default true */
  legend?: boolean;
}

interface Reading {
  /** Short: "CPU". */
  label: string;
  /** 0 to 100; null when there is no reading. */
  percent: number | null;
  /** Shown in place of the percentage. */
  text?: string;
  /** Percentage where it turns amber. @default 75 */
  warnAt?: number;
  /** Percentage where it turns red. @default 90 */
  downAt?: number;
  /** Sets the colour yourself, in place of warnAt and downAt. */
  tone?: Tone;
}
```
<!-- end -->

## Mistakes to avoid

- **A battery, a tank or a score.** From 75 a ring turns amber and from 90 red, because for a load high is bad. When high is good, set `tone` yourself: `tone: percent < 20 ? "down" : "ok"`.
- **Shares of a whole.** Each ring is its own percentage. They do not add up to 100.
- **A share between 0 and 1.** `percent` is 0 to 100.
- **More than four.** The rest are not drawn. Use a `Meter` for each.
- **0 for "no reading".** Pass `null`: it shows a dash.
