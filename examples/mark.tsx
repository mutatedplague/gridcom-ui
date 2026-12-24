import { Mark } from "gridcom-ui";

export default function MarkExample() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 28 }}>
      <span><Mark tone="ok" label="" /> Up</span>
      <span><Mark tone="warn" label="" /> Checking again</span>
      <span><Mark tone="down" label="" /> Down</span>
      <span><Mark tone="idle" label="" /> Off</span>
    </div>
  );
}
