// Loop: "One tall gear or eight quick ones: which would you rather drive? The Regera only ever needs one."
// The hook's studio and camera: the white Regera coasting to a stop. "tall": one big gear rises above the car on the
// left, amber; "eight": a row of eight small cyan gears drops in on the right, spinning fast; "drive": the eight dim and
// slide away; "Regera": the car rolls to a stop, wheels still, engine running; "one": the big gear glows, shrinks and
// drops into the car where its one gear lights amber: the hook's first frame.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GearStack, Stage3D, ToothGear, TECH } from "../../three/index";
import { Car, faceDir, glide, idleShake, k01, Punch, RecTag, Road, TOP, W } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tall = m.at("tall", 17);
  const eight = m.at("eight", 43);
  const drive = m.at("drive", 92);
  const regera = m.at("regera", 119);
  const one = m.at("one", 160);
  // coasting to a stop by "Regera": the road eases to a halt
  const stop = k01(f, 0, Math.max(20, regera + 8), (x) => 1 - Math.pow(1 - x, 2));
  const travel = 3.2 * stop;
  const wheel = travel / 0.36;
  let crank = 0;
  for (let i = 0; i < f; i++) crank += 0.55;
  const big = k01(f, tall, 14, Easing.out(Easing.back(1.3)));
  const drop = k01(f, one, 14, Easing.in(Easing.cubic));
  const row = k01(f, eight, 14, Easing.out(Easing.back(1.2))) * (1 - k01(f, drive, 16));
  const away = k01(f, drive, 18, Easing.in(Easing.cubic));
  const bigAt: [number, number, number] = [-0.6 + 0.6 * drop, 1.9 - 1.5 * drop, 0.2 + 1.1 * drop];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.8} overlay={<RecTag />}>
        <Camera3D keys={glide([{ ...TOP, d: 8.8 }, { ...TOP, at: regera - 1, dur: 34 }])} seed="v1722-loop" />
        <Focus at={W.car} range={3} />
        <Road shift={travel} />
        <Punch f={f} hit={[regera, one]} at={W.gear} amount={0.03}>
          <Car see={0.35 + 0.4 * (1 - k01(f, regera, 30))} wheel={wheel} exhaust={0.45 + 0.25 * Math.sin(crank * 0.5)} shake={idleShake(f)}
            pt={{ crank, drumIn: crank, drumOut: wheel * 2.73, wheel, gearLit: k01(f, one + 10, 8), engineGlow: 0.75 }} />
        </Punch>
        {big > 0.02 && drop < 0.98 && (
          <group position={bigAt} rotation={faceDir(TOP.dir)} scale={big * (1 - 0.8 * drop)}>
            <ToothGear r={0.42} teeth={30} angle={f * 0.015} lit={0.6 + 0.4 * k01(f, one, 6)} color={TECH.amber} width={0.1} />
          </group>
        )}
        {row > 0.02 && (
          <group position={[0.65 + 1.6 * away, 1.95 + 0.6 * (1 - k01(f, eight, 14)), 0.2]} rotation={faceDir(TOP.dir)} scale={1}>
            <group position={[0, 0.22, 0]}><GearStack n={4} lit={row} angle={f * 0.14} tint="#7fc8ee" /></group>
            <group position={[0, -0.22, 0]}><GearStack n={4} lit={row} angle={-f * 0.16} tint="#7fc8ee" /></group>
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
