# Timeline

A wide band of time. An item with only `at` is an event, drawn as a mark with a label; one with `until` as well is a span, drawn as a bar. A line shows now. Where events crowd together they become one mark with a number.

The labels are the titles. The time is read off the scale, and written out for the item that is picked. Where people must read exact times at a glance, put a `List` with the time as `value` on the board and the `Timeline` in `detail`.

The arrow keys, Home and End move along the items.

## Example

<!-- example: timeline -->
```tsx
import { type Moment, Timeline } from "gridcom-ui";
import { useState } from "react";

// A day at a made-up cable repair desk. The day is a fixed one, so the line for now is given.
const at = (hour: number, minute = 0) => new Date(2027, 2, 9, hour, minute);

const day: Moment[] = [
  { id: "shift", title: "Day shift", at: at(7), until: at(19) },
  { id: "skua", title: "Skua on passage", at: at(6, 30), until: at(13, 20), sub: "14 knots" },
  { id: "splice", title: "Splice at 2,140 m", at: at(13, 50), until: at(17, 30), sub: "Crew of nine" },
  { id: "power", title: "Shore power off", at: at(9, 40), until: at(10, 25), tone: "warn", sub: "Halifax, planned" },
  { id: "handover", title: "Handover", at: at(7), sub: "Quiet night" },
  { id: "fault", title: "Fault found", at: at(8, 12), tone: "down", sub: "Dakar to Cape Town, 611 km out" },
  { id: "route-1", title: "Traffic moved to the west", at: at(8, 16) },
  { id: "route-2", title: "Second route up", at: at(8, 21) },
  { id: "call", title: "Harbour called", at: at(8, 24) },
  { id: "permit", title: "Permit in", at: at(8, 50) },
  { id: "sail", title: "Loading done", at: at(9, 5) },
  { id: "weather", title: "Swell over 4 m", at: at(11, 35), tone: "warn", sub: "Eases by noon" },
  { id: "grapple", title: "Grapnel down", at: at(13, 25) },
  { id: "aboard", title: "Cable aboard", at: at(13, 48) },
  { id: "test", title: "First light test", at: at(16, 40) },
  { id: "up", title: "Back in service", at: at(18, 5), sub: "If the test holds" },
];

export default function TimelineExample() {
  const [pick, setPick] = useState<string | null>("fault");
  return <Timeline label="Repair, 9 March" items={day} now={at(12, 10)} pick={pick} onPick={setPick} />;
}
```
<!-- end -->

## Props

It also takes the props of a `div`.

<!-- props: timeline TimelineProps Moment Time -->
```ts
interface TimelineProps extends Omit<ComponentProps<"div">, "children"> {
  /** What it is of, for a screen reader: "Tonight". */
  label: string;
  /** In any order. */
  items: Moment[];
  /** The left end. Left out, the first item. */
  from?: Time;
  /** The right end. Left out, the end of the last item. */
  to?: Time;
  /** Hours shown before now. With `ahead`, in place of `from` and `to`: the line for now stays put and time passes behind it. */
  behind?: number;
  /** Hours shown after now. */
  ahead?: number;
  /** Where the line for now is. Left out, it follows the clock; null leaves it out. */
  now?: Time | null;
  /** The `id` of the picked item, or null. An item outside the ends is moved into view. */
  pick?: string | null;
  /** The item picked at the start, when `pick` is left out. */
  defaultPick?: string;
  /** Called with the `id` of the item the user moves to. With none of the three pick props, the timeline is only to look at. */
  onPick?: (id: string) => void;
  /** 5 PM, or 17:00 when false. Left out, what is usual where the reader is. */
  hour12?: boolean;
  /** An IANA time zone: "Asia/Tokyo". Left out, the reader's own. */
  timeZone?: string;
  /** The most rows of labels over the scale. More let more labels show where events crowd. @default 3 */
  lanes?: number;
  /** In pixels at the normal letter size, or "fill" to take all of a panel: then there are only as many rows of labels as fit. Left out, what it needs. */
  height?: number | "fill";
}

interface Moment {
  /** Unique on this timeline. */
  id: string;
  title: string;
  /** When it happens, or starts. */
  at: Time;
  /** When it ends. With it this is a span, drawn as a bar; without it an event, drawn as a mark. */
  until?: Time;
  /** A few more words, shown when it is picked. */
  sub?: string;
  /** Its state, by shape as well as colour. @default "ok" */
  tone?: Tone;
}

/** A moment: a Date, or milliseconds as `Date.now()` gives them. */
type Time = Date | number;
```
<!-- end -->

## Mistakes to avoid

- **Times as text.** `at` and `until` are a `Date` or milliseconds: `new Date("2027-03-09T07:00:00Z")`, not `"07:00"`.
- **Both ways of saying what is shown.** Either `from` and `to`, for a fixed day, or `behind` and `ahead` in hours, for a window that moves with the clock.
- **`pick` without `onPick`.** Then it cannot move. Use both, or `defaultPick`. With none of the three it is only to look at.
- **"Today" worked out on a server.** That is the day the page was built. See "Next.js" in `start.md`.
- **Making `items` anew on every render from `Date.now()`.** Everything would shift each time. Work out the times once.
- **In a narrow panel.** It needs width: `span={12}` on a board.
- **Thousands of items.** Every one is drawn. A few hundred is fine.
