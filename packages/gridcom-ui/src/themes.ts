/** Every colour of the library, as #rrggbb. */
export interface Theme {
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

type Rgb = [number, number, number];
const read = (hex: string): Rgb => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const write = (c: Rgb) => `#${c.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("")}`;

/** `share` of the way from one #rrggbb colour to another. */
export function mix(from: string, to: string, share: number): string {
  const [a, b] = [read(from), read(to)];
  return write([0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * share) as Rgb);
}

/**
 * A whole theme from one colour. The rest is worked out from `light`; pass any of them to set it yourself.
 *
 * createTheme({ light: "#7dffb0" })
 */
export function createTheme(colours: { light: string } & Partial<Theme>): Theme {
  const { light } = colours;
  if (!/^#[0-9a-f]{6}$/i.test(light)) throw new Error(`gridcom-ui: createTheme needs light as #rrggbb, not "${light}"`);
  return {
    hull: mix("#040506", light, 0.012),
    grid: mix("#0a0b0d", light, 0.03),
    card: mix("#090a0c", light, 0.022),
    line: mix("#1a1c1f", light, 0.13),
    onLight: mix("#050607", light, 0.03),
    text: mix("#e6e8ea", light, 0.12),
    quiet: mix("#8d9196", light, 0.16),
    warn: "#ffab2e",
    down: "#ff4438",
    ...colours,
  };
}

/** The themes that come with the library. White is the default. */
export const themes = {
  white: {
    hull: "#050608", grid: "#0e1013", card: "#0a0c0f", line: "#2b3138", light: "#f1f4f7", onLight: "#07090b",
    text: "#dfe3e7", quiet: "#8b929a", warn: "#ffab2e", down: "#ff4438",
  },
  // Amber would be lost in gold, so here "look at this" is blue.
  gold: {
    hull: "#080605", grid: "#14100c", card: "#0f0c09", line: "#3a2f20", light: "#ffc44d", onLight: "#1a1002",
    text: "#f2ebdf", quiet: "#a09480", warn: "#7cc7ff", down: "#ff3b30",
  },
  blue: {
    hull: "#04060d", grid: "#0b1020", card: "#080c18", line: "#22305a", light: "#5c8dff", onLight: "#030818",
    text: "#e3e8f4", quiet: "#8690ab", warn: "#ffab2e", down: "#ff4438",
  },
} satisfies Record<string, Theme>;

export type ThemeName = keyof typeof themes;

/** A theme as the CSS variables styles.css reads: `--gc-light`, `--gc-on-light` and so on. */
export function themeVars(theme: Theme): Record<`--gc-${string}`, string> {
  return Object.fromEntries(
    Object.entries(theme).map(([name, colour]) => [`--gc-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, colour]),
  );
}
