// Ends: "to the nose, the tail and both wingtips."
// The same x-ray studio, carried on from the bleed beat. "nose" (close): the air races forward along the duct and the
// valve under the nose rings amber; "tail": a second stream runs back to the tail and its valves ring; "both" (wide):
// the camera pulls up to the whole jet as two branches race out along the wings; "wingtips": both tip valves ring.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import type { WordCam } from "../../three/index";
import { camKeys, HS, IllTag, k01, pt, STUDIO, Studio3D } from "./props";

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "medium", on: "ducts"}, {at: "both", size: "medium", on: "centre"}];

const Ends: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nose = m.at("nose", 4);
  const tail = m.at("tail", 16);
  const both = m.at("both", 28);
  const tips = m.at("wingtips", 36);
  const base = 0.35;
  return (
    <Studio3D f={f} hit={[nose, tail, tips]} overlay={<IllTag />}
      jet={{ see: 1, nozzle: 1, valve: 1, valveLit: 0.6, spin: f * 0.35, engineLit: 0.6, bleed: 1, air: 1,
        ducts: { nose: base + (1 - base) * k01(f, nose - 6, 14), tail: base + (1 - base) * k01(f, tail - 4, 14), wingR: base + (1 - base) * k01(f, both, 16), wingL: base + (1 - base) * k01(f, both, 16) },
        valveRing: { nose: k01(f, nose + 6, 6), tail: k01(f, tail + 8, 6), wingR: k01(f, tips, 6), wingL: k01(f, tips, 6) } }}>
      <Camera3D keys={camKeys(p, STUDIO, CAM)} seed="v2421-ends" />
      <Focus at={pt("centre", HS)} range={16} />
      <Label3D at={pt("nose", HS)} offset={[0.4, -1.2, 0.6]} text="NOSE" start={nose + 4} px={56} color={TECH.amber} />
      <Label3D at={pt("tail", HS)} offset={[-0.4, 1.3, 0.6]} text="TAIL" start={tail + 6} px={56} color={TECH.amber} />
      <Label3D at={pt("wingR", HS)} offset={[0.4, 1.0, 0.8]} text="WINGTIP" start={tips} px={56} color={TECH.amber} />
    </Studio3D>
  );
};
export default Ends;
