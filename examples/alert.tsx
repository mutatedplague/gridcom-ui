import { Alert, Button } from "gridcom-ui";
import { useState } from "react";

export default function AlertExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button tone="warn" onClick={() => setOpen(true)} sound={false}>Raise an alert</Button>
      <Alert open={open} onClose={() => setOpen(false)} title="Rain in twelve minutes" source="Weather mast">
        <p style={{ margin: "0 0 20px" }}>The dome is still open.</p>
        <Button lit onClick={() => setOpen(false)}>Close the dome</Button>
      </Alert>
    </>
  );
}
