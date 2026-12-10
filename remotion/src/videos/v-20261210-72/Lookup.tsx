// Lookup: "उस नंबर से, सरकारी रिकॉर्ड में गाड़ी का मालिक मिलता है।"
// "नंबर": the read plate slides across to the second screen; "सरकारी": the vehicle records open and their rows
// scroll fast; "रिकॉर्ड": they stop on one row; "मालिक": the owner's card opens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Panel, recordsTexture, stillTexture } from "../../three/daylight/expressway";
import { BIG, Cam, camAt, k01, Room, SIDE } from "./props";

const Lookup: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const num = m.at("नंबर", 2);
  const gov = m.at("सरकारी", 20);
  const rec = m.at("रिकॉर्ड", 40);
  const owner = m.at("मालिक", 62);
  const pose = camAt(f, [
    { at: 0, pos: [-0.2, 2.6, 0.6], look: [-0.25, 2.95, -3.98], fov: 40 },
    { at: num, pos: [1.0, 2.4, 3.2], look: [0.8, 2.4, -3.98], fov: 44 },
    { at: rec, pos: [2.3, 2.35, 1.1], look: [2.55, 2.3, -3.98], fov: 40 },
    { at: owner, pos: [2.6, 2.3, 1.5], look: [2.75, 2.3, -3.98], fov: 42 },
  ], 18);
  // the scroll runs fast from "सरकारी" and eases to a stop on "रिकॉर्ड"
  const scroll = f < gov ? 0 : f < rec ? (f - gov) * 0.6 : (rec - gov) * 0.6 + 3 * k01(f, rec, 10);
  const u = k01(f, num, 16);
  const flyAt: [number, number, number] = [BIG.at[0] + 1.6 + u * 2.6, BIG.at[1] + 0.9 - u * 0.4, BIG.at[2] + 0.1 + 0.15 * Math.sin(u * Math.PI)];
  return (
    <Room f={f} look={pose.look}>
      <Cam pose={pose} />
      <Panel at={BIG.at} w={BIG.w} h={BIG.h} tex={stillTexture(1, 1, 1, 1)} k={0.8} />
      <Punch f={f} hit={owner} at={SIDE.at} amt={0.03}>
        <Panel at={SIDE.at} w={SIDE.w} h={SIDE.h} tex={recordsTexture(scroll, k01(f, rec + 4, 4), k01(f, owner, 14))} k={k01(f, gov - 4, 8)} />
      </Punch>
      {u > 0.02 && u < 0.98 && (
        <mesh position={flyAt}><planeGeometry args={[1.1, 0.26]} /><meshBasicMaterial map={stillTexture(1, 1, 1, 1)} toneMapped={false} /></mesh>
      )}
    </Room>
  );
};
export default Lookup;
