// Cone: "गोली की नोक हवा को धकेलकर एक शंकु बनाती है, छोटा सा सोनिक बूम।"
// Riding beside the bullet in flight over the range, slowed right down, the air shown as fine motes hanging in the
// dawn light. "नोक": the whole spinning bullet coming on, three-quarter front; "धकेलकर": close on its nose as it shoves
// the motes aside; "शंकु": the camera pulls back and the shoved air spreads back from the nose into a pale cone that
// rides with it, the motes riding its surface; "सोनिक": rings slide down the cone and on "बूम" snap outward.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirRing, Bullet } from "../../three/daylight/baraat";
import { AirMotes, ShockCone } from "../../three/daylight/range";
import type { V3 } from "../../three/daylight/stage";
import { camAt, k01, World } from "./props";

const S = 12;
const LEN = 0.031 * S;
const HALF = 0.42;

const Cone: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nose = m.at("नोक", 23);
  const push = m.at("धकेलकर", 40);
  const cone = m.at("शंकु", 64);
  const sonic = m.at("सोनिक", 108);
  const boom = m.at("बूम", 116);
  // the bullet flies slowly down the range at head height; everything is keyed relative to it
  const bx = 180 + f * 0.25;
  const by = 0.9;
  const tip = bx + LEN;
  const rel = (x: number, y: number, z: number): V3 => [bx + x, by + y, z];
  const pose = camAt(f, [
    { at: 0, pos: rel(1.1, 0.22, 1.05), look: rel(0.15, 0, 0), fov: 38 },
    { at: push - 4, pos: rel(0.55, 0.1, 0.8), look: rel(0.3, 0, 0), fov: 38 },
    { at: cone, pos: rel(-0.3, 0.5, 3.4), look: rel(-0.3, 0, 0), fov: 40 },
  ], 22);
  const kc = k01(f, cone, 24);
  const len = 0.1 + 1.1 * kc;
  return (
    <World f={f} pose={pose} S={-999} focus={[tip - 0.1, by, 0]}>
      <group position={[bx, by, 0]} rotation-z={-Math.PI / 2}><Bullet s={S} spin={f * 0.35} /></group>
      <AirMotes tip={tip} y={by} cone={kc} half={HALF} />
      <AirRing at={[tip, by, 0]} k={k01(f, push, 18)} r={0.07} axis="x" color="#e8f6ff" />
      <ShockCone nose={[tip, by, 0]} len={len} half={HALF} t={f * (1 + k01(f, sonic, 6) * 2)} o={0.35 + 0.65 * k01(f, push, 14)} hit={k01(f, boom, 12)} />
      <AirRing at={[tip - len * 0.95, by, 0]} k={k01(f, boom, 16)} r={len * 0.45} axis="x" color="#ffffff" />
      <AirRing at={[tip - len * 0.95, by, 0]} k={k01(f, boom + 5, 18)} r={len * 0.35} axis="x" color="#dff2ff" />
    </World>
  );
};
export default Cone;
