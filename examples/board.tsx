import { Board, BoardPanel, Facts, type Item, List, Meter, PickList, Rings, Split } from "gridcom-ui";
import { useState } from "react";

const pumps: Item[] = [
  { id: "intake", title: "Intake", value: "41 l/s", tone: "ok" },
  { id: "filter", title: "Filter", value: "38 l/s", tone: "ok" },
  { id: "return", title: "Return", value: "12 l/s", tone: "warn" },
  { id: "drain", title: "Drain", value: "off", tone: "idle" },
];

export default function BoardExample() {
  const [open, setOpen] = useState<string | null>(null);
  const [pump, setPump] = useState("return");
  const picked = pumps.find((p) => p.id === pump);
  return (
    <Board open={open} onOpenChange={setOpen} columns={6} style={{ height: 420 }}>
      <BoardPanel
        id="pumps"
        title="Pumps"
        span={3}
        detail={
          <Split>
            <PickList label="Pumps" items={pumps} pick={pump} onPick={setPump} />
            <Facts columns={2} facts={[{ label: "Pump", value: picked?.title }, { label: "Flow", value: picked?.value, tone: picked?.tone }]} />
          </Split>
        }
      >
        <List items={pumps} />
      </BoardPanel>
      <BoardPanel id="tanks" title="Tanks" span={3} detail={<Rings size={220} readings={[{ label: "North", percent: 62 }, { label: "South", percent: 81 }]} />}>
        <Rings readings={[{ label: "North", percent: 62 }, { label: "South", percent: 81 }]} />
      </BoardPanel>
      <BoardPanel id="power" title="Power" span={6}>
        <Meter label="Load" percent={57} sub="6.8 of 12 kW" />
      </BoardPanel>
    </Board>
  );
}
