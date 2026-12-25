// Swing: "still driving the train, on steam from a boiler they aren't bolted to."
// Low beside the front engine on the golden curve, the run going on (one clock with the hook). "still": the front engine
// keeps sliding across under the smokebox, its wheels turning. "driving": the rods and crossheads light as they drive the
// wheels round. "steam" (close on the middle): steam glows down the pipe from the boiler to the front cylinders, across
// the gap. "bolted" (medium on the front): NOT BOLTED lands on the gap under the "?", the gap still open.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { BB } from "../../three/BigBoy";
import { Ask, camKeys, CurveStage, gapPoint, IllTag, k01, onFront, openClock, openRun, place } from "./props";

const Swing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const { g } = openClock(p);
  const run = openRun(p);
  const driving = m.at("driving", 24);
  const steam = m.at("steam", 60);
  const bolted = m.at("bolted", 100);
  const pl = place(run.s(g), run.r);
  const sw = place(run.s(g - f + m.end), run.r).swing;
  const gp = gapPoint(pl.swing);
  const fe = onFront([4.6, 1.2, 0], sw);
  const A: Record<string, CamAnchor> = {
    // pulled back so the whole front engine and the boiler over it read (2026-12-25 animator: cut off at both edges)
    frontEngine: { look: [fe[0] + 1, 1.8, fe[2]], dir: [0.55, 0.3, 1], d: 24 },
    middle: { look: [11.2, 2.0, 0.9], dir: [0.4, 0.28, 1], d: 30 },
    front: { look: [11, 2.2, 0.6], dir: [0.6, 0.34, 1], d: 24 },
  };
  return (
    <CurveStage hit={[driving, bolted]} f={f} pl={pl} r={run.r} mood="gold" pipe={{ flow: k01(f, steam, 20) }}
      loco={{ split: 0.85, highlight: f >= driving ? ["mainRod", "sideRod", "crosshead"] : [], hot: k01(f, driving, 8) }}
      overlay={<IllTag curve />}>
      <Camera3D keys={camKeys(p, A)} seed="v2521-swing" />
      <Focus at={f < steam ? [fe[0], 1.2, fe[2]] : gp} range={10} />
      <Ask at={gp} start={0} offset={[0.6, 2.6, 1.6]} />
      <Label3D at={[gp[0] + 0.5, 1.2, gp[2] + 1]} offset={[0.6, -0.9, 1.4]} text="NOT BOLTED" start={bolted} px={58} color="#ff5a4a" />
      <Label3D at={onFront([BB.frontCylX, 1.4, 1.2], pl.swing)} offset={[0.4, -1.2, 1.2]} text="STEAM IN" start={steam + 6} end={bolted} px={52} color={TECH.cyan} />
    </CurveStage>
  );
};
export default Swing;
