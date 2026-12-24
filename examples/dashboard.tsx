import "gridcom-ui/styles.css";
import "gridcom-ui/fonts.css";
import {
  Alert, Bar, Board, BoardPanel, Boot, Button, Clock, Facts, Gridcom, type Item, List, Mark, Meter, PickList, type Reading, Rings, SoundControl, Split, type ThemeName, Ticker, Trace,
} from "gridcom-ui";
import { useEffect, useState } from "react";

// A whole screen: the night shift at a made-up observatory. The readings are invented and drift by themselves; put
// your own data where useReadings() is.

interface Instrument extends Item {
  facts: { label: string; value: string; tone?: Item["tone"] }[];
}

const instruments: Instrument[] = [
  { id: "mirror", title: "Main mirror", sub: "4.2 m", value: "tracking", tone: "ok", facts: [{ label: "Altitude", value: "61.4°" }, { label: "Azimuth", value: "212.9°" }, { label: "Mirror", value: "−4.1 °C" }, { label: "Focus", value: "+0.02 mm" }] },
  { id: "spectro", title: "Spectrograph", value: "exposing", tone: "ok", facts: [{ label: "Exposure", value: "1,200 s" }, { label: "Order", value: "38 to 92" }, { label: "Slit", value: "0.8″" }, { label: "Lamp", value: "off", tone: "idle" }] },
  { id: "camera", title: "Wide camera", sub: "cooling", value: "−96 °C", tone: "warn", facts: [{ label: "Sensor", value: "−96 °C", tone: "warn" }, { label: "Goal", value: "−110 °C" }, { label: "Ready in", value: "14 min" }, { label: "Filter", value: "r′" }] },
  { id: "dome-1", title: "Dome 1", value: "open", tone: "ok", facts: [{ label: "Shutter", value: "100%" }, { label: "Azimuth", value: "213°" }, { label: "Wind screen", value: "up" }, { label: "Motor", value: "2.1 A" }] },
  { id: "dome-2", title: "Dome 2", sub: "shutter", value: "stuck", tone: "down", facts: [{ label: "Shutter", value: "40%", tone: "down" }, { label: "Azimuth", value: "90°" }, { label: "Wind screen", value: "down" }, { label: "Motor", value: "tripped", tone: "down" }] },
  { id: "guide", title: "Guide scope", value: "locked", tone: "ok", facts: [{ label: "Star", value: "11.2 mag" }, { label: "Error", value: "0.21″" }, { label: "Rate", value: "2 Hz" }, { label: "Lost", value: "0 times" }] },
  { id: "dish", title: "Radio dish", value: "listening", tone: "ok", facts: [{ label: "Band", value: "1.42 GHz" }, { label: "Noise", value: "31 K" }, { label: "Width", value: "20 MHz" }, { label: "Stow", value: "no" }] },
  { id: "laser", title: "Laser guide star", value: "off", tone: "idle", facts: [{ label: "Power", value: "0 W", tone: "idle" }, { label: "Shutter", value: "closed" }, { label: "Aircraft", value: "clear" }, { label: "Last used", value: "Tuesday" }] },
];

const queue: Item[] = [
  ["NGC 6946", "spiral galaxy", "22:40"], ["M 51", "spectrum, red arm", "23:15"], ["HD 189733", "transit", "00:05"], ["M 13", "photometry", "01:30"], ["NGC 7331", "deep field", "02:10"],
  ["Comet watch", "wide camera", "03:00"], ["M 31", "nova search", "03:40"], ["Calibration", "twilight flats", "05:20"],
].map(([title, sub, value]) => ({ id: title, title, sub, value }));

const near = (n: number, by: number, low: number, high: number) => Math.min(high, Math.max(low, n + (Math.random() - 0.5) * by));

