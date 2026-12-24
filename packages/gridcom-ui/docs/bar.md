# Bar

A framed band along the top of a screen. Each child is a cell, with a rule between one and the next. Put the clock, the name of the place, the one line of news that matters, and the controls in it.

## Example

<!-- example: bar -->
```tsx
import { Bar, Clock, Mark } from "gridcom-ui";

export default function BarExample() {
  return (
    <Bar>
      <Clock />
      <div style={{ flexGrow: 1 }}>
        <h1>Halden Ridge</h1>
        <span><Mark tone="ok" label="" /> All systems up</span>
      </div>
      <div>−6 °C, clear</div>
    </Bar>
  );
}
```
<!-- end -->

## Props

Every prop of a `header`, and none of its own.

<!-- props: bar BarProps -->
```ts
type BarProps = ComponentProps<"header">;
```
<!-- end -->

## Mistakes to avoid

- **The name of the place in a `<span>`.** Use an `<h1>`: a screen needs one, and the `Bar` gives it the right size.
- **No cell that grows.** Give one cell `style={{ flexGrow: 1 }}`, so the others sit at the ends. Not `flex: 1`: on a phone the cells go under each other, and that would stop them.
- **More than about four cells.** It is a glance, not a menu.
- **A row of buttons as separate children.** Each child is a cell. Put the buttons in one `<div style={{ flexDirection: "row", gap: 10 }}>`; a cell stacks what is in it otherwise.
