"use client";

import type { ComponentProps } from "react";
import { Button } from "./button";
import { cx } from "./cx";
import { useSound } from "./gridcom";

export interface SoundControlProps extends Omit<ComponentProps<"div">, "children"> {
  /** On the button. @default "Sound" */
  label?: string;
}

/** Turns the sound on and off, and sets how loud it is. */
export function SoundControl({ label = "Sound", className, ...rest }: SoundControlProps) {
  const { on, volume, setOn, setVolume, play } = useSound();
  return (
    <div {...rest} className={cx("gc-sound", className)}>
      <Button lit={on} aria-pressed={on} sound={false} onClick={() => setOn(!on)}>{label}</Button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        disabled={!on}
        aria-label={`${label} volume`}
        onChange={(e) => {
          setVolume(Number(e.target.value));
          play("pick");
        }}
      />
    </div>
  );
}
