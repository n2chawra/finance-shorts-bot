// meter: the video's counter, a round energy meter that floats in every place: a dark dial with a ring of ticks, a
// needle and a glowing arc that follows it. Its actions (params.moments `do`): meter (it lights), tick (the needle
// steps a notch), spin (the needle swings round), zero (it falls back near zero), shrink (it falls back from a big
// swing), figm/figt (its rim flashes as a figure lands beside it). No figures in here: they come from params.fig.
import React from "react";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { q, type BeatCtx } from "./kit";

type Group = React.JSX.IntrinsicElements["group"];

/** The needle's reading 0..1 for this beat, from its actions. */
export function meterValue(b: BeatCtx): number {
  let v = 0.04;
  if (b.has("tick")) v += 0.06 * b.k("tick", 8);
  if (b.has("spin")) v = Math.max(v, 0.04 + 0.5 * b.k("spin", 26));
  if (b.has("zero")) v = v - (v - 0.03) * b.k("zero", 14);
  if (b.has("shrink")) v = v - (v - 0.03) * b.k("shrink", 20);
  return v;
}

/** How lit the meter is: on its `meter` word, or already on in a beat that moves its needle. */
export function meterOn(b: BeatCtx): number {
  if (b.has("meter")) return Math.max(b.k("meter", 12), b.has("spin") || b.has("tick") ? 0.35 : 0);
  return b.has("spin") || b.has("tick") || b.has("figm") ? 0.8 : 0;
}

export const Meter: React.FC<Group & { b: BeatCtx; r?: number }> = ({ b, r = 0.9, ...g }) => {
  const on = meterOn(b);
  if (on <= 0.01) return null;
  const v = meterValue(b);
  // a tiny tremble while it reads, so a still needle still lives
  const shake = 0.012 * Math.sin(b.f * 0.9) * (on > 0.5 ? 1 : 0);
  const sweep = Math.PI * 1.5;
  const ang = Math.PI * 1.25 - sweep * Math.min(1, v + shake);
  const flash = Math.max(b.has("figm") ? Math.max(0, 1 - Math.abs(b.f - b.at("figm")) / 18) : 0, b.has("figt") ? Math.max(0, 1 - Math.abs(b.f - b.at("figt")) / 18) : 0);
  return (
    <group {...g} scale={r * (0.85 + 0.15 * on)}>
      <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#1a1f28")}><cylinderGeometry args={[1, 1, 0.12, 48]} /></mesh>
      <mesh position={[0, 0, 0.065]} material={mat("clay", "#0b0f18", { emissive: "#1b3350", emissiveIntensity: 0.4 * on })}><circleGeometry args={[0.9, 48]} /></mesh>
      {/* the ring of ticks */}
      {Array.from({ length: 19 }, (_, i) => {
        const a = Math.PI * 1.25 - (sweep * i) / 18;
        return <mesh key={i} position={[Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0.075]} rotation-z={a} material={glow(i % 6 === 0 ? TECH.white : "#7fa6d6", q(0.4 + 0.5 * on))}><boxGeometry args={[i % 6 === 0 ? 0.14 : 0.08, 0.02, 0.01]} /></mesh>;
      })}
      {/* the arc that follows the needle */}
      <mesh position={[0, 0, 0.08]} rotation-z={ang} material={glow(TECH.cyan, q(0.85 * on))}>
        <torusGeometry args={[0.66, 0.035, 6, 48, Math.max(0.02, Math.PI * 1.25 - ang)]} />
      </mesh>
      {/* the needle */}
      <group position={[0, 0, 0.1]} rotation-z={ang}>
        <mesh position={[0.32, 0, 0]} material={glow(TECH.amber, q(on))}><boxGeometry args={[0.64, 0.035, 0.02]} /></mesh>
      </group>
      <mesh position={[0, 0, 0.11]} material={mat("brushed", "#c9ced8")}><cylinderGeometry args={[0.07, 0.07, 0.04, 16]} /></mesh>
      {/* the rim, flashing as a figure lands */}
      <mesh position={[0, 0, 0.07]} material={glow(TECH.cyan, q(0.25 * on + 0.7 * flash))}><torusGeometry args={[0.98, 0.03, 6, 48]} /></mesh>
    </group>
  );
};

export const METER_FACE: V3 = [0, 0, 0.12];
export default Meter;
