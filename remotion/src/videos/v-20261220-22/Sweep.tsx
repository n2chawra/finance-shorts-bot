// Sweep: "So the mask sweeps through the slit, and the wafer below sweeps the opposite way, printing the pattern stripe
// by stripe." The scanner cut open side-on (wide). "sweeps": the mask slides left through the slit; "slit": the light
// bounces down the mirror column; "wafer" (medium on the wafer): the camera drops; "opposite": the wafer slides right,
// an arrow on each stage pointing opposite ways; "printing": the pattern prints where the light lands; "stripe": the
// printed stripe grows across one chip.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, LITHO, Stage3D, TECH } from "../../three/index";
import { Arrow, CLEAN, glide, IllTag, k01, Scanner, WHOLE } from "./props";

const Sweep: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sweeps = m.at("sweeps", 6);
  const slit = m.at("slit", 22);
  const wafer = m.at("wafer", 40);
  const opp = m.at("opposite", 60);
  const printing = m.at("printing", 76);
  const stripe = m.at("stripe", 96);
  const run = k01(f, sweeps, Math.max(40, m.end - sweeps - 10));
  const mx = 1.4 - 2.8 * run;
  const wrun = k01(f, Math.min(sweeps, opp - 10), Math.max(40, m.end - sweeps - 10));
  const wx = -0.35 + 0.7 * wrun;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={CLEAN} floor="reflect" bloom={0.45} dof={1} blur={1} light={0.72} overlay={<IllTag />}>
        <Camera3D keys={glide([{ at: 0, look: [0.4, LITHO.maskY + 0.1, 0], dir: [1, 0.5, 0.6], d: 7.4 }, { ...WHOLE, at: wafer, look: [0.4, 2.7, 0], d: 11.4, dur: 28 }])} seed="v2022-sweep" />
        <Focus at={[0.6, 2.6, 0]} range={5} />
        <Scanner mx={mx} wx={wx} slit={1} beam={k01(f, slit, 18)} mirrors={(i) => k01(f, slit + i * 5, 6)} printed={k01(f, printing, Math.max(20, m.end - printing - 6))} maskLit={0.8} f={f} hit={[sweeps]} whit={[opp, stripe]} />
        <Arrow at={[mx - 0.95, LITHO.maskY + 0.55, 0.0]} dir={[-1, 0.35]} len={1.4} k={k01(f, sweeps, 8)} color={TECH.cyan} r={0.07} />
        <Arrow at={[wx + 1.0, LITHO.waferY + 0.3, 0.0]} dir={[1, -0.2]} len={1.4} k={k01(f, opp, 8)} color={TECH.amber} r={0.07} />
        <Label3D at={[mx, LITHO.maskY + 0.4, 0.6]} offset={[0.3, 0.5, 1.0]} text="MASK" start={sweeps + 2} px={48} color={TECH.cyan} />
        <Label3D at={[wx, LITHO.waferY + 0.1, 0.8]} offset={[-0.3, -0.6, 1.0]} text="WAFER" start={wafer + 6} px={48} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Sweep;
