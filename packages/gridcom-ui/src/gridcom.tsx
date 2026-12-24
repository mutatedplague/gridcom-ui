"use client";

import { type ComponentProps, createContext, type CSSProperties, useContext, useEffect, useMemo, useState } from "react";
import { cx } from "./cx";
import { createSounds, type PlayOptions, type SoundKind } from "./sound";
import { type Theme, type ThemeName, themes, themeVars } from "./themes";

export interface SoundState {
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

interface Root {
  sound: SoundState;
  element: HTMLElement | null;
}

const nothing = () => {};
const RootContext = createContext<Root>({
  sound: { on: false, volume: 0, setOn: nothing, setVolume: nothing, play: nothing },
  element: null,
});

/** The sound settings and a way to play one. Use it in a component inside `<Gridcom>`. */
export const useSound = () => useContext(RootContext).sound;

/** The element `<Gridcom>` draws, for things that lie over everything. */
export const useRootElement = () => useContext(RootContext).element;

export interface GridcomProps extends ComponentProps<"div"> {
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

/** Goes round everything else: the theme, the background, and the sound. */
export function Gridcom({ theme = "white", full = true, grid = true, defaultSound = false, defaultVolume = 0.5, onSoundChange, className, style, children, ...rest }: GridcomProps) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [sounds] = useState(() => createSounds(defaultVolume));
  const [on, setOn] = useState(defaultSound);
  const [volume, setVolume] = useState(defaultVolume);

  useEffect(() => {
    if (defaultSound) sounds.setOn(true);
    return () => sounds.setOn(false);
  }, [sounds, defaultSound]);

  const sound = useMemo<SoundState>(
    () => ({
      on,
      volume,
      play: sounds.play,
      setOn(next) {
        sounds.setOn(next);
        setOn(next);
        onSoundChange?.({ on: next, volume });
      },
      setVolume(next) {
        sounds.setVolume(next);
        setVolume(next);
        onSoundChange?.({ on, volume: next });
      },
    }),
    [sounds, on, volume, onSoundChange],
  );
  const root = useMemo(() => ({ sound, element }), [sound, element]);
  const colours = typeof theme === "string" ? (themes[theme] ?? themes.white) : theme;

  return (
    <RootContext value={root}>
      <div
        {...rest}
        ref={setElement}
        className={cx("gc", full && "gc-full", grid && "gc-grid", className)}
        style={{ ...themeVars(colours), ...style } as CSSProperties}
      >
        {children}
      </div>
    </RootContext>
  );
}
