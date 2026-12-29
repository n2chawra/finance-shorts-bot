// Tunnel: "Then the tail opens too, and the whole plane is one tunnel."
// Side-on to the kneeling Galaxy, nose up. "tail": the camera moves along to the tail under the T-fin; "opens": the two
// clamshell doors swing apart and the rear ramp lowers to the apron; "whole": the skin turns see-through end to end, open
// at both ends; "tunnel": the camera swings round to the nose and looks straight in: daylight shines through from the
// open tail, the bay one straight lit tunnel.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { Galaxy, GAL } from "../../three/Galaxy";
import { Dawn3D, HERO, IllTag, k01, shot } from "./props";

const Tunnel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tail = m.at("tail", 4);
  const opens = m.at("opens", 14);
  const whole = m.at("whole", 26);
  const tunnel = m.at("tunnel", 40);
  const aft = k01(f, opens - 2, 18);
  const aftRamp = k01(f, opens + 8, 22);
  const see = 0.55 * k01(f, whole - 2, 12) * (1 - k01(f, tunnel + 4, 16));
  // from the whole jet, one glide back along its right side to the tail (fin, clamshells and rear ramp all in frame);
  // on "tunnel" a cut on the word to nose-on at floor height, looking straight through the bay to the daylight aft.
  const TAIL: [number, number, number] = [-22, 6, 0];
  const cam = [
    shot(HERO.look, HERO.dir, HERO.d + 10, 0),
    shot(TAIL, [-0.5, 0.16, 1], 60, Math.max(tail + 28, 30), { orbit: true }),
    shot(TAIL, [-0.46, 0.16, 1], 56, tunnel - 1),
    { f: tunnel, pos: [66, 3.7, 0.6] as [number, number, number], look: [-30, 2.5, 0] as [number, number, number], fov: 30, cut: true },
    { f: p.beat.frames, pos: [60, 3.6, 0.5] as [number, number, number], look: [-30, 2.5, 0] as [number, number, number], fov: 29 },
  ];
  return (
    <Dawn3D f={f} overlay={<IllTag top={250} />}>
      <Camera3D keys={cam} seed="v2921-tunnel" />
      <Focus at={f < tunnel ? TAIL : [GAL.rearX, 3, 0]} range={f < tunnel ? 40 : 90} />
      <Galaxy f={f} kneel={1} visor={1} ramp={1} aft={aft} aftRamp={aftRamp} bayLit={1} see={see} daylight={k01(f, tunnel - 4, 16)} aftSeam={k01(f, tail, 8) * (1 - aft)} hit={[opens, tunnel]} />
      <Label3D at={[GAL.rearX - 4, 1.2, 2.2]} offset={[-3, 4.5, 3]} text="TAIL OPEN" start={opens + 12} end={tunnel + 4} px={52} color={TECH.amber} dot={0.15} />
      <Label3D at={[GAL.front + 3, 1.0, 0]} offset={[2.2, -2.4, 1.6]} text="NOSE OPEN" start={tunnel + 20} px={52} color={TECH.amber} dot={0.15} />
    </Dawn3D>
  );
};
export default Tunnel;
