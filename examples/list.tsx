import { List } from "gridcom-ui";

export default function ListExample() {
  return (
    <List
      limit={3}
      items={[
        { id: "a", title: "Greenhouse", value: "21.4 °C", tone: "ok" },
        { id: "b", title: "Cold store", sub: "door open", value: "6.1 °C", tone: "warn" },
        { id: "c", title: "Workshop", value: "no signal", tone: "down" },
        { id: "d", title: "Attic", value: "18.0 °C", tone: "ok" },
      ]}
    />
  );
}
