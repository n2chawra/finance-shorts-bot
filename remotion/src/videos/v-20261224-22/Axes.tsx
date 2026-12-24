// Axes: "one for left and right, one for up and down, each spinning its own slotted wheel between a tiny light and a
// sensor."
// Top-down inside the base (the shell gone): the steel ball, the two shafts with their slotted wheels and detector
// blocks, the sprung idler. "one": the ball rolls left and right and only its shaft spins, an arrow on it. "right": the
// other shaft stays still; the idler holds the ball on both. "one" (again): the ball rolls up and down and now only the
// other shaft spins. "spinning" (medium on the wheels): the camera rides out to the wheels on the shafts' ends, both
// spinning. "slotted": the slots blur past. "tiny": the lights in the detector blocks come on. "sensor" (close on one
// block): the flashes land on its sensor.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BallMouse, Camera3D, Focus, Label3D, MOUSE, TECH } from "../../three/index";
import { Arrow3, BenchTop, camKeys, k01, keys, RecTag, StudioStage, W, WORKS } from "./props";

const Axes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const one = m.at("one", 2);
  const right = m.at("right", 26);
  const one2 = m.at("one2", 45);
  const spinning = m.at("spinning", 95);
  const slotted = m.at("slotted", 116);
  const tiny = m.at("tiny", 149);
  const sensor = m.at("sensor", 173);
  // travel: x back and forth (left-right) until one2, then z (up-down), then both slowly
  const dx = f < one2 ? 14 * Math.sin((f - one) * 0.13) : keys(f, [[one2, 14 * Math.sin((one2 - one) * 0.13)], [spinning, 14 * Math.sin((one2 - one) * 0.13)]]) + (f > spinning ? (f - spinning) * 0.22 : 0);
  const dz = f < one2 ? 0 : 14 * Math.sin((f - one2) * 0.13) * (f < spinning ? 1 : 0.4) + (f > spinning ? (f - spinning) * 0.18 : 0);
  const lr = k01(f, one, 6) * (1 - k01(f, one2 - 4, 8));
  const ud = k01(f, one2, 6) * (1 - k01(f, spinning, 10));
  const sx = Math.sign(Math.cos((f - one) * 0.13)) || 1;
  const sz = Math.sign(Math.cos((f - one2) * 0.13)) || 1;
  return (
    <StudioStage f={f} overlay={<RecTag />} motes={[0, 1, 0]}>
      <Camera3D keys={camKeys(p, WORKS)} seed="v2422-axes" drift={0.004} />
      <Focus at={f < spinning ? W.ball : f < sensor ? [-0.35, 0.5, 0.1] : W.beamX} range={2} />
      <BenchTop color="#3d3a36" />
      <BallMouse f={f} hit={[one, one2]} works cable={false} travel={[dx, dz]} beam={k01(f, tiny, 8)} detSee={0.55 * k01(f, tiny - 10, 10)} flare={1.4 * k01(f, tiny, 8)}
        hi={{ shaftX: 0.8 * lr, shaftZ: 0.8 * ud, idler: 0.6 * k01(f, right, 8) * (1 - k01(f, one2, 10)), spring: 0.5 * k01(f, right, 8) * (1 - k01(f, one2, 10)),
          wheelX: 0.5 * k01(f, slotted, 8) * (1 - k01(f, tiny, 10)), wheelZ: 0.5 * k01(f, slotted, 8) * (1 - k01(f, tiny, 10)), detX: 0.5 * k01(f, sensor, 6) }} />
      {/* the roll's direction beside the ball */}
      <Arrow3 at={[W.ball[0] - 0.2 * sx, 0.95, W.ball[2] + 0.7]} dir={[sx, 0, 0]} len={0.7} k={lr} color={TECH.amber} r={0.045} />
      <Arrow3 at={[W.ball[0] - 0.7, 0.95, W.ball[2] - 0.2 * sz]} dir={[0, 0, sz]} len={0.7} k={ud} color={TECH.cyan} r={0.045} />
      <Label3D at={W.shaftX} offset={[0.5, 0.3, 0.3]} text="LEFT-RIGHT" start={one} end={spinning} px={54} color={TECH.amber} />
      <Label3D at={W.shaftZ} offset={[-0.3, 0.35, -0.5]} text="UP-DOWN" start={one2} end={spinning} px={54} color={TECH.cyan} />
      <Label3D at={W.idler} offset={[-0.4, 0.3, 0.45]} text="SPRUNG IDLER" start={right} end={one2 + 6} px={50} color={TECH.white} />
      <Label3D at={W.beamX} offset={[0.35, 0.35, 0.3]} text="LIGHT AND SENSOR" start={tiny} px={52} color={MOUSE.colors.litA} />
    </StudioStage>
  );
};
export default Axes;
