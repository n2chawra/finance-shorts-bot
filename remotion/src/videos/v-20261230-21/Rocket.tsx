// Rocket: "so once it's clear, a rocket under the seat lights and carries it up and over."
// Beside the hanging seat above the jet. "clear": the seat swings free of its rails, tipping back a little. "rocket":
// close under the seat pan, the rocket pack goes bright green (the part that solves the fin) and its nozzles glow
// orange. "lights": a long flame and white smoke roar out under the seat and it leaps upward, the camera riding with
// it. "carries": the camera pulls back as the seat arcs up and back, the jet small below. "over": the fin passes far
// under the smoke trail; the red path into the fin fades and a green one draws along the arc above it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Plume } from "../../three/daylight/rocket";
import { Fighter, Glow, Puff, SeatRails } from "../../three/daylight/ejection";
import { GlowLine } from "../../three/Aero";
import { GreenHighlight } from "../../three/Studied3";
import { paintedMetal } from "../../three/materials";
import { Label3D } from "../../three/Label3D";
import { InnerBarrel, JET_AT, Sea, SeatAndPilot, add, camFlow, jw, k01 } from "./props";
import type { V3 } from "./props";
import { FIN_HIT, hangAt } from "./Tail";

const Rocket: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const clear = m.at("clear", 24);
  const rk = m.at("rocket", 39);
  const lights = m.at("lights", 70);
  const carries = m.at("carries", 85);
  const over = m.at("over", 116);
  const end = Math.max(over + 18, p.beat.frames ?? 136);
  const s0 = hangAt(1e4, 16, 1e9); // just over the cockpit: the rocket lights before the seat can drift back
  // the climb, jet frame: up and back over the fin, faster and faster while the rocket burns
  const climbAt = (t: number): V3 => {
    const u = Math.max(0, Math.min(1.05, t / Math.max(30, end - lights)));
    return [s0[0] + 0.15 * k01(t + lights, clear, 14) - 7.6 * Math.pow(u, 1.1), s0[1] + 0.25 * k01(t + lights, clear, 14) + 13.6 * Math.pow(u, 1.5), 0];
  };
  const s = climbAt(f - lights);
  const sw = jw(s);
  const pose = camFlow(f, [
    { at: 0, pos: add(sw, [3.6, 0.2, 5.4]), look: add(sw, [-0.2, 0.5, 0]), fov: 42 },
    { at: rk, pos: add(sw, [5.4, -2.67, 4.53]), look: add(sw, [0, -0.1, 0]), fov: 40, glide: 20 },
    { at: carries, pos: [16.5, 22.0, 36.0], look: jw([-1.2, 8.8, 0]), fov: 46, glide: 30 },
  ], 22, 0.1);
  const lit = k01(f, lights, 4);
  const glow = k01(f, rk, 8) * (1 - lit);
  const flick = 0.85 + 0.15 * Math.sin(f * 2.1);
  const tilt = 0.14 * k01(f, clear, 14) + 0.2 * k01(f, lights, 40);
  const arc: V3[] = Array.from({ length: 24 }, (_, i) => climbAt(((end - lights) * i) / 23));
  return (
    <Sea f={f} pose={pose} focus={f < carries ? add(sw, [0, -0.2, 0]) : null}>
      <group position={JET_AT}>
        <Fighter f={f} plain shatter={1} burner={0.55 + 0.05 * Math.sin(f * 0.9)} />
        <SeatRails glow={0.6 * (1 - k01(f, clear, 12))} />
        <InnerBarrel rise={2.2} />
        <group position={s} rotation-z={tilt}>
          <Punch f={f} hit={lights} at={[0, -0.15, 0]} amt={0.1}><SeatAndPilot f={f} hands={1} pull={1} rocket={lit} /></Punch>
          {/* the rocket pack named: its shell picked out green for a second and a half */}
          <GreenHighlight at={rk} hold={45} f={f}>
            <mesh position={[0.05, -0.11, 0]} material={paintedMetal("#59605a")}><boxGeometry args={[0.53, 0.12, 0.49]} /></mesh>
          </GreenHighlight>
          {glow > 0.02 && [0.14, -0.14].map((z) => <Glow key={z} at={[-0.05, -0.24, z]} s={0.45 + 0.3 * glow} color="#ff9a40" o={0.9 * glow} />)}
          {[0.14, -0.14].map((z) => <group key={z} position={[-0.08, -0.25, z]} rotation-z={-0.1}><Plume f={f} k={lit} r={0.08} len={2.0} seed={`rk${z}`} /></group>)}
          {lit > 0.02 && <Glow at={[-0.12, -0.8, 0]} s={2.6 * lit * flick} color="#ffb050" o={0.9} />}
        </group>
        {[0, 4, 8, 12, 16, 20, 26, 32, 40, 48, 56].map((d) => { const q = climbAt(d); return <Puff key={d} at={[q[0] + 0.1, q[1] - 0.9, 0]} k={f - lights - d} color="#eef0f1" s={0.6 + d * 0.012} seed={`rkp${d}`} />; })}
        {/* the red path into the fin fades on "over"; the green arc over the fin draws in its place */}
        <GlowLine points={Array.from({ length: 14 }, (_, i) => { const u = i / 13; return [s0[0] - 0.3 + (FIN_HIT[0] - s0[0] + 0.3) * u, s0[1] + 0.7 + (FIN_HIT[1] - s0[1] - 0.7) * u, 0] as V3; })} color="#ff3b2e" width={6} dashed dash={0.35} gap={0.22} flow={f * 0.04} opacity={1 - k01(f, over, 10)} />
        <GlowLine points={arc} k={k01(f, over, 12)} color="#3dff7a" width={9} dashed dash={0.5} gap={0.3} flow={f * 0.05} />
      </group>
      <Label3D at={jw(add(s, [0.05, -0.14, 0.25]))} offset={[0.6, -0.5, 0.3]} text="ROCKET PACK" start={rk + 3} end={carries} px={48} />
    </Sea>
  );
};
export default Rocket;
