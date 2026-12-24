import { Button, SoundControl, type SoundKind, useSound } from "gridcom-ui";

const kinds: SoundKind[] = ["appear", "pick", "open", "close", "alert"];

export default function SoundExample() {
  const { on, play } = useSound();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <SoundControl />
      {kinds.map((kind) => (
        <Button key={kind} sound={false} disabled={!on} onClick={() => play(kind)}>{kind}</Button>
      ))}
    </div>
  );
}
