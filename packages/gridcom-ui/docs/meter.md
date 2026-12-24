# Meter

One labelled reading over a scale cut into segments. For how full something is, or how close to a limit.

## Example

<!-- example: meter -->
```tsx
import { Meter } from "gridcom-ui";

export default function MeterExample() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))", gap: 28 }}>
      <Meter label="Oxygen" percent={64} sub="412 of 640 l" />
      <Meter label="Battery" percent={78} text="9.4 kWh" />
      <Meter label="Coolant" percent={93} sub="Too warm" />
    </div>
  );
}
```
<!-- end -->

## Props

It also takes the props of a `div`.

<!-- props: meter MeterProps -->
```ts
interface MeterProps extends Omit<ComponentProps<"div">, "children"> {
  label: string;
  /** 0 to 100. */
  percent: number;
  /** Shown in place of the percentage: "12.4 GB". */
  text?: string;
  /** A quiet line under the scale: "12.4 of 16 GB". */
  sub?: ReactNode;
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

- **A battery or a tank.** It turns amber from 75 and red from 90, because for a load high is bad. When high is good, set `tone`: `tone={percent < 20 ? "down" : "ok"}`.
- **How full something is, where neither end is bad.** Set `tone="ok"`, or a full tank turns red.
- **The reading as `percent`.** For 5.2 m/s where 15 is the limit: `percent={(5.2 / 15) * 100}` and `text="5.2 m/s"`.
- **A share between 0 and 1.** `percent` is 0 to 100.
- **As a progress bar for a task.** Use the browser's `<progress>`, which says so to a screen reader.
