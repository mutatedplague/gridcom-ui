import { Frame } from "gridcom-ui";

export default function FrameExample() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))", gap: 12 }}>
      <Frame style={{ padding: 20 }}>Ordinary</Frame>
      <Frame lit style={{ padding: 20 }}>Picked</Frame>
      <Frame tone="warn" style={{ padding: 20 }}>Look at this</Frame>
      <Frame tone="down" cut={24} style={{ padding: 20 }}>Down</Frame>
    </div>
  );
}
