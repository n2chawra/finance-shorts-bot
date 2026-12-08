// Litho: inside a chip-printing machine (a scanner): a light source, the mask, a column of lenses, and a wafer on a
// moving stage below, printed one patch (field) at a time. Actions: stage, light, mask, shrink, print, step, steps,
// full, window (a frame round one printed patch), bracket, die (a die outline grows inside it), fill, grow (the die
// tries to stretch past the frame), red, block, snap, two (two dies lift off the wafer), pair, gap, spark.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, Cone, FloorGrid, lerpV, LAB, Outline, q, Shot, SignBoard, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { dieFloorTexture, GREEN } from "./chip";

const FW = 0.5, FH = 0.62, WR = 2.2, WY = 0.55;
// the printed fields: a grid clipped to the wafer, in snake order
const FIELDS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let r = -4; r <= 4; r++) {
    const row: [number, number][] = [];
    for (let c = -5; c <= 5; c++) {
      const x = c * FW, z = r * FH;
      if (Math.hypot(Math.abs(x) + FW / 2, Math.abs(z) + FH / 2) < WR - 0.05) row.push([x, z]);
    }
    out.push(...(r % 2 ? row.reverse() : row));
  }
  return out;
})();
const MID = FIELDS.findIndex(([x, z]) => x === 0 && z === 0);

