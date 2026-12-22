// Under: "पर तार टूटता क्यों नहीं? क्योंकि उसका सिरा डेक के नीचे है।"
// "तार": the caught cable stretches into a long V as the jet pulls; "टूटता": it runs fast over the sheave at the deck
// edge, taut, not snapping; "सिरा": the camera follows its end to the deck edge while the ship is sliced open there;
// "नीचे": the cable dives down through the deck into the lit machine room below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { ArrestEngine, CableRun } from "../../three/daylight/carrier";
import { Cam, camAt, CV, ENG, flight, hookPoint, Jet, k01, Room, World } from "./props";

const Under: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const taar = m.at("तार", 2);
  const toot = m.at("टूटता", 22);
  const sira = m.at("सिरा", 60);
  const neeche = m.at("नीचे", 90);
  const fl = flight(f + 60, 0, 1); // caught at about frame 31 of the landing, so it is mid-runout here
  const { cx, z: zA } = ENG;
  // behind the caught cable, looking up the deck at the jet dragging it into a V; on "सिरा" round to the starboard
  // deck sheave where its end goes down, while the ship is sliced open there (the cut slides in from the side); on
  // "नीचे" the camera sinks to show the cable running down through the deck to the machine room under it
  const pose = camAt(f, [
    { at: 0, pos: [cx - 20, CV.deck + 9, CV.laneZ + 5], look: [cx + 34, CV.deck, CV.laneZ - 2], fov: 44 },
    { at: sira - 4, pos: [cx - 9, CV.deck + 5.5, zA - 16], look: [cx + 1, CV.deck - 1.5, zA], fov: 42 },
    { at: neeche, pos: [cx + 5, CV.deck + 2.5, zA - 26], look: [cx - 4, CV.engineY + 2.6, zA], fov: 40 },
  ], 20);
  const cutK = k01(f, sira, 22);
  const cutZ = -CV.half - 2 + (ENG.cutZ + CV.half + 2) * cutK;
  const pull = k01(f, taar, 14);
  return (
    <World f={f + 660} look={pose.look} eye={pose.pos} cutZ={cutK > 0 ? cutZ : undefined}>
      <Cam pose={pose} />
      {CV.wires.map((x, i) => <ArrestWire key={i} x={x} caught={i === 1 ? hookPoint(fl) : null} hot={i === 1 ? 0.25 * pull + 0.35 * k01(f, toot, 6) * (1 - k01(f, sira, 20)) : 0} />)}
      <Jet fl={fl} f={f} hook={1} burner={1} />
      {cutK > 0 && <Room cutZ={cutZ} />}
      {/* the caught cable's end: from the deck-edge sheave straight down through the deck to the engine's sheaves */}
      <CableRun pts={[[cx, CV.deck + 0.1, CV.laneZ - CV.laneHalf], [cx, CV.engineY + 2.6, CV.laneZ - CV.laneHalf], [ENG.x0 - 2.2, CV.engineY + 2.6, zA]]} r={0.3} t={f * 2} k={k01(f, sira - 10, 12)} />
      <Punch f={f} hit={neeche} at={[cx, CV.engineY, zA]} amt={0.015}>
        <ArrestEngine x0={ENG.x0} x1={ENG.x1} z={zA} ram={0.3 + 0.2 * k01(f, neeche, 40)} spin={f * 0.2} cableX={cx} t={f} runK={cutK} topZ={zA} wireR={0.32} radius={ENG.r} />
      </Punch>
    </World>
  );
};
export default Under;
