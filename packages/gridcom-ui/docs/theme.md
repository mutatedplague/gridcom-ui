# Gridcom and themes

`<Gridcom>` goes once round everything else. It sets the theme, draws the background, and holds the sound setting.

Three themes come with it: `"white"` (the default), `"gold"` and `"blue"`. `createTheme` makes one from a single colour.

## Example

<!-- example: theme -->
```tsx
import { Button, createTheme, Gridcom, Meter, Panel, type Theme, type ThemeName } from "gridcom-ui";
import { useState } from "react";

const mine = createTheme({ light: "#7dffb0" });
const choices: Record<string, ThemeName | Theme> = { white: "white", gold: "gold", blue: "blue", mine };

export default function ThemeExample() {
  const [name, setName] = useState("mine");
  return (
    <Gridcom full={false} theme={choices[name]} style={{ padding: 20 }}>
      <Panel title="Theme" aside={name}>
        <Meter label="Load" percent={62} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
          {Object.keys(choices).map((n) => (
            <Button key={n} lit={n === name} onClick={() => setName(n)}>{n}</Button>
          ))}
        </div>
      </Panel>
    </Gridcom>
  );
}
```
<!-- end -->

## Props

It also takes every prop of a `div`.

<!-- props: gridcom GridcomProps -->
```ts
interface GridcomProps extends ComponentProps<"div"> {
  /** "white", "gold", "blue", or a theme from `createTheme({ light: "#7dffb0" })`. @default "white" */
  theme?: ThemeName | Theme;
  /** Fills the window and stacks its children, so a `Board` takes the height that is left. Set to false to use it inside a page. @default true */
  full?: boolean;
  /** The faint grid behind everything. @default true */
  grid?: boolean;
  /** Start with sound on. Browsers still wait for the first click or key press. @default false */
  defaultSound?: boolean;
  /** 0 to 1. @default 0.5 */
  defaultVolume?: number;
  /** Called when the user changes the sound, to remember it. */
  onSoundChange?: (sound: { on: boolean; volume: number }) => void;
}
```
<!-- end -->

## A theme of your own

`createTheme({ light: "#7dffb0" })` works out the other nine colours from `light`. Pass any of them to set it yourself.

<!-- props: themes Theme ThemeName -->
```ts
/** Every colour of the library, as #rrggbb. */
interface Theme {
  /** Behind everything. */
  hull: string;
  /** The faint grid drawn on the hull. */
  grid: string;
  /** Inside panels. */
  card: string;
  /** Borders and rules. */
  line: string;
  /** The one colour the interface is drawn in. */
  light: string;
  /** Letters on top of `light`. */
  onLight: string;
  /** Ordinary text. */
  text: string;
  /** Labels and secondary text. */
  quiet: string;
  /** Look at this. */
  warn: string;
  /** Something is down. */
  down: string;
}

type ThemeName = keyof typeof themes;
```
<!-- end -->

- Make the theme outside the component, or in a `useMemo`, so it is not worked out again on every render.
- When `light` is close to amber, set `warn` to something else. The gold theme uses blue: `createTheme({ light: "#ffc44d", warn: "#7cc7ff" })`.
- `themeVars(theme)` gives a theme as CSS variables, for something outside `<Gridcom>`.

## Mistakes to avoid

- **Leaving `<Gridcom>` out.** Without it there are no colours, no sound and no place for `Alert`.
- **Putting one inside another, or one round every panel.** One, at the top. A second one is only for showing two themes on one page.
- **`light` that is not `#rrggbb`.** Names, `rgb()`, `oklch()` and three-digit colours throw an error.
- **`full` inside a page.** By default it is as high as the window and does not scroll. Set `full={false}` to use it in part of a page.
- **Changing `--gc-*` variables in your stylesheet.** `<Gridcom>` writes them on its own element, which wins. Pass a theme.
