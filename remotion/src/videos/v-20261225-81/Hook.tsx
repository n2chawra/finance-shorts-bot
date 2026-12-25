// Hook: "Doctors open a blocked heart artery while you lie awake,"
// Frame 0 (flash-forward of the inflate beat): close on the glass heart's front artery, the yellow lump pinching it, the
// folded mesh already at the pinch and flashing gold as if opening. "Doctors": the mesh slides the last stretch to the
// pinch. "blocked": the lump glows, blood piles up. "heart": the camera eases back to the whole beating heart. "awake":
// the camera settles back on the pinch, BLOCKED still on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlassHeart, Label3D, StentOnLad } from "../../three/index";
import { BlueStage, camKeys, HEART, HEARTA, IllTag, k01, pulse } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const doctors = m.at("doctors", 2), blocked = m.at("blocked", 18), heart = m.at("heart", 36), awake = m.at("awake", 70), artery = m.at("artery", 46), lie = m.at("lie", 60);
  const u = HEART.plaqueU - 0.09 * (1 - k01(f, doctors, 22));
  const flashOpen = f < 14 ? 0.6 * pulse(f, 4, 10) : 0;
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 0.1, 0]} spread={1.4} warm={[0.4, 0.6, 1.2]}>
      <Camera3D keys={camKeys(p, HEARTA, [{ sec: 0, size: "close", on: "pinch" }, { at: "heart", size: "medium", on: "heart" }, { at: "awake", size: "medium", on: "pinch" }])} seed="hook" drift={0.004} />
      <Focus at={f < heart || f >= awake ? HEART.plaque : HEARTA.heart!.look} range={0.8} />
      <GlassHeart f={f} hit={lie} narrow={1} dim={0.4 + 0.3 * k01(f, blocked, 16) + 0.3 * pulse(f, lie + 4, 10)} lit={0.3 + 0.7 * Math.max(pulse(f, blocked + 4, 14), k01(f, artery, 8) * (1 - k01(f, lie, 10)))} stent={0.6 * pulse(f, blocked + 6, 12)} />
      <StentOnLad u={u} open={flashOpen} glint={0.3 + 0.7 * pulse(f, doctors + 20, 12) + flashOpen} />
      <Label3D at={HEART.plaque} offset={[0.05, -0.09, 0.05]} text="BLOCKED" start={blocked} px={64} color="#ffd866" dot={0.05} />
    </BlueStage>
  );
};
export default Hook;
