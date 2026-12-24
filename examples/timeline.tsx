import { type Moment, Timeline } from "gridcom-ui";
import { useState } from "react";

// A day at a made-up cable repair desk. The day is a fixed one, so the line for now is given.
const at = (hour: number, minute = 0) => new Date(2027, 2, 9, hour, minute);

const day: Moment[] = [
  { id: "shift", title: "Day shift", at: at(7), until: at(19) },
  { id: "skua", title: "Skua on passage", at: at(6, 30), until: at(13, 20), sub: "14 knots" },
  { id: "splice", title: "Splice at 2,140 m", at: at(13, 50), until: at(17, 30), sub: "Crew of nine" },
  { id: "power", title: "Shore power off", at: at(9, 40), until: at(10, 25), tone: "warn", sub: "Halifax, planned" },
  { id: "handover", title: "Handover", at: at(7), sub: "Quiet night" },
  { id: "fault", title: "Fault found", at: at(8, 12), tone: "down", sub: "Dakar to Cape Town, 611 km out" },
  { id: "route-1", title: "Traffic moved to the west", at: at(8, 16) },
  { id: "route-2", title: "Second route up", at: at(8, 21) },
  { id: "call", title: "Harbour called", at: at(8, 24) },
  { id: "permit", title: "Permit in", at: at(8, 50) },
  { id: "sail", title: "Loading done", at: at(9, 5) },
  { id: "weather", title: "Swell over 4 m", at: at(11, 35), tone: "warn", sub: "Eases by noon" },
  { id: "grapple", title: "Grapnel down", at: at(13, 25) },
  { id: "aboard", title: "Cable aboard", at: at(13, 48) },
  { id: "test", title: "First light test", at: at(16, 40) },
  { id: "up", title: "Back in service", at: at(18, 5), sub: "If the test holds" },
];

export default function TimelineExample() {
  const [pick, setPick] = useState<string | null>("fault");
  return <Timeline label="Repair, 9 March" items={day} now={at(12, 10)} pick={pick} onPick={setPick} />;
}
