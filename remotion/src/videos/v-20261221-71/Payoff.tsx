// Payoff: "नदी के नीचे के {fact1} मीटर, ट्रेन {fact4} सेकंड में सूखी पार करती है।"
// Back in the river cut: "नदी": a board on the tunnel wall unrolls with the length under the river; "ट्रेन": the train
// enters and races along; "सेकंड": its front screen shows the crossing time as it passes close; "सूखी": it runs on,
// the tunnel dry behind it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { MetroTrain, RiverSpan, TunnelHalf, WallBoard } from "../../three/daylight/metro";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, Diorama, k01, MT, trainX } from "./props";

type Params = { fig?: { len?: string; sec?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const nadi = m.at("नदी", 4);
  const neeche = m.at("नीचे", 20);
  const train = m.at("ट्रेन", 50);
  const sec = m.at("सेकंड", 80);
  const sookhi = m.at("सूखी", 100);
  const paar = m.at("पार", 115);
  const nose = trainX(f, train - 10, -36, 0.55) + 0.6 * Math.max(0, f - paar);
  const pose = camAt(f, [
    { at: 0, pos: [6, -9, 44], look: [2, -15, 0], fov: 44 },
    { at: nadi, pos: [4, -22, 18], look: [2, -24, -1.6], fov: 44 },
    { at: train, pos: [-6, -23, 16], look: [-6, -25, -1], fov: 44 },
    { at: sec, pos: [Math.min(nose + 6, 30), -24.2, 7], look: [Math.min(nose, 24), -24, 0], fov: 44 },
    { at: sookhi, pos: [10, -21, 26], look: [10, -25, -1], fov: 44 },
    { at: paar, pos: [22, -19, 34], look: [22, -24, -1], fov: 44 },
  ], 16);
  return (
    <Diorama overlay={<SourceLine p={p} />} f={f + 900} look={pose.look}>
      <Cam pose={pose} />
      <TunnelHalf />
      <RiverSpan k={k01(f, neeche, 30)} />
      <Punch f={f} hit={nadi + 10} at={[2, MT.axis + 2.15, -1.75]} amt={0.05}><WallBoard at={[2, MT.axis + 2.15, -1.75]} w={2.6} label="RIVER" text={`${fig.len ?? ""} m`} k={k01(f, nadi, 12)} /></Punch>
      <Punch f={f} hit={train} at={[nose, MT.axis, 0]} amt={0.03}><MetroTrain x={nose} cars={4} display={{ label: "SECONDS", text: `${fig.sec ?? ""} s`, k: k01(f, sec - 4, 10) }} /></Punch>
    </Diorama>
  );
};
export default Payoff;
