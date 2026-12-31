// Tally: "Below deck, heavy rotors spin up on the ship's power, ready for the next jet within {fact1},"
// Behind the door: the machine room, three big generator drums in a row on their bedplates. "Below": the room, the
// drums still. "heavy": the front drum's casing punches and a label writes on: generator. "rotors": its casing turns to
// glass and the heavy rotor inside (four thick disks with magnets round their rims) starts to turn. "spin": it spins
// faster and faster to a blur, a blue glow of stored energy building round it. "power": the ship's cables coming down
// into the drums glow as they feed them. "ready": on the wall a timer panel counts up to its figure. "next": the lamp
// over it turns green.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { RotorGen } from "../../three/Emals";
import { camKeys, Flash, GENS, IllTag, k01, LAMP, pulse, RotorRoom, TIMER } from "./props";

const A: Record<string, CamAnchor> = {
  room: { look: [0, 1.8, 0], dir: [0.5, 0.42, 1], d: 9 },
  rotor: { look: [0, 1.5, 0], dir: [0.35, 0.25, 1], d: 16 },
  gauge: { look: [TIMER[0] + 0.2, 2.1, -1.2], dir: [-0.15, 0.1, 1], d: 9 },
};

/** The rotor's turn: the integral of its rate, which ramps up on `rotors` and again on `spin`. */
export function rotorAngle(f: number, rotors: number, spin: number): number {
  let a = 0;
  for (let i = 0; i < f; i++) a += 0.05 * k01(i, rotors, 12) + 0.6 * k01(i, spin, 22);
  return a;
}

const Tally: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const below = m.at("below", 2);
  const heavy = m.at("heavy", 16);
  const rotors = m.at("rotors", 24);
  const spin = m.at("spin", 34);
  const power = m.at("power", 52);
  const ready = m.at("ready", 66);
  const next = m.at("next", 86);
  const fig = ((p.beat.params as { fig?: { recharge?: string } }).fig?.recharge) ?? "";
  const ang = rotorAngle(f, rotors, spin);
  const blur = k01(f, spin + 8, 20);
  const see = k01(f, rotors, 10);
  const charge = k01(f, spin, 30);
  const feed = k01(f, power, 8);
  return (
    <RotorRoom f={f} feed={feed} lampOn={k01(f, next, 4)} overlay={<><IllTag /><SourceLine p={p} y={330} /><Flash k={0.4 * pulse(f, below, 4)} /></>}
      timer={<FigLabel3D fig={fig} caption="between launches" at={[TIMER[0], TIMER[1], TIMER[2] + 0.12]} start={ready} count={18} px={110} color={TECH.amber} />}>
      <Camera3D keys={camKeys(p, A)} seed="v3122-tally" drift={0.003} />
      <Focus at={f < ready ? A.rotor!.look : A.gauge!.look} range={f < ready ? 5 : 6} />
      {GENS.map((g, i) => (
        <group key={i} position={g}>
          <RotorGen spin={ang * (1 - 0.04 * i)} blur={blur} see={i === 1 ? see : 0.6 * k01(f, spin, 14)} charge={charge} feed={feed} f={f} hit={i === 1 ? [heavy, rotors] : [power]} />
        </group>
      ))}
      <Label3D at={[GENS[1]![0] - 0.4, 2.8, 0.6]} offset={[-1.6, 1.0, 1.4]} text="GENERATOR" sub="a heavy rotor inside" start={heavy} end={ready} px={56} color={TECH.cyan} dot={0.05} />
      {k01(f, next, 4) > 0.02 && <pointLight position={[LAMP[0], LAMP[1], LAMP[2] + 0.5]} intensity={4 * k01(f, next, 4)} distance={4} color="#3dff7a" />}
    </RotorRoom>
  );
};
export default Tally;
