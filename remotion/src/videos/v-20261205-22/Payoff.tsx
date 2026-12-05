// Payoff: "And at {fact3} turns a minute, every blade twists steeper and flatter on every single turn."
// The rotor head close with a tachometer on a stand by the mast (medium). "turns": the dial lights with the rotor
// speed figure; "minute": its needle steady; "every": one blade lit white; "steeper" (close): it twists steep at the
// high side; "flatter": flat on the low side; "single" (medium): round again, the twist repeating.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, RotorHead, Stage3D, Tacho3D, TECH } from "../../three/index";
import { BACK, FOG, k01 } from "./props";

type Params = { fig?: { rpm?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const turns = m.at("turns", 30);
  const minute = m.at("minute", 42);
  const every = m.at("every", 54);
  const steeper = m.at("steeper", 70);
  const flatter = m.at("flatter", 84);
  const single = m.at("single", 110);
  const atW = m.at("at", 4);
  const tw = m.at("twists", 64);
  const bl = m.at("blade", 58);
  const end = Math.max(m.end, single + 20);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.4, 1.15, 0], dir: [0.3, 0.3, 0.9], from: 4.4, to: 4.0, dur: Math.max(8, steeper), fov: 40 },
    { at: steeper, move: "push", look: [0.85, 1.2, 0.6], dir: [0.3, 0.3, 0.9], from: 4.0, to: 3.0, dur: 14 },
    { at: single, move: "pullback", look: [0.4, 1.2, 0], dir: [0.3, 0.3, 0.9], from: 3.0, to: 4.0, dur: Math.max(10, end - single) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0522-payoff" />
        <RotorHead psi={f * 0.07} tiltX={-0.22} heat={k01(f, steeper, 8)} mark={f >= every ? 0 : -1} f={f} hit={[bl, tw, steeper, flatter, single]} bladeR={2.2} />
        <Tacho3D position={[0.95, 1.3, 0.7]} r={0.55} needle={0.62} color={TECH.amber} lit={k01(f, turns, 8)} f={f} hit={[atW, turns, minute]} />
        {f >= turns && <FigLabel3D fig={fig.rpm ?? ""} caption="turns a minute" face="front" height={0.3} at={[0.95, 1.1, 0.84]} start={turns} count={16} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
