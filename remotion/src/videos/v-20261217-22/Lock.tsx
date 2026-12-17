// Lock: "But if it gripped at once, the engine would stall anyway. At first it slips, letting the engine rev while the
// wheels barely turn. Then, as the speed builds, it locks solid."
// The cut-open HydraCoup with an ENGINE rev counter (amber) and a WHEELS speedometer (cyan) above it. "gripped": a red
// clamp snaps over both bowls, the engine side is dragged almost to a stop and the rev needle dives; "stall": the clamp
// springs off and the needle recovers; "slips": the gap glows amber, the engine bowl races while the gear bowl lags and
// the oil churns round; "rev": the rev needle jumps; "barely": the speed needle creeps; "then" / "builds": the gear bowl
// catches up, the oil slows, the amber fades; "locks": the green clutch band clamps both rims and they turn as one.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, HydraDrum, Label3D, Stage3D, Tacho3D, TECH } from "../../three/index";
import { faceDir, glide, IllTag, k01, Punch } from "./props";

const DIR: [number, number, number] = [0.7, 0.32, 1];

const Lock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gripped = m.at("gripped", 35);
  const stallW = m.at("stall", 87);
  const slips = m.at("slips", 130);
  const rev = m.at("rev", 164);
  const barely = m.at("barely", 199);
  const then = m.at("then", 216);
  const builds = m.at("builds", 251);
  const locks = m.at("locks", 268);
  const grip = k01(f, gripped, 6) * (1 - k01(f, stallW, 10));
  const slipK = k01(f, slips, 10) * (1 - k01(f, builds, Math.max(10, locks - builds)));
  let inSpin = 0, outSpin = 0;
  for (let i = 0; i < f; i++) {
    const g = k01(i, gripped, 6) * (1 - k01(i, stallW, 10));
    const vin = (0.12 + 0.16 * k01(i, rev, 10)) * (1 - 0.85 * g);
    const vout = i >= locks ? vin : g > 0.5 ? vin : 0.02 + 0.04 * k01(i, barely, 10) + 0.18 * k01(i, then, Math.max(10, locks - then));
    inSpin += vin; outSpin += vout;
  }
  const revN = (0.35 + 0.3 * k01(f, rev, 8)) * (1 - 0.9 * grip);
  const spdN = 0.04 + 0.06 * k01(f, barely, 10) + 0.5 * k01(f, then, Math.max(10, locks + 10 - then));
  const C: [number, number, number] = [0, 0.95, 0];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.8} overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0, 1.4, 0], dir: DIR, d: 7.6 },
          { at: locks - 1, look: [0, 1.3, 0], dir: DIR, d: 7.0, dur: 26 },
        ])} seed="v1722-lock" />
        <Focus at={C} range={2.5} />
        <Punch f={f} hit={[gripped, slips, locks]} at={C} amount={0.035}>
          <HydraDrum position={C} f={f} see={1} oil={1} inSpin={inSpin} outSpin={outSpin} slip={slipK} lock={k01(f, locks, 8)} />
          {grip > 0.02 && [-0.3, 0.3].map((x) => <mesh key={x} position={[C[0] + x, C[1], C[2]]} rotation-y={Math.PI / 2} material={glow("#ff4040", Math.round(grip * 10) / 10)}><torusGeometry args={[0.97, 0.045, 10, 64]} /></mesh>)}
        </Punch>
        <group position={[-0.55, 2.2, 0]} rotation={faceDir(DIR)}>
          <Tacho3D r={0.4} needle={revN} color={grip > 0.3 ? "#ff4040" : TECH.amber} lit={0.6} f={f} hit={[gripped, rev]} />
        </group>
        <group position={[0.55, 2.2, 0]} rotation={faceDir(DIR)}>
          <Tacho3D r={0.4} needle={spdN} color={TECH.cyan} lit={0.6} f={f} hit={[then, locks]} />
        </group>
        <Label3D at={[-0.55, 1.78, 0]} offset={[0, -0.01, 0.05]} text="ENGINE" start={0} color={TECH.amber} px={40} />
        <Label3D at={[0.55, 1.78, 0]} offset={[0, -0.01, 0.05]} text="WHEELS" start={6} color={TECH.cyan} px={40} />
      </Stage3D>
    </Freeze>
  );
};
export default Lock;
