// Payoff: "Here's why: High NA prints in half-size patches, so it turns around twice as often, and that violence is how
// it stays above {fact4} wafers an hour, enough for chipmakers to afford it." Above the wafer, one chip under the fixed
// slit (medium). "patches": the chip splits into two half-size patches; the table carries the first through the slit,
// stops dead ("turns") and carries the second back the other way. "twice": a cut with a flash to the hook's view down
// the mask track, the holder slamming end to end twice as fast, each end stop flaring; "violence": the track shudders.
// "wafers" (wide): the whole scanner, wafers streaming out of the handler, under the light and back; "hour": the
// figure counts up over the handler; "chipmakers"/"afford": the scanner's panels light, the stream keeps going.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, ChipGrid, FigLabel3D, Focus, glow, LITHO, mat, Stage3D, TECH } from "../../three/index";
import { atStop, CLEAN, CutFlash, glide, IllTag, k01, poseOf, Scanner, slam, StopFlare, TOPMASK } from "./props";

type Params = { fig?: { wafers?: string } };
const R = 1.45, N = 6, CELL = (R * 2) / N;
const C: [number, number] = [CELL / 2, CELL / 2]; // the chip in focus
const TOP = 0.47;
const HANDLER: [number, number, number] = [2.2, 0.55, 2.5];

