import { type Item, PickList } from "gridcom-ui";
import { useState } from "react";

const channels: Item[] = Array.from({ length: 24 }, (_, i) => ({
  id: `ch-${i + 1}`,
  title: `Channel ${i + 1}`,
  sub: i % 5 === 3 ? "weak" : undefined,
  value: `${(88 + i * 0.8).toFixed(1)} MHz`,
  tone: i % 5 === 3 ? "warn" : "ok",
}));

export default function PickListExample() {
  const [channel, setChannel] = useState("ch-4");
  return <PickList label="Channels" items={channels} pick={channel} onPick={setChannel} rows={7} />;
}
