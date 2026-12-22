// Quadrant: "और दोनों ओर के गोल पत्थर, भूमध्य रेखा की सीध में झुके हैं।"
// Day again, high from the south over both quadrants. "दोनों": both curved stones light gold along their whole length,
// west then east; "गोल": a brighter gold runs down each curve from its top to the bottom; "भूमध्य": at the yantra's centre
// a small globe appears with its glowing equator; "झुके": the equator ring grows out from the globe and settles exactly
// onto both curved scales while the camera cranes over the top, until the two stone arcs and the ring read as one
// tilted circle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { C0, CamNow, camPath, HA0, k01, motion, SamratYantra, SY, World } from "./props";
import { ArcTrail, box, EquatorRing } from "./shots";

const Quadrant: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const donon = m.at("दोनों", 15);
  const gol = m.at("गोल", 30);
  const bhoo = m.at("भूमध्य", 53);
  const jhuke = m.at("झुके", 92);
  // the end view: pulled back from the south so the whole equator ring fits: its lower half lies on the two stone arcs
  const endPos: [number, number, number] = [0, 27, 66];
  const pose = camPath(f, [
    { at: 0, pos: [0, 30, 52], look: [0, 7, -4], fov: 50 },
    { at: gol + 4, pos: endPos, look: [0, 12, -3], fov: 52, glide: 70 },
  ], 22, 0.03, 119);
  const lW = k01(f, donon - 4, 10), lE = k01(f, donon + 4, 10);
  const run = k01(f, gol - 4, 24);
  const fade = 1 - 0.55 * k01(f, bhoo, 16);
  const g = k01(f, bhoo - 4, 12) * (1 - 0.7 * k01(f, jhuke, 20));
  const grow = k01(f, jhuke - 10, 26);
  const r = 2.2 + (SY.R - 2.2) * grow;
  const land = Math.max(0, 1 - Math.abs(f - jhuke - 18) / 10);
  return (
    <World f={f} look={pose.look} ha={HA0} shadowBox={box(pose)} shadowAt={pose.look}>
      <CamNow pose={pose} />
      <SamratYantra />
      {[-1, 1].map((side) => {
        const k = side < 0 ? lW : lE;
        return (
          <group key={side}>
            <ArcTrail side={side} th0={0.01} th1={Math.PI / 2 - 0.01} k={Math.min(1, (0.8 * k + 0.4 * land) * fade)} col="#ff9a00" s={0.9} lift={0.03} />
            {run > 0.01 && <ArcTrail side={side} th0={0.01} th1={0.01 + run * (Math.PI / 2 - 0.02)} k={0.85 * fade} col="#fff0b0" s={0.35} lift={0.05} />}
          </group>
        );
      })}
      <EquatorRing r={r} k={k01(f, bhoo - 4, 12)} g={g * 1.6} f={f} hit={jhuke + 16} />
    </World>
  );
};
export default Quadrant;
