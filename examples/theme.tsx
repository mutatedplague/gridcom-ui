import { Button, createTheme, Gridcom, Meter, Panel, type Theme, type ThemeName } from "gridcom-ui";
import { useState } from "react";

const mine = createTheme({ light: "#7dffb0" });
const choices: Record<string, ThemeName | Theme> = { white: "white", gold: "gold", blue: "blue", mine };

export default function ThemeExample() {
  const [name, setName] = useState("mine");
  return (
    <Gridcom full={false} theme={choices[name]} style={{ padding: 20 }}>
      <Panel title="Theme" aside={name}>
        <Meter label="Load" percent={62} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
          {Object.keys(choices).map((n) => (
            <Button key={n} lit={n === name} onClick={() => setName(n)}>{n}</Button>
          ))}
        </div>
      </Panel>
    </Gridcom>
  );
}
