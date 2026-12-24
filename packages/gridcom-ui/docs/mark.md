# Mark

The state of something, by shape as well as colour: a dot for ok, a broken ring for look at this (amber, or blue in the gold theme), a triangle for down, a small grey dot for idle. It is as large as the text it is in.

## Example

<!-- example: mark -->
```tsx
import { Mark } from "gridcom-ui";

export default function MarkExample() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 28 }}>
      <span><Mark tone="ok" label="" /> Up</span>
      <span><Mark tone="warn" label="" /> Checking again</span>
      <span><Mark tone="down" label="" /> Down</span>
      <span><Mark tone="idle" label="" /> Off</span>
    </div>
  );
}
```
<!-- end -->

## Props

It also takes the props of a `span`.

<!-- props: mark MarkProps -->
```ts
interface MarkProps extends Omit<ComponentProps<"span">, "children"> {
  /** "ok" is a dot, "warn" a broken ring, amber or, in the gold theme, blue, "down" a red triangle, "idle" a small quiet dot. @default "ok" */
  tone?: Tone;
  /** What a screen reader says. Pass "" when the text beside it already says it. */
  label?: string;
}
```
<!-- end -->

## Mistakes to avoid

- **Saying it twice.** A screen reader says "Down" for a red mark. When the words beside it say it already, pass `label=""`.
- **A coloured dot of your own.** Colour alone does not reach everyone; the shapes do.
- **In a `List` or `PickList`.** They draw it themselves from the item's `tone`.
