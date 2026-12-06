// Load: "अब बस का वज़न बाँहों से होकर किनारों में उतरता है, नदी में नहीं।"
// The whole bridge at sunrise; "बस": the red bus on the middle, its weight glowing under it; "बाँहों": the glow
// runs out along the river arms; "किनारों": it reaches the towers and pours down; "उतरता": red particles stream
// into the bank under the tower's foot (studied: contact stress); "नदी": back low beside the middle, the river
// untouched, the bus rolling on (the hook's first view: the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ContactStress } from "../../three/daylight/study";
import { HowrahBridge, LoadFlow, Vehicle, Punch } from "../../three/daylight/howrah";
import { busX, Cam, camAt, FIRST, HB, k01, Traffic, World } from "./props";

const Load: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bas = m.at("बस", 6);
  const banhon = m.at("बाँहों", 26);
  const kinare = m.at("किनारों", 48);
  const utarta = m.at("उतरता", 62);
  const nadi = m.at("नदी", 86);
  const pose = camAt(f, [
    { at: 0, pos: [236, 52, 84], look: [0, 20, 0], fov: 50 },
    { at: kinare, pos: [-72, 16, 58], look: [-115, 8, 0], fov: 46 },
    { at: utarta, pos: [-78, 8, 52], look: [-115, 1, 0], fov: 46 },
    { at: nadi, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
  ], 20);
  const bx = busX(Math.max(0, f - nadi) - 10);
  const reach = Math.min(1, Math.max(0, (f - bas) / Math.max(30, utarta - bas + 8)));
  const fade = k01(f, nadi + 4, 14);
  const end = nadi + 10;
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <HowrahBridge glowTower={0.5 * k01(f, kinare - 4, 10) * (1 - fade)} glowRiver={0.35 * k01(f, banhon, 10) * (1 - fade)} />
      <Punch f={f} hit={bas} at={[-6, 7, -3.4]} amt={0.07}><Vehicle kind="bus" x={f < nadi ? -6 + 0.05 * f : bx} z={-3.4} /></Punch>
      <Traffic f={f + 640} />
      <LoadFlow x={f < nadi ? -6 + 0.05 * f : bx} k={reach} f={f} fade={fade} />
      {[-1, 1].map((s) => [-HB.half, HB.half].map((z) => (
        <ContactStress key={`${s}${z}`} at={[s * -HB.tower, 0.8, z]} start={utarta - 4} end={end} f={f} rate={30} speed={6} depth={9} spread={0.5} size={0.45} seed={`hb${s}${z}`} />
      )))}
    </World>
  );
};
export default Load;
