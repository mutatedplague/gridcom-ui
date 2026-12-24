import { Trace } from "gridcom-ui";
import { useEffect, useState } from "react";

const wave = (i: number, big: number) => Math.max(0, big * (0.5 + 0.3 * Math.sin(i / 4) + 0.2 * Math.sin(i / 1.7)));

export default function TraceExample() {
  const [end, setEnd] = useState(60);
  useEffect(() => {
    const timer = setInterval(() => setEnd((n) => n + 1), 2000);
    return () => clearInterval(timer);
  }, []);
  const at = Array.from({ length: 60 }, (_, i) => end - 60 + i);
  return (
    <div style={{ display: "grid", gap: 32 }}>
      <Trace
        label="Data link, last two minutes"
        names={["down", "up"]}
        points={at.map((i) => wave(i, 84))}
        mirror={at.map((i) => wave(i + 9, 21))}
        format={(n) => `${n.toFixed(0)} Mb/s`}
        height={120}
      />
      <Trace
        label="Freezer, last hour"
        points={at.map((i) => wave(i, 5) - 21)}
        min={-25}
        max={-10}
        target={-18}
        format={(n) => `${n.toFixed(1)} °C`}
      />
    </div>
  );
}
