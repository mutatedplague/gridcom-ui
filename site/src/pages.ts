export const groups = ["Screen", "Boxes and controls", "Lists and values", "Readings"] as const;

/** The component pages, in the order they are shown. `file` is the page in the package's docs folder. */
export interface Page { file: string; group: (typeof groups)[number]; title: string; summary: string; example: string; bare?: boolean; framed?: boolean }

export const pages: Page[] = [
  { file: "theme", group: "Screen", title: "Gridcom and themes", summary: "White, gold and blue come with it. A new one takes one colour.", example: "theme", bare: true },
  { file: "board", group: "Screen", title: "Board", summary: "Panels in a grid. Press one: it grows out of its place. The arrow keys go to the one beside it, Escape goes back.", example: "board", bare: true },
  { file: "bar", group: "Screen", title: "Bar", summary: "A band along the top of a screen.", example: "bar", bare: true },
  { file: "boot", group: "Screen", title: "Boot", summary: "A start-up sequence. Any key or click skips it.", example: "boot", bare: true },
  { file: "alert", group: "Screen", title: "Alert", summary: "Comes up over everything, and goes the way it came.", example: "alert", framed: true },
  { file: "sound", group: "Screen", title: "Sound", summary: "One short sound for each kind of event, made in code. Off until it is turned on.", example: "sound", framed: true },
  { file: "panel", group: "Boxes and controls", title: "Panel", summary: "A framed box with a title along the top.", example: "panel", bare: true },
  { file: "frame", group: "Boxes and controls", title: "Frame", summary: "The box itself, with two corners cut off.", example: "frame", bare: true },
  { file: "split", group: "Boxes and controls", title: "Split", summary: "Two things beside each other; one under the other where there is no room.", example: "split", framed: true },
  { file: "button", group: "Boxes and controls", title: "Button", summary: "A small framed button.", example: "button", framed: true },
  { file: "pick-list", group: "Lists and values", title: "PickList", summary: "A list with a solid light row that glides to the picked item.", example: "pick-list", framed: true },
  { file: "list", group: "Lists and values", title: "List", summary: "The same rows, to read only.", example: "list", framed: true },
  { file: "facts", group: "Lists and values", title: "Facts", summary: "Labelled values in columns.", example: "facts", framed: true },
  { file: "mark", group: "Lists and values", title: "Mark", summary: "The state of something, by shape as well as colour.", example: "mark", framed: true },
  { file: "globe", group: "Readings", title: "Globe", summary: "A turning globe with places marked on it and arcs between them. It can be pointed at a place.", example: "globe", framed: true },
  { file: "timeline", group: "Readings", title: "Timeline", summary: "A band of time with events, spans and a line for now. Readable when events crowd together.", example: "timeline", framed: true },
  { file: "readout", group: "Readings", title: "Readout", summary: "Many small labelled values close together, that show which one changed.", example: "readout", framed: true },
  { file: "trace", group: "Readings", title: "Trace", summary: "Readings over time, with a second set mirrored below the line.", example: "trace", framed: true },
  { file: "rings", group: "Readings", title: "Rings", summary: "Up to four percentages as rings.", example: "rings", framed: true },
  { file: "meter", group: "Readings", title: "Meter", summary: "One reading over a scale cut into segments.", example: "meter", framed: true },
  { file: "ticker", group: "Readings", title: "Ticker and FlipText", summary: "Numbers that count to their new value, and characters that come up into place.", example: "ticker", framed: true },
  { file: "clock", group: "Readings", title: "Clock", summary: "The time, and if you like the seconds as a ring of sixty marks.", example: "clock", framed: true },
  { file: "key-face", group: "Readings", title: "KeyFace", summary: "A panel drawn small, for the screens in the keys of a macro keypad.", example: "key-face", framed: true },
];
