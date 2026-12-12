// Hook: "बिजली के तार हमेशा ढीले क्यों लटकते हैं?"
// A winter morning street: "बिजली": sparrows hop along the curved wires; "तार": the wires sway and the birds bob;
// "तार": the camera glides round to a three-quarter view along the span (one move, eased, landing on "ढीले");
// "ढीले": the wires bounce; "लटकते": a dashed straight line draws from insulator to insulator and a yellow arrow
// measures down from it to the lowest point of the curve.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { insulator, SagGauge, Span, Sparrow, wirePoint } from "../../three/daylight/powerline";
import { camFlow, FIRST, k01, Street } from "./props";
import type { CamKey } from "./props";

export const SAG = 0.9;

export const Birds: React.FC<{ f: number; hop: number; sway: number; fly?: number }> = ({ f, hop, sway, fly = 0 }) => (
  <group>
    {[0.22, 0.34, 0.47, 0.6, 0.71].map((u, i) => {
      const p = wirePoint(insulator(0, 2), insulator(1, 2), u, SAG + sway);
      const h = Math.max(0, Math.sin((f - hop - i * 4) * 0.35)) * 0.12 * (f > hop ? 1 : 0);
      const up = fly * (2 + i * 0.6);
      return <Sparrow key={i} at={[p[0] + fly * (i - 2) * 1.5, p[1] + 0.02 + h + up, p[2]]} t={f + i * 7} flap={fly > 0 ? 1 : h > 0.05 ? 0.6 : 0} yaw={i % 2 ? Math.PI : 0} s={1.6} />;
    })}
  </group>
);

/** where the hook lands (the next beat opens on it, a match): three-quarter view along the span, the near pole big on
 * the right, the whole curve to the far pole in frame */
export const HOOK_END: CamKey = { at: 0, pos: [6.4, 4.7, 4.2], look: [-0.4, 6.1, -1.2], fov: 50 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const power = m.at("बिजली", 2);
  const wire = m.at("तार", 12);
  const loose = m.at("ढीले", 28);
  const hang = m.at("लटकते", 60);
  // the wires breathe in the morning breeze: a slow swing, a little more once the line names them
  const sway = Math.sin(f * 0.11) * 0.04 + Math.sin(f * 0.043 + 1) * 0.03 * k01(f, wire, 20);
  const a = insulator(0, 2), b = insulator(1, 2);
  const pose = camFlow(f, [FIRST, { ...HOOK_END, at: wire }], Math.max(30, loose + 14 - wire));
  return (
    <Street f={f} pose={pose} weather="winter">
      <Punch f={f} hit={loose} at={wirePoint(a, b, 0.5, SAG)} amt={0.05}><Span sag={SAG + sway} /></Punch>
      <Birds f={f} hop={power} sway={sway} />
      <SagGauge a={a} b={b} sag={SAG + sway} line={k01(f, hang, 14)} drop={k01(f, hang + 12, 12)} />
    </Street>
  );
};
export default Hook;
