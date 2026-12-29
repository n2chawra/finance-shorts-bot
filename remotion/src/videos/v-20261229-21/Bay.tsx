// Bay: "That cargo bay runs {fact2} feet, ramps included. The Wright brothers' first flight? Just {fact6}."
// Inside the empty bay, from just behind the open nose looking aft. "cargo": a tape case on the front ramp starts to
// unreel; "bay": the tape runs back over the roller rails toward the tail; "feet": it reaches the end of the rear ramp and
// a dimension line pops over the whole run with the bay's figure; "ramps": both ramps glow at the tape's two ends;
// "Wright": the camera rises out over the jet as its skin turns to glass, the bay's length laid out as an amber strip on
// the apron beside it, and a 1903 Wright Flyer takes off at the nose end; "Just": it lands well short of the tail, a flag
// at its stop with its distance (the landing spot is the two figures' ratio, read from params.fig).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { SourceLine } from "../../flat/kit";
import { Camera3D, DimensionCallout, FigLabel3D, Focus, glow, steel, TECH, type V3 } from "../../three/index";
import { Galaxy, GAL, rampToes } from "../../three/Galaxy";
import { TapeRun, WrightFlyer } from "../../three/Convoy";
import { anchors, camKeys, c01, Dawn3D, IllTag, k01, keys, lerp, Strip } from "./props";

type Params = { fig?: { bay?: string; wright?: string } };
const num = (s: string) => { const v = parseFloat(s.replace(/[^0-9.]/g, "")); return Number.isFinite(v) ? v : 0; };

const Bay: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const bayFig = fig.bay ?? "", wrightFig = fig.wright ?? "";
  const cargo = m.at("cargo", 2);
  const bay = m.at("bay", 8);
  const feet = m.at("feet", 30);
  const ramps = m.at("ramps", 40);
  const wright = m.at("wright", 58);
  const just = m.at("just", 84);
  const end = p.beat.frames;
  const fy = GAL.floorY - GAL.drop;
  const toes = rampToes(1);
  const z = -0.5;
  // the tape: up the front ramp, along the floor, up the stowed rear ramp
  const a: V3 = [toes.front, 0.02, z], b: V3 = [GAL.front + 0.1, fy + 0.02, z], c: V3 = [GAL.rearX, fy + 0.02, z];
  const rr = (25 * Math.PI) / 180, d: V3 = [GAL.rearX - Math.cos(rr) * GAL.rearRamp, fy + Math.sin(rr) * GAL.rearRamp, z];
  const L1 = Math.hypot(b[0] - a[0], b[1] - a[1]), L2 = b[0] - c[0], L3 = GAL.rearRamp, LT = L1 + L2 + L3;
  const tk = keys(f, [[cargo, 0], [feet, 1]], (t) => t);
  const run = tk * LT;
  const k1 = c01(run / L1), k2 = c01((run - L1) / L2), k3 = c01((run - L1 - L2) / L3);
  // the flight beside the jet: the share of the bay's length the first flight covered, from the two figures
  const ratio = num(bayFig) > 0 ? c01(num(wrightFig) / num(bayFig)) : 0.84;
  const zf = 15;
  const x0 = toes.front, xLand = x0 - ratio * (toes.front - d[0]);
  const fu = keys(f, [[wright + 4, 0], [just + 8, 1]], (t) => t);
  const fx = lerp(x0, xLand, fu);
  const alt = 3.2 * Math.sin(Math.PI * c01(fu * 1.08)) * (fu < 1 ? 1 : 0);
  const see = 0.85 * k01(f, wright - 2, 18);
  const A = anchors(1);
  return (
    <Dawn3D f={f} overlay={<><IllTag top={340} text="ILLUSTRATION · NOT TO SCALE" /><SourceLine p={p} /></>}>
      <Camera3D keys={camKeys(p, A, [{ sec: 0, size: "medium", on: "inbay" }, { at: "bay", size: "close", on: "inbay" }, { at: "wright", size: "wide", on: "side", move: "cut" }])} seed="v2921-bay" />
      <Focus at={f < wright ? [8, fy + 1, 0] : A.side!.look} range={f < wright ? 24 : 40} />
      <Galaxy f={f} kneel={1} visor={1} ramp={1} bayLit={1} see={see} rampLit={k01(f, ramps - 2, 8)} hit={[feet, ramps]} />
      <TapeRun from={a} to={b} k={k1} lit={0.4 + 0.6 * k01(f, ramps, 8)} width={0.9} />
      {k1 >= 1 && <TapeRun from={b} to={c} k={k2} lit={0.4 + 0.6 * k01(f, ramps, 8)} ticks={60} width={0.9} />}
      {k2 >= 1 && <TapeRun from={c} to={d} k={k3} lit={0.4 + 0.6 * k01(f, ramps, 8)} width={0.9} />}
      <DimensionCallout a={[a[0], 4.6, z]} b={[d[0], 4.6, z]} at={feet} text={bayFig} sub="FEET · CARGO BAY, RAMPS INCLUDED" offset={[0, 1.6, 0]} px={64} color={TECH.amber} f={f} />
      {/* beside the jet: the bay's run as an amber strip on the apron, the Flyer's path as a white one */}
      <Strip a={[x0, 0.03, zf]} b={[d[0], 0.03, zf]} k={k01(f, wright, 16)} color={TECH.amber} w={0.7} />
      <Strip a={[x0, 0.05, zf + 1.2]} b={[xLand, 0.05, zf + 1.2]} k={fu} color="#ffffff" w={0.5} />
      {f > wright && (
        <group position={[fx, 0.4 + alt, zf + 1.2]} rotation-y={Math.PI} rotation-z={fu < 1 ? 0.08 * Math.cos(Math.PI * fu) : 0}>
          <WrightFlyer prop={fu < 1 ? f * 0.9 : f * 0.2} />
        </group>
      )}
      {f > just && (
        <group position={[xLand, 0, zf + 3.4]}>
          <mesh position={[0, 1.6, 0]} material={steel("#d9dde2")} castShadow><cylinderGeometry args={[0.06, 0.06, 3.2, 8]} /></mesh>
          <mesh position={[0.5, 2.9, 0]} material={glow("#ffffff", 0.9)}><planeGeometry args={[1.0, 0.6]} /></mesh>
          <FigLabel3D fig={wrightFig} caption="FEET · FIRST FLIGHT" at={[0, 4.4, 0]} start={just + 2} count={16} face="camera" px={92} color="#ffffff" />
        </group>
      )}
    </Dawn3D>
  );
};
export default Bay;
