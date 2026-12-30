// Hook: "स्वर्ण मंदिर में रोटी कभी ख़त्म क्यों नहीं होती?"
// Frame 0 (story.json first_ten.frame0, from the puff beat): close on the cut-open line's puffing zone and conveyor
// mouth, rotis ballooning on the hot mesh and riding up to drop into the steel tub, the camera already creeping in.
// To the end of "स्वर्ण": cut to the hook's own shot, close on the tub under the conveyor in the langar kitchen.
// "मंदिर": the camera rises to the whole roti line running, and the doorway's two leaves swing open on the dining hall's
// seated rows, thalis in front of them (acts). "रोटी": close: a puffed roti drops off the belt into the tub. "ख़त्म":
// medium: a sevadar keeps lifting stacks out of the tub, and the tub stays full (first_ten.on_screen still open).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { FlyRoti, LangarWorld, RL, RotiStack, Sevadar, k01, kick, mixV, type V3 } from "./langarset";
import { A, FLASH, HeapTop, Kitchen, poseOf, shot } from "./shots";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 2 + f / 30;
  const sw = m.at("स्वर्ण", 3);
  const cut = Math.max(sw + 14, 18);
  const man = Math.max(m.at("मंदिर", 30), cut + 2);
  const roti = Math.max(m.at("रोटी", 52), man + 8);
  const kh = Math.max(m.at("ख़त्म", 72), roti + 8);

  if (f < cut) {
    // the flash-forward: close on the puff zone's end and the conveyor mouth, creeping in
    const k = f / cut;
    const pose = { pos: mixV(FLASH.pos, poseOf(A.flash!, 0.44).pos, k), look: FLASH.look, fov: 40 };
    return (
      <LangarWorld f={f} pose={pose} focus={FLASH.look}>
        <Kitchen t={t} lt={t + 6} rows={false} station={false} line={{ cut: 1, puff: 1 }}><HeapTop y={RL.dollyH + 0.06 + 0.48 * 0.7} /></Kitchen>
      </LangarWorld>
    );
  }
  const pose = shot(p, f, ["tub", "lineDoor", "tub"]);
  // the sevadar at the tub: bends in and lifts a stack out every 1.4 s
  const lift = (Math.sin((f - cut) / 42 * Math.PI * 2 - 1.2) + 1) / 2;
  const tubTop: V3 = [RL.tub[0], RL.dollyH + RL.tubH - 0.05, RL.tub[2]];
  return (
    <LangarWorld f={f} pose={pose} focus={f > roti - 4 ? tubTop : null}>
      <Kitchen t={t} lt={t + 6} door={k01(f, man - 2, 26)} line={{ cut: 0, puff: 1, fill: 0.85 }}>
        <HeapTop y={RL.dollyH + 0.06 + 0.48 * 0.85} />
        {/* "रोटी": one puffed roti, bigger in the shot, drops off the belt's end into the tub */}
        <FlyRoti a={[RL.outX[1] + 0.05, RL.outY + 0.03, 0.0]} b={[tubTop[0] - 0.05, tubTop[1] + 0.02, 0.05]} k={k01(f, roti, 12)} h={0.06} puff={0.8} />
        <Sevadar feet={[RL.tub[0] + 0.65, 0, RL.tub[2] + 0.1]} yaw={Math.PI} lean={0.35 + 0.15 * lift} crouch={0.1 + 0.2 * lift}
          hands={[[tubTop[0] + 0.12, tubTop[1] + 0.25 * (1 - lift) + 0.04 * kick(f, kh, 14), tubTop[2] - 0.1], [tubTop[0] + 0.12, tubTop[1] + 0.25 * (1 - lift) + 0.04 * kick(f, kh, 14), tubTop[2] + 0.1]]}
          carry="none" shirt="#f4f1e8" cover="#e8891c" f={f} hit={kh} />
        {lift < 0.7 && <RotiStack at={[tubTop[0] + 0.12, tubTop[1] + 0.25 * (1 - lift) + 0.01, tubTop[2]]} n={7} seed="hk" f={f} hit={kh} />}
      </Kitchen>
    </LangarWorld>
  );
};
export default Hook;
