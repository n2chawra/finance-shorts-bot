// Next: "Before the cloud fades, the next drop is already falling."
// Close at the crossing point from the front, the plasma cloud still glowing over the collector. "Before": the cloud
// starts to fade and spread. "fades": the last of the glow scatters into drifting specks. "next": a fresh silver drop
// falls into frame from the upper left, down the drops' line. "falling" (medium on the stream): the camera eases back
// to the whole line of drops, the thin red pre-pulse already coming up to meet the new one.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { LASER_PATH, LaserPulse, TinDrop } from "../../three/EuvSource";
import { A, camKeys, DROP, IllTag, k01, onLine, SourceStage } from "./props";

const Next: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const before = m.at("before", 9);
  const fades = m.at("fades", 31);
  const next = m.at("next", 53);
  const falling = m.at("falling", 84);
  // the cloud is already past its brightest (the mirror beat's blaze): it spreads into specks and dims from the first word
  const cloud = 2.2 + 0.35 * k01(f, before, 20) + 0.45 * k01(f, fades, 18);
  // the new drop enters at the frame's upper left on "next" (not off frame) and falls on toward the crossing point
  const d = Math.min(-0.015, -0.19 + 0.0042 * (f - next));
  const at = onLine(d);
  const pre = 0.86 * k01(f, falling, 14);
  return (
    <SourceStage f={f} stream={{ clear: 0.32 }} hit={[next]} vessel={{ mirrorLit: 0.85 - 0.7 * k01(f, before, 30) }} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, { ...A, meet: { look: [-0.02, -0.06, 0], dir: [0.25, 0.1, 1], d: 1.9 } })} seed="v2621-next" drift={0.004} />
      <Focus at={f < falling ? [0, 0, 0] : at} range={0.7} />
      {cloud < 2.99 && <TinDrop state={cloud} size={DROP * 1.1} f={f} seed="v2621-aim" />}
      {f >= next && <TinDrop state={0} size={DROP * 1.25} at={at} f={f} seed="v2621-next" />}
      <LaserPulse from={LASER_PATH.from} to={at} k={pre} power={0} flare={false} f={f} />
      <Label3D at={at} offset={[-0.12, 0.14, 0.05]} text="NEXT DROP" start={next + 10} px={56} color={TECH.white} />
    </SourceStage>
  );
};
export default Next;
