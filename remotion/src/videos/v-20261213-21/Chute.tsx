// Chute: "A heat shield and a giant parachute take most of that speed. So what stops the rest?"
// Under the open sky (medium on "chute"): the capsule falling, its shield still glowing. "heat": the shield cools to
// dark; "shield": it drops away and tumbles; "giant": the parachute bursts out of the top; "parachute" (wide): the
// canopy opens and the capsule jerks under it; "speed": the dust streaks rushing past slow down; "stops" (medium on the
// shell): the camera settles on it, still falling; "rest": the ground rises up below.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Aeroshell, Camera3D, CraneRod, Focus, MARS_SKY, MarsGround, mat, Parachute, Stage3D } from "../../three/index";
import { camKeys, k01, RecTag } from "./props";

const Chute: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const heatW = m.at("heat", 4);
  const shield = m.at("shield", 16);
  const chute = m.at("parachute", 34);
  const giant = chute - 6;
  const speed = m.at("speed", 60);
  const stops = m.at("stops", 75);
  const rest = m.at("rest", 88);
  const heat = 0.7 * (1 - k01(f, heatW, 14));
  const open = k01(f, giant, 10);
  const jerk = open > 0 ? 0.6 * Math.sin(Math.min(1, (f - giant) / 22) * Math.PI) * (1 - k01(f, giant + 20, 20)) : 0;
  const rate = 1.4 - 1.0 * k01(f, speed, 16);
  const groundY = -16 + 7 * k01(f, rest, 20);
  const streak = mat("clay", "#e9c7a6", { transparent: true, opacity: 0.35 });
  let travel = 0;
  for (let x = 0; x < f; x++) travel += 1.4 - 1.0 * k01(x, speed, 16);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={MARS_SKY} floor={false} bloom={0.8} dof={0.4} blur={1} light={1} threshold={0.9} fog={{ color: "#c99272", near: 40, far: 180 }} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1321-chute" />
        <Focus at={[0, 1, 0]} range={8} />
        <directionalLight position={[8, 12, 5]} intensity={1.6} color="#ffe6c8" />
        <group position={[0, groundY, 0]}><MarsGround seed="descent" rocks={0} size={600} /></group>
        {Array.from({ length: 26 }, (_, i) => {
          const x = ((i * 37) % 23) - 11, z = ((i * 53) % 17) - 8.5;
          const y = ((travel * 0.6 + i * 3.1) % 30) - 12;
          return <CraneRod key={i} a={[x, y, z]} b={[x, y + 0.6 + 2.4 * rate, z]} r={0.02} material={streak} cast={false} />;
        })}
        <group position={[0, jerk, 0]} rotation-z={0.08 * Math.sin(f / 14) * open}>
          <Aeroshell hit={[shield, chute, stops]} heat={heat} shieldOff={k01(f, shield, 26, (t) => t)} f={f} />
          <group position={[0, 2.7 + 9, 0]}>
            <Parachute open={k01(f, chute - 6, 14)} f={f} to={[0, -9, 0]} r={5.5} />
          </group>
          {open > 0.02 && open < 1 && <CraneRod a={[0, 2.7, 0]} b={[0, 2.7 + 9 * open, 0]} r={0.03} material={streak} />}
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Chute;
