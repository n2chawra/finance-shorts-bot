// Versus: "Most other phones swing the lens. In {fact3}, Apple started moving the sensor instead, and a year on said
// no other smartphone had it." Two camera modules cut open on a lit two-tier stand, stacked up the frame so both are
// whole and big in a Short (animator 2026-12-20: side by side they were cut off at the frame's edges and the wide shot
// opened on an empty bench): the lens-shift module on the glass shelf, the sensor-shift one on the bench below.
// "phones": both punch; "swing": the top one's lens barrel swings on its springs; "lens": LENS writes on, a double
// arrow on the swinging barrel; "Apple" (an eased push toward the bottom one; the wide shot holds both until then): the Apple logo and the year land beside it;
// "moving"/"sensor": its lens stays still while the sensor slides under it, SENSOR writes on; "instead": the top one
// dims; "said": a light strip under the bottom one comes on; "smartphone" (wide): a row of other lens-swinging
// modules fills the shelf round the top one.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { BevelGeometry, Camera3D, CameraModule, FigLabel3D, Focus, glow, Label3D, mat, Stage3D, TECH, type V3 } from "../../three/index";
import { Arrow, glide, IllTag, k01 } from "./props";

type Params = { fig?: { year?: string } };
const SC = 0.72;
const BENCH = 0.24;
const SHELF = 1.62;
const LO: V3 = [0, BENCH + 0.32 * SC, 0];
const HI: V3 = [0, SHELF + 0.32 * SC, 0];

const Versus: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const phones = m.at("phones", 2);
  const swing = m.at("swinging", 10);
  const lens = m.at("lens", 20);
  const apple = m.at("apple", 60);
  const moving = m.at("moving", 76);
  const sensor = m.at("sensor", 90);
  const instead = m.at("instead", 100);
  const said = m.at("said", 124);
  const smart = m.at("smartphone", 140);
  const lensShift = 0.3 * Math.sin(Math.max(0, f - swing) * 0.32) * k01(f, swing, 8);
  const senShift = 0.3 * Math.sin(Math.max(0, f - moving) * 0.32) * k01(f, moving, 8);
  const dimL = k01(f, instead, 12);
  const row = k01(f, smart - 6, 18, Easing.out(Easing.back(1.3)));
  const strip = k01(f, said, 10);
  const logo = k01(f, apple + 16, 10) * (1 - k01(f, smart - 8, 10));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.95}
        overlay={<>
          <IllTag />
          <SourceLine p={p} y={1330} />
          {logo > 0.01 && (
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, opacity: logo }}>
              <g transform={`translate(840, ${560 + 4 * Math.sin(f * 0.08)})`}><Photo name="apple" s={110} t={f / 30} /></g>
            </svg>
          )}
        </>}>
        <Camera3D keys={glide([
          { at: 0, look: [0, 1.35, 0], dir: [0.12, 0.28, 1], d: 7.2 },
          { at: apple - 2, look: [0, 1.0, 0], dir: [0.1, 0.3, 1], d: 6.2, dur: 34 },
          { at: smart - 8, look: [0, 1.35, -0.3], dir: [0.1, 0.3, 1], d: 7.6, dur: 34 },
        ])} seed="v2021-versus" drift={0.015} />
        <Focus at={f < apple + 10 ? HI : LO} range={3} />
        {/* the stand: the bench, two posts and a glass shelf */}
        <mesh position={[0, BENCH / 2, 0]} material={mat("brushed", "#5d636e")}><BevelGeometry args={[3.0, BENCH, 1.6]} radius={0.04} /></mesh>
        <mesh position={[0, BENCH - 0.02, 0.8]} material={glow(TECH.cyan, Math.round((0.1 + 0.8 * strip) * 10) / 10)}><boxGeometry args={[1.3, 0.03, 0.02]} /></mesh>
        {[-1.35, 1.35].map((x) => <mesh key={x} position={[x, (BENCH + SHELF) / 2, -0.4]} material={mat("brushed", "#7b818d")}><cylinderGeometry args={[0.04, 0.04, SHELF - BENCH, 12]} /></mesh>)}
        <mesh position={[0, SHELF - 0.025, -0.1]} material={mat("glass")}><boxGeometry args={[2.9, 0.05, 1.4]} /></mesh>
        <mesh position={[0, SHELF - 0.05, 0.6]} material={mat("brushed", "#8d93a0")}><boxGeometry args={[2.9, 0.03, 0.04]} /></mesh>
        <group>
          <CameraModule position={HI} scale={SC} kind="lens" shift={lensShift} coils={k01(f, swing, 8) * (1 - dimL * 0.7)} lit={0.45} dim={dimL} f={f} hit={[phones, swing, lens]} />
          <CameraModule position={LO} scale={SC} kind="sensor" shift={senShift} coils={k01(f, moving, 8)} lit={0.4 + 0.5 * k01(f, instead, 10)} f={f} hit={[phones, moving, sensor]} />
        </group>
        {row > 0.01 && [-1, 1].map((i) => (
          <CameraModule key={i} position={[i * 1.0, SHELF + 0.32 * 0.42 * row, -0.45]} scale={0.42 * row} kind="lens" shift={0.1 * Math.sin(f * 0.3 + i)} coils={0.4} dim={0.6} />
        ))}
        {/* what moves in each: a double arrow on the swinging lens barrel (top), one under the sliding sensor (bottom) */}
        {[-1, 1].map((sd) => <Arrow key={`l${sd}`} at={[0.06 * sd + lensShift * SC, HI[1] + 0.85 * SC, 0.55]} dir={[sd, 0]} len={0.32} r={0.03} color={TECH.white} k={k01(f, swing, 8) * (1 - dimL * 0.6)} />)}
        {[-1, 1].map((sd) => <Arrow key={`s${sd}`} at={[0.06 * sd + senShift * SC, LO[1] - 0.12 * SC, 0.55]} dir={[sd, 0]} len={0.32} r={0.03} color={TECH.cyan} k={k01(f, moving, 8)} />)}
        {/* the part that moves in each, outlined: the whole lens barrel on top, only the thin sensor below */}
        {k01(f, swing, 8) > 0.02 && <mesh position={[lensShift * SC, HI[1] + 0.85 * SC, 0.32 * SC]} material={glow(TECH.white, Math.round((0.35 - 0.2 * dimL) * 10) / 10)}><boxGeometry args={[0.9 * SC, 0.95 * SC, 0.02]} /></mesh>}
        {k01(f, moving, 8) > 0.02 && <mesh position={[senShift * SC, LO[1] - 0.18 * SC, 0.3 * SC]} material={glow(TECH.cyan, 0.9)}><boxGeometry args={[0.72 * SC, 0.12 * SC, 0.02]} /></mesh>}
        <Label3D at={[-0.75 * SC, HI[1] + 0.6 * SC, 0.3]} offset={[-0.35, 0, 0.3]} text="LENS" sub="moves" start={lens} px={60} color={TECH.white} align="right" />
        <Label3D at={[-0.75 * SC, LO[1] - 0.1 * SC, 0.3]} offset={[-0.35, 0, 0.3]} text="SENSOR" sub="moves" start={sensor} px={60} color={TECH.cyan} align="right" />
        {fig.year && <FigLabel3D fig={fig.year} caption="Apple" at={[0.42, LO[1] + 1.12 * SC, 0.6]} start={apple + 16} count={0} px={96} color={TECH.amber} />}
      </Stage3D>
    </Freeze>
  );
};
export default Versus;
