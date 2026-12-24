import { Bar, Clock, Mark } from "gridcom-ui";

export default function BarExample() {
  return (
    <Bar>
      <Clock />
      <div style={{ flexGrow: 1 }}>
        <h1>Halden Ridge</h1>
        <span><Mark tone="ok" label="" /> All systems up</span>
      </div>
      <div>−6 °C, clear</div>
    </Bar>
  );
}
