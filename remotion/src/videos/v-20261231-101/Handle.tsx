// Handle: "Its nose is high, but it keeps sinking, so Captain Chris Stricklin steers it away from the crowd and pulls the handle."
// The hook's shot goes on: on "nose" the nose pitches higher; on "sinking" the ground keeps coming up under it. On
// "steers" a cut to the crowd's side: from just behind the fence, families in the foreground, the jet overhead banks
// away (right wing down, nose swinging off the crowd); on "crowd" the crowd line falls behind as the jet's path slides
// away from it; on "pulls" a cut close on the cockpit from above, his hands pull the yellow handle up; on "handle" it
// locks up and the cockpit flashes.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { Glow } from "../../three/daylight/ejection";
import { F16 } from "../../three/daylight/f16";
import { CrowdLine, CutFlash, EJECT_ALT, FieldStage, IllTag, Jet, jetPoint, k01, pulse, shot } from "./props";

const Handle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nose = m.at("nose", 2);
  const sinking = m.at("sinking", 16);
  const steers = m.at("steers", 40);
  const crowd = m.at("crowd", 60);
  const pulls = m.at("pulls", 80);
  const handle = m.at("handle", 92);
  const alt = EJECT_ALT + 6 - 2 * k01(f, 0, sinking, (x) => x) - 4 * k01(f, sinking, m.end - sinking, (x) => x);
  const slide = -150 + f * 0.45;
  // bank to the right (away from the crowd at -z), nose swinging off toward +z; the wings level a little as he pulls
  const bank = 0.5 * k01(f, steers, 26) * (1 - 0.5 * k01(f, pulls, 20));
  const yaw = -0.3 * k01(f, steers, 50);
  const zs = 14 * k01(f, crowd - 20, 60);
  // a spot just behind the fence among the families (the ground's own coordinates, so it moves with the ground), the
  // camera panning to keep the jet high in frame and the heads of the crowd low in it
  const stand = [-50 - slide, -alt + 3, -50 - zs] as [number, number, number];
  const hz = Math.hypot(stand[0], stand[2]);
  const look = [stand[0] - (stand[0] / hz) * 30, stand[1] + 5, stand[2] - (stand[2] / hz) * 30] as [number, number, number];
  const keys = [
    shot(0, [0.3, 1.4, 0], [0.42, 0.12, 0.9], 32),
    { f: steers, pos: stand, look, fov: 62, cut: true },
    { f: pulls - 1, pos: stand, look, fov: 62 },
    shot(pulls, jetPoint([F16.cockpit + 0.2, F16.hip + 0.7, 0]), [0.32, 0.5, 0.8], 8.5, 38, { cut: true }),
  ];
  return (
    <FieldStage f={f} alt={alt} slide={slide} zs={zs} crowd={false} overlay={<><IllTag /><CutFlash f={f} at={[steers, pulls]} /></>} dof={f >= pulls ? 0.08 : 0.03}>
      {/* the crowd line along the runway, longer here so the families stand all round the camera */}
      <group position={[-slide, -alt, -zs]}><CrowdLine f={f} hit={[steers, crowd]} x0={-120} span={180} n={60} look={0} point={k01(f, steers + 6, 14)} /></group>
      <Camera3D keys={keys} seed="v101-handle" />
      <Focus at={f >= pulls ? jetPoint([F16.cockpit, F16.hip + 0.7, 0]) : [2, 0, 0]} range={f >= pulls ? 6 : 80} />
      <Jet f={f + 200} hit={[steers, pulls]} nose={0.3 + 0.08 * k01(f, nose, 18)} roll={bank} yaw={yaw} pull={0.5 + 0.5 * k01(f, pulls, 10)} />
      {pulse(f, handle, 9) > 0 && <Glow at={jetPoint([F16.cockpit + 0.45, F16.hip + 0.3, 0])} s={2.2 * pulse(f, handle, 9)} color="#ffe9c0" o={0.85} />}
    </FieldStage>
  );
};
export default Handle;
