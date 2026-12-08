// Package: the GPU package on a dark bench (or its stand in the aisle), lit from the side. Actions: turn, seam, part,
// join, mask (one outline over the pair), shadow (a rack silhouette rises behind), dim, explode (cold plate, chip and
// memory lift off the base), lightplate, lightdie, beam (a dot falls through the layers), dies, pick, wafer, mem,
// floors (one memory stack opens into layers), numbers, back, short, base (fine wires draw across the base), drop,
// one, merge, grow, blocks, lane. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, Dots, FloorGrid, lerpV, NIGHT, Outline, q, Shot, SignBoard, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { ColdPlate, dieFloorTexture, dieX, GREEN, HBM, Package as Pkg, PKG, RACK_H } from "./chip";

const MEM = 2; // the front-left stack, the one the camera can see
const Package: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const part = Math.max(k("part", 14) - k("join", 14), 0) * (1 - k("merge", 10));
  const lift = Math.max(k("explode", 26) - k("drop", 20), 0);
  const route = has("lightplate") || has("lightdie");
  const memK = Math.max(k("mem", 12), k("pick", 12) * 0.6, k("numbers", 10));
  const one = Math.max(k("mask", 14), k("one", 14), k("merge", 12)) * (has("grow") ? 1 : 1);
  const [mx, mz] = HBM[MEM]!;
  const sh = Math.max(k("shadow", 26), 0);
  const turn = has("turn") ? Math.sin((f - at("turn", 0)) * 0.012) * 0.18 : 0;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 0.3, 0], dir: [0, 0.95, 1], d: 6.4 },
    dies: { look: [0, 0.25, 0], dir: [0.1, 1.4, 0.7], d: 4.0 },
    seam: { look: [0, 0.25, 0.1], dir: [0.3, 1.2, 0.7], d: 2.8 },
    mem: { look: [mx, 0.35, mz], dir: [0.25, 0.65, 1], d: 2.6 },
    low: { look: [0, 0.25, 0], dir: [0.7, 0.22, 1], d: 5.2 },
    stack: { look: [0, 1.3, 0], dir: [0.45, 0.35, 1], d: 7.6 },
  };
  const pos = (on2: string): V3 => on2 === "mem" ? [mx, 0.75, mz + 0.2] : on2 === "plate" ? [1.3, 0.75, 2.45] : on2 === "plateL" ? [-1.4, 0.75, 2.45] : on2 === "seam" ? [0, 0.6, 0.9] : [dieX(-1), 0.55, 0.3];
  // one die lifted out of the pair (p_open), and the wafer it came from
  const pickD = has("pick") && !has("back") ? -1 : 0;
  // beads between the memory stack and the die (p_close, p_mem numbers)
  const back = on("back");
  const beads = on("numbers") ? Array.from({ length: 10 }, (_, i): V3 => {
    const u = ((f - at("numbers")) * 0.03 + i / 10) % 1;
    const a: V3 = [mx, 0.25, mz], c: V3 = [mx + 0.2, 0.3, PKG.dd / 2 - 0.15];
    return back && i % 2 ? lerpV(c, a, u) : lerpV(a, c, u);
  }) : [];
  // the route: a dot falling through the exploded layers to one point on a die
  const pt: V3 = [dieX(-1) + 0.2, 0.32 + lift * 0.9, 0.3];
  const fall = on("beam") ? lerpV([pt[0], 3.6, pt[2]], pt, k("beam", 30)) : null;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="package" backdrop={NIGHT} floor={false} bloom={1.2} light={0.95}
      dust={{ c: [0, 1, 0], r0: 4, r1: 14, size: 0.06, color: "#9fd0ff" }} fog={{ color: "#03050c", near: 10, far: 30 }}>
      {/* the bench */}
      <mesh material={mat("clay", "#14181f", { roughness: 0.6 })} position={[0, -0.15, 0]}><boxGeometry args={[10, 0.3, 7]} /></mesh>
      <FloorGrid x0={-4.8} x1={4.8} z0={-3.3} z1={3.3} y={0.002} step={0.4} color="#1e2a40" o={0.5} />
      <group rotation-y={turn}>
        <Hit f={f} hit={hitFrames(b)}><Pkg f={f} lit={0.25 + 0.55 * Math.max(k("dies", 12), k("lightdie", 12), k("blocks", 10), one * 0.4)} seam={Math.max(k("seam", 12), k("part", 12) * 0.6) * (1 - k("merge", 10))}
          part={part * 0.5} mem={memK} memPick={has("floors") || has("pick") && has("back") ? MEM : -1} memOpen={k("floors", 22)} wires={k("base", 30)}
          one={one} grow={k("grow", 26)} lift={lift} dieLift={has("back") ? 0 : k("pick", 14)} pickDie={pickD} /></Hit>
        {/* the cold plate on top in the exploded route */}
        {route && <ColdPlate w={3.4} d={3.0} cool={k("lightplate", 12)} position={[0, 0.5 + lift * 2.0, 0]} />}
        {route && on("lightdie") && <mesh position={pt} material={glow(TECH.white, 1)}><sphereGeometry args={[0.07, 12, 8]} /></mesh>}
        {fall && <mesh position={fall} material={glow(TECH.cyan, 1)}><sphereGeometry args={[0.09, 12, 8]} /></mesh>}
        <Dots pts={beads} color={GREEN} size={0.07} o={0.95} />
        {on("short") && <Beam a={[mx, 0.27, mz - PKG.hbm[1] / 2]} b={[mx + 0.15, 0.27, PKG.dd / 2 - 0.1]} r={0.03} color={GREEN} o={q(0.4 + 0.5 * Math.abs(Math.sin((f - at("short")) * 0.2)))} />}
        {/* a lane of light from the chip back toward the rack (tease4) */}
        {on("lane") && <Beam a={[-1.6, 0.3, -1.2]} b={lerpV([-1.6, 0.3, -1.2], [-2.5, 2.5, -7], k("lane", 22))} r={0.04} color={GREEN} o={0.9} />}
      </group>
      {/* the wafer the die was cut from, upright behind */}
      {has("wafer") && on("wafer") && <group position={[2.6, 1.9, -2.2]} rotation-x={Math.PI / 2 - 0.2} scale={q(k("wafer", 16))}>
        <mesh material={mat("silicon", "#5a5f78", { transparent: true, opacity: 0.85 })}><cylinderGeometry args={[1.5, 1.5, 0.04, 48]} /></mesh>
        <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.5, 0.62]} /><meshBasicMaterial map={dieFloorTexture("left", 1)} toneMapped={false} /></mesh>
        <Outline c={[0, 0.03, 0]} s={[0.52, 0.01, 0.64]} k={1} color={TECH.amber} r={0.012} />
      </group>}
      {/* a rack's silhouette rising behind: the bigger machine */}
      {sh > 0.02 && <group position={[0, 0, -7]} scale={[1.6, q(sh, 20) * 1.6 + 0.001, 1.2]}>
        <mesh material={mat("clay", "#0a0d14")} position={[0, RACK_H / 2, 0]}><boxGeometry args={[1.9, RACK_H, 1]} /></mesh>
        <Outline c={[0, RACK_H / 2, 0]} s={[1.95, RACK_H, 1.05]} k={0.4 + 0.5 * sh} color={GREEN} r={0.02} />
        {Array.from({ length: 20 }, (_, i) => <mesh key={i} position={[0, 0.4 + i * 0.22, 0.52]} material={glow(i > 6 && i < 12 ? TECH.amber : GREEN, 0.5)}><boxGeometry args={[1.5, 0.02, 0.01]} /></mesh>)}
      </group>}
      <SignBoard b={b} at={[-2.4, 1.6, -2.6]} />
      <Words b={b} pos={pos} px={44} signAt={() => [-2.4, 1.6, -2.55]} />
    </Shot>
  );
};
export default Package;
