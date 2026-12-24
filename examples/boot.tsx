import { Boot, Button, Panel } from "gridcom-ui";
import { useState } from "react";

const log = ["power bus 48.1 V", "clock in step", "link up, 940 Mb/s", "12 of 12 sensors answer", "ready"];

export default function BootExample() {
  const [run, setRun] = useState(0);
  return (
    <div style={{ display: "grid", height: 320 }}>
      <Boot key={run} title="Aurora" log={log} greeting="Good evening">
        <Panel title="Station">
          <Button onClick={() => setRun(run + 1)}>Start again</Button>
        </Panel>
      </Boot>
    </div>
  );
}
