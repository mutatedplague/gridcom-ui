# Sound

One short, dry sound for each kind of event, made in code as it plays: there are no audio files. The components play them by themselves, in step with their motion. **Sound is off until the user turns it on.** `<SoundControl>` is the switch and the volume.

| Sound | Played by |
|---|---|
| `"appear"` | each panel as the board comes on, one step higher each time |
| `"pick"` | `PickList`, `Button`, a place on a `Globe`, an item on a `Timeline` |
| `"open"`, `"close"` | `Board` |
| `"alert"` | `Alert` |

## Example

<!-- example: sound -->
```tsx
import { Button, SoundControl, type SoundKind, useSound } from "gridcom-ui";

const kinds: SoundKind[] = ["appear", "pick", "open", "close", "alert"];

export default function SoundExample() {
  const { on, play } = useSound();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <SoundControl />
      {kinds.map((kind) => (
        <Button key={kind} sound={false} disabled={!on} onClick={() => play(kind)}>{kind}</Button>
      ))}
    </div>
  );
}
```
<!-- end -->

## Props

<!-- props: sound-control SoundControlProps -->
```ts
interface SoundControlProps extends Omit<ComponentProps<"div">, "children"> {
  /** On the button. @default "Sound" */
  label?: string;
}
```
<!-- end -->

`useSound()` works in any component inside `<Gridcom>`:

<!-- props: gridcom SoundState -->
```ts
interface SoundState {
  /** Whether sound is on. It starts off. */
  on: boolean;
  /** 0 to 1. */
  volume: number;
  /** Call it from a click or a key press: browsers allow sound only after one. */
  setOn(on: boolean): void;
  setVolume(volume: number): void;
  /** Plays a sound, if sound is on. */
  play(kind: SoundKind, options?: PlayOptions): void;
}
```
<!-- end -->

<!-- props: sound SoundKind PlayOptions -->
```ts
/** One sound for each kind of thing that happens. */
type SoundKind = "appear" | "pick" | "open" | "close" | "alert";

interface PlayOptions {
  /** Seconds from now, to land in step with something that moves later. */
  delay?: number;
  /** Which one in a row this is: each is a step higher than the one before. */
  step?: number;
}
```
<!-- end -->

## Remember the choice

`localStorage` is only there in a browser. In Next.js let the browser draw the screen: see "Next.js" in `start.md`.

```tsx
import { Board, BoardPanel, Gridcom, SoundControl } from "gridcom-ui";

const saved = () => JSON.parse(localStorage.getItem("sound") ?? '{"on":false,"volume":0.5}') as { on: boolean; volume: number };

export default function App() {
  const { on, volume } = saved();
  return (
    <Gridcom defaultSound={on} defaultVolume={volume} onSoundChange={(sound) => localStorage.setItem("sound", JSON.stringify(sound))}>
      <SoundControl />
      <Board>
        <BoardPanel id="one" title="One" span={12}>Ready</BoardPanel>
      </Board>
    </Gridcom>
  );
}
```

With `defaultSound` the browser still keeps the page silent until the first click or key press.

## Mistakes to avoid

- **Turning sound on for the user.** Leave it off, and show a `<SoundControl>`.
- **Calling `play` for what a component already sounds.** You would hear it twice. To use another sound for a button, pass `sound="open"`; for none, `sound={false}`.
- **A sound for every new reading.** Sounds are for what someone did, and for alerts.
- **`useSound()` in the component that renders `<Gridcom>`.** It must be inside. There it does nothing.
- **Adding audio files to match.** Use `play(kind, { step })`: each step is a little higher. `createSounds()` gives the same sounds without React.
