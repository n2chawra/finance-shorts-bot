// Wall: "Through the wall, into a turbine, because pistons can barely use steam this thin. Blades can:"
// Wide above both engines: "wall": the bulkhead turns see-through, the turbine casing beyond; "turbine" (glide): the
// aft cylinder cut open in front, its piston barely pushed, the casing lit blue beyond the wall as both pale streams
// pour in; "thin": the camera holds as the pale steam enters; "Blades": the casing's top half lifts and the rotor turns.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { A, crankAt, IllTag, k01, poseAt, Room } from "./props";

const Wall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wall = m.at("wall", 4);
  const turbine = m.at("turbine", 24);
  const pistons = m.at("piston", 60);
  const barely = m.at("barely", 90);
  const thin = m.at("thin", 110);
  const blade = m.at("blade", 130);
  const open = k01(f, blade, 18);
  return (
    <Freeze frame={f}>
      <Room f={f} hit={[wall, turbine, barely, blade]} crank={crankAt(f, 0.08) - 0.03 * Math.max(0, f - barely) * k01(f, barely, 12)} fire={0.3} bulkhead={k01(f, wall, 14)} exhaust={k01(f, turbine - 4, 26)}
        starboard={{ see: 1, steam: [0.3, 0.5, 0.4, 0.3], exhaust: 0.6, lit: [0.4 * k01(f, pistons, 8) * (1 - k01(f, pistons + 30, 10)), 0, 0, 0.4 * k01(f, pistons, 8) * (1 - k01(f, pistons + 30, 10))] }}
        port={{ exhaust: 0.6 }}
        turbine={{ lit: 0.8 * k01(f, turbine + 8, 8) * (1 - 0.6 * open), open, spin: f * 0.02 * open, rings: 0.3 * open, hit: [turbine, blade] }}
        overlay={<IllTag />}>
        <Camera3D keys={[
          { f: 0, ...poseAt(A.both, 1.7), fov: 40 },
          { f: Math.max(2, turbine - 2), ...poseAt(A.both, 1.55), fov: 40 },
          { f: Math.min(thin - 4, turbine + 34), ...poseAt(A.lpTurb, 1.05), fov: 40, ease: Easing.inOut(Easing.sin) },
          // then holds, drifting in a little, while the thin steam enters the casing and its lid lifts
          { f: m.end, ...poseAt({ ...A.lpTurb, look: [A.casing.look[0] + 3, A.casing.look[1] + 0.5, 1.5] }, 0.85), fov: 40, ease: Easing.inOut(Easing.sin) },
        ]} seed="v0221-wall" />
        <Focus at={f < turbine ? A.both.look : A.lpTurb.look} range={20} />
      </Room>
    </Freeze>
  );
};
export default Wall;
