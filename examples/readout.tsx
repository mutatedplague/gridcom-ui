import { Readout, type ReadoutValue } from "gridcom-ui";
import { useEffect, useState } from "react";

// Made-up readings from the power feed of an undersea cable. One of them changes every second or so.
const start: ReadoutValue[] = [
  { label: "Feed", value: "9.84", unit: "kV" },
  { label: "Current", value: "1.10", unit: "A" },
  { label: "Load", value: "71", unit: "%" },
  { label: "Loss", value: "0.21", unit: "dB/km" },
  { label: "Pairs lit", value: "14", unit: "of 16" },
  { label: "Traffic", value: "18.6", unit: "Tb/s" },
  { label: "Delay", value: "61.2", unit: "ms" },
  { label: "Errors", value: "3", unit: "/h", tone: "warn" },
  { label: "Spare pair", value: null },
  { label: "Repeater 41", value: "0.0", unit: "dBm", tone: "down" },
  { label: "Sea floor", value: "2.4", unit: "°C" },
  { label: "Depth", value: "4,118", unit: "m" },
];
const moving = [0, 5, 6, 3, 5, 10, 0, 1];

export default function ReadoutExample() {
  const [values, setValues] = useState(start);
  useEffect(() => {
    let beat = 0;
    const timer = setInterval(() => {
      const which = moving[beat++ % moving.length];
      setValues((all) => all.map((v, i) => {
        if (i !== which) return v;
        const [now, places] = [Number(start[i].value), String(start[i].value).split(".")[1]?.length ?? 0];
        return { ...v, value: (now * (1 + Math.sin(beat * 1.7) * 0.03)).toFixed(places) };
      }));
    }, 1400);
    return () => clearInterval(timer);
  }, []);
  return <Readout label="Cable feed" values={values} cell={104} />;
}
