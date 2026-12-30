// Release: "Up high, the pilot rides it down, still strapped in, until the air thickens."
// High above the sea, the seat hanging under its small drogue and falling. "high": it drops through a thin layer of
// cloud, the camera falling with it. "pilot": the drogue's tug swings the seat level, the pilot sitting upright in it.
// "strapped": close on his harness: the straps over his shoulders and the buckles lock with a click. "until the air": the
// camera eases back as a thick grey cloud deck rushes up under the falling seat ("thickens").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { SoftClouds } from "../../three/daylight/brahmos";
import { Chute, Glow } from "../../three/daylight/ejection";
import { Label3D } from "../../three/Label3D";
import { chrome } from "../../three/materials";
import { Sea, SeatAndPilot, add, camFlow, k01 } from "./props";
import type { V3 } from "./props";

/** the harness over the pilot (seat frame): shoulder straps, a round release box on the chest, lap buckles; `lock`
 * frames since they clicked shut (a punch and a glint) */
export const Harness: React.FC<{ f: number; hit: number }> = ({ f, hit }) => (
  <group>
    {[0.11, -0.11].map((z) => <mesh key={z} position={[0.05, 0.5, z]} rotation-z={-0.35}><boxGeometry args={[0.03, 0.34, 0.06]} /><meshStandardMaterial color="#2f3a52" roughness={0.8} /></mesh>)}
    {[0.14, -0.14].map((z) => <mesh key={`l${z}`} position={[0.16, 0.14, z * 0.7]} rotation-x={z > 0 ? 0.5 : -0.5}><boxGeometry args={[0.03, 0.05, 0.2]} /><meshStandardMaterial color="#2f3a52" roughness={0.8} /></mesh>)}
    <Punch f={f} hit={hit} at={[0.14, 0.42, 0]} amt={0.25}>
      <mesh position={[0.14, 0.42, 0]} rotation-z={Math.PI / 2} material={chrome()}><cylinderGeometry args={[0.065, 0.065, 0.03, 20]} /></mesh>
    </Punch>
    {[0.14, -0.14].map((z, i) => <Punch key={z} f={f} hit={hit + 4 + i * 4} at={[0.19, 0.12, z]} amt={0.3}><mesh position={[0.19, 0.12, z]} material={chrome()}><boxGeometry args={[0.03, 0.06, 0.07]} /></mesh></Punch>)}
    {f > hit && f < hit + 14 && <Glow at={[0.17, 0.42, 0]} s={0.35 * (1 - (f - hit) / 14)} color="#ffffff" o={0.9} />}
  </group>
);

const Release: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const high = m.at("high", 16);
  const pilot = m.at("pilot", 32);
  const strapped = m.at("strapped", 70);
  const thick = m.at("thickens", 109);
  // falling under the drogue, faster once below the thin layer
  const s: V3 = [0.03 * f, 150 - 0.62 * f - 0.0012 * f * f, 0];
  const pose = camFlow(f, [
    { at: 0, pos: add(s, [2.5, 1.9, 3.9]), look: add(s, [-0.1, 0.85, 0]), fov: 44 },
    { at: strapped, pos: add(s, [1.9, 0.95, 2.3]), look: add(s, [0.1, 0.5, 0]), fov: 38, glide: 20 },
    { at: thick - 14, pos: add(s, [3.8, 2.4, 6.0]), look: add(s, [0, 1.4, 0]), fov: 46, glide: 36 },
  ], 22, 0.1);
  const swing = 0.14 * Math.sin(f * 0.16) * (1 - k01(f, pilot, 18));
  const dAt = add(s, [-0.4, 4.6, 0]);
  return (
    <Sea f={f} pose={pose} spray={0} speed={0.2} ceiling={60} focus={f > strapped && f < thick + 6 ? add(s, [0.15, 0.55, 0]) : add(s, [0, 1.2, 0])}>
      {/* a thin layer of cloud the seat drops through on "high" */}
      <SoftClouds y={146 - 0.62 * high} shift={0} n={36} spread={120} seed="mbthin" />
      {/* cloud streaming up past the falling seat, behind and below it */}
      {[0, 1, 2].map((i) => <group key={i} position={[s[0] + (i - 1) * 14, s[1] - 22 + ((f * 0.9 + i * 6) % 18), -30]}><SoftClouds y={0} shift={f * 0.05} n={5} spread={12} seed={`mbup${i}`} /></group>)}
      <group position={s} rotation-z={swing}>
        <Punch f={f} hit={pilot} at={[0, 0.6, 0]} amt={0.05}>
          <SeatAndPilot f={f} hands={1} pull={1} />
          <group position={[0, 0.18, 0]}><Harness f={f} hit={strapped} /></group>
        </Punch>
      </group>
      <group position={dAt} rotation-z={0.06 * Math.sin(f * 0.21)}>
        <Chute open={1} r={0.75} to={[0.14, -3.16, 0]} a="#f2f2ee" b="#ff7a1a" f={f} />
      </group>
      <Label3D at={add(s, [0.16, 0.6, 0])} offset={[0.5, 0.35, 0]} text="HARNESS LOCKED" start={strapped + 4} end={thick + 4} px={48} />
    </Sea>
  );
};
export default Release;
