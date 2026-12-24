import { Rings } from "gridcom-ui";

export default function RingsExample() {
  return (
    <Rings
      size={120}
      readings={[
        { label: "CPU", percent: 38 },
        { label: "Memory", percent: 82, warnAt: 90, downAt: 97 },
        { label: "Disk", percent: 91 },
      ]}
    />
  );
}
