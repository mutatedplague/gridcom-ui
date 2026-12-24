import { Facts, type Item, PickList, Split } from "gridcom-ui";
import { useState } from "react";

const rooms: Item[] = [
  { id: "kitchen", title: "Kitchen", value: "21.0 °C", tone: "ok" },
  { id: "study", title: "Study", value: "19.2 °C", tone: "ok" },
  { id: "cellar", title: "Cellar", value: "8.4 °C", tone: "warn" },
];

export default function SplitExample() {
  const [room, setRoom] = useState("cellar");
  const picked = rooms.find((r) => r.id === room);
  return (
    <Split>
      <PickList label="Rooms" items={rooms} pick={room} onPick={setRoom} />
      <Facts columns={2} facts={[{ label: "Room", value: picked?.title }, { label: "Now", value: picked?.value, tone: picked?.tone }]} />
    </Split>
  );
}
