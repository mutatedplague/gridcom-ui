"use client";

import { type ComponentProps, useEffect, useState } from "react";
import { cx } from "./cx";
import { rem } from "./rem";
import { FlipText } from "./ticker";

const place = (radius: number, turn: number) => {
  const a = turn * Math.PI * 2 - Math.PI / 2;
  return { x: (50 + Math.cos(a) * radius).toFixed(2), y: (50 + Math.sin(a) * radius).toFixed(2) };
};

export interface SecondsDialProps extends Omit<ComponentProps<"span">, "children"> {
  /** 0 to 59. */
  seconds: number;
  /** Width, in pixels at the normal letter size. @default 72 */
  size?: number;
}

/** The minute as a ring of sixty marks, with a fine ring turning inside it once a minute. */
export function SecondsDial({ seconds, size = 72, className, style, ...rest }: SecondsDialProps) {
  return (
    <span {...rest} className={cx("gc-dial", className)} style={{ width: rem(size), height: rem(size), ...style }} aria-hidden="true">
      <svg viewBox="0 0 100 100">
        {Array.from({ length: 60 }, (_, i) => {
          const [from, to] = [place(i % 5 ? 44 : 41, i / 60), place(49.5, i / 60)];
          // biome-ignore lint/suspicious/noArrayIndexKey: sixty fixed marks
          return <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} data-on={i <= seconds || undefined} />;
        })}
        <text x={50} y={50} dy=".35em">{String(seconds).padStart(2, "0")}</text>
      </svg>
      {/* By itself, so that the graphics card can turn it: inside the other one it would be drawn again for every frame. */}
      <svg viewBox="0 0 100 100" className="gc-dial-ring">
        <circle cx={50} cy={50} r={34} pathLength={99} />
      </svg>
    </span>
  );
}

export interface ClockProps extends Omit<ComponentProps<"div">, "children"> {
  /** The seconds beside the time, as a ring of sixty marks. It moves all the time, so leave it out where people work or rest. @default false */
  dial?: boolean;
  /** 5:14 PM, or 17:14 when false. Left out, what is usual where the reader is. */
  hour12?: boolean;
  /** An IANA time zone: "Asia/Tokyo". Left out, the reader's own. */
  timeZone?: string;
}

/** The time, kept by itself. Empty on a server, and until the page is running. */
export function Clock({ dial = false, hour12, timeZone, className, ...rest }: ClockProps) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const beat = () => {
      setNow(new Date());
      timer = setTimeout(beat, 1000 - (Date.now() % 1000) + 5); // just after the second turns
    };
    beat();
    return () => clearTimeout(timer);
  }, []);
  const parts = now ? new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", hour12, timeZone }).formatToParts(now) : [];
  const period = parts.find((p) => p.type === "dayPeriod")?.value;
  const time = parts.filter((p) => p.type === "hour" || p.type === "minute").map((p) => p.value).join(":");
  return (
    <div {...rest} className={cx("gc-clock", className)}>
      {dial && <SecondsDial seconds={now?.getSeconds() ?? 0} />}
      <FlipText text={time} />
      {period && <span className="gc-clock-period">{period}</span>}
    </div>
  );
}
