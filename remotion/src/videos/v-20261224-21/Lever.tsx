// Lever (payoff): "So the puffers sit at the very ends: that far from the middle, even a small puff turns the whole jet."
// The x-ray studio, top-down on the jet. "puffers": the four end valves ring at once; "ends": lines draw from the jet's
// centre out to each; "far": the wingtip line grows long and bright; "middle" (close on the centre): a ghost valve near
// the middle puffs and the jet barely turns; "small": the same small puff at the wingtip; "turns" (wide, from the front):
// the whole jet rolls round its centre.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DriveFlow, Focus, Puff, type V3 } from "../../three/index";
import type { WordCam } from "../../three/index";
import { camKeys, HS, IllTag, k01, pt, STUDIO, Studio3D } from "./props";

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "medium", on: "centre"}, {at: "middle", size: "medium", on: "front"}, {at: "turns", size: "medium", on: "front", move: "orbit"}];

const Lever: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const puffers = m.at("puffers", 4);
  const ends = m.at("ends", 18);
  const far = m.at("far", 40);
  const mid = m.at("middle", 54);
  const small = m.at("small", 70);
  const turns = m.at("turns", 84);
  const c: V3 = [0, 2.3, 0];
  const lines = k01(f, ends, 14, (t) => t);
  const ring = k01(f, puffers, 6);
  const ghost: V3 = [-0.5, 2.55, 1.1];
  const roll = -0.03 * k01(f, mid + 4, 14) * (1 - k01(f, small, 10)) - 0.42 * k01(f, small + 4, 30, (t) => 1 - Math.pow(1 - t, 2));
  return (
    <Studio3D f={f} hit={[puffers, far, small, turns]} overlay={<IllTag />} att={{ roll }}
      jet={{ see: 0.7, puffSize: 2.2, nozzle: 1, valve: 1, valveLit: 0.3, spin: f * 0.35, ducts: { nose: 1, tail: 1, wingR: 1, wingL: 1 }, air: 0.6,
        valveRing: { nose: ring, tail: ring, wingR: Math.max(ring, k01(f, far, 6)), wingL: ring }, puff: { wingR: k01(f, small, 4) * (1 - k01(f, turns + 20, 10)) } }}
      inJet={<>
        <mesh position={c}><sphereGeometry args={[0.22, 16, 12]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
        <DriveFlow from={c} to={pt("nose", [0, 0, 0])} k={lines} f={f} color="#ffb340" r={0.06} bands={0} />
        <DriveFlow from={c} to={pt("tail", [0, 0, 0])} k={lines} f={f} color="#ffb340" r={0.06} bands={0} />
        <DriveFlow from={c} to={pt("wingL", [0, 0, 0])} k={lines} f={f} color="#ffb340" r={0.06} bands={0} />
        <DriveFlow from={c} to={pt("wingR", [0, 0, 0])} k={lines} f={f} color="#ffe08a" r={0.06 + 0.06 * k01(f, far, 10)} bands={3} />
        <Puff at={ghost} dir={[0, -1, 0]} k={k01(f, mid, 4) * (1 - k01(f, small - 4, 8))} f={f} seed="ghost" color="#bfe8ff" scale={2.2} />
        {f >= mid - 2 && f < small && <mesh position={ghost}><torusGeometry args={[0.25, 0.04, 8, 24]} /><meshBasicMaterial color="#bfe8ff" transparent opacity={0.8} toneMapped={false} /></mesh>}
      </>}>
      <Camera3D keys={camKeys(p, STUDIO, CAM)} seed="v2421-lever" />
      <Focus at={pt("centre", HS)} range={18} />
    </Studio3D>
  );
};
export default Lever;
