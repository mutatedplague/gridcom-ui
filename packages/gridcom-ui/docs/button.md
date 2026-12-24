# Button

A small framed button. It fills with light while it is pressed. `lit` is for the one that is on, or for the main thing to do.

## Example

<!-- example: button -->
```tsx
import { Button } from "gridcom-ui";
import { useState } from "react";

export default function ButtonExample() {
  const [mode, setMode] = useState("auto");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
      {["auto", "manual", "off"].map((m) => (
        <Button key={m} lit={m === mode} aria-pressed={m === mode} onClick={() => setMode(m)}>{m}</Button>
      ))}
      <Button tone="down">Stop everything</Button>
      <Button disabled>Not now</Button>
    </div>
  );
}
```
<!-- end -->

## Props

It also takes every prop of a `button`. Its `type` is `"button"` unless you set it.

<!-- props: button ButtonProps -->
```ts
interface ButtonProps extends ComponentProps<"button"> {
  /** Filled with light: the one that is on, or the main thing to do. @default false */
  lit?: boolean;
  /** Colours it when it is about something that needs attention. @default "idle" */
  tone?: Tone;
  /** What a press sounds like; false for nothing. @default "pick" */
  sound?: SoundKind | false;
}
```
<!-- end -->

## Mistakes to avoid

- **Two `lit` buttons in one group.** One is on, or one is the main thing to do.
- **`tone="down"` for every "delete" or "cancel".** Red is for something that is wrong, or that does harm.
- **Buttons as a long menu.** Use a `PickList`.
- **A toggle that only shows it is on by `lit`.** Set `aria-pressed` as well.
- **`type` left out in a form.** Set `type="submit"` on the one that sends it.
