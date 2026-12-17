// Payoff: "Locked, the engine's {fact2} horsepower goes through that one gear, the electric motors still pushing, all the
// way to top speed, without a single shift."
// The white Regera at speed on a dark road, chased from high behind, its powertrain glowing through the body. "Locked":
// the HydraCoup's clutch ring glows green; "engine's": the engine flares amber; "horsepower": the power figure lands by
// the engine and a bright bead of power runs from the engine through the drum into the gear; "gear" (closer): the gear
// lights and the bead splits to both rear wheels; "electric" / "pushing": the rear motors light cyan and pulse into the
// wheels; "way" / "speed": the lane marks stream faster and the speedometer needle climbs; "shift" (pull back wide):
// the whole car racing on, still in its one gear.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, glow, Stage3D, Tacho3D, TECH } from "../../three/index";
import { Car, faceDir, glide, IllTag, k01, Punch, Road, W, WHEELS } from "./props";

type Params = { fig?: { engine?: string } };
const CHASE = { at: 0, look: [0, 0.35, 0.2] as [number, number, number], dir: [0.5, 0.75, 1] as [number, number, number], d: 8.6 };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const locked = m.at("locked", 10);
  const engs = m.at("engines", 29);
  const hp = m.at("horsepower", 77);
  const gear = m.at("gear", 124);
  const elec = m.at("electric", 143);
  const push = m.at("pushing", 171);
  const way = m.at("way", 200);
  const speed = m.at("speed", 228);
  const shift = m.at("shift", 266);
  const climb = k01(f, way, Math.max(20, shift - way), (x) => x);
  let travel = 0;
  for (let i = 0; i < f; i++) travel += 0.22 + 0.35 * k01(i, way, Math.max(20, shift - way), (x) => x);
  const wheel = travel / 0.36;
  // the power bead: engine → drum → gear by "gear", then out to both wheels
  const b1 = k01(f, hp, Math.max(14, gear - hp), (x) => x);
  const b2 = k01(f, gear, 14, (x) => x);
  const zap = f >= push ? 0.5 + 0.5 * Math.sin((f - push) * 0.6) : 0;
  const bob = 0.004 * Math.sin(f * 0.9);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.8} overlay={<IllTag />}>
        <Camera3D keys={glide([
          CHASE,
          { at: gear - 1, look: [0, 0.4, 0.8], dir: [0.4, 0.8, 1], d: 6.4, dur: 34 },
          { ...CHASE, at: shift - 1, d: 9.0, dur: 30 },
        ])} seed="v1722-payoff" />
        <Focus at={f >= gear && f < shift ? W.gear : W.car} range={3} />
        <Road shift={travel} />
        <Punch f={f} hit={[locked, engs, gear, push]} at={W.gear} amount={0.03}>
          <Car see={0.85} wheel={wheel} shake={bob} exhaust={0.6 + 0.3 * k01(f, engs, 8)}
            pt={{ crank: wheel * 2.73, drumIn: wheel * 2.73, drumOut: wheel * 2.73, wheel, locked: k01(f, locked, 8), gearLit: k01(f, gear, 8),
              motors: k01(f, elec, 8), motorSpin: wheel * 3, engineGlow: 0.6 + 0.4 * k01(f, engs, 8), drumSee: 1 }} />
        </Punch>
        {f >= hp && b1 < 0.999 && <mesh position={[0, 0.5, W.engine[2] + (W.gear[2] - W.engine[2]) * b1]} material={glow("#ffb347", 1)}><sphereGeometry args={[0.09, 14, 10]} /></mesh>}
        {f >= gear && b2 < 0.999 && WHEELS.map((w, i) => (
          <mesh key={i} position={[w[0] * b2, 0.38, W.gear[2]]} material={glow("#ffb347", 1)}><sphereGeometry args={[0.08, 14, 10]} /></mesh>
        ))}
        {zap > 0.02 && WHEELS.map((w, i) => (
          <mesh key={`z${i}`} position={[w[0] * 0.85, w[1], w[2]]} rotation-z={Math.PI / 2} material={glow(TECH.cyan, Math.round(zap * 10) / 10)}><cylinderGeometry args={[0.08, 0.2, 0.36, 16]} /></mesh>
        ))}
        {fig.engine && <FigLabel3D fig={fig.engine} caption="horsepower engine" at={[-1.0, 1.5, 0.4]} start={hp} count={16} px={110} color={TECH.amber} />}
        <group position={[-0.75, 1.25, 1.2]} rotation={faceDir(CHASE.dir)}>
          <Tacho3D r={0.28} needle={0.15 + 0.8 * climb} color={TECH.cyan} lit={0.6} f={f} hit={[speed, shift]} />
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
