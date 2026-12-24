# Gridcom UI: rules for agents

You are building with `gridcom-ui`, React components for sci-fi interfaces. These files belong to the installed version, so trust them over what you remember. In an installed package they are in `node_modules/gridcom-ui/`:

- `docs/start.md`: read this first. Setup, a whole small app, how a screen is put together.
- `docs/<component>.md`: read the page of each component before you use it. Props, a complete example, mistakes to avoid.
- `llms.txt`: the list of pages. `llms-full.txt`: all of them in one file.

## Always

1. Import `"gridcom-ui/styles.css"` once, and `"gridcom-ui/fonts.css"` for the intended look.
2. Put one `<Gridcom>` round everything. Without it there are no colours, no sounds and no alerts.
3. For a dashboard, use `<Board>` with `<BoardPanel>`s. Give each an `id`, a short `title`, a `span` (the spans in a row add up to 12), and a `detail` for when it is open.
4. Before you set `rows`, add up what goes in each panel with the table "What fits" in `docs/board.md`. A panel that is too low scrolls, and on a wall nobody scrolls.
5. On the board show the short version (`List`, `Meter`, `Rings`, `Trace`). In `detail` show the long one (`Split` with a `PickList` and `Facts`, a `Trace` with `height="fill"`).
6. Set `tone` only for its meaning: `"warn"` is look at this, `"down"` is something is wrong. Everything else stays in the theme's one light colour.
7. For your own parts use the variables `--gc-light`, `--gc-text`, `--gc-quiet`, `--gc-line`, `--gc-card`, `--gc-mono`, and never a fixed colour.
8. Put `<SoundControl>` where the user can reach it. Sound is off until they turn it on.

## Never

- No glow, gradient, blur, shimmer, scan lines or see-through fades. No rounded corners. No coloured bar down the left side of a row or a card. This look is thin lines, one light colour, and calm.
- No animation of your own for opening, closing, picking or counting: the components have it, in step with their sounds.
- No `PickList`, buttons or forms on the board itself: a press on a panel opens it. They go in `detail`; a button for the whole screen goes in the `Bar`. (`Globe` and `Timeline` may be used on the board.)
- No high-is-good percentage (battery, tank, score) in `Meter` or `Rings` without your own `tone`: they turn amber from 75 and red from 90.
- No props you have not seen in the docs. TypeScript is right when it disagrees with you.

## Which component

| To show | Use |
|---|---|
| a whole screen | `Gridcom`, `Bar`, `Board`, `BoardPanel` |
| things with a state, to read | `List` |
| things to choose from | `PickList` in a `Split` |
| labelled values about one thing | `Facts` |
| how full, how close to a limit | `Meter`, or `Rings` for up to four that belong together |
| several things with a big number each: tanks, rooms, machines | cells of `Mark`, `Ticker big` and `Meter` in one panel, or a `Readout` for each when there are four readings or more: see `docs/board.md` |
| the last minutes or hours of a reading | `Trace`, with `min`, `max` and `target` for a temperature |
| many small values at once | `Readout` |
| places in the world, links between them | `Globe` |
| what happens when, today | `Timeline` |
| one big number | `Ticker` with `big` |
| a state in a line of text | `Mark` |
| news that cannot wait, a question | `Alert` |
| a start-up sequence | `Boot` |
| the time | `Clock` |
| a key of a macro keypad | `KeyFace` |

## In your project

So that agents find these files, add this to the `AGENTS.md` (or `CLAUDE.md`) at the root of your project:

```md
## Gridcom UI

The interface is made with `gridcom-ui`. Before you write or change any of it, read `node_modules/gridcom-ui/AGENTS.md`, then the page in `node_modules/gridcom-ui/docs/` of each component you use.
```
