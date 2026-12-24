"use client";

import { type ComponentProps, type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { cx } from "./cx";
import { reducedMotion } from "./reduced";
import { useSound } from "./gridcom";

export interface BootProps extends Omit<ComponentProps<"div">, "title"> {
  /** The name shown large in the middle. */
  title: string;
  /** Lines printed one after the other before the title. */
  log?: string[];
  /** Said inside the frame, before the screen comes on. */
  greeting?: ReactNode;
  /** The screen itself. It is mounted when the sequence is over, so a `Board` in it comes on panel by panel. */
  children: ReactNode;
  /** 2 takes twice as long, 0.5 half. @default 1 */
  pace?: number;
  /** Goes straight to the screen: for a page that has started before. @default false */
  skip?: boolean;
  /** Called when the screen comes on. */
  onDone?: () => void;
}

type Stage = "log" | "title" | "frame" | "greeting" | "done";
const LINE = 95; // ms between one line of the log and the next

/** A start-up sequence: a log, a title, a frame that opens from a line, a greeting, and then the screen. Any key or click skips it. */
export function Boot({ title, log = [], greeting, pace = 1, skip = false, onDone, className, children, ...rest }: BootProps) {
  const { play } = useSound();
  const [stage, setStage] = useState<Stage>(skip ? "done" : "log");
  const [lines, setLines] = useState(0);
  const finished = useRef(onDone);
  useEffect(() => {
    finished.current = onDone;
  });
  const told = useRef(false);

  // The sequence is set out once; what it was given at the start is what it plays.
  const script = useRef({ lines: log.length, greeting: greeting != null, pace, skip });
  useEffect(() => {
    const s = script.current;
    if (s.skip) return;
    if (reducedMotion()) {
      setStage("done");
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    let at = 150;
    const then = (wait: number, act: () => void) => {
      timers.push(setTimeout(act, at * s.pace));
      at += wait;
    };
    for (let i = 1; i <= s.lines; i++) {
      then(LINE, () => {
        setLines(i);
        play("pick");
      });
    }
    at += s.lines ? 350 : 0;
    then(1250, () => {
      setStage("title");
      play("appear", { step: 5 });
    });
    then(s.greeting ? 850 : 700, () => {
      setStage("frame");
      play("open");
    });
    if (s.greeting) {
      then(1300, () => {
        setStage("greeting");
        play("appear", { step: 2 });
      });
    }
    const stop = () => {
      timers.forEach(clearTimeout);
      removeEventListener("keydown", end);
      removeEventListener("pointerdown", end);
    };
    const end = () => {
      stop();
      setStage("done");
    };
    then(0, end);
    addEventListener("keydown", end);
    addEventListener("pointerdown", end);
    return stop;
  }, [play]);

  useEffect(() => {
    if (stage !== "done" || told.current) return;
    told.current = true;
    finished.current?.();
  }, [stage]);

  if (stage === "done") return children;
  return (
    <div {...rest} className={cx("gc-boot", className)} data-stage={stage} style={{ "--gc-pace": pace, ...rest.style } as CSSProperties}>
      {stage === "log" && (
        <div className="gc-boot-log" aria-hidden="true">
          {log.slice(0, lines).map((line, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: lines are only added
            <div key={i}>{line}</div>
          ))}
        </div>
      )}
      {stage === "title" && <div className="gc-boot-title">{title}</div>}
      {(stage === "frame" || stage === "greeting") && (
        <div className="gc-frame gc-boot-frame">{stage === "greeting" && <div className="gc-boot-greeting">{greeting}</div>}</div>
      )}
      <span className="gc-hidden" role="status">{title} is starting</span>
    </div>
  );
}
