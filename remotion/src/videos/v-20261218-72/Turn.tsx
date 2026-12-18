// Turn: "तो घुमाने के बाद ड्रम ऐसे रुका, कि अगले तीनों खाने खाली थे।"
// The giant drum on the ravine sand from above, a red arc round its three empty holes and a green one round the three
// full ones, a giant steel hammer standing over the hole in line with the barrel. "घुमाने": the drum spins with a blur.
// "ड्रम": it slows, the arcs coming round. "रुका": it stops with the last full hole under the hammer (green light), the
// red arc right after it. "अगले": the drum ticks on three times, the hammer clicking on each, each next hole lighting
// red: empty, empty, empty.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ChamberArc, Cylinder, REV, rm } from "../../three/daylight/revolver";
import { AFTER, camAt, FloorWorld, k01 } from "./props";
import { DRUM_S, DRUM_TOP, DRUM_Y, drumCam, mouth } from "./Row";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const spin = m.at("घुमाने", 15);
  const drum = m.at("ड्रम", 44);
  const stop = m.at("रुका", 57);
  const next = m.at("अगले", 74);
  const hm = mouth(0);
  const pose = camAt(f, [
    { at: 0, ...drumCam(7.2, 1.25, 0.16 + 0.002 * f) },
    { at: stop, ...drumCam(6.0, 1.12, 0.55, 40, [0.35, DRUM_TOP - 0.3, 0]) },
  ], 24);
  // the spin lands on chamber 5 (the last full hole) at "रुका", then three ticks onto 0, 1, 2
  const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 2.6);
  const span = Math.max(10, stop - spin);
  const landed = 5 + 12 * ease((f - spin) / span) - 12;
  const tickAt = [next, next + 10, next + 20];
  const ticks = tickAt.reduce((s, t) => s + k01(f, t, 5), 0);
  const rot = (f < spin ? -7 : landed) + ticks;
  const blur = f > spin && f < stop ? Math.min(1, 1.4 * (1 - (f - spin) / span)) : 0;
  const lit = tickAt.filter((t) => f >= t + 4).length;
  const glow = [0, 1, 2, 3, 4, 5].map((i) => (i < 3 && i < lit ? "#ff3b2b" : i === 5 && f >= stop ? "#2fd05a" : null));
  // the hammer drops a little on the stop and on each tick
  const tap = [stop, ...tickAt].reduce((s, t) => { const u = f - t; return s + (u >= 0 && u < 8 ? Math.sin((u / 8) * Math.PI) : 0); }, 0);
  const steel = rm("ghammer", "#2b2d31", 0.35, 0.85);
  const hx = hm[0], top = DRUM_TOP;
  return (
    <FloorWorld f={f} pose={pose} focus={[0.3, DRUM_TOP, 0]}>
      <group position={[0, DRUM_Y, 0]} rotation-z={-Math.PI / 2} scale={DRUM_S}>
        <group rotation-x={-(rot * Math.PI * 2) / 6}>
          <group position={[-REV.cylLen / 2 - 0.05, 0, 0]}>
            <ChamberArc r={REV.cylR + 0.03} a={0} n={3} k={1} color="#e0352b" w={0.055} />
            <ChamberArc r={REV.cylR + 0.03} a={3} n={3} k={1} color="#2fae4f" w={0.055} />
          </group>
        </group>
        <Cylinder rot={rot} loaded={AFTER} glow={glow} glowK={1} blur={blur} t={f} hit={f < next ? stop : tickAt[Math.max(0, lit - 1)]} />
      </group>
      {/* the giant hammer: a steel post beside the drum and its nose reaching over the hole in line with the barrel */}
      <group position={[0, -0.1 * tap, 0]}>
        <mesh position={[hx + 1.05, (top + 0.5) / 2, 0]} material={steel} castShadow><boxGeometry args={[0.26, top + 0.5, 0.3]} /></mesh>
        <mesh position={[hx + 0.55, top + 0.42, 0]} rotation-z={-0.12} material={steel} castShadow><boxGeometry args={[1.1, 0.2, 0.26]} /></mesh>
        <mesh position={[hx + 0.05, top + 0.26, 0]} rotation-z={Math.PI} material={rm("gpin", "#c3c9cf", 0.22, 1)} castShadow><coneGeometry args={[0.1, 0.26, 16]} /></mesh>
        <mesh position={[hx + 1.35, top + 0.62, 0]} rotation-z={0.7} material={steel} castShadow><boxGeometry args={[0.6, 0.14, 0.24]} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[hx + 1.25 + i * 0.12, top + 0.55 + i * 0.1, 0.125]} rotation-z={0.7} material={rm("gserr", "#16181b", 0.5, 0.6)}><boxGeometry args={[0.03, 0.13, 0.01]} /></mesh>)}
      </group>
    </FloorWorld>
  );
};
export default Turn;
