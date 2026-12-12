// Hook: "बिजली के तार हमेशा ढीले क्यों लटकते हैं? कोई कसता क्यों नहीं?"
// A winter morning street: "बिजली": sparrows hop along the curved wires; "तार": the wires sway and the birds bob;
// "ढीले": the camera follows the curve down to its lowest point; "कसता": a dotted straight line draws from insulator to
// insulator above the wire, which never reaches it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { GhostWire, insulator, Span, Sparrow, wirePoint } from "../../three/daylight/powerline";
import { camAt, FIRST, k01, MID, Street } from "./props";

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

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const power = m.at("बिजली", 2);
  const wire = m.at("तार", 12);
  const loose = m.at("ढीले", 28);
  const tight = m.at("कसता", 70);
  const sway = Math.sin(f * 0.09) * 0.05 * (f > wire ? 1 : 0.3);
  const low = wirePoint(insulator(0, 2), insulator(1, 2), 0.5, SAG);
  const pose = camAt(f, [
    FIRST,
    { at: loose, pos: [1.6, 5.2, 6.5], look: [low[0], low[1] + 0.2, low[2]], fov: 44 },
    { at: tight, pos: [0.4, 6.6, 4.2], look: [MID[0], MID[1] + 0.5, MID[2]], fov: 46 },
  ], 16);
  return (
    <Street f={f} pose={pose} weather="winter" focus={f > loose ? low : null}>
      <Punch f={f} hit={wire} at={low} amt={0.04}><Span sag={SAG + sway} /></Punch>
      <Birds f={f} hop={power} sway={sway} />
      <GhostWire a={insulator(0, 2)} b={insulator(1, 2)} sag={0.001} color="#ffffff" dashed k={k01(f, tight, 14)} r={0.03} />
    </Street>
  );
};
export default Hook;
