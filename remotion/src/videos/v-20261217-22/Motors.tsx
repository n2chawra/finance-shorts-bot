// Motors: "Because the engine doesn't start it. Electric motors do: two on the back wheels push first and roll it off the line."
// The hook's last shot (the rear half of the see-through car, the gear between the still rear wheels). "Because": the
// engine calms to an idle; "Electric": the battery behind the seats lights; "motors": the motor discs light cyan;
// "two": the two at the rear wheels flash and are tagged; "wheels" / "push": cyan pulses run from each motor into its
// wheel and the wheels start to turn; "roll" (pull back wide): the car rolls forward off a start line, the floor's
// lane marks sliding back under it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { Car, glide, idleShake, IllTag, k01, Punch, REAR, Road, TOP, W, WHEELS } from "./props";

const Motors: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const because = m.at("because", 10);
  const elec = m.at("electric", 60);
  const motorsW = m.at("motors", 69);
  const two = m.at("two", 85);
  const wheels = m.at("wheels", 119);
  const push = m.at("push", 127);
  const roll = m.at("roll", 153);
  let crank = 0;
  for (let i = 0; i < f; i++) crank += 0.55 - 0.3 * k01(i, because, 14);
  // the wheels: still until "wheels", then rolling faster and faster
  const wk = Math.max(0, f - wheels);
  const wheel = 0.0016 * wk * wk;
  const travel = wheel * 0.36;
  const pulse = (h: number) => Math.max(0, 1 - Math.abs(f - h - 5) / 8);
  const zap = f >= push ? 0.5 + 0.5 * Math.sin((f - push) * 0.6) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.8} overlay={<IllTag />}>
        <Camera3D keys={glide([
          REAR,
          { at: motorsW - 2, look: [WHEELS[1]![0] * 0.8, WHEELS[1]![1], WHEELS[1]![2]], dir: [1, 0.55, 0.35], d: 1.35, dur: 20 },
          { ...TOP, at: roll - 1, look: [0, 0.3, 0.6], dur: 34 },
        ])} seed="v1722-motors" />
        <Focus at={f < motorsW ? W.gear : f < roll ? WHEELS[1]! : W.car} range={f >= motorsW && f < roll ? 1.2 : 3} />
        <Road shift={travel} startZ={-1.85 + travel} startLit={k01(f, roll - 20, 10)} />
        <Punch f={f} hit={[motorsW, two, push]} at={W.motor} amount={0.03}>
          <Car see={0.9} wheel={wheel} exhaust={0.45 - 0.25 * k01(f, because, 14)} shake={idleShake(f, 0.6)}
            pt={{ crank, drumIn: crank, drumOut: wheel * 2.73, wheel, gearLit: 0.3, engineGlow: 0.8 - 0.4 * k01(f, because, 14),
              motors: Math.min(1, k01(f, motorsW, 10) + 0.6 * pulse(two)), motorSpin: wheel * 3 + 0.35 * Math.max(0, f - motorsW), battery: k01(f, elec, 10) }} />
        </Punch>
        {/* the push: a cyan pulse from each rear motor out into its wheel */}
        {zap > 0.02 && WHEELS.map((w, i) => (
          <mesh key={i} position={[w[0] * 0.85, w[1], w[2]]} rotation-z={Math.PI / 2} material={glow(TECH.cyan, Math.round(zap * 10) / 10)}>
            <cylinderGeometry args={[0.08, 0.2, 0.36, 16]} />
          </mesh>
        ))}
        <Label3D at={[0, 0.42, 0.1]} offset={[-0.7, 0.5, 0]} text="BATTERY" start={elec} end={roll} color={TECH.cyan} px={44} />
        <Label3D at={WHEELS[1]!} offset={[0.25, 0.75, 0]} text="E-MOTOR" sub="one per rear wheel" start={two} end={roll} color={TECH.cyan} px={44} />
      </Stage3D>
    </Freeze>
  );
};
export default Motors;
