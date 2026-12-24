import { Button, FlipText, Ticker } from "gridcom-ui";
import { useState } from "react";

export default function TickerExample() {
  const [visitors, setVisitors] = useState(8617);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 32px", fontFamily: "var(--gc-mono)" }}>
      <Ticker big value={visitors.toLocaleString("en-US")} />
      <FlipText text={visitors.toLocaleString("en-US")} style={{ fontSize: "2.75rem", fontWeight: 300 }} />
      <Button onClick={() => setVisitors((n) => n + 137)}>Count on</Button>
    </div>
  );
}
