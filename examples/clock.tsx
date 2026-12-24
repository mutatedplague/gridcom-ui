import { Clock } from "gridcom-ui";

export default function ClockExample() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 48 }}>
      <Clock />
      <Clock dial hour12={false} timeZone="Asia/Tokyo" />
    </div>
  );
}
