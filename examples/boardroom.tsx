import "gridcom-ui/styles.css";
import "gridcom-ui/fonts.css";
import {
  type Arc, Bar, Board, BoardPanel, Button, Clock, Globe, Gridcom, type Item, List, Mark, type Moment, PickList, type Place, Readout, type ReadoutValue, SoundControl, type ThemeName, Timeline, Trace,
} from "gridcom-ui";
import { useEffect, useState } from "react";

// A whole screen: the control room of a made-up company that looks after cables on the sea floor. All of it is
// invented and drifts by itself; put your own data where useFeed() is and in the lists below.

const stations: Place[] = [
  { id: "bergen", label: "Bergen", lat: 60.4, lon: 5.3 },
  { id: "porto", label: "Porto", lat: 41.1, lon: -8.6 },
  { id: "halifax", label: "Halifax", lat: 44.6, lon: -63.6, tone: "warn" },
  { id: "recife", label: "Recife", lat: -8.1, lon: -34.9 },
  { id: "dakar", label: "Dakar", lat: 14.7, lon: -17.4 },
  { id: "luanda", label: "Luanda", lat: -8.8, lon: 13.2 },
  { id: "cape-town", label: "Cape Town", lat: -33.9, lon: 18.4, tone: "down" },
  { id: "muscat", label: "Muscat", lat: 23.6, lon: 58.5 },
  { id: "kochi", label: "Kochi", lat: 9.9, lon: 76.3 },
  { id: "penang", label: "Penang", lat: 5.4, lon: 100.3 },
  { id: "perth", label: "Perth", lat: -31.9, lon: 115.9 },
  { id: "naha", label: "Naha", lat: 26.2, lon: 127.7 },
  { id: "suva", label: "Suva", lat: -18.1, lon: 178.4, tone: "idle" },
  { id: "hilo", label: "Hilo", lat: 19.7, lon: -155.1 },
  { id: "seattle", label: "Seattle", lat: 47.6, lon: -122.3 },
  { id: "arica", label: "Arica", lat: -18.5, lon: -70.3 },
];
const ship: Place = { id: "skua", label: "Skua, repair ship", lat: -11.5, lon: -4.5 };

const cables: Arc[] = [
  ["bergen", "porto"], ["porto", "halifax", "warn"], ["porto", "dakar"], ["dakar", "recife"], ["dakar", "luanda"], ["dakar", "cape-town", "down"], ["luanda", "cape-town"],
  ["cape-town", "muscat"], ["muscat", "kochi"], ["kochi", "penang"], ["penang", "perth"], ["penang", "naha"], ["naha", "hilo"], ["hilo", "seattle"], ["hilo", "suva", "idle"], ["arica", "recife"], ["seattle", "arica"],
].map(([from, to, tone]) => ({ from, to, tone }) as Arc);

/** What happens today, and where. Times are in minutes from when the page was opened. */
const plan: [id: string, place: string, title: string, from: number, until?: number, tone?: Moment["tone"], sub?: string][] = [
  ["skua", "skua", "Skua on passage", -205, 95, undefined, "14 knots"],
  ["splice", "skua", "Splice at 4,118 m", 125, 345, undefined, "Crew of nine"],
  ["shift", "bergen", "Day shift, Bergen", -150, 330],
  ["power", "halifax", "Shore power off", -62, 38, "warn", "On batteries, planned"],
  ["survey", "naha", "Route survey", 60, 260],
  ["handover", "bergen", "Handover", -150, undefined, undefined, "Quiet night"],
  ["fault", "cape-town", "Fault found", -118, undefined, "down", "Dakar to Cape Town, 611 km out"],
  ["moved", "luanda", "Traffic moved to Luanda", -114],
  ["second", "luanda", "Second pair lit", -109],
  ["called", "dakar", "Harbour called", -96],
  ["permit", "dakar", "Permit in", -71],
  ["swell", "skua", "Swell over 4 m", 22, undefined, "warn", "Eases in an hour"],
  ["test", "kochi", "Line test", 48],
  ["grapnel", "skua", "Grapnel down", 104],
  ["aboard", "skua", "Cable aboard", 121],
  ["light", "cape-town", "First light", 318, undefined, undefined, "If the splice holds"],
  ["back", "cape-town", "Back in service", 372],
];

const traffic: ReadoutValue[] = [
  ["Bergen – Porto", 21.4], ["Porto – Halifax", 17.9, "warn"], ["Porto – Dakar", 24.6], ["Dakar – Recife", 12.2], ["Dakar – Luanda", 30.8], ["Dakar – Cape Town", 0, "down"],
  ["Luanda – Cape Town", 28.3], ["Cape Town – Muscat", 9.7], ["Muscat – Kochi", 15.1], ["Kochi – Penang", 18.8], ["Penang – Perth", 11.3], ["Penang – Naha", 22.9],
  ["Naha – Hilo", 19.5], ["Hilo – Seattle", 26.7], ["Arica – Recife", 6.4], ["Seattle – Arica", 8.2], ["Hilo – Suva", null],
].map(([label, value, tone]) => ({ label, value: typeof value === "number" ? value.toFixed(1) : null, unit: "Tb/s", tone }) as ReadoutValue);

