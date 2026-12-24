# KeyFace

A panel drawn small, for the screens in the keys of a macro keypad (118 pixels square on most of them). It is one plain SVG with its colours written in, so it needs no stylesheet and can be turned into a picture on a server.

## Example

<!-- example: key-face -->
```tsx
import { KeyFace } from "gridcom-ui";

export default function KeyFaceExample() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      <KeyFace label="Servers" value="38%" sub="3 up" rings={[38, 62, 81]} />
      <KeyFace label="Link" value="84 Mb" sub="down" trace={[3, 8, 5, 12, 30, 22, 41, 84, 60, 72]} />
      <KeyFace label="Domes" value="1" sub="stuck" tone="down" />
      <KeyFace label="Queue" value="12" sub="next 04:20" lit />
      <KeyFace glyph="back" label="Back" />
      <KeyFace label="Queue" value="12" sub="next 04:20" theme="gold" />
    </div>
  );
}
```
<!-- end -->

## Props

It also takes the props of an `svg`.

<!-- props: key-face KeyFaceProps -->
```ts
interface KeyFaceProps extends Omit<ComponentProps<"svg">, "children"> {
  /** Along the top, in capitals. Eleven letters or so fit. */
  label?: string;
  /** The reading: "76%", "12", "3 up". */
  value?: string;
  /** A quiet line under it. */
  sub?: string;
  /** Colours the reading, and draws a mark beside the label. @default "ok" */
  tone?: Tone;
  /** Filled with light: the key that is on. @default false */
  lit?: boolean;
  /** Up to three percentages, drawn as rings beside the reading. */
  rings?: number[];
  /** Readings from old to new, drawn as a line along the bottom. */
  trace?: number[];
  /** A picture in place of the reading. */
  glyph?: KeyGlyph;
  /** @default "white" */
  theme?: ThemeName | Theme;
  /** Width and height, in pixels. @default 118 */
  size?: number;
}
```
<!-- end -->

`glyph` is one of `"up"`, `"down"`, `"left"`, `"right"`, `"open"`, `"close"`, `"back"`, `"yes"`, `"no"`, `"stop"`.

## Mistakes to avoid

- **As a card on a web page.** It is drawn for a small screen in a key, and does not follow `<Gridcom theme>`: pass `theme` to each. On a page use `Panel` or `Frame`.
- **Sentences.** About eleven letters for `label`, seven for `value`.
- **`glyph` together with `value`, `rings` or `trace`.** The glyph takes the place of the value, and the others would lie over it.
- **A picture without the font.** When you turn it into a PNG, load Saira Semi Condensed in what draws it.