/** A glowing rectangle outline lying flat at height y: centre (x, z), size w × d. */
const Outline: React.FC<{ x: number; z: number; w: number; d: number; y: number; o: number; color?: string }> = ({ x, z, w, d, y, o, color = "#ffffff" }) =>
  o > 0.02 ? (
    <group position={[x, y, z]}>
      {[[0, -d / 2, w, 0.025], [0, d / 2, w, 0.025], [-w / 2, 0, 0.025, d], [w / 2, 0, 0.025, d]].map(([cx, cz, bw, bd], i) => (
        <mesh key={i} position={[cx!, 0, cz!]} material={glow(color, Math.round(o * 10) / 10)}><boxGeometry args={[bw!, 0.012, bd!]} /></mesh>
      ))}
    </group>
  ) : null;

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const why = m.at("why", 4);
  const patches = m.at("patches", 20);
  const turns = m.at("turns", 34);
  const twice = m.at("twice", 44);
  const violence = m.at("violence", 70);
  const wafers = m.at("wafers", 96);
  const hour = m.at("hour", 112);
  const chip = m.at("chipmakers", 140);
  // phase 1: the chip, split into two half patches, printed one way then the other
  const split = k01(f, patches, 10, Easing.out(Easing.back(1.5)));
  const gap = 0.05 * split;
  const h1 = k01(f, patches + 6, Math.max(12, turns - patches - 6), Easing.in(Easing.quad));
  const ring = f >= turns ? 0.05 * Math.exp(-(f - turns) / 5) * Math.sin((f - turns) * 0.9) : 0;
  const h2 = k01(f, turns + 3, Math.max(8, twice - turns - 4), Easing.inOut(Easing.quad));
  const half = CELL / 2;
  const z1 = C[1] - half / 2 - gap / 2, z2 = C[1] + half / 2 + gap / 2; // centres of the two patches
  const sz = f < turns ? z1 - half / 2 + half * h1 : z2 + half / 2 - half * h2;
  const tx = -C[0], tz = -sz - ring;
  const phase1 = f < twice;
  // phase 2: the mask stage turning around twice as often as before
  const period = 26;
  const mx = LITHO.track * slam(f - twice, period);
  const near = atStop(f - twice, period, 1), far = atStop(f - twice, period, -1);
  const shake = 0.035 * Math.max(near, far) * k01(f, violence - 2, 6) * Math.sin(f * 3);
  // phase 3: wafers streaming between the handler and the stage
  const flow = Math.max(0, f - wafers);
  const panels = k01(f, chip, 12);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={CLEAN} floor="reflect" bloom={0.45} dof={1} blur={1} light={0.78} overlay={<><IllTag /><CutFlash f={f} at={twice} /></>}>
        <Camera3D keys={[
          ...glide([{ at: 0, look: [0, TOP, 0.05], dir: [0.1, 1.6, 1], d: 4.4 }]),
          { f: twice, ...poseOf(TOPMASK), fov: 38, cut: true },
          ...glide([{ ...TOPMASK, at: twice }, { at: wafers, look: [1.0, 2.4, 0.9], dir: [-0.45, 0.4, 1], d: 13.5, dur: 28 }]).slice(1),
        ]} seed="v2022-payoff" />
        <Focus at={phase1 ? [0, TOP, 0] : f < wafers ? [1.6, LITHO.maskY, 0] : [1.0, 2.4, 0.9]} range={phase1 ? 3 : 5} />
        {phase1 && (
          <group>
            <mesh position={[0, -0.05, 0]} material={mat("ceramic", "#3b3f47")}><BevelGeometry args={[7, 0.3, 7]} radius={0.05} /></mesh>
            <group position={[tx, 0, tz]}>
              <mesh position={[0, 0.25, 0]} material={mat("brushed", "#8d94a1")}><BevelGeometry args={[3.4, 0.3, 3.4]} radius={0.05} /></mesh>
              <mesh position={[0, 0.42, 0]} material={mat("silicon")}><cylinderGeometry args={[R + 0.06, R + 0.06, 0.04, 64]} /></mesh>
              <ChipGrid position={[0, 0.45, 0]} r={R} n={N} chips={0.45} glowK={0.3} />
              <Outline x={C[0]} z={C[1]} w={CELL * 0.96} d={CELL * 0.96 + gap} y={TOP + 0.03} o={(0.5 + 0.4 * k01(f, why, 8)) * (1 - split)} />
              <Outline x={C[0]} z={z1} w={CELL * 0.88} d={half * 0.9} y={TOP + 0.035} o={split * 0.9} color={TECH.amber} />
              <Outline x={C[0]} z={z2} w={CELL * 0.88} d={half * 0.9} y={TOP + 0.035} o={split * 0.9} color={TECH.amber} />
              {h1 > 0.01 && <mesh position={[C[0], TOP + 0.02, z1 - half * 0.45 + (half * 0.9 * h1) / 2]} material={glow(TECH.cyan, 0.6)}><boxGeometry args={[CELL * 0.86, 0.012, half * 0.9 * h1]} /></mesh>}
              {h2 > 0.01 && <mesh position={[C[0], TOP + 0.02, z2 + half * 0.45 - (half * 0.9 * h2) / 2]} material={glow(TECH.cyan, 0.6)}><boxGeometry args={[CELL * 0.86, 0.012, half * 0.9 * h2]} /></mesh>}
              {f >= turns - 1 && <mesh position={[0, TOP + 0.03, 0]} rotation-x={-Math.PI / 2} material={glow("#ff4040", Math.round(Math.max(0, 1 - (f - turns) / 18) * 10) / 10)}><ringGeometry args={[R + 0.15, R + 0.3, 64]} /></mesh>}
            </group>
            <mesh position={[0, TOP + 0.05, 0]} material={glow(LITHO.euv, 0.95)}><boxGeometry args={[CELL * 0.96, 0.03, 0.05]} /></mesh>
          </group>
        )}
        {!phase1 && (
          <group>
            <Scanner mx={mx} wx={-0.25 * mx} slit={1} beam={1} mirrors={() => 0.5 + 0.4 * panels} printed={((f - twice) % period) / period} chips={0.5} maskLit={0.8} shake={shake} f={f} hit={[violence]} />
            <StopFlare k={near} />
            <StopFlare k={far} side={-1} />
            {f >= wafers - 4 && (
              <group>
                <mesh position={HANDLER} material={mat("ceramic", "#4a5060")}><BevelGeometry args={[1.5, 1.1, 1.1]} radius={0.06} /></mesh>
                <mesh position={[HANDLER[0] - 0.76, HANDLER[1] + 0.1, HANDLER[2]]} material={glow(TECH.cyan, Math.round((0.3 + 0.5 * panels) * 10) / 10)}><boxGeometry args={[0.02, 0.5, 0.8]} /></mesh>
                {[0, 1, 2, 3, 4].map((i) => {
                  const u = (flow * 0.018 + i * 0.2) % 1;
                  // out of the handler, onto the stage (u 0..0.5), back into the handler (0.5..1), on low arcs
                  const v = u < 0.5 ? u * 2 : (1 - u) * 2;
                  const x = HANDLER[0] - 0.8 - (HANDLER[0] - 0.8) * v, z = HANDLER[2] * (1 - v) + 0.0 * v;
                  const y = 1.2 + 0.4 * Math.sin(v * Math.PI);
                  return (<group key={i} position={[x, y, z + (u < 0.5 ? 0.25 : -0.25)]}><mesh material={mat("silicon")}><cylinderGeometry args={[0.38, 0.38, 0.02, 40]} /></mesh><ChipGrid position={[0, 0.012, 0]} r={0.36} n={4} chips={u < 0.5 ? 0 : 1} glowK={0.5} /></group>);
                })}
              </group>
            )}
          </group>
        )}
        {fig.wafers && <FigLabel3D fig={fig.wafers} caption="wafers an hour, and more" at={[HANDLER[0], HANDLER[1] + 1.6, HANDLER[2]]} start={hour} count={22} px={110} color={TECH.amber} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