// What matters is near the top: a low window shows only the first rows.
const power: ReadoutValue[] = [
  { label: "Feed A", value: "9.84", unit: "kV" }, { label: "Feed B", value: "9.79", unit: "kV" }, { label: "Current", value: "1.10", unit: "A" }, { label: "Earth", value: "0.02", unit: "A" },
  { label: "Repeaters", value: "1,186" }, { label: "Silent", value: "1", tone: "down" }, { label: "Errors", value: "3", unit: "/h", tone: "warn" }, { label: "Swell", value: "4.1", unit: "m", tone: "warn" },
  { label: "Pairs lit", value: "214", unit: "of 232" }, { label: "Delay", value: "61.2", unit: "ms" }, { label: "Loss", value: "0.21", unit: "dB/km" }, { label: "Deepest", value: "7,204", unit: "m" },
  { label: "Sea floor", value: "2.4", unit: "°C" }, { label: "Wind", value: "11.6", unit: "m/s" }, { label: "Skua", value: "14.0", unit: "kn" }, { label: "Batteries", value: "96", unit: "%" },
  { label: "Air", value: "7.3", unit: "°C" }, { label: "Halls", value: "21.5", unit: "°C" }, { label: "Humidity", value: "41", unit: "%" }, { label: "Diesel", value: "88", unit: "%" },
  { label: "Alarms", value: "2" }, { label: "On call", value: "9" }, { label: "Ships", value: "4" }, { label: "At sea", value: "1" },
];
const steady = new Set(["Pairs lit", "Errors", "Repeaters", "Silent", "Deepest", "Alarms", "On call", "Ships", "At sea", "Dakar – Cape Town", "Hilo – Suva"]);

/** Moves a few values a little, each round its first one. */
const drift = (all: ReadoutValue[], from: ReadoutValue[], count: number) => {
  const which = new Set(Array.from({ length: count }, () => Math.floor(Math.random() * all.length)));
  return all.map((v, i) => {
    if (!which.has(i) || steady.has(v.label)) return v;
    const first = String(from[i].value);
    return { ...v, value: (Number(first) * (1 + (Math.random() - 0.5) * 0.06)).toFixed(first.split(".")[1]?.length ?? 0) };
  });
};

/** Made-up readings: two or three change every second and a half. */
function useFeed() {
  const [feed, setFeed] = useState(() => ({
    traffic, power,
    east: Array.from({ length: 60 }, (_, i) => 148 + 22 * Math.sin(i / 6) + 7 * Math.sin(i / 1.7)),
    west: Array.from({ length: 60 }, (_, i) => 104 + 15 * Math.sin(i / 8 + 2) + 6 * Math.sin(i / 2.1)),
  }));
  useEffect(() => {
    let beat = 0;
    const timer = setInterval(() => {
      beat++;
      setFeed((f) => {
        const next = (all: number[], middle: number) => [...all.slice(1), middle + (all.at(-1)! - middle) * 0.9 + (Math.random() - 0.5) * 8];
        return { traffic: beat % 2 ? drift(f.traffic, traffic, 2) : f.traffic, power: beat % 2 ? f.power : drift(f.power, power, 2), east: beat % 2 ? next(f.east, 148) : f.east, west: beat % 2 ? next(f.west, 104) : f.west };
      });
    }, 1500);
    return () => clearInterval(timer);
  }, []);
  return feed;
}

/** An hour of made-up load, always the same for the same station. */
const load = (id: string) => {
  const seed = [...id].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return Array.from({ length: 60 }, (_, i) => 48 + 20 * Math.sin(seed + i / 8) + 8 * Math.sin(seed * 2 + i / 2.1));
};
const degrees = (n: number, plus: string, minus: string) => `${Math.abs(n).toFixed(1)}° ${n < 0 ? minus : plus}`;
const STATE = { ok: "In service", warn: "On batteries", down: "One cable cut", idle: "Resting" };

/** The same values at full size: rows to read from across the room. */
function Rows({ values }: { values: ReadoutValue[] }) {
  const items = values.map((v): Item => ({ id: v.label, title: v.label, value: v.value == null ? "–" : [v.value, v.unit].filter(Boolean).join(" "), tone: v.value == null ? "idle" : v.tone ?? "ok" }));
  const half = Math.ceil(items.length / 2);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(20rem, 100%), 1fr))", columnGap: "3rem" }}>
      <List items={items.slice(0, half)} />
      <List items={items.slice(half)} />
    </div>
  );
}

