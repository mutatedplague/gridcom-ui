# Alert

Comes up in the middle of the screen, over everything, with its own sound, and goes the way it came. For news that cannot wait, and for a question before something that matters.

It closes by itself after nine seconds, on Escape, or by its button. It waits while a pointer or the keyboard is on it.

## Example

<!-- example: alert -->
```tsx
import { Alert, Button } from "gridcom-ui";
import { useState } from "react";

export default function AlertExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button tone="warn" onClick={() => setOpen(true)} sound={false}>Raise an alert</Button>
      <Alert open={open} onClose={() => setOpen(false)} title="Rain in twelve minutes" source="Weather mast">
        <p style={{ margin: "0 0 20px" }}>The dome is still open.</p>
        <Button lit onClick={() => setOpen(false)}>Close the dome</Button>
      </Alert>
    </>
  );
}
```
<!-- end -->

## Props

It also takes the props of a `div`.

<!-- props: alert AlertProps -->
```ts
interface AlertProps extends Omit<ComponentProps<"div">, "title"> {
  /** Shows it. */
  open: boolean;
  /** Called when it has been up for `hold`, when Escape is pressed, or when its close button is. Set `open` to false here. */
  onClose: () => void;
  /** What it is about, in a few words. */
  title: string;
  /** "warn" for look at this, "down" for something is wrong. @default "warn" */
  tone?: "warn" | "down";
  /** At the right of the title: where it comes from. */
  source?: ReactNode;
  /** How long it stays, in ms. Null keeps it until it is closed. It waits while a pointer or the keyboard is on it. @default 9000 */
  hold?: number | null;
}
```
<!-- end -->

## Mistakes to avoid

- **`{open && <Alert open … />}`.** Then it has no way to leave. Render it always and change `open`.
- **`onClose` that does not set `open` to false.** It asks to be closed; you close it.
- **A question that goes away.** When you need an answer, set `hold={null}`.
- **An alert nobody sees.** On a wall with no one in front of it nine seconds are soon over. Give it `hold={null}` or a longer time, and keep saying it in the `Bar` and in the panel's `tone` for as long as it is true.
- **Using it as a form.** It does not take the keyboard focus or block what is behind it. For anything longer than a line and two buttons, open a panel.
- **Good news.** It has two tones, `"warn"` and `"down"`. When all is well, say so in the `Bar`.
- **One alert for each thing at once.** They would lie on top of each other. Show the worst, and say how many more there are.