const Litho: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const windowBeat = has("window") || has("fill") || has("die") || has("pair");
  // how many fields are printed, and which one is under the beam
  let printed = 0, cur = 0, ease = 1;
  if (on("full") || windowBeat) printed = FIELDS.length;
  else if (on("steps")) { const s = (f - at("steps")) / 4; printed = Math.min(FIELDS.length, 2 + Math.floor(s)); ease = Math.min(1, (s % 1) * 2.5); }
  else if (on("step")) { printed = 2; ease = k("step", 6); }
  else if (on("print")) printed = 1;
  cur = windowBeat ? MID : Math.max(0, printed - 1);
  const prev = FIELDS[Math.max(0, cur - 1)]!, now = FIELDS[cur]!;
  const c: [number, number] = windowBeat ? now : [prev[0] + (now[0] - prev[0]) * ease, prev[1] + (now[1] - prev[1]) * ease];
  const glide = has("stage") ? Math.sin(f * 0.02) * 0.3 * (1 - k("print", 8)) : 0;
  const off: V3 = [-c[0] + glide, 0, -c[1]];
  const light = Math.max(k("light", 10), has("mask") || has("print") || has("steps") || has("shrink") || windowBeat ? 1 : 0) * (on("block") ? 0.6 : 1);
  const flash = on("print") || on("steps") || on("step") ? 0.5 + 0.5 * Math.abs(Math.sin(f * 0.5)) : 0.4;
  const dieK = Math.max(k("die", 24), has("fill") ? 1 : 0);
  const grow = Math.max(k("grow", 24) - k("snap", 10), 0);
  const two = k("two", 26), pair = k("pair", 22), gap = k("gap", 16);
  const lifted = has("two") || has("pair");
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 3.0, 0], dir: [0.55, 0.15, 1], d: 10.5 },
    mask: { look: [0, 5.3, 0], dir: [0.45, 0.35, 1], d: 3.6 },
    wafer: { look: [0, WY, 0], dir: [0.35, 1.0, 0.95], d: 5.2 },
    window: { look: [0, WY, 0], dir: [0.15, 1.4, 0.6], d: 2.4 },
    pair: { look: [0, 2.2, 1.4], dir: [0.2, 0.55, 1], d: 2.8 },
  };
  const pos = (on2: string): V3 => on2 === "mask" ? [0.95, 5.3, 0.4] : on2 === "wafer" ? [1.9, 0.75, 1.4] : on2 === "pair" ? [0, 2.7, 1.4] : [0, WY + 0.25, 0.45];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="litho" backdrop={LAB} floor={false} bloom={1.25} light={0.9}
      dust={{ c: [0, 3, 0], r0: 4, r1: 14, size: 0.06, color: "#a8d8ff" }} fog={{ color: "#020609", near: 10, far: 30 }}>
      {/* the machine's floor and stage */}
      <mesh material={mat("clay", "#151b22")} position={[0, -0.1, 0]}><boxGeometry args={[12, 0.2, 9]} /></mesh>
      <FloorGrid x0={-5.8} x1={5.8} z0={-4.3} z1={4.3} y={0.002} step={0.5} color="#1c3040" o={0.5} />
      <Hit f={f} hit={hitFrames(b)}><group position={off}>
        <mesh material={mat("brushed", "#3a414c")} position={[0, 0.2, 0]}><boxGeometry args={[5.6, 0.4, 5.6]} /></mesh>
        <mesh position={[0, WY - 0.12, 0]} material={mat("silicon", "#4b5170")}><cylinderGeometry args={[WR, WR, 0.04, 64]} /></mesh>
        {/* printed fields */}
        {FIELDS.slice(0, printed).map(([x, z], i) => (
          <mesh key={i} position={[x, WY - 0.095, z]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[FW * 0.94, FH * 0.94]} />
            <meshStandardMaterial map={dieFloorTexture(i % 2 ? "left" : "right", 0)} emissive="#6fa8ff" emissiveIntensity={i === cur && !windowBeat ? q(flash, 10) * 0.8 : 0.08} roughness={0.4} metalness={0.4} />
          </mesh>
        ))}
      </group></Hit>
      {/* the lens column: rings, rods and glass lenses, the light inside */}
      {[1.7, 2.3, 2.9, 3.5, 4.1, 4.7].map((y, i) => (
        <group key={i}>
          <mesh position={[0, y, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#59616d")}><torusGeometry args={[0.85, 0.08, 10, 40]} /></mesh>
          <mesh position={[0, y, 0]} material={mat("glass", "#cfe6ff", { transparent: true, opacity: 0.25 })}><cylinderGeometry args={[0.78, 0.78, 0.08, 32]} /></mesh>
        </group>
      ))}
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz], i) => <Block key={i} size={[0.08, 3.3, 0.08]} radius={0.01} material={mat("brushed", "#3a414c")} position={[sx! * 0.7, 3.2, sz! * 0.7]} />)}
      {/* the mask on top, and the light source above it */}
      <mesh position={[0, 5.3, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.6, 1.6]} />
        <meshStandardMaterial map={dieFloorTexture("left", 0)} emissive="#9fd0ff" emissiveIntensity={q(k("mask", 12), 10) * 0.9} transparent opacity={0.92} />
      </mesh>
      <Block size={[1.9, 0.06, 1.9]} radius={0.02} material={mat("brushed", "#59616d")} position={[0, 5.24, 0]} />
      <Block size={[1.6, 0.5, 1.6]} radius={0.06} material={mat("brushed", "#2a3038")} position={[0, 6.3, 0]} />
      {light > 0.02 && <>
        <Beam a={[0, 6.05, 0]} b={[0, 5.35, 0]} r={0.6} color="#9fd8ff" o={q(0.35 * light)} />
        <Cone a={[0, 1.65, 0]} b={[0, 5.2, 0]} r={0.62} color="#9fd8ff" o={q(0.18 * light * Math.max(k("shrink", 14), has("shrink") || windowBeat ? 1 : 0.6))} />
        <Cone a={[0, WY - 0.08, 0]} b={[0, 1.65, 0]} r={0.2} color="#bfe6ff" o={q(0.5 * light * flash)} />
      </>}
      {/* the printing window, its brackets, the die inside it */}
      {(has("window") || windowBeat) && <Outline c={[0, WY - 0.08, 0]} s={[FW, 0.02, FH]} k={q(Math.max(k("window", 12), has("fill") || has("die") ? 1 : 0) * (lifted ? 1 - two : 1))} color={TECH.white} r={0.008} />}
      {on("bracket") && [-1, 1].map((s) => <group key={s}>
        <Beam a={[s * FW / 2, WY + 0.02, -FH / 2]} b={[s * FW / 2, WY + 0.02, FH / 2]} r={0.012} color={TECH.amber} o={q(k("bracket", 8))} />
        <Beam a={[s * FW / 2 - 0.05, WY + 0.02, -FH / 2]} b={[s * FW / 2 + 0.05, WY + 0.02, -FH / 2]} r={0.012} color={TECH.amber} o={q(k("bracket", 8))} />
        <Beam a={[s * FW / 2 - 0.05, WY + 0.02, FH / 2]} b={[s * FW / 2 + 0.05, WY + 0.02, FH / 2]} r={0.012} color={TECH.amber} o={q(k("bracket", 8))} />
      </group>)}
      {dieK > 0.02 && !lifted && <Outline c={[0, WY - 0.06, 0]} s={[FW * 0.92 * dieK * (1 + 0.6 * grow), 0.03, FH * 0.92 * dieK]} k={1} color={grow > 0.3 && on("red") ? "#ff4a3a" : GREEN} r={0.01} />}
      {on("red") && grow > 0.3 && [-1, 1].map((s) => <mesh key={s} position={[s * (FW / 2 + FW * 0.15 * grow), WY - 0.07, 0]} rotation-x={-Math.PI / 2} material={glow("#ff4a3a", q(0.5 * grow))}><planeGeometry args={[FW * 0.28 * grow, FH * 0.9]} /></mesh>)}
      {on("block") && [-1, 1].map((s) => <mesh key={s} position={[s * FW / 2, WY + 0.15, 0]} material={glow(TECH.white, q(0.8 * (1 - k("snap", 10))))}><boxGeometry args={[0.02, 0.3, FH]} /></mesh>)}
      {/* two finished dies lift off and glide together */}
      {lifted && ([-1, 1] as const).map((s) => {
        const from: V3 = [s * FW, WY, 0], mid: V3 = [s * FW * 1.2, 2.2, 1.4], to: V3 = [s * (FW / 2 + 0.015 + gap * 0.18), 2.2, 1.4];
        const P = pair > 0 ? lerpV(mid, to, pair) : lerpV(from, mid, two);
        return (
          <group key={s} position={P}>
            <Block size={[FW, 0.04, FH]} radius={0.005} material={mat("silicon")} />
            <mesh position={[0, 0.021, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[FW * 0.97, FH * 0.97]} /><meshStandardMaterial map={dieFloorTexture(s < 0 ? "right" : "left", 0.5)} emissive="#ffffff" emissiveIntensity={0.35} /></mesh>
          </group>
        );
      })}
      {on("spark") && <mesh position={[-0.2 + 0.4 * (((f - at("spark")) / 14) % 1), 2.25, 1.4]} material={glow(TECH.white, 1)}><sphereGeometry args={[0.03, 10, 8]} /></mesh>}
      <SignBoard b={b} at={[-2.3, 4.3, 0.6]} />
      <Words b={b} pos={pos} px={44} signAt={() => [-2.3, 4.3, 0.66]} />
    </Shot>
  );
};
export default Litho;