export default function Boardroom() {
  const feed = useFeed();
  const [theme, setTheme] = useState<ThemeName>("white");
  const [open, setOpen] = useState<string | null>(null);
  const [opened] = useState(() => Date.now());
  const [places, setPlaces] = useState(stations);
  const [event, setEvent] = useState<string | null>(null);
  const [point, setPoint] = useState<string | null>(null);

  // The repair ship reports where it is a little after the start: a new place on the globe.
  useEffect(() => {
    const timer = setTimeout(() => setPlaces([...stations, ship]), 8000);
    return () => clearTimeout(timer);
  }, []);

  const [day] = useState<Moment[]>(() => [...plan].sort((a, b) => a[3] - b[3]).map(([id, , title, from, until, tone, sub]) => ({ id, title, at: opened + from * 60_000, until: until === undefined ? undefined : opened + until * 60_000, tone, sub })));
  const station = places.find((p) => p.id === point) ?? stations[6];
  const state = station.tone ?? "ok";
  const entries: Item[] = day.map((m) => ({ id: m.id, title: m.title, sub: m.sub, tone: m.tone ?? "ok", value: new Intl.DateTimeFormat(undefined, { timeStyle: "short" }).format(m.at) }));
  /** An entry of the day, and the globe turns to where it happens. */
  const goTo = (id: string) => {
    setEvent(id);
    const place = plan.find((p) => p[0] === id)?.[1];
    setPoint(places.some((p) => p.id === place) ? place! : null);
  };
  const tbit = (n: number) => `${n.toFixed(0)} Tb/s`;

  return (
    <Gridcom theme={theme}>
      <Bar>
        <Clock />
        <div style={{ flexGrow: 1 }}>
          <h1>Petrel Deep Sea Cables</h1>
          <span><Mark tone="down" label="" /> Dakar to Cape Town is cut. Its traffic goes by Luanda.</span>
        </div>
        <div style={{ flexDirection: "row", alignItems: "center", justifyContent: "start", gap: "0.625rem" }}>
          {(["white", "gold", "blue"] as const).map((name) => (
            <Button key={name} lit={name === theme} aria-pressed={name === theme} onClick={() => setTheme(name)}>{name}</Button>
          ))}
        </div>
        <SoundControl />
      </Bar>

      <Board open={open} onOpenChange={setOpen} rows="1fr 1fr clamp(15.25rem, 26vh, 17.5rem)">
        <BoardPanel id="traffic" title="Cables" span={3} aside="17" detail={<Rows values={feed.traffic} />}>
          <Readout label="Traffic by cable" values={feed.traffic} cell={116} height="fill" />
        </BoardPanel>

        <BoardPanel id="globe" title="Network" span={6} rowSpan={2} aside={point ? <Button style={{ minHeight: "1.5rem", padding: "0 0.75rem", fontSize: "0.8125rem" }} onClick={() => { setPoint(null); setEvent(null); }}>Let it turn</Button> : "16 stations"}>
          <Globe label="Network" places={places} arcs={cables} point={point} onPick={(id) => { setPoint(id); setEvent(null); }} start={{ lat: 16, lon: -12 }} height="fill" />
        </BoardPanel>

        <BoardPanel id="power" title="Plant" span={3} aside="all sites" detail={<Rows values={feed.power} />}>
          <Readout label="Plant" values={feed.power} cell={88} height="fill" />
        </BoardPanel>

        <BoardPanel
          id="station"
          title={station.label}
          span={3}
          tone={state === "down" || state === "warn" ? state : "idle"}
          aside={STATE[state]}
          detail={
            <div style={{ display: "grid", gap: "1.5rem" }}>
              <span style={{ color: "var(--gc-quiet)", fontFamily: "var(--gc-mono)" }}>{degrees(station.lat, "N", "S")} {degrees(station.lon, "E", "W")}</span>
              <Trace label="Load, last hour" points={load(station.id)} format={(n) => `${n.toFixed(0)}%`} max={100} height={280} />
              <Rows values={feed.traffic.filter((v) => v.label.split(" – ").includes(station.label))} />
            </div>
          }
        >
          <Trace label="Load, last hour" points={load(station.id)} format={(n) => `${n.toFixed(0)}%`} max={100} height="fill" />
        </BoardPanel>

        <BoardPanel id="total" title="All traffic" span={3}>
          <Trace label="2 min" names={["east", "west"]} points={feed.east} mirror={feed.west} format={tbit} height="fill" />
        </BoardPanel>

        <BoardPanel
          id="day"
          title="Today"
          span={12}
          aside={`${plan.length} entries`}
          detail={
            <div style={{ display: "grid", gap: "1.5rem" }}>
              <Timeline label="Today" items={day} behind={3.5} ahead={6.5} pick={event} onPick={goTo} lanes={4} />
              <PickList label="All entries" items={entries} pick={event} onPick={goTo} rows={10} rowHeight={40} />
            </div>
          }
        >
          <Timeline label="Today" items={day} behind={3.5} ahead={6.5} pick={event} onPick={goTo} height="fill" />
        </BoardPanel>
      </Board>
    </Gridcom>
  );
}
