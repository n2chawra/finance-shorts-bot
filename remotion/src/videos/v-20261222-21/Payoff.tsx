// Payoff: "If one engine quits, the other still turns both rotors through that shaft, in step. And the few times the
// shaft itself has failed on a Chinook, it was a disaster." The Chinook in x-ray over the valley. "engine": one engine
// glows; "quits" (close on the tail): the port engine goes dark under a red tag; "both" (medium): the other glows and its
// power runs along the shaft to both rotors; "step": the blades keep weaving; "few": the camera glides to the spine;
// "failed" (close): a red crack lights across the shaft; "Chinook": the drive train dims but the cracked shaft;
// "disaster" (close on the overlap): the two blades drift toward each other and freeze a hair apart.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CHK, Focus, glow, Label3D } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, Valley3D } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const quits = m.at("quits", 16);
  const both = m.at("both", 44);
  const step = m.at("step", 70);
  const few = m.at("few", 90);
  const shaftW = m.at("shaft", 60);
  const itself = m.at("itself", 100);
  const failed = m.at("failed", 110);
  const chinook = m.at("chinook", 124);
  const disaster = m.at("disaster", 140);
  const engine = m.at("engine", 6);
  const e1 = at(CHK.engines[1]!);
  const crack = k01(f, failed, 6);
  const drift = k01(f, disaster, 18);
  // after "disaster" the rotors stop phasing: the rear drifts toward the front blade, then everything freezes
  const run = (t: number) => Math.min(t, disaster + 20);
  const psi = run(f) * 0.08;
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />} bob={1.5}
        heli={{ psi: psi + 0.35 * drift, blur: f > disaster ? 0 : 0.4, see: 1, engLit: 0.6 + 0.4 * k01(f, both, 8), engOff: k01(f, quits, 4), combLit: 0.7 * (1 - k01(f, itself, 10)), shaftLit: Math.max(k01(f, both, 8), k01(f, shaftW, 6)), shaftSpin: psi * 6, cut: crack, fwdLit: k01(f, shaftW, 8) * (1 - k01(f, itself, 10)), frontLit: 0.5 * k01(f, both + 12, 8), rearLit: 0.5 * k01(f, both + 4, 8) + 0.5 * drift, overlap: k01(f, step, 8), markFront: f >= disaster ? 0 : -1 }}
        hit={[engine, quits, both, failed, disaster]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 36)} seed="v2221-payoff" />
        <Focus at={f < both ? at(CHK.comb) : A.whole!.look} range={8} />
        <Label3D at={e1} offset={[-0.4, 1.1, 0.4]} text="ENGINE OUT" start={quits} end={both + 10} px={54} color="#ff6a6a" />
        {/* where the drifting blades would meet: a red shock ring flat in the overlap, growing and fading */}
        {drift > 0.02 && <mesh position={at([0, (CHK.front[1] + CHK.rear[1]) / 2, 0])} rotation-x={-Math.PI / 2} material={glow("#ff3a3a", 0.9 * (1 - k01(f, disaster + 22, 14)))}><torusGeometry args={[0.25 + 1.1 * k01(f, disaster + 6, 16), 0.05, 8, 48]} /></mesh>}
        {crack > 0.02 && <mesh position={at([0, CHK.shaftY, 0])} material={glow("#ff4a4a", 0.6 + 0.4 * Math.abs(Math.sin(f / 4)))}><sphereGeometry args={[0.22 * crack + 0.05, 16, 12]} /></mesh>}
      </Valley3D>
    </Freeze>
  );
};
export default Payoff;
