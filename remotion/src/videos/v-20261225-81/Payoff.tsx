// Payoff: "The whole job can take as little as {fact1} minutes, or up to {fact2} hours, and a doctor decides who needs one."
// The glass figure lying awake on its table, the X-ray monitor on its arm beside it. "whole": its heart beats bright pink
// inside its chest, the stent glinting. "take": the clock on the monitor sweeps. "little" (medium on the monitor): it
// stops and the first figure writes on. "hours": the second figure writes on under it. "doctor": back to the figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, glow } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01, Monitor, Patient, PATIENT_HEART, PATIENTA, pulse, q } from "./props";

type Params = { fig?: { low?: string; high?: string } };
const MON: [number, number, number] = [0.55, 1.2, -0.35];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const whole = m.at("all", 4), take = m.at("take", 20), little = m.at("little", 40), hours = m.at("hours", 80), doctor = m.at("awake", 110), decides = m.at("decides", 120), needs = m.at("needs", 135);
  const up = m.at("up", 60), minutes = m.at("minutes", 52);
  const turns = 0.5 * k01(f, take, little - take + 4) + 0.5 * k01(f, up, Math.max(8, hours - up + 6));
  return (
    <BlueStage f={f} overlay={<><IllTag /><SourceLine p={p} y={1290} /></>} motes={[0, 0.9, 0]} spread={1.6} warm={[0.1, 1.3, 0.2]}>
      <Camera3D keys={camKeys(p, PATIENTA)} seed="payoff" drift={0.004} />
      <Focus at={f >= little && f < doctor ? MON : PATIENTA.patient!.look} range={1.2} />
      <Patient f={f} hit={whole} id="payoff" s={{ heart: { narrow: 0, lit: 0.5 + 0.5 * pulse(f, whole + 6, 14), stent: 0.6 + 0.4 * pulse(f, needs + 4, 14) } }} />
      {/* the heart's glow through the chest on "whole" */}
      <mesh position={[PATIENT_HEART[0], PATIENT_HEART[1] + 0.05, PATIENT_HEART[2]]} material={glow("#ff7a8a", q(0.25 + 0.35 * k01(f, whole, 10), 20))} userData={{ noClip: true }}>
        <sphereGeometry args={[0.05, 16, 12]} />
      </mesh>
      <Monitor at={MON} k={k01(f, 0, 12)} f={f} turns={turns} flash={pulse(f, minutes + 4, 12)}>
        {f >= little && <FigLabel3D fig={fig.low ?? ""} caption="minutes" at={[0.14, 0.085, 0.02]} start={little} count={14} face="front" px={120} height={0.075} />}
        {f >= hours && <FigLabel3D fig={fig.high ?? ""} caption="hours at most" at={[0.14, -0.085, 0.02]} start={hours} count={10} face="front" px={100} height={0.06} />}
      </Monitor>
    </BlueStage>
  );
};
export default Payoff;
