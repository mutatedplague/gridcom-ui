import type { ComponentProps } from "react";
import { type Theme, type ThemeName, themes } from "./themes";
import { clamp, type Tone, toneOf } from "./tone";

const GLYPHS = {
  up: "M12 20V5M5.5 11.5 12 5l6.5 6.5",
  down: "M12 4v15M5.5 12.5 12 19l6.5-6.5",
  left: "M20 12H5M11.5 5.5 5 12l6.5 6.5",
  right: "M4 12h15M12.5 5.5 19 12l-6.5 6.5",
  open: "M9.5 4H4v5.5M14.5 4h2.5l3 3v2.5M9.5 20H7l-3-3v-2.5M14.5 20H20v-5.5",
  close: "M4 9.5h5.5V4M20 9.5h-5.5V4M4 14.5h5.5V20M20 14.5h-5.5V20",
  back: "M9 5 4 10l5 5M4 10h13l3 3v7H10",
  yes: "M4.5 12.5 10 18 19.5 6.5",
  no: "M6 6l12 12M18 6 6 18",
  stop: "M7 7h8l2 2v8H9l-2-2z",
};

export type KeyGlyph = keyof typeof GLYPHS;

export interface KeyFaceProps extends Omit<ComponentProps<"svg">, "children"> {
  /** Along the top, in capitals. Eleven letters or so fit. */
  label?: string;
  /** The reading: "76%", "12", "3 up". */
  value?: string;
  /** A quiet line under it. */
  sub?: string;
  /** Colours the reading, and draws a mark beside the label. @default "ok" */
  tone?: Tone;
  /** Filled with light: the key that is on. @default false */
  lit?: boolean;
  /** Up to three percentages, drawn as rings beside the reading. */
  rings?: number[];
  /** Readings from old to new, drawn as a line along the bottom. */
  trace?: number[];
  /** A picture in place of the reading. */
  glyph?: KeyGlyph;
  /** @default "white" */
  theme?: ThemeName | Theme;
  /** Width and height, in pixels. @default 118 */
  size?: number;
}

const short = (text: string, most: number) => (text.length > most ? `${text.slice(0, most - 1).trimEnd()}…` : text);

/**
 * A panel drawn small, for the screens in the keys of a macro keypad. It is one plain SVG with its colours written in,
 * so it can be turned into a picture outside a browser too.
 */
export function KeyFace({ label, value = "", sub, tone = "ok", lit = false, rings, trace, glyph, theme = "white", size = 118, ...rest }: KeyFaceProps) {
  const t: Theme = typeof theme === "string" ? (themes[theme] ?? themes.white) : theme;
  const colour = (of: Tone) => (lit ? t.onLight : of === "warn" ? t.warn : of === "down" ? t.down : of === "idle" ? t.quiet : t.light);
  const quiet = lit ? t.onLight : t.quiet;
  const ink = lit ? t.onLight : t.light;
  const sans = "'Saira Semi Condensed', 'Arial Narrow', sans-serif";
  const cut = 11;
  const long = value.length;
  const letters = rings ? (long > 3 ? 23 : 27) : long <= 4 ? 34 : long <= 5 ? 31 : long <= 6 ? 26 : long <= 7 ? 23 : 20;
  const most = Math.max(1e-9, ...(trace ?? []));
  const line = trace?.map((n, i) => `${(10 + (i / Math.max(1, trace.length - 1)) * 98).toFixed(1)},${(109 - (n / most) * 14).toFixed(1)}`).join(" ");
  const said = [label, value || glyph, sub].filter(Boolean).join(", ");
  const middle = trace ? 56 : 60;
  return (
    <svg {...rest} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 118 118" width={size} height={size} role="img" aria-label={said}>
      <rect width={118} height={118} fill={t.hull} />
      <path d={`M1.5 1.5H${116.5 - cut}L116.5 ${1.5 + cut}V116.5H${1.5 + cut}L1.5 ${116.5 - cut}Z`} fill={lit ? t.light : t.card} stroke={lit ? t.light : t.line} strokeWidth={1.25} />
      {label && (
        <>
          {!lit && <path d="M2 27.5H116" stroke={t.line} />}
          <text x={10} y={20} fontFamily={sans} fontSize={12.5} fontWeight={500} letterSpacing={0.7} fill={quiet}>{short(label.toUpperCase(), 12)}</text>
          {!glyph && (
            <g transform="translate(92 9.5)">
              {tone === "down" ? <path d="M6 .8 11.6 11H.4z" fill={colour(tone)} />
                : tone === "warn" ? <circle cx={6} cy={6} r={4.6} fill="none" stroke={colour(tone)} strokeWidth={2} strokeDasharray="4.8 2.4" />
                : <circle cx={6} cy={6} r={tone === "ok" ? 3.6 : 2.4} fill={colour(tone)} />}
            </g>
          )}
        </>
      )}
      {glyph ? (
        <path d={GLYPHS[glyph]} transform={`translate(37 ${label ? 44 : 37}) scale(1.83)`} fill="none" stroke={colour(tone)} strokeWidth={1.7} />
      ) : (
        <text x={10} y={middle + letters * 0.32} fontFamily="'IBM Plex Mono', ui-monospace, monospace" fontSize={letters} letterSpacing={-0.8} fill={colour(tone)}>{value}</text>
      )}
      {rings?.slice(0, 3).map((percent, i) => {
        const r = 19 - i * 5.6;
        const share = clamp(percent, 0, 100);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: a few fixed rings
          <g key={i} transform={`rotate(-90 86 ${middle})`} fill="none" strokeWidth={3.8}>
            <circle cx={86} cy={middle} r={r} stroke={ink} strokeOpacity={0.17} />
            {share >= 0.5 && <circle cx={86} cy={middle} r={r} pathLength={100} stroke={colour(toneOf(percent))} strokeLinecap="round" strokeDasharray={`${share} 100`} />}
          </g>
        );
      })}
      {sub && <text x={10} y={trace ? 88 : 100} fontFamily={sans} fontSize={14} fontWeight={500} fill={quiet}>{short(sub, 16)}</text>}
      {line && (
        <>
          <polygon points={`10,109 ${line} 108,109`} fill={ink} fillOpacity={0.25} />
          <polyline points={line} fill="none" stroke={ink} strokeWidth={1.4} />
        </>
      )}
    </svg>
  );
}
