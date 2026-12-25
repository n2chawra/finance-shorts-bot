// Gap: "So how does steam for the front pistons cross a gap that shifts on every curve?"
// Under the glass smokebox on the moonlit line, low on the outside of the curve. "steam": live steam glows inside the
// glass boiler and runs down a plain straight pipe toward the front. "pistons" (close on the cylinders): the front
// cylinders light, pumping. "cross": the steam reaches the gap where boiler and front engine meet. "shifts" (close on
// the gap): the engine runs into the curve, the front engine swings out, and the rigid pipe bends and cracks off its
// flange, a jet of steam hissing out red. "curve": the "?" comes back over the gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, type CamAnchor } from "../../three/index";
import { BB } from "../../three/BigBoy";
import { pipeEnds } from "../../three/BigBoyRoute";
import { Ask, camKeys, CurveStage, IllTag, k01, KINK, onFront, place, route, V } from "./props";

const R = route(40);

const Gap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const steam = m.at("steam", 10);
  const pistons = m.at("pistons", 30);
  const cross = m.at("cross", 45);
  const shifts = m.at("shifts", 70);
  const curve = m.at("curve", 100);
  const s = -KINK + 1.5 + V * (f - shifts);
  const pl = place(s, R);
  const crack = Math.min(1, Math.abs(pl.swing) / 0.05);
  const pe = pipeEnds(pl.swing);
  const cyl = onFront([BB.frontCylX, 1.1, 1.2], 0);
  const mid: [number, number, number] = [(pe.ball[0] + pe.chest0[0]) / 2, (pe.ball[1] + pe.chest0[1]) / 2, (pe.ball[2] + pe.chest0[2]) / 2];
  const A: Record<string, CamAnchor> = {
    // close is half of d: at 6-7 m the cylinders and the pipe were cut off at two edges (2026-12-25 animator)
    smokebox: { look: [11.4, 2.2, 1.2], dir: [0.3, 0.3, 1], d: 18 },
    cylinders: { look: [cyl[0] - 0.5, 1.5, cyl[2]], dir: [0.45, 0.3, 1], d: 24 },
    gap: { look: [mid[0], mid[1], mid[2] + 0.4], dir: [0.3, 0.38, 1], d: 22 },
  };
  return (
    <CurveStage hit={[shifts]} f={f} pl={pl} r={R} mood="night" dof={0.4}
      loco={{ xray: 0, split: 0.6, highlight: f >= pistons && f < shifts ? ["frontCylinder"] : [], hot: 0.3 * k01(f, pistons, 8), headlight: 1, steam: 0.15 }}
      pipe={{ rigid: true, crack, flow: k01(f, steam, Math.max(10, cross - steam)) }}
      overlay={<IllTag curve />}>
      <Camera3D keys={camKeys(p, A)} seed="v2521-gap" />
      <Focus at={f < pistons ? pe.ball : f < shifts ? cyl : mid} range={6} />
      <Label3D at={pe.ball} offset={[-1.2, 1.4, 1.2]} text="STEAM PIPE" start={steam + 4} end={shifts} px={52} color="#bfe9ff" />
      <Label3D at={pe.chest} offset={[0.8, -1.2, 1.2]} text="CRACKED" start={shifts + 14} px={58} color="#ff6a5a" />
      <Ask at={mid} start={curve} offset={[0.6, 1.8, 1.4]} />
    </CurveStage>
  );
};
export default Gap;
