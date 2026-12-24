import { StrictMode, useEffect, useState, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "gridcom-ui/styles.css";
import "gridcom-ui/fonts.css";
import "./components.css";
import { Button, createTheme, Frame, Gridcom, Panel, SoundControl, type Theme, type ThemeName } from "gridcom-ui";
import { pages } from "./pages";

const modules = import.meta.glob<{ default: ComponentType }>("../../examples/*.tsx", { eager: true });
const sources = import.meta.glob<string>("../../examples/*.tsx", { eager: true, query: "?raw", import: "default" });

const themes: Record<string, ThemeName | Theme> = { white: "white", gold: "gold", blue: "blue", green: createTheme({ light: "#7dffb0" }) };

function Code({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <details className="code">
      <summary>Code</summary>
      <Button onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}>{copied ? "Copied" : "Copy"}</Button>
      <pre tabIndex={0}><code>{text}</code></pre>
    </details>
  );
}

function Components() {
  const [theme, setTheme] = useState("white");
  return (
    <Gridcom full={false} theme={themes[theme]} className="page">
      <header className="top">
        <div>
          <h1>Gridcom UI</h1>
          <p>React components for sci-fi interfaces. Whole screens: <a href="./index.html">a control room</a>, <a href="./observatory.html">an observatory</a>. Also: <a href="https://github.com/mutatedplague/gridcom-ui">GitHub</a>, <a href="./llms-full.txt">all docs in one file, for an AI</a></p>
        </div>
        <div className="controls">
          {Object.keys(themes).map((name) => (
            <Button key={name} lit={name === theme} aria-pressed={name === theme} onClick={() => setTheme(name)}>{name}</Button>
          ))}
          <SoundControl />
        </div>
      </header>
      <div className="body">
        <nav aria-label="Components">
          {pages.map((p) => <a key={p.file} href={`#${p.file}`}>{p.title}</a>)}
        </nav>
        <main>
          {pages.map((p) => {
            const path = `../../examples/${p.example}.tsx`;
            const Example = modules[path].default;
            return (
              <section key={p.file} id={p.file}>
                <h2>{p.title}</h2>
                <p>{p.summary} <a href={`./docs/${p.file}.md`}>Props and mistakes to avoid</a></p>
                {p.bare ? <Example /> : p.framed ? <Panel title="Example"><Example /></Panel> : <Frame className="plain"><Example /></Frame>}
                <Code text={sources[path]} />
              </section>
            );
          })}
        </main>
      </div>
    </Gridcom>
  );
}

createRoot(document.getElementById("app")!).render(<StrictMode><Components /></StrictMode>);
