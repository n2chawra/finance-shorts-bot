// Loop: "It all happens while you lie there, wide awake,"
// The glass figure lying on its table. "happens": its chest rises with a breath. "lie": the camera dives toward its
// chest. "awake": cut to the hook's first frame: close on the heart's front artery, the yellow pinch, the folded mesh
// arriving at it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlassHeart, StentOnLad } from "../../three/index";
import { BlueStage, camKeys, Flash, HEART, HEARTA, IllTag, k01, Patient, PATIENTA } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const happens = m.at("happens", 4), lie = m.at("lie", 30), awake = m.at("awake", 60);
  if (f >= awake) {
    const g = f - awake;
    return (
      <BlueStage f={f} overlay={<><IllTag /><Flash f={f} at={awake} w={6} o={0.35} /></>} motes={[0, 0.1, 0]} spread={1.4} warm={[0.4, 0.6, 1.2]}>
        <Camera3D keys={camKeys(p, HEARTA, [{ sec: 0, size: "close", on: "pinch" }])} frame={g} seed="hook" drift={0.004} />
        <Focus at={HEART.plaque} range={0.8} />
        <GlassHeart f={f} hit={awake + 2} narrow={1} dim={0.4} lit={0.3} />
        <StentOnLad u={HEART.plaqueU - 0.09 + 0.03 * k01(g, 0, 40)} glint={0.3} />
      </BlueStage>
    );
  }
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 0.9, 0]} spread={1.6} warm={[0.1, 1.2, 0.2]}>
      <Camera3D keys={camKeys(p, PATIENTA, [{ sec: 0, size: "medium", on: "patient" }, { at: "lie", size: "close", on: "chestTop", move: "dive" }])} seed="loop" drift={0.004} />
      <Focus at={PATIENTA.patient!.look} range={1.2} />
      <Patient f={f} hit={happens} id="loop" s={{ heart: { narrow: 1, dim: 0.4 }, breath: 0.3 + 0.5 * k01(f, happens, 20) }} />
    </BlueStage>
  );
};
export default Loop;
