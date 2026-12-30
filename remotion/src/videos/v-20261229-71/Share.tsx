// Share: "माँ के तवे वाली भाप, यहाँ दिन भर चलती है।"  A plain cut: close on a sevadar's empty basket as he carries it back
// from the hall through the doorway into the kitchen, the camera going with it ("माँ"). "यहाँ": medium at the tub under the
// conveyor: another sevadar lifts stacks of rotis out of the tub into the basket, which fills. "भाप": close on the
// conveyor mouth, rotis ballooning on the hot mesh and dropping into the tub: the hook's first frame (the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { FlyRoti, LangarWorld, RL, Sevadar, k01, mixV, type V3 } from "./langarset";
import { A, FLASH, HeapTop, Kitchen, shot } from "./shots";

const PATH: V3[] = [[2.9, 0, -5.0], [5.45, 0, -1.2], [5.45, 0, 0.3]];

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 70 + f / 30;
  // the line's clock ends where the hook's first frame starts (so the loop's rotis line up)
  const lt = 8 - (m.end - f) / 30;
  const yah = Math.max(m.at("यहाँ", 40), 20);
  const bhap = Math.max(m.at("भाप", 70), yah + 12);
  const k = k01(f, 0, yah);
  const feet = k < 0.7 ? mixV(PATH[0]!, PATH[1]!, k / 0.7) : mixV(PATH[1]!, PATH[2]!, (k - 0.7) / 0.3);
  const dir = k < 0.7 ? [PATH[1]![0] - PATH[0]![0], PATH[1]![2] - PATH[0]![2]] : [0, 1];
  const yaw = f >= yah ? Math.PI : Math.atan2(-dir[1]!, dir[0]!);
  const basket: V3 = [feet[0] + Math.cos(yaw) * 0.4, 1.0, feet[2] - Math.sin(yaw) * 0.4];
  // "माँ": the camera rides with the basket; from "यहाँ" it settles on the tub, then the conveyor mouth
  const ride = 1 - k01(f, yah, 18);
  // the camera rides with the basket through the doorway; once she nears the conveyor's end it cuts to the tub (the
  // tub shot of "यहाँ", early), never riding through the output conveyor's frame
  const rideOn = k < 0.78 ? ride : 0;
  const pose = shot(p, f, ["refill", "refill", "flash"], { push: 0, track: [(basket[0] - A.refill!.look[0]) * rideOn, 0, (basket[2] - A.refill!.look[2]) * rideOn] });
  const final = f >= bhap + 24 ? FLASH : pose;
  const fill = 0.15 + 0.75 * k01(f, yah + 4, 26);
  const tubTop: V3 = [RL.tub[0], RL.dollyH + RL.tubH - 0.05, RL.tub[2]];
  return (
    <LangarWorld f={f} pose={final} focus={f >= bhap ? FLASH.look : basket}>
      <Kitchen t={t} lt={lt} line={{ cut: 0, puff: 1, fill: 0.85 }}>
        <HeapTop y={RL.dollyH + 0.06 + 0.48 * 0.85} />
        <Sevadar feet={feet} yaw={yaw} carry="basket" fill={fill} walk={f < yah ? f / 14 : 0} shirt="#e9e2cf" cover="#d8507a" dupatta f={f} hit={yah} />
        {/* the sevadar at the tub lifting rotis across into the basket */}
        <Sevadar feet={[RL.tub[0] - 0.05, 0, RL.tub[2] - 0.75]} yaw={-Math.PI / 2} lean={0.35} crouch={0.15}
          hands={[[tubTop[0] - 0.1, tubTop[1] + 0.05, tubTop[2] - 0.2], [tubTop[0] + 0.1, tubTop[1] + 0.05, tubTop[2] - 0.2]]} shirt="#f4f1e8" cover="#e8891c" />
        {[0, 1, 2, 3].map((i) => <FlyRoti key={i} a={tubTop} b={[basket[0], basket[1] + 0.06, basket[2]]} k={f >= yah + 10 + i * 6 + 10 ? 0 : k01(f, yah + 4 + i * 6, 10)} h={0.25} />)}
      </Kitchen>
    </LangarWorld>
  );
};
export default Share;
