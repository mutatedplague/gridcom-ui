import { KeyFace } from "gridcom-ui";

export default function KeyFaceExample() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      <KeyFace label="Servers" value="38%" sub="3 up" rings={[38, 62, 81]} />
      <KeyFace label="Link" value="84 Mb" sub="down" trace={[3, 8, 5, 12, 30, 22, 41, 84, 60, 72]} />
      <KeyFace label="Domes" value="1" sub="stuck" tone="down" />
      <KeyFace label="Queue" value="12" sub="next 04:20" lit />
      <KeyFace glyph="back" label="Back" />
      <KeyFace label="Queue" value="12" sub="next 04:20" theme="gold" />
    </div>
  );
}
