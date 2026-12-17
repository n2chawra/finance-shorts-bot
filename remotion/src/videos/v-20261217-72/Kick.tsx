// Kick: "किक भारी क्यों? आप यही फ्लाईव्हील घुमाते हो, दबाने वाली चाल अपने पैर से।"
// By the tea stall, the rider seated on the parked bike, its right side to us. "किक": his right foot stamps the kick lever
// down (it fights him halfway) and it springs back. "यही": the camera eases in on the engine and lever as the case turns
// see-through. "फ्लाईव्हील": inside, the flywheel spins with the kick, its yellow mark trailing. "पैर": the big stamp: his
// foot drives the lever to the bottom, slowly through the heavy part, and inside the piston climbs, squeezing the blue
// charge tight under the plug.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { kick, Motorcycle } from "../../three/daylight/bike";
import { BikeEngine, camAt, k01, RoadWorld } from "./props";

const X = 13;
/** one stamp of the lever from `at`: down over `down` frames (slower through the middle: the squeeze fights back), then
 * a spring return over `up` frames */
const stamp = (f: number, at: number, down: number, up: number) => {
  if (f < at) return 0;
  const t = Math.min(1, (f - at) / down);
  const d = t < 0.5 ? 0.62 * Math.pow(t / 0.5, 0.7) : 0.62 + 0.38 * Math.pow((t - 0.5) / 0.5, 1.6);
  return f < at + down + 3 ? d : 1 - k01(f, at + down + 3, up);
};
/** how far the stamp has pushed the crank (0..1), kept after the lever returns */
const drive = (f: number, at: number, down: number) => (f < at ? 0 : Math.min(1, (f - at) / down));

const Kick: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kk = m.at("किक", 6);
  const see = m.at("यही", 40);
  const fly = m.at("फ्लाईव्हील", 55);
  const foot = m.at("पैर", 100);
  const big = Math.max(foot - 22, fly + 18);
  const pose = camAt(f, [
    { at: 0, pos: [X + 0.5, 1.05, 3.0], look: [X - 0.1, 0.75, 0], fov: 40 },
    { at: see, pos: [X - 0.05, 0.72, 1.65], look: [X - 0.05, 0.5, 0], fov: 40 },
  ], 28);
  const lever = Math.max(stamp(f, kk, 12, 14), stamp(f, big, 26, 16));
  // the crank: the first kick turns it through the suck stroke and the flywheel coasts; the big stamp drives the squeeze
  const coast = Math.max(0, f - kk - 12);
  const th = Math.PI * (0.8 * drive(f, kk, 12) + 0.2 * (1 - Math.exp(-coast / 20))) + Math.PI * 0.98 * k01(f, big, 26);
  const ghost = k01(f, see, 14);
  const spinning = Math.max(kick(f, kk + 4, 30), kick(f, big + 6, 34));
  return (
    <RoadWorld f={f} pose={pose} focus={f < see ? [X, 0.8, 0] : [X - 0.02, 0.5, 0.1]}>
      <Motorcycle at={[X, 0, 0]} f={f} roll={0} ghost={ghost * 0.85} engineGhost={ghost} kickK={lever} throttle={0} label="SPLENDOR" />
      <group position={[X, 0, 0]}><BikeEngine f={f} th={th} o={ghost} flyK={1} flyGlow={k01(f, fly - 4, 8) * (0.4 + 0.6 * spinning)} spin={spinning} hit={big + 26} /></group>
    </RoadWorld>
  );
};
export default Kick;
