// Drop: "आवाज़ से तेज़ होते ही, वो खाली रॉकेट अलग होकर समुंदर में गिरता है।"
// High over the sea, the whole missile on a diagonal, its booster burning and a smoke trail behind. "आवाज़": a white
// cone of pressed air snaps on round the nose. "खाली": the booster's fire sputters and dies, a last puff of smoke.
// "अलग": a flash at the joint and the empty booster breaks off, tumbling back. "समुंदर": the camera tips down after it,
// the booster turning end over end toward the sea far below while the missile flies on out of frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BM, BrahMos, MachCone, Plume } from "../../three/daylight/brahmos";
import type { V3 } from "../../three/daylight/stage";
import { aim, follow, k01, SkyWorld } from "./props";

const Drop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sound = m.at("आवाज़", 9);
  const empty = m.at("खाली", 53);
  const sep = m.at("अलग", 70);
  const sea = m.at("समुंदर", 90);
  // where the booster's middle is (missile coordinates) frames after it broke off: the kit's drift and fall
  const boosterAt = (g: number): V3 => {
    const k = Math.max(0, g - sep);
    return [BM.boost / 2 - k * k * 0.006 - k * 0.05, -k * k * 0.004, 0];
  };
  const pose = follow(f, [
    { at: 0, pose: aim([2.0, 0, 0], 14.5, [0.72, 0.6, 0.36], 40) },
    { at: sep + 4, pose: aim(boosterAt(f), 14, [0.4, 0.78, 0.48], 42) },
    { at: sea, pose: aim(boosterAt(f), 15, [0.28, 0.88, 0.38], 42) },
  ], 28);
  const flame = f < empty ? 1 : Math.max(0, 1 - (f - empty) / 12) * (0.55 + 0.45 * Math.abs(Math.sin(f * 1.7)));
  // the trail laid down behind the burning booster, carried back by the wind of flight
  const trail = (g: number): V3 | null => (g < empty + 10 && g > -60 ? [BM.boost - 0.9, 0, 0] : null);
  return (
    <SkyWorld f={f} pose={pose} focus={null}>
      <BrahMos t={f} boostFlame={flame} boostBurn={1} sep={f >= sep ? f - sep : -1} hit={sound} />
      <MachCone k={0.45 * k01(f, sound, 10)} t={f} len={3} />
      <Plume f={f} k={1} emit={trail} n={36} life={40} r0={0.35} grow={0.05} drift={[-0.55, 0.004, 0]} seed="drt" o={0.8} />
      {/* the dying cough of smoke as it runs empty, then the booster's own smoke as it falls */}
      <Plume f={f} k={1} emit={(g) => (g >= empty && g < empty + 16 ? [BM.boost - 0.5, 0, 0] : null)} n={16} life={40} r0={0.4} grow={0.05} drift={[-0.35, 0.01, 0]} color="#8d8a85" seed="drc" o={0.8} />
      <Plume f={f} k={1} emit={(g) => (g >= sep ? boosterAt(g) : null)} n={30} life={45} r0={0.3} grow={0.04} drift={[-0.1, 0.02, 0]} color="#e9e7e2" seed="drf" o={0.6} />
    </SkyWorld>
  );
};
export default Drop;
