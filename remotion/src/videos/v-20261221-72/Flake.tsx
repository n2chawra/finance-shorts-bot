// Flake: "गेट की ज़ंग फूलकर झड़ती है, और पानी नई परत खा जाता है।"
// A slice of the gate's bar on the bench, a small model of the rusting gate behind it with a ring on the bar it was
// cut from: "गेट": the grey iron slice and the callout; "ज़ंग": an orange porous crust puffs up on its top;
// "झड़ती": it cracks and its middle slab breaks off and falls; "पानी": drops soak into the bare iron and its top eats
// down; "नई": a fresh orange crust grows in the gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { IronSlice, RustCrust, WaterOnTop } from "../../three/daylight/pillar";
import { Punch } from "../../three/daylight/howrah";
import { Placed, camAt, k01 } from "./props";

const W = 1.5, D = 0.9, H = 1.6;

const Flake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gate = m.at("गेट", 2);
  const zang = m.at("ज़ंग", 20);
  const jhad = m.at("झड़ती", 50);
  const pani = m.at("पानी", 80);
  const nayi = m.at("नई", 95);
  const pose = camAt(f, [
    { at: 0, pos: [0.3, 2.1, 6.4], look: [0, 1.5, 0], fov: 40 },
    { at: pani - 14, pos: [0.15, 2.25, 5.1], look: [0, 1.6, 0], fov: 40 },
  ], 46);
  const eaten = 0.22 * k01(f, pani + 2, 30);
  const wetDark = k01(f, pani, 12);
  return (
    <Placed where="gate" f={f} pose={pose}>
      <IronSlice w={W} h={H} d={D} slag={0} eaten={eaten} seed="gate" />
      <Punch f={f} hit={jhad} at={[0, H, 0]} amt={0.06}>
        <RustCrust at={[0, H - eaten * 0.3, 0]} w={W} d={D} k={k01(f, zang - 4, 14)} crack={k01(f, jhad - 8, 8)} drop={k01(f, jhad, 22)} />
      </Punch>
      {/* the bare middle darkens wet and eats down where the slab fell */}
      {wetDark > 0.02 && <mesh position={[0, H - eaten + 0.006, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[W / 3, D]} /><meshStandardMaterial color="#4b4f55" roughness={0.1} metalness={0.4} transparent opacity={0.8 * wetDark} /></mesh>}
      <WaterOnTop at={[0, H - eaten, 0]} w={W / 3} d={D} t={f} k={0} drops={k01(f, pani - 6, 8)} soak />
      <RustCrust at={[0, H - eaten, 0]} w={W / 3} d={D} k={0.7 * k01(f, nayi, 18)} />
    </Placed>
  );
};
export default Flake;
