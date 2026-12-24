# Facts

Labelled values in columns. The usual content of a panel at full size, next to a `PickList`.

## Example

<!-- example: facts -->
```tsx
import { Facts } from "gridcom-ui";

export default function FactsExample() {
  return (
    <Facts
      columns={3}
      facts={[
        { label: "State", value: "Tracking" },
        { label: "Altitude", value: "61.4°" },
        { label: "Azimuth", value: "212.9°" },
        { label: "Mirror", value: "−4.1 °C" },
        { label: "Guide error", value: "0.9″", tone: "warn" },
        { label: "Laser", value: "off", tone: "idle" },
      ]}
    />
  );
}
```
<!-- end -->

## Props

It also takes the props of a `dl`.

<!-- props: facts FactsProps Fact -->
```ts
interface FactsProps extends Omit<ComponentProps<"dl">, "children"> {
  facts: Fact[];
  /** How many beside each other. On a phone there are never more than two. @default 3 */
  columns?: number;
}

interface Fact {
  label: string;
  value: ReactNode;
  /** Colours the value. */
  tone?: Tone;
}
```
<!-- end -->

## Mistakes to avoid

- **Two facts with the same `label`.** The label is also the key.
- **Long text as a value.** It is cut off at one line. Put sentences in a `<p>` under the facts.
- **A value that changes every second.** Pass `<Ticker value={…} />` as the value, and it counts.
