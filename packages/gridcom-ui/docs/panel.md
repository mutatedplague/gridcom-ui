# Panel

A framed box with a title along the top. Use it on an ordinary page, or inside something else. On a `<Board>`, use `<BoardPanel>` instead: that is a panel that can open.

## Example

<!-- example: panel -->
```tsx
import { Panel, Ticker } from "gridcom-ui";

export default function PanelExample() {
  return (
    <Panel title="Seeing" aside="04:12">
      <Ticker big value="0.72″" />
      <p style={{ margin: 0, color: "var(--gc-quiet)" }}>Steady since midnight</p>
    </Panel>
  );
}
```
<!-- end -->

## Props

It also takes the props of a `section`.

<!-- props: panel PanelProps -->
```ts
interface PanelProps extends Omit<ComponentProps<"section">, "title"> {
  /** Short; drawn in capitals along the top. */
  title: ReactNode;
  /** At the right of the title: a reading, a count, a button. */
  aside?: ReactNode;
  /** Colours the edge when what is in it needs attention. @default "idle" */
  tone?: Tone;
  /** No padding round the content, for a list or a picture that goes to the edges. @default false */
  flush?: boolean;
}
```
<!-- end -->

## On an ordinary page

A panel needs a `<Gridcom>` round it there too. Without its background the page itself shows at the two cut corners:

```tsx
import { Gridcom, List, Panel } from "gridcom-ui";

export const Centres = () => (
  <Gridcom full={false} grid={false} style={{ background: "none" }}>
    <Panel title="Data centres" aside="all up">
      <List items={[{ id: "a", title: "North", value: "up", tone: "ok" }, { id: "b", title: "South", value: "up", tone: "ok" }]} />
    </Panel>
  </Gridcom>
);
```

## Mistakes to avoid

- **A `Panel` inside a `BoardPanel`.** That is a frame in a frame. Use `gc-label` over each part, and space.
- **`tone` as decoration.** The edge of a panel is amber or red only while something in it needs attention.
- **A sentence as `title`.** One or two words. What changes goes in `aside`.
- **Content that must reach the edges, with padding.** Set `flush`.
