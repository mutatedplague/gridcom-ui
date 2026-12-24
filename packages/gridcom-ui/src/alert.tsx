"use client";

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cx } from "./cx";
import { Mark } from "./mark";
import { reducedMotion } from "./reduced";
import { useRootElement, useSound } from "./gridcom";

export interface AlertProps extends Omit<ComponentProps<"div">, "title"> {
  /** Shows it. */
  open: boolean;
  /** Called when it has been up for `hold`, when Escape is pressed, or when its close button is. Set `open` to false here. */
  onClose: () => void;
  /** What it is about, in a few words. */
  title: string;
  /** "warn" for look at this, "down" for something is wrong. @default "warn" */
  tone?: "warn" | "down";
  /** At the right of the title: where it comes from. */
  source?: ReactNode;
  /** How long it stays, in ms. Null keeps it until it is closed. It waits while a pointer or the keyboard is on it. @default 9000 */
  hold?: number | null;
}

/** Comes up in the middle of the screen, over everything, and goes the way it came. */
export function Alert({ open, onClose, title, tone = "warn", source, hold = 9000, className, children, ...rest }: AlertProps) {
  const { play } = useSound();
  const root = useRootElement();
  const [there, setThere] = useState(open);
  const [held, setHeld] = useState(false);
  if (open && !there) setThere(true);

  useEffect(() => {
    if (open) play("alert");
    else if (reducedMotion()) setThere(false);
    if (!open) setHeld(false);
  }, [open, play]);

  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    const press = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault(); // this, and not the board behind it as well
      close.current();
    };
    document.addEventListener("keydown", press, true);
    return () => document.removeEventListener("keydown", press, true);
  }, [open]);
  useEffect(() => {
    if (!open || held || hold == null) return;
    const timer = setTimeout(() => close.current(), hold);
    return () => clearTimeout(timer);
  }, [open, held, hold]);

  if (!there || !root) return null;
  return createPortal(
    <div className="gc-alert-place">
      <div
        {...rest}
        role="alert"
        data-tone={tone}
        data-leaving={!open || undefined}
        className={cx("gc-frame gc-alert", className)}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget && !open) setThere(false);
        }}
      >
        <header className="gc-alert-head">
          <Mark tone={tone} label="" />
          <strong>{title}</strong>
          {source != null && <span className="gc-alert-source">{source}</span>}
          <button type="button" className="gc-back" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </header>
        <div className="gc-alert-body">{children}</div>
      </div>
    </div>,
    root,
  );
}
