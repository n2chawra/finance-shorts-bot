// Promise: "पर टावर बिना छन्नी छाँटता है, असली चाल तली में है।"
// From the sieve: on "टावर" the sieve, spout and drum drop away and the black crude runs on along the feed line into
// the column; "बिना": the camera pulls back to the whole tower, its front opened a slit to show it glowing inside;
// "छाँटता": its side pipes start running one after another from the top, each its own colour (pale gas, gold petrol,
// amber kerosene, brown diesel); "तली": down to the column's foot, which glows orange-hot, under a ?.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, CrudeColumn, Drum, FlowLine, HeatCore, k01, motion, QuestionMark, Sieve, Spout, World } from "./props";

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tower = m.at("टावर", 13);
  const bina = m.at("बिना", 24);
  const chh = m.at("छाँटता", 39);
  const tali = m.at("तली", 74);
  const pose = camPath(f, [
    { at: 0, pos: [-9.5, 4.3, 11.5], look: [-15, 3.0, 3.0], fov: 40 },
    { at: tower - 2, pos: [22, 30, 48], look: [3, 30, 0], fov: 46, glide: 34 },
    { at: tali - 8, pos: [11, 7.5, 16], look: [0, 6.6, 0.6], fov: 42, glide: 26 },
  ], 22, 0.03, 111);
  const s = (i: number) => k01(f, chh - 6 + i * 7, 14);
  const gone = k01(f, tower - 4, 12);
  const open = 0.55 * k01(f, bina, 20) + 0.15 * k01(f, tali - 6, 20);
  return (
    <World f={f} look={pose.look} shadowBox={pose.pos[2] > 40 ? 60 : 26}>
      <CamNow pose={pose} />
      <Punch f={f} hit={chh} at={[0, 26, 0]} amt={0.01}><CrudeColumn t={f + 834} cut={open} heat={0.75 * k01(f, bina, 20)} inside={false} flows={{ feed: 0.012, gas: 0.012, naphtha: 0.012, kero: 0.012, diesel: 0.012 }} /></Punch>
      <HeatCore k={k01(f, bina + 4, 20) * 0.8} upTo={0.2 + 0.8 * k01(f, bina + 4, 30)} />
      <FlowLine run="feed" fluid="feed" t={f} k={0.32 + 0.68 * k01(f, tower - 2, 22)} />
      <FlowLine run="gas" fluid="gas" scale={2.2} t={f} k={s(0)} />
      <FlowLine run="naphtha" fluid="naphtha" scale={2.2} t={f} k={s(1)} />
      <FlowLine run="kero" fluid="kero" scale={2.2} t={f} k={s(2)} />
      <FlowLine run="diesel" fluid="diesel" scale={2.2} t={f} k={s(3)} />
      <group position={[0, -6 * gone, 0]} scale={1 - 0.999 * k01(f, tower + 8, 4)}>
        <Spout k={1} />
        <Sieve at={[-15, 4.3, 3.2]} k={1} f={f} />
        <Drum at={[-15, 0, 3.2]} level={0.7} f={f} />
      </group>
      <QuestionMark at={[4.6, 9.4, 4.4]} k={k01(f, tali + 2, 10)} s={1.5} t={f} />
    </World>
  );
};
export default Promise;
