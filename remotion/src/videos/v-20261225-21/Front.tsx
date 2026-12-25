// Front: "so the front engine, with its own pistons and {fact4} driving wheels, is the half that swings."
// The stall, in front of the engine looking back along the front engine under the glass smokebox. "front": the front
// engine lights amber. "pistons" (close on the cylinders): its own pistons drive the rods in and out as its wheels
// turn. "driving" (medium): its driving wheels light, the count lands on a card over them. "swings" (on the hinge):
// the front engine swings sideways on the pin while the boiler above it stays put.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Label3D } from "../../three/index";
import { BB, type BigBoyPart } from "../../three/BigBoy";
import { camKeys, IllTag, k01, onFront, stall, StallStage } from "./props";

type Params = { fig?: { drivers?: string } };

const Front: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const front = m.at("front", 6);
  const pistons = m.at("pistons", 40);
  const driving = m.at("driving", 70);
  const swings = m.at("swings", 110);
  const turn = 0.14 * Math.max(0, f - pistons + 4) * Math.min(1, Math.max(0, (f - pistons + 4) / 10));
  const half = m.at("half", swings - 12);
  // the swing seen from above through a glass boiler: out with weight, a small overshoot, then settled
  const sw = 0.24 * k01(f, swings, 22) + 0.03 * Math.sin(Math.max(0, f - swings - 22) / 6) * Math.exp(-Math.max(0, f - swings - 22) / 14) * k01(f, swings + 20, 4);
  // no amber on the parts (under the stall lamps it read as a cream glare): the front engine is the blue half throughout
  const lit: BigBoyPart[] = [];
  return (
    <StallStage hit={[pistons, swings]} f={f} overlay={<IllTag />} loco={{ xray: 0, split: 1, swing: sw, wheelTurn: turn, steam: k01(f, pistons, 8) * 0.6, highlight: lit, hot: 0.25 * k01(f, front, 8) }}>
      <Camera3D keys={camKeys(p, { ...stall(0), frontEngine: { look: onFront([4.8, 1.3, 0.4], 0), dir: [0.9, 0.42, 1], d: 24 }, cylinders: { look: onFront([BB.frontCylX - 0.8, 1.1, 1.0], 0), dir: [0.85, 0.38, 1], d: 21 }, // from ahead, a little high and to the right (under the roof trusses): the front engine's sideways swing against the boiler reads
    above: { look: [BB.hinge + 6, 1.8, 0], dir: [1, 0.4, 0.35], d: 22 } })} seed="v2521-front" />
      <Focus at={f < pistons ? onFront([4.5, 1.2, 0], 0) : f < driving ? onFront([BB.frontCylX, 1, 1.2], 0) : onFront([3.5, 1, 0.8], sw)} range={10} />
      <Label3D at={onFront([5, 1.6, 1.0], sw)} offset={[0.4, 2.6, 1.6]} text="FRONT ENGINE" start={front + 2} end={pistons} px={58} color="#7fd8ff" />
      <Label3D at={onFront([BB.frontCylX, 1.0, 1.4], sw)} offset={[0.8, 1.6, 1.4]} text="ITS OWN PISTONS" start={pistons + 2} end={driving + 4} px={52} color="#ffb340" />
      {fig.drivers && <FigLabel3D fig={fig.drivers} caption="driving wheels" at={onFront([3.7, 2.6, 1.0], sw)} start={driving} count={0} end={swings + 6} px={110} />}
      <Label3D at={[BB.hinge, 1.1, 0]} offset={[-0.6, 2.4, 2.2]} text="SWINGS HERE" start={half + 4} px={56} color="#39ff6a" />
    </StallStage>
  );
};
export default Front;
