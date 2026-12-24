"use client";

import type { ComponentProps } from "react";
import { cx } from "./cx";
import { useSound } from "./gridcom";
import type { SoundKind } from "./sound";
import type { Tone } from "./tone";

export interface ButtonProps extends ComponentProps<"button"> {
  /** Filled with light: the one that is on, or the main thing to do. @default false */
  lit?: boolean;
  /** Colours it when it is about something that needs attention. @default "idle" */
  tone?: Tone;
  /** What a press sounds like; false for nothing. @default "pick" */
  sound?: SoundKind | false;
}

/** A small framed button. It fills with light under the pointer. */
export function Button({ lit = false, tone = "idle", sound = "pick", type = "button", className, onClick, ...rest }: ButtonProps) {
  const { play } = useSound();
  return (
    <button
      {...rest}
      type={type}
      data-lit={lit || undefined}
      data-tone={tone}
      className={cx("gc-frame gc-button", className)}
      onClick={(e) => {
        if (sound) play(sound);
        onClick?.(e);
      }}
    />
  );
}
