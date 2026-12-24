import { Button } from "gridcom-ui";
import { useState } from "react";

export default function ButtonExample() {
  const [mode, setMode] = useState("auto");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
      {["auto", "manual", "off"].map((m) => (
        <Button key={m} lit={m === mode} aria-pressed={m === mode} onClick={() => setMode(m)}>{m}</Button>
      ))}
      <Button tone="down">Stop everything</Button>
      <Button disabled>Not now</Button>
    </div>
  );
}
