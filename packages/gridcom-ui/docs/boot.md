# Boot

A start-up sequence: a log, a title, a frame that opens from a line, a greeting, and then the screen. It takes about five seconds, and any key or click skips it.

With reduced motion it goes straight to the screen.

Inside a full-window `<Gridcom>` it takes the whole window, and gives it to what is in it: a `<Bar>` and a `<Board>` in it are laid out as they would be without it.

## Example

<!-- example: boot -->
```tsx
import { Boot, Button, Panel } from "gridcom-ui";
import { useState } from "react";

const log = ["power bus 48.1 V", "clock in step", "link up, 940 Mb/s", "12 of 12 sensors answer", "ready"];

export default function BootExample() {
  const [run, setRun] = useState(0);
  return (
    <div style={{ display: "grid", height: 320 }}>
      <Boot key={run} title="Aurora" log={log} greeting="Good evening">
        <Panel title="Station">
          <Button onClick={() => setRun(run + 1)}>Start again</Button>
        </Panel>
      </Boot>
    </div>
  );
}
```
<!-- end -->

## Props

It also takes the props of a `div`.

<!-- props: boot BootProps -->
```ts
interface BootProps extends Omit<ComponentProps<"div">, "title"> {
  /** The name shown large in the middle. */
  title: string;
  /** Lines printed one after the other before the title. */
  log?: string[];
  /** Said inside the frame, before the screen comes on. */
  greeting?: ReactNode;
  /** The screen itself. It is mounted when the sequence is over, so a `Board` in it comes on panel by panel. */
  children: ReactNode;
  /** 2 takes twice as long, 0.5 half. @default 1 */
  pace?: number;
  /** Goes straight to the screen: for a page that has started before. @default false */
  skip?: boolean;
  /** Called when the screen comes on. */
  onDone?: () => void;
}
```
<!-- end -->

## Mistakes to avoid

- **`<Boot />` with the screen after it.** The screen goes inside: `<Boot title="Aurora"><Board>…</Board></Boot>`. It is mounted when the sequence is over, so its panels then come on one by one.
- **Playing it on every page or every visit.** Pass `skip` when the page has started before: `skip={sessionStorage.getItem("started") === "yes"}` in a component that only runs in the browser, and set it in `onDone`. A screen on a wall that only starts in the morning can leave `skip` out.
- **Loading data in `children`.** They are not there yet while it plays. Load above `<Boot>`, and the time is used.
- **Changing `log`, `greeting` or `pace` while it plays.** It plays what it was given at the start. Give it a new `key` to play again.
- **`<Alert>` inside it.** Put alerts next to `<Boot>`, so they can come up during the sequence too.
