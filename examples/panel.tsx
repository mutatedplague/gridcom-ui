import { Panel, Ticker } from "gridcom-ui";

export default function PanelExample() {
  return (
    <Panel title="Seeing" aside="04:12">
      <Ticker big value="0.72″" />
      <p style={{ margin: 0, color: "var(--gc-quiet)" }}>Steady since midnight</p>
    </Panel>
  );
}
