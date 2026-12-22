// Engine: "नीचे एक मशीन, तार को तेल के ज़ोर के खिलाफ़ छोड़ती है।"
// The machine room under the deck, opened by the section cut: "मशीन": the sheaves spin as the cable pays out; "तेल": the cylinder goes
// see-through, amber oil inside; "ज़ोर": the ram drives into the oil and the oil pushes back; "छोड़ती": the cable
// pays out slower and slower, the sheaves slowing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { ArrestEngine } from "../../three/daylight/carrier";
import { Glow } from "../../three/daylight/ejection";
import { Cam, camAt, CV, ENG, k01, Room, World } from "./props";

const Engine: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mashin = m.at("मशीन", 6);
  const tel = m.at("तेल", 30);
  const zor = m.at("ज़ोर", 52);
  const chhod = m.at("छोड़ती", 90);
  const { x0, x1, z, cx } = ENG;
  // in the machine room the cut opened: the cable pays out fast, then slower and slower, and each metre of it drives
  // the ram further into the oil
  const slow = Math.exp(-f / 70);
  const ramAt = (g: number) => 0.5 + 0.35 * (1 - Math.exp(-g / 60));
  const ram = ramAt(f);
  const ramX = (g: number) => x0 + 2 + (x1 - x0 - 6) * ramAt(g);
  // the sheave stack where the cable comes in; on "तेल" along to the ram in the see-through cylinder (and with it);
  // on "छोड़ती" back to see the whole machine paying out
  const pose = camAt(f, [
    { at: 0, pos: [x0 + 5, CV.engineY + 2.6, z - 13], look: [x0 - 1, CV.engineY + 1.3, z], fov: 42 },
    { at: tel - 4, pos: [ramX(tel + 30) + 3, CV.engineY + 2.4, z - 15], look: [ramX(tel + 30) + 1, CV.engineY + 0.2, z], fov: 46 },
  ], 20);
  const push = k01(f, zor, 8);
  return (
    <World f={f + 780} look={pose.look} eye={pose.pos} cutZ={ENG.cutZ}>
      <Cam pose={pose} />
      <Room />
      {CV.wires.map((x, i) => <ArrestWire key={i} x={x} lift={i === 1 ? 0 : 1} />)}
      <Punch f={f} hit={zor} at={[ramX(f), CV.engineY, z]} amt={0.02}>
        <ArrestEngine x0={x0} x1={x1} z={z} ram={ram} see={k01(f, tel, 12)} oil={1} spin={40 + 0.45 * 70 * (1 - slow)} cableX={cx} t={f * (0.4 + slow)} runK={0.35 + 0.6 * slow * k01(f, mashin, 8)} squirt={0.4 * push * slow} topZ={z} wireR={0.32} detail radius={ENG.r} />
      </Punch>
      {/* the oil pushing back on the ram's face */}
      {push > 0.02 && <Glow at={[ramX(f) + 0.7, CV.engineY, z]} s={1.8 + 0.3 * Math.sin(f * 0.6)} color="#ffb347" o={0.55 * push} />}
    </World>
  );
};
export default Engine;
