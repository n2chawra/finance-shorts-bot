// Mirrors: "So how does it reach a chip? A curved mirror gathers it, and more mirrors shrink a chip's pattern
// onto a silicon wafer."
// Wide on the chamber: "reach": the plasma's light spills down to the dark bowl; "curved": the collector shines,
// labelled; "gathers": rays from the plasma hit the bowl and bend up to one bright point; "more" (medium): the
// beam bounces along a row of mirrors; "shrink": it narrows through the last mirrors; "pattern": the mask with
// the chip's pattern lights where it bounces off; "silicon": the wafer slides in under the beam; "wafer"
// (close): the pattern lands on one die, which lights.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, Stage3D, TECH, Wafer, type V3 } from "../../three/index";
import { BACK, C, Chamber, Collector, COLLECTOR_Y, FOCUS, k01, Mask, Mirror, PlasmaBall, Ray } from "./Parts";

const M1: V3 = [0.9, 6.4, 0];
const MK: V3 = [2.3, 7.5, 0];
const M2: V3 = [3.3, 6.1, 0];
const M3: V3 = [2.9, 4.6, 0];
const W: V3 = [3.2, 2.4, 0.4];

const Mirrors: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const reach = m.at("reach", 8);
  const curved = m.at("curved", 36);
  const gathers = m.at("gathers", 50);
  const more = m.at("more", 64);
  const shrink = m.at("shrink", 76);
  const pattern = m.at("pattern", 86);
  const silicon = m.at("wafer", 104) - 10;
  const wafer = m.at("wafer", 104);
  const end = Math.max(m.end, wafer + 24);
  const keys = direct({}, [
    { at: 0, move: "push", look: [1.2, 4.4, 0], dir: [0.12, 0.1, 0.99], from: 11.6, to: 11.0, dur: Math.max(10, more), fov: 42 },
    { at: more, move: "push", look: [1.5, 4.6, 0], dir: [0.18, 0.1, 0.98], to: 10.6, dur: Math.max(10, shrink - more) },
    { at: shrink, move: "push", look: [1.7, 4.4, 0], dir: [0.24, 0.12, 0.96], to: 10.2, dur: Math.max(8, wafer - 4 - shrink) },
    { at: wafer - 4, move: "push", look: W, dir: [0.0, 0.55, 0.84], to: 4.2, dur: Math.max(10, end - wafer + 4) },
  ]);
  const rim = (a: number): V3 => [Math.cos(a) * 1.1, COLLECTOR_Y + 0.3, Math.sin(a) * 1.1 * 0.3];
  const angles = [0.3, 1.4, 2.6, 3.4];
  const g = k01(f, gathers, 14);
  const g2 = k01(f, gathers + 10, 12);
  const hop = (a: number, d: number) => k01(f, a, Math.max(4, d));
  const r1 = hop(more, 6), r2 = hop(more + 6, 6), r3 = hop(pattern, 6), r4 = hop(shrink, 8), r5 = hop(silicon + 2, 8);
  const slide = 3.0 * (1 - k01(f, silicon, 12));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={10} fog={{ color: "#05070f", near: 10, far: 34 }}>
        <Camera3D keys={keys} seed="v2921-mirrors" />
        <Chamber lit={0.3} />
        <Collector lit={0.2 + 0.8 * k01(f, curved, 10)} />
        <PlasmaBall k={0.85} beat={Math.sin(f * 0.5)} />
        {angles.map((a, i) => (
          <React.Fragment key={i}>
            <Ray a={C} b={rim(a)} k={k01(f, reach, 10) * (f < gathers ? 1 : 1)} w={0.018} />
            <Ray a={rim(a)} b={FOCUS} k={g} w={0.018} />
          </React.Fragment>
        ))}
        <Ray a={FOCUS} b={M1} k={r1} w={0.035} />
        <Ray a={M1} b={MK} k={r2} w={0.035} />
        <Ray a={MK} b={M2} k={r3} w={0.03} />
        <Ray a={M2} b={M3} k={r4} w={0.025} />
        <Ray a={M3} b={W} k={r5} w={0.018} />
        <Mirror position={M1} rotation={[0, -0.7, 0.9]} lit={r1} r={0.5} />
        <Mask position={MK} rotation={[Math.PI / 2 - 0.5, 0, 0]} lit={0.3 + 0.7 * r3} scale={0.75} />
        <Mirror position={M2} rotation={[0, 0.7, -0.5]} lit={r3} r={0.45} />
        <Mirror position={M3} rotation={[0, -0.7, -1.2]} lit={r4} r={0.4} />
        <Wafer position={[W[0] + slide, W[1] - 0.05, W[2]]} r={0.8} pick={f >= wafer ? 14 : -1} seed="v2921-wafer" />
        <Label3D at={[1.2, COLLECTOR_Y + 0.5, 0]} offset={[1.2, -0.6, 0.3]} text="collector mirror" start={curved} end={wafer - 6} px={58} color={TECH.violet} align="center" />
        {g2 > 0.5 && <Label3D at={FOCUS} offset={[-1.0, 0.4, 0.3]} text="gathered light" start={gathers + 12} end={more + 10} px={52} color={TECH.white} align="center" />}
        <Label3D at={MK} offset={[-0.6, 0.5, 0.3]} text="mask: the chip's pattern" start={4} end={wafer - 2} px={54} color={TECH.amber} align="center" />
        <Label3D at={M2} offset={[0.2, -0.6, 0.3]} text="mirrors" start={10} end={wafer - 2} px={54} color={TECH.violet} align="center" />
        <Label3D at={[W[0], W[1], 0]} offset={[-0.9, -0.6, 0.3]} text="silicon wafer" start={silicon + 4} px={58} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Mirrors;
