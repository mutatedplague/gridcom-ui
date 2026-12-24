# Globe

A turning globe with places marked on it, and arcs between them. It can be pointed at a place: then it turns there and stays. A new place in `places` arrives calmly.

It is drawn on a canvas, only while it is on screen and only when something has moved, so it can run all day on a wall.

## Example

<!-- example: globe -->
```tsx
import { type Arc, Button, Globe, type Place } from "gridcom-ui";
import { useState } from "react";

// Landing stations of a made-up cable company.
const stations: Place[] = [
  { id: "bergen", label: "Bergen", lat: 60.4, lon: 5.3 },
  { id: "porto", label: "Porto", lat: 41.1, lon: -8.6 },
  { id: "halifax", label: "Halifax", lat: 44.6, lon: -63.6, tone: "warn" },
  { id: "recife", label: "Recife", lat: -8.1, lon: -34.9 },
  { id: "dakar", label: "Dakar", lat: 14.7, lon: -17.4 },
  { id: "cape-town", label: "Cape Town", lat: -33.9, lon: 18.4, tone: "down" },
  { id: "muscat", label: "Muscat", lat: 23.6, lon: 58.5 },
];
const cables: Arc[] = [
  { from: "bergen", to: "porto" },
  { from: "porto", to: "halifax", tone: "warn" },
  { from: "porto", to: "dakar" },
  { from: "dakar", to: "recife" },
  { from: "dakar", to: "cape-town", tone: "down" },
  { from: "cape-town", to: "muscat" },
];
const extra: Place = { id: "reykjavik", label: "Reykjavík", lat: 64.1, lon: -21.9 };

export default function GlobeExample() {
  const [point, setPoint] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <Globe
        label="Landing stations"
        places={more ? [...stations, extra] : stations}
        arcs={more ? [...cables, { from: "bergen", to: "reykjavik" }] : cables}
        point={point}
        onPick={setPoint}
        start={{ lat: 20, lon: -20 }}
        height={440}
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.625rem" }}>
        <Button onClick={() => setPoint("cape-town")}>Show Cape Town</Button>
        <Button onClick={() => setPoint(null)}>Let it turn</Button>
        <Button onClick={() => setMore((m) => !m)}>{more ? "Close Reykjavík" : "Open Reykjavík"}</Button>
      </div>
    </div>
  );
}
```
<!-- end -->

## Props

It also takes the props of a `div`.

<!-- props: globe GlobeProps -->
```ts
interface GlobeProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is on it, for a screen reader: "Landing stations". */
  label: string;
  /** Marked on the globe, each with its name where there is room. */
  places?: Place[];
  /** Lines through the air from one place to another. */
  arcs?: Arc[];
  /** Turns to a place, by its `id` or by where it is, and stays there. Its label is lit. Null or left out, the globe turns by itself. */
  point?: string | LatLon | null;
  /** Called with the `id` of a place that was pressed, or gone to with the arrow keys. Without it the globe is only to look at. */
  onPick?: (id: string) => void;
  /** Seconds for once round when nothing is pointed at; 0 stands still. @default 180 */
  turn?: number;
  /** The land as dots, or as its outline. @default "dots" */
  land?: "dots" | "lines";
  /** Where it faces when it comes on, and how far north it looks from while it turns. @default { lat: 20, lon: 0 } */
  start?: LatLon;
  /** Height of the drawing in pixels at the normal letter size, or "fill" to take all of a panel. @default 360 */
  height?: number | "fill";
}
```
<!-- end -->

<!-- props: globe-view Place Arc LatLon -->
```ts
interface Place extends LatLon {
  /** Unique on this globe. */
  id: string;
  /** Short: "Oslo". */
  label: string;
  /** Its state, by shape as well as colour, as in `<Mark>`. @default "ok" */
  tone?: Tone;
}

interface Arc {
  /** The `id` of a place. */
  from: string;
  /** The `id` of another. */
  to: string;
  /** "down" is drawn broken, "warn" in amber. @default "ok" */
  tone?: Tone;
}

interface LatLon {
  /** Degrees north; south is negative. */
  lat: number;
  /** Degrees east; west is negative. */
  lon: number;
}
```
<!-- end -->

## Mistakes to avoid

- **`onPick` without keeping `point`.** The globe does not remember what was pressed: `point={point} onPick={setPoint}`. To let it turn again, set `point` to `null`.
- **`lat` and `lon` the wrong way round, or a string.** `lat` is north and comes first; west and south are negative. New York is `{ lat: 40.7, lon: -74 }`.
- **Arcs by name.** `from` and `to` are the `id`s of places that are in `places`.
- **`height="fill"` where nothing has a height.** It takes the height of a `BoardPanel`. Elsewhere give a number.
- **A label for every one of a hundred places.** A label without room is left out until there is some; places that need attention go first.
- **One region on a turning globe.** It would be behind the horizon for half of the time. Set `turn={0}` and `start` to the middle of the region, or a `point`. It cannot be zoomed: for a town or a country use a map.
- **Two kinds of place by colour.** `tone` is only for the state. Say the kind in the `label`: "DC Halifax".
- **Something to see at a `point` that is a `lat` and `lon`.** It only turns there. For a mark, a storm for example, make it a place.
- **Using it as a map.** It has no borders and no small islands. The land is public domain data from Natural Earth.
