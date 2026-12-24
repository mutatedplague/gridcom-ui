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
