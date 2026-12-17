// Stall: "With the wheels still, that gear would drag the engine to a stall. So the motors do the work of the lower gears."
// The same lifted gear pair over the rear of the car, a rev counter to its right. "wheels": red rings hold the rear
// wheels and the wheel gear still; "engine": the engine gear strains against it, the pistons slowing and the needle
// sinking; "stall": the needle hits the stop and turns red, the engine's glow and exhaust die and the car shudders;
// "motors": the rear motors light cyan, the red rings let go, the wheels and both gears turn and the engine comes back;
// "lower": a ghost stack of low gears drops onto the right motor and shrinks into it.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GearStack, Stage3D, Tacho3D, TECH } from "../../three/index";
import { Car, glide, idleShake, IllTag, k01, LIFT, LiftedPair, Punch, W, WheelHold, WHEELS, faceDir } from "./props";

const AT: [number, number, number] = [0.15, 1.55, 0.95];

const Stall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wheels = m.at("wheels", 24);
  const engine = m.at("engine", 74);
  const stall = m.at("stall", 96);
  const motors = m.at("motors", 118);
  const lower = m.at("lower", 161);
  const dying = k01(f, engine, Math.max(10, stall - engine));
  const back = k01(f, motors, 16);
  let crank = 0;
  for (let i = 0; i < f; i++) crank += 0.5 * (1 - k01(i, engine, Math.max(10, stall - engine))) + 0.5 * k01(i, motors, 16);
  const mk = Math.max(0, f - motors);
  const wheel = 0.0012 * mk * mk;
  const strain = f >= engine && f < stall + 4 ? 0.06 * Math.sin(f * 1.9) * (1 - dying * 0.5) : 0;
  const shudder = f >= stall && f < stall + 14 ? 0.02 * Math.sin(f * 2.6) * (1 - (f - stall) / 14) : 0;
  const needle = 0.28 * (1 - dying) + 0.32 * back;
  const ghost = k01(f, lower, 10) * (1 - k01(f, lower + 18, 8));
  const sink = k01(f, lower + 4, 18, Easing.in(Easing.cubic));
  const hold = k01(f, wheels, 8) * (1 - back);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.8} overlay={<IllTag />}>
        <Camera3D keys={glide([{ ...LIFT, d: 6.0 }, { ...LIFT, at: motors - 1, d: 6.8, dur: 34 }])} seed="v1722-stall" />
        <Focus at={AT} range={3} />
        <group position={[shudder, 0, 0]}>
          <Punch f={f} hit={[wheels, stall, motors]} at={W.engine} amount={0.03}>
            <Car see={0.9} wheel={wheel} shake={idleShake(f, 1 - dying + back)} exhaust={0.4 * (1 - dying) + 0.4 * back}
              pt={{ crank, drumIn: crank, drumOut: wheel * 2.73, wheel, clamp: hold, engineGlow: 0.05 + 0.75 * (1 - dying) + 0.7 * back, motors: back, motorSpin: wheel * 3, gearLit: 0.3 }} />
          </Punch>
        </group>
        <WheelHold k={hold} />
        <LiftedPair at={AT} dir={LIFT.dir} k={1} wheelTurn={wheel} clamp={hold} lit={0.4} labels={-40} jitter={strain} />
        <Tacho3D position={[-0.8, 2.35, 0.6]} rotation={faceDir(LIFT.dir)} r={0.3} needle={needle} color={needle < 0.03 ? "#ff4040" : TECH.amber} lit={0.6} f={f} hit={[stall, motors]} />
        {ghost > 0.02 && (
          <group position={[WHEELS[1]![0] - 0.4, 0.36 + 1.1 * (1 - sink), WHEELS[1]![2]]} rotation={faceDir(LIFT.dir)} scale={0.8 * (1 - 0.8 * sink)}>
            <GearStack n={5} lit={ghost} angle={f * 0.12} />
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Stall;
