import { Meter } from "gridcom-ui";

export default function MeterExample() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))", gap: 28 }}>
      <Meter label="Oxygen" percent={64} sub="412 of 640 l" />
      <Meter label="Battery" percent={78} text="9.4 kWh" />
      <Meter label="Coolant" percent={93} sub="Too warm" />
    </div>
  );
}