/** Made-up readings that change every two seconds. */
function useReadings() {
  const [now, setNow] = useState(() => ({
    down: Array.from({ length: 60 }, (_, i) => 46 + 24 * Math.sin(i / 5) + 9 * Math.sin(i / 1.9)),
    up: Array.from({ length: 60 }, (_, i) => 13 + 6 * Math.sin(i / 7 + 2)),
    cpu: 41, memory: 67, gpu: 78, wind: 5.2,
    seeing: Array.from({ length: 60 }, (_, i) => 0.72 + 0.14 * Math.sin((i - 59) / 6) + 0.05 * Math.sin((i - 59) / 2.3)),
  }));
  useEffect(() => {
    const timer = setInterval(() => {
      setNow((r) => ({
        down: [...r.down.slice(1), near(r.down.at(-1)!, 26, 6, 96)],
        up: [...r.up.slice(1), near(r.up.at(-1)!, 8, 2, 28)],
        cpu: near(r.cpu, 14, 12, 72), memory: near(r.memory, 4, 50, 74), gpu: near(r.gpu, 8, 70, 88), wind: near(r.wind, 1.2, 1, 12), 
        seeing: [...r.seeing.slice(1), near(r.seeing.at(-1)!, 0.04, 0.5, 1.2)],
      }));
    }, 2000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** An hour of made-up readings between 0 and 1, always the same for the same name. */
function drift(name: string) {
  const seed = [...name].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return Array.from({ length: 60 }, (_, i) => 0.42 + 0.24 * Math.sin(seed + i / 9) + 0.1 * Math.sin(seed * 2 + i / 2.3));
}

const mbit = (n: number) => `${n.toFixed(0)} Mb/s`;

export default function Dashboard() {
  const now = useReadings();
  const [theme, setTheme] = useState<ThemeName>("white");
  const [open, setOpen] = useState<string | null>(null);
  const [instrument, setInstrument] = useState("dome-2");
  const [target, setTarget] = useState(queue[2].id);
  const [asking, setAsking] = useState(false);
  const picked = instruments.find((i) => i.id === instrument) ?? instruments[0];
  const next = queue.find((q) => q.id === target) ?? queue[0];
  const computers: Reading[] = [{ label: "CPU", percent: now.cpu }, { label: "Memory", percent: now.memory, warnAt: 90 }, { label: "GPU", percent: now.gpu }];

  const sky = (
    <div style={{ display: "grid", alignContent: "start", gap: "1.25rem" }}>
      <div>
        <div className="gc-label">Seeing</div>
        <Ticker big value={`${now.seeing.at(-1)!.toFixed(2)}″`} />
      </div>
      <Meter label="Wind" percent={(now.wind / 15) * 100} text={`${now.wind.toFixed(1)} m/s`} sub="Domes close at 15 m/s" />
      <Facts columns={2} facts={[{ label: "Outside", value: "−6.3 °C" }, { label: "Humidity", value: "38%" }]} />
    </div>
  );

  return (
    <Gridcom theme={theme}>
      <Boot title="Halden" log={["power bus 48.1 V", "mirror cell, 36 of 36 actuators", "dome 1 open", "dome 2 does not answer", "weather mast, 5 m/s", "link up, 940 Mb/s", "8 targets tonight"]} greeting="Good evening. The sky is clear.">
        <Bar>
          <Clock />
          <div style={{ flexGrow: 1 }}>
            <h1>Halden Ridge Observatory</h1>
            <span><Mark tone="down" label="" /> Dome 2 is stuck. Seven other instruments are fine.</span>
          </div>
          <div style={{ flexDirection: "row", alignItems: "center", justifyContent: "start", gap: 10 }}>
            {(["white", "gold", "blue"] as const).map((name) => (
              <Button key={name} lit={name === theme} aria-pressed={name === theme} onClick={() => setTheme(name)}>{name}</Button>
            ))}
          </div>
          <SoundControl />
        </Bar>

        <Board open={open} onOpenChange={setOpen} rows="1.4fr 1fr">
          <BoardPanel
            id="instruments"
            title="Instruments"
            span={4}
            aside="1 down"
            detail={
              <Split>
                <PickList label="Instruments" items={instruments} pick={instrument} onPick={setInstrument} />
                <div style={{ display: "grid", alignContent: "start", gap: "1.75rem" }}>
                  <div style={{ fontSize: "1.75rem" }}>{picked.title}</div>
                  <Facts columns={4} facts={picked.facts} />
                  <Trace label="Error, last hour" points={drift(picked.id)} format={(n) => `${n.toFixed(2)}″`} max={1} height={150} />
                  {picked.tone === "down" && <div><Button tone="down" sound={false} onClick={() => setAsking(true)}>Reset the motor</Button></div>}
                </div>
              </Split>
            }
          >
            <List items={instruments} />
          </BoardPanel>

          <BoardPanel
            id="queue"
            title="Tonight"
            span={5}
            aside={`${queue.length} targets`}
            detail={
              <Split>
                <PickList label="Targets" items={queue} pick={target} onPick={setTarget} />
                <div style={{ display: "grid", alignContent: "start", gap: "1.75rem" }}>
                  <div style={{ fontSize: "1.75rem" }}>{next.title}</div>
                  <Facts columns={2} facts={[{ label: "Starts", value: next.value }, { label: "What", value: next.sub }, { label: "Moon", value: "31° away" }, { label: "Observer", value: "Night shift" }]} />
                  <Trace label="Height above the horizon tonight" points={drift(next.id)} format={(n) => `${(n * 90).toFixed(0)}°`} max={1} height={150} />
                </div>
              </Split>
            }
          >
            <List items={queue} />
          </BoardPanel>

          <BoardPanel
            id="sky"
            title="Sky"
            span={3}
            detail={
              <Split style={{ height: "100%", alignItems: "stretch" }}>
                {sky}
                <Trace label="Seeing, last hour" points={now.seeing} format={(n) => `${n.toFixed(2)}″`} max={1.2} height="fill" />
              </Split>
            }
          >
            {sky}
          </BoardPanel>

          <BoardPanel id="link" title="Data link" span={5} detail={<Trace label="Last two minutes" names={["down", "up"]} points={now.down} mirror={now.up} format={mbit} height="fill" />}>
            <Trace label="Last two minutes" names={["down", "up"]} points={now.down} mirror={now.up} format={mbit} height="fill" />
          </BoardPanel>

          <BoardPanel id="computers" title="Computers" span={3} detail={<Rings readings={computers} size={280} style={{ gap: "3rem", fontSize: "1.5rem" }} />}>
            <Rings readings={computers} size={128} />
          </BoardPanel>

          <BoardPanel id="storage" title="Storage" span={4}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem 1.75rem" }}>
              <Meter label="Raw frames" percent={58} sub="23.2 of 40 TB" />
              <Meter label="Archive" percent={84} sub="Tape 7 is nearly full" />
              <Meter label="Reduced" percent={31} sub="6.2 of 20 TB" />
              <Meter label="Scratch" percent={12} sub="0.9 of 8 TB" />
            </div>
          </BoardPanel>
        </Board>
      </Boot>

      <Alert open={asking} onClose={() => setAsking(false)} tone="down" title="Reset the shutter motor?" source="Dome 2">
        <p style={{ margin: "0 0 1.25rem" }}>Make sure nobody is on the ladder. The shutter starts to move at once.</p>
        <div style={{ display: "flex", gap: 12 }}>
          <Button lit onClick={() => setAsking(false)}>Reset it</Button>
          <Button onClick={() => setAsking(false)}>Not now</Button>
        </div>
      </Alert>
    </Gridcom>
  );
}
