// Curve: "Out on a curve, the front engine follows the rails while the boiler points straight on."
// Back on the mountain line at night under the moon, straight down from above. "curve": the engine rolls toward the
// bend, its headlight raking the rails. "follows" (medium on the front): the front engine reaches the curve and turns
// with it, lit blue. "rails": the curve's rails light ahead of it. "boiler": a straight line draws along the boiler's
// top. "straight" (close on the smokebox): the line runs on straight past the nose, off the rails' curve, and the
// gap under the smokebox opens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, TECH, type CamAnchor, type V3 } from "../../three/index";
import { Ask, camKeys, CurveStage, gapPoint, IllTag, k01, KINK, onFront, place, route, V } from "./props";

const R = route(40);

const Curve: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const follows = m.at("follows", 34);
  const rails = m.at("rails", 50);
  const boiler = m.at("boiler", 75);
  const straight = m.at("straight", 100);
  // the front engine is entering the curve as "follows" is said, not after it
  const s = -KINK + V * (f - follows + 24);
  const pl = place(s, R);
  const sw = place(-KINK + V * (m.end - follows + 24), R).swing;
  const fe = onFront([4.2, 1.2, 0], sw);
  const A: Record<string, CamAnchor> = {
    // high behind and to the right, like the opening run, and closer (2026-12-25 animator: from straight above at
    // wide size the engine was a thin strip for the first two seconds)
    hero: { look: [3, 1.5, 0.4], dir: [-0.45, 1, 0.32], d: 30 },
    front: { look: [fe[0] + 1, 1.5, fe[2] * 0.7], dir: [-0.45, 1, 0.32], d: 40 },
    smokebox: { look: [12.5, 2.5, fe[2] * 0.6], dir: [-0.4, 1, 0.32], d: 46 },
  };
  const line: V3[] = Array.from({ length: 41 }, (_, i) => [-2 + i, 4.6, 0] as V3);
  return (
    <CurveStage hit={[follows, straight]} f={f} pl={pl} r={R} mood="night" glowSeg={(i) => (i === 1 ? k01(f, rails, 10) : 0)}
      loco={{ split: 0.9 * k01(f, follows, 12), headlight: 1 }}
      overlay={<IllTag curve />}>
      <Camera3D keys={camKeys(p, A)} seed="v2521-curve" />
      <Focus at={f < straight ? [6, 2, 0] : [13.5, 2.4, 0]} range={30} />
      <GlowLine points={line} color={TECH.amber} width={14} k={k01(f, boiler, 14)} />
      <Ask at={gapPoint(pl.swing)} start={straight + 6} offset={[1.4, 3.4, 0]} />
    </CurveStage>
  );
};
export default Curve;
