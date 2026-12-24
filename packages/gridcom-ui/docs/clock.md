# Clock

The time. It keeps itself. With `dial` the seconds stand beside it as a ring of sixty marks; `SecondsDial` is that ring alone.

## Example

<!-- example: clock -->
```tsx
import { Clock } from "gridcom-ui";

export default function ClockExample() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 48 }}>
      <Clock />
      <Clock dial hour12={false} timeZone="Asia/Tokyo" />
    </div>
  );
}
```
<!-- end -->

## Props

`Clock` also takes the props of a `div`, `SecondsDial` those of a `span`.

<!-- props: clock ClockProps SecondsDialProps -->
```ts
interface ClockProps extends Omit<ComponentProps<"div">, "children"> {
  /** The seconds beside the time, as a ring of sixty marks. It moves all the time, so leave it out where people work or rest. @default false */
  dial?: boolean;
  /** 5:14 PM, or 17:14 when false. Left out, what is usual where the reader is. */
  hour12?: boolean;
  /** An IANA time zone: "Asia/Tokyo". Left out, the reader's own. */
  timeZone?: string;
}

interface SecondsDialProps extends Omit<ComponentProps<"span">, "children"> {
  /** 0 to 59. */
  seconds: number;
  /** Width, in pixels at the normal letter size. @default 72 */
  size?: number;
}
```
<!-- end -->

## Mistakes to avoid

- **Passing it the time.** It takes none. For the time somewhere else, set `timeZone="Asia/Tokyo"`.
- **An offset as `timeZone`.** Use a name: `"Europe/Oslo"`, not `"CET+1"`.
- **`SecondsDial` for a countdown or a percentage.** It is 0 to 59, a minute. Use `Rings` for a percentage.
