// Cords: "But where is the hic? Your vocal cords, atop your windpipe, snap shut to stop it,"
// The voice box from above, air streaming up through the open gap; "where": slow motion, a badge says so; "vocal": the
// cords' edges light; "cords": their name; "windpipe" (medium): the voice box on top of the windpipe; "snap": they swing
// in; "shut": they close with a gold flash; "stop": the air stalls under them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { BOXA, BlueStage, camKeys, IllTag, k01, pulse, SlowTag, VB, VBC, VoiceBox } from "./props";

const Cords: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const where = m.at("where", 4), vocal = m.at("vocal", 30), cords = m.at("cords", 40), windpipe = m.at("windpipe", 58);
  const snap = m.at("snap", 76), shut = m.at("shut", 84), stop = m.at("stop", 96);
  const slow = k01(f, where, 10);
  // slow motion: the air's own clock runs at a third once "where" is said
  const af = f < where ? f : where + (f - where) * (1 - 0.66 * slow);
  const close = k01(f, snap, Math.max(6, shut - snap + 2));
  return (
    <BlueStage f={f} motes={VB} overlay={<><IllTag /><div style={{ position: "absolute", top: 230, right: 0 }}><SlowTag o={slow} /></div></>}>
      <Camera3D keys={camKeys(p, BOXA)} seed="cords" drift={0.003} />
      <Focus at={VBC} range={0.6} />
      <VoiceBox hit={shut} f={af} shut={close} flash={pulse(f, shut + 2, 10)} air={1} pile={k01(f, stop, 12)} lit={0.6 * k01(f, vocal, 8) * (1 - k01(f, snap, 10))} />
      <Label3D at={[0.06, VB[1] + 0.02, -0.11]} offset={[0.14, 0.12, 0.05]} text="VOCAL CORDS" start={cords} end={snap} px={62} color="#ffe2d6" />
      <Label3D at={[0, 0.3, -0.13]} offset={[0.22, -0.02, 0.05]} text="WINDPIPE" start={windpipe} end={snap + 10} px={58} color="#ffc9d2" />
    </BlueStage>
  );
};
export default Cords;
