import { Facts } from "gridcom-ui";

export default function FactsExample() {
  return (
    <Facts
      columns={3}
      facts={[
        { label: "State", value: "Tracking" },
        { label: "Altitude", value: "61.4°" },
        { label: "Azimuth", value: "212.9°" },
        { label: "Mirror", value: "−4.1 °C" },
        { label: "Guide error", value: "0.9″", tone: "warn" },
        { label: "Laser", value: "off", tone: "idle" },
      ]}
    />
  );
}
