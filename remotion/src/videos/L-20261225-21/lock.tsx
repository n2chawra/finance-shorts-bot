// lock: one front-door pin-tumbler cylinder, cut open along the plane of its pins (after the Schlage / Allegion
// cylinder definitions: a shell (housing) round a plug, chambers through both, each holding a spring, a top (driver)
// pin and a bottom (key) pin with a conical point; a master pin between them makes a second shear line; a cam at the
// back turns the bolt; and Yale's US patents 31,278 and 48,475). Everything is computed: the key's edge is a profile
// of cuts, each key pin rides on that profile at its chamber, and the plug can turn only when every break between
// pins sits on the shear line (the gap where plug meets housing). Simplified: five chambers, no tolerances, not to scale.
// Axis: the plug runs along x, its face at x = 0 and its back at x = -5.6; the pins stand along +y; the cut plane is z = 0.
import React from "react";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";

type Group = React.JSX.IntrinsicElements["group"];

export const R = 0.9; // plug radius: the shear line
export const SHELL = 1.35; // housing radius
export const TOWER = 3.55; // top of the housing's tower (chamber tops)
export const BACKX = -5.6;
export const TOP = 0.5; // the key's uncut edge
export const STEP = 0.1; // one cut depth
export const FLOOR = -0.12; // where a key pin rests with no key
export const DRIVER = 0.56;
export const MW = 0.2; // master pin length
export const PIN_R = 0.15;
export const TIP = -5.25; // the key's tip when it is all the way in
export const N = 5;
export const chamberX = (i: number) => -0.95 - 1.0 * i;
/** The lock's own pin lengths (bottom pins) as cut depths 0..4: the right key has the same cuts. */
export const RIGHT = [2, 4, 1, 3, 2];
/** A neighbour's key: two cuts differ (pin 1 too shallow, pin 3 too deep). */
export const WRONG = [2, 1, 1, 4, 2];
export const BRASS = "#d6a548";
export const PINBRASS = "#e2b85a";
export const DRIVERC = "#c9ced8";
export const KEYC = "#cfd3da";
const MET = { metalness: 0.3, roughness: 0.42, envMapIntensity: 0.4 };

export const keyPinLen = (d: number) => R - (TOP - STEP * d);

/** The key's top edge at key coordinate u (x when fully in); -Infinity where there is no key. Cuts are flat-bottomed
 * Vs with 45-degree flanks, centred under each chamber; the tip is bevelled. */
export function keyEdge(u: number, cuts: number[]): number {
  if (u < TIP) return -Infinity;
  let y = TOP;
  for (let j = 0; j < cuts.length; j++) {
    const b = TOP - STEP * cuts[j]!;
    y = Math.min(y, b + Math.max(0, Math.abs(u - chamberX(j)) - 0.1));
  }
  y = Math.min(y, -0.2 + (u - TIP) * 1.3);
  return y;
}
/** How far the key sits out of the lock (0 when all the way in) for insertion 0..1. */
export const keyShift = (ins: number) => (1 - Math.max(0, Math.min(1, ins))) * 6.4;

export type Stack = { yb: number; kp: number; wafer: number; breaks: number[]; ok: boolean; blocker: "key" | "driver" | "none" };
/** Where every part of stack i sits: the key pin's bottom yb rides on the key's edge (or rests on the floor). */
export function stack(i: number, ins: number, bitting: number[], cuts: number[] | null, master?: { i: number }): Stack {
  const kp = keyPinLen(bitting[i]!);
  const s = keyShift(ins);
  const edge = cuts ? keyEdge(chamberX(i) - s, cuts) : -Infinity;
  const yb = Math.max(FLOOR, edge);
  const wafer = master && master.i === i ? MW : 0;
  const breaks = wafer ? [yb + kp, yb + kp + wafer] : [yb + kp];
  const ok = breaks.some((b) => Math.abs(b - R) < 0.03);
  const blocker = ok ? "none" : breaks[0]! > R ? "key" : "driver";
  return { yb, kp, wafer, breaks, ok, blocker };
}

/** The key blade's mesh, built by hand: front and back faces between the bottom (y = -0.55) and the cut edge, the
 * edge strip, the bottom strip and the tip, thickness 0.16 along z. */
function bladeArrays(cuts: number[]): { pos: Float32Array; nor: Float32Array; uv: Float32Array } {
  const n = 120, x1 = 0.45, T = 0.16, B = -0.55;
  const us = Array.from({ length: n + 1 }, (_, i) => TIP + ((x1 - TIP) * i) / n);
  const es = us.map((u) => Math.max(B + 0.05, keyEdge(u + 1e-6, cuts)));
  const v: number[] = [], nn: number[] = [], uv: number[] = [];
  // each face's uv from the two axes it spans, so no face has a flat uv direction (a normal map needs both)
  const U = (p: number[], mode: "xy" | "xz" | "yz") => (mode === "xy" ? [(p[0]! - TIP) / 6, (p[1]! - B) / 1.2] : mode === "xz" ? [(p[0]! - TIP) / 6, p[2]! / T] : [(p[1]! - B) / 1.2, p[2]! / T]);
  const quad = (a: number[], b: number[], c: number[], d: number[], nr: number[], mode: "xy" | "xz" | "yz") => {
    for (const p of [a, b, c, a, c, d]) { v.push(...p); nn.push(...nr); uv.push(...U(p, mode)); }
  };
  for (let i = 0; i < n; i++) {
    const [u0, u1, e0, e1] = [us[i]!, us[i + 1]!, es[i]!, es[i + 1]!];
    const dx = u1 - u0, dy = e1 - e0, l = Math.hypot(dx, dy) || 1;
    quad([u0, B, T], [u1, B, T], [u1, e1, T], [u0, e0, T], [0, 0, 1], "xy");
    quad([u1, B, 0], [u0, B, 0], [u0, e0, 0], [u1, e1, 0], [0, 0, -1], "xy");
    quad([u0, e0, T], [u1, e1, T], [u1, e1, 0], [u0, e0, 0], [-dy / l, dx / l, 0], Math.abs(dx) > 1e-4 ? "xz" : "yz");
    quad([u1, B, T], [u0, B, T], [u0, B, 0], [u1, B, 0], [0, -1, 0], "xz");
  }
  quad([TIP, B, 0], [TIP, B, T], [TIP, es[0]!, T], [TIP, es[0]!, 0], [-1, 0, 0], "yz");
  return { pos: new Float32Array(v), nor: new Float32Array(nn), uv: new Float32Array(uv) };
}

/** A coil spring along y from 0 to `h`: eight tilted wire rings (plain metal; glowing lime when `lit`). */
export const Spring: React.FC<Group & { h: number; lit?: number; n?: number }> = ({ h, lit = 0, n = 8, ...g }) => {
  const m = lit > 0.02 ? glow(TECH.lime, Math.round((0.45 + 0.5 * lit) * 10) / 10) : mat("white", "#aeb5c0", { metalness: 0.3, roughness: 0.5 });
  return (
    <group {...g}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[0, ((i + 0.5) / n) * h, 0]} rotation-x={Math.PI / 2 + 0.18} material={m}><torusGeometry args={[0.115, 0.022, 6, 20]} /></mesh>
      ))}
    </group>
  );
};

/** A pin: a cylinder from y0 to y1, with a cone point at the bottom when `point`. */
export const Pin: React.FC<{ x: number; y0: number; y1: number; color: string; point?: boolean; lit?: string; o?: number }> = ({ x, y0, y1, color, point, lit, o = 0 }) => {
  const c = point ? 0.09 : 0;
  const h = Math.max(0.02, y1 - y0 - c);
  const m = lit && o > 0.02 ? mat("glossy", lit, { emissive: lit, emissiveIntensity: Math.round(o * 10) / 10, roughness: 0.3 }) : mat("white", color, MET);
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, y0 + c + h / 2, 0]} material={m}><cylinderGeometry args={[PIN_R, PIN_R, h, 24]} /></mesh>
      {point && <mesh position={[0, y0 + c / 2, 0]} rotation-x={Math.PI} material={m}><cylinderGeometry args={[0.02, PIN_R, c, 24]} /></mesh>}
    </group>
  );
};

/** The key: a flat steel blade in the x-y plane (thickness along z) with its cut edge, a shoulder and a round bow.
 * `cuts` its depths; `shift` how far it sits out of the lock; `tint` a colour for a second key. */
export const Key: React.FC<Group & { cuts: number[]; shift?: number; tint?: string; round?: boolean; glowK?: number }> = ({ cuts, shift = 0, tint = KEYC, round = false, glowK = 0, ...g }) => {
  const arr = React.useMemo(() => bladeArrays(cuts), [cuts.join(",")]);
  const mb = mat("white", tint, { metalness: 0.55, roughness: 0.32, emissive: tint, emissiveIntensity: Math.round(glowK * 6) / 10 });
  const m = glowK > 0.02 ? mat("white", tint, { ...MET, emissive: tint, emissiveIntensity: Math.round(glowK * 6) / 10 }) : mat("white", tint, MET);
  return (
    <group {...g}>
      <group position={[shift, 0, -0.08]}>
        {round ? (
          <group>
            <mesh position={[(TIP + 0.45) / 2, 0, 0.08]} rotation-z={Math.PI / 2} material={m}><cylinderGeometry args={[0.32, 0.32, 0.45 - TIP, 28]} /></mesh>
            {[0, 1, 2, 3].map((i) => <mesh key={i} position={[(TIP + 0.45) / 2, 0, 0.08]} rotation-x={(i * Math.PI) / 2} material={mat("glossy", "#3a3320")}><boxGeometry args={[0.45 - TIP, 0.05, 0.66]} /></mesh>)}
            <mesh position={[1.75, 0, 0.08]} material={m}><torusGeometry args={[0.8, 0.22, 16, 40]} /></mesh>
          </group>
        ) : (
          <group>
            <mesh material={mb}>
              <bufferGeometry key={cuts.join(",")}><bufferAttribute attach="attributes-position" args={[arr.pos, 3]} /><bufferAttribute attach="attributes-normal" args={[arr.nor, 3]} /><bufferAttribute attach="attributes-uv" args={[arr.uv, 2]} /></bufferGeometry>
            </mesh>
            <mesh position={[0.6, 0, 0.08]} material={mb}><BevelGeometry args={[0.3, 1.5, 0.16]} /></mesh>
            <mesh position={[1.75, 0, 0.08]} rotation-x={Math.PI / 2} material={mb}><cylinderGeometry args={[1.0, 1.0, 0.16, 40]} /></mesh>
            <mesh position={[2.25, 0, 0.08]} rotation-x={Math.PI / 2} material={mat("glossy", "#0b0d12")}><cylinderGeometry args={[0.28, 0.28, 0.18, 24]} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
};

export type LockProps = {
  f: number;
  /** key insertion 0 (out) .. 1 (all the way in) */
  ins?: number;
  /** the lock's pin lengths as cut depths */
  bitting?: number[];
  /** the key's cuts (null: no key) */
  cuts?: number[] | null;
  /** plug turn, radians */
  turn?: number;
  /** a master pin in one chamber */
  master?: { i: number };
  /** shear line glow 0..1 */
  line?: number;
  /** per-chamber highlight colour and strength */
  hl?: Record<number, { c: string; o: number }>;
  /** glow on the drivers / key pins / springs 0..1 */
  drivers?: number; keypins?: number; springs?: number; plugK?: number; housingK?: number;
  /** the housing's see-through amount 0..1 (1: clear acrylic) */
  glassK?: number;
  blocked?: boolean; redK?: number;
  /** the cam at the back, and the bolt it throws (0 home .. 1 out) */
  cam?: boolean;
  keyTint?: string;
  keyGlow?: number;
  roundKey?: boolean;
  /** per-stack offset (a stack pulled out of the lock toward the viewer) */
  pull?: Record<number, V3>;
  /** extra gap between bottom and top tumblers (a stack shown parting in two) */
  split?: number;
  /** per-stack extra drop of the bottom tumbler (a cut a hair too deep) */
  lower?: Record<number, number>;
  /** plug lit along a tick at each break */
  ticks?: number;
  /** the key held off its line: [dy, dz] (rising into place) */
  keyOff?: [number, number];
};

/** The whole cylinder, cut open on z = 0. */
export const PinLock: React.FC<Group & LockProps> = ({ f, ins = 0, bitting = RIGHT, cuts = null, turn = 0, master, line = 0, hl = {}, drivers = 0, keypins = 0, springs = 0, plugK = 0, housingK = 0, glassK = 1, cam = true, blocked: _b, redK: _r, keyTint, keyGlow = 0, roundKey = false, pull = {}, split = 0, lower = {}, ticks = 0, keyOff = [0, 0], ...g }) => {
  const st = Array.from({ length: N }, (_, i) => {
    const s0 = stack(i, ins, bitting, cuts, master);
    const dl = lower[i] ?? 0;
    if (!dl) return s0;
    const yb = s0.yb - dl, breaks = s0.breaks.map((b) => b - dl);
    const ok = breaks.some((b) => Math.abs(b - R) < 0.03);
    return { ...s0, yb, breaks, ok, blocker: ok ? "none" as const : breaks[0]! > R ? "key" as const : "driver" as const };
  });
  const P = (i: number): V3 => pull[i] ?? [0, 0, 0];
  const all = st.every((s) => s.ok);
  const glass = mat("glass", "#d7ecff", { opacity: Math.round((0.16 + 0.5 * (1 - glassK)) * 10) / 10 });
  const plugM = mat("white", BRASS, MET);
  const faceM = mat("white", "#b88a35", { ...MET, roughness: 0.55 });
  const dark = mat("glossy", "#17140d");
  return (
    <group {...g}>
      {/* the housing (shell and tower), back half, clear acrylic, with its cut face */}
      <mesh position={[(BACKX + 0.1) / 2, 0, 0]} rotation-z={Math.PI / 2} material={glass}><cylinderGeometry args={[SHELL, SHELL, 0.1 - BACKX, 48, 1, true, Math.PI / 2, Math.PI]} /></mesh>
      <mesh position={[(BACKX + 0.1) / 2, 0, -0.005]} material={glass}><planeGeometry args={[0.1 - BACKX, 0.02]} /></mesh>
      <mesh position={[(BACKX + 0.1) / 2, (R + SHELL) / 2, -0.004]} material={glass}><planeGeometry args={[0.1 - BACKX, SHELL - R]} /></mesh>
      <mesh position={[(BACKX + 0.1) / 2, -(R + SHELL) / 2, -0.004]} material={glass}><planeGeometry args={[0.1 - BACKX, SHELL - R]} /></mesh>
      <mesh position={[-2.95, (SHELL + TOWER) / 2 - 0.15, -0.3]} material={glass}><BevelGeometry args={[5.3, TOWER - SHELL + 0.3, 0.6]} /></mesh>
      {Array.from({ length: N }, (_, i) => <mesh key={`ch${i}`} position={[chamberX(i), (R + TOWER) / 2, -0.02]} material={mat("glass", "#0e1a26", { opacity: 0.55 })}><planeGeometry args={[PIN_R * 2 + 0.04, TOWER - R]} /></mesh>)}
      {housingK > 0.02 && <mesh position={[(BACKX + 0.1) / 2, 0, 0]} rotation-z={Math.PI / 2} material={glow(TECH.cyan, Math.round(0.22 * housingK * 20) / 20)}><cylinderGeometry args={[SHELL + 0.02, SHELL + 0.02, 0.1 - BACKX, 48, 1, true, Math.PI / 2, Math.PI]} /></mesh>}
      {/* the plug turns with the key: its back half, the cut face, chamber channels, the keyway, the key pins and the cam */}
      <group rotation-x={turn}>
        <mesh position={[(BACKX + 0.15) / 2, 0, 0]} rotation-z={Math.PI / 2} material={plugM}><cylinderGeometry args={[R - 0.01, R - 0.01, 0.15 - BACKX, 48, 1, true, Math.PI / 2, Math.PI]} /></mesh>
        {plugK > 0.02 && <mesh position={[(BACKX + 0.15) / 2, 0, 0.005]} material={glow("#ffd27a", Math.round(0.3 * plugK * 20) / 20)}><planeGeometry args={[0.15 - BACKX, 2 * R - 0.02]} /></mesh>}
        <mesh position={[(BACKX + 0.15) / 2, 0, -0.01]} material={faceM}><planeGeometry args={[0.15 - BACKX, 2 * R - 0.02]} /></mesh>
        <mesh position={[0.15, 0, 0]} rotation-z={Math.PI / 2} material={plugM}><cylinderGeometry args={[R + 0.12, R + 0.12, 0.14, 48, 1, false, Math.PI / 2, Math.PI]} /></mesh>
        <mesh position={[(TIP + 0.2) / 2, -0.04, -0.004]} material={dark}><planeGeometry args={[0.2 - TIP, 1.06]} /></mesh>
        {Array.from({ length: N }, (_, i) => <mesh key={`pc${i}`} position={[chamberX(i), (0.4 + R) / 2, -0.006]} material={dark}><planeGeometry args={[PIN_R * 2 + 0.04, R - 0.4]} /></mesh>)}
        {cuts && <Key cuts={cuts} shift={keyShift(ins)} tint={keyTint} glowK={keyGlow} round={roundKey} position={[0, keyOff[0], keyOff[1]]} />}
        {st.map((s, i) => {
          const h = hl[i];
          const inPlugWafer = s.wafer > 0 && s.breaks[1]! <= R + 0.03 && all;
          return (
            <group key={`kp${i}`} position={P(i)}>
              <Pin x={chamberX(i)} y0={s.yb} y1={s.yb + s.kp} color={PINBRASS} point lit={h && h.o > 0.02 ? h.c : keypins > 0.02 ? TECH.amber : undefined} o={h?.o ?? keypins} />
              {inPlugWafer && <Pin x={chamberX(i)} y0={s.breaks[0]!} y1={s.breaks[1]!} color="#7ad1ff" lit={TECH.cyan} o={0.5} />}
            </group>
          );
        })}
        {cam && (
          <group position={[BACKX - 0.12, 0, 0]}>
            <mesh rotation-z={Math.PI / 2} material={mat("white", "#9aa3b2", MET)}><cylinderGeometry args={[0.55, 0.55, 0.16, 32]} /></mesh>
            <mesh position={[0, -0.85, 0]} material={mat("white", "#aab3c2", MET)}><BevelGeometry args={[0.16, 0.8, 0.42]} /></mesh>
          </group>
        )}
      </group>
      {/* the parts that stay in the housing: master pins above the line, drivers and springs */}
      {st.map((s, i) => {
        // with every break on the line and the plug turned, drivers sit on the plug's surface
        const top = all && Math.abs(turn) > 0.02 ? R + (s.wafer && !(s.breaks[1]! <= R + 0.03) ? s.wafer : 0) : s.breaks[s.breaks.length - 1]!;
        const waferStays = s.wafer > 0 && !(s.breaks[1]! <= R + 0.03 && all);
        const h = hl[i];
        const dLit = drivers > 0.02 ? TECH.cyan : undefined;
        const springY = top + DRIVER;
        return (
          <group key={`dr${i}`} position={[P(i)[0], P(i)[1] + split, P(i)[2]]}>
            {waferStays && <Pin x={chamberX(i)} y0={s.breaks[0]!} y1={s.breaks[1]!} color="#7ad1ff" lit={TECH.cyan} o={0.55} />}
            <Pin x={chamberX(i)} y0={top} y1={top + DRIVER} color={DRIVERC} lit={h && h.o > 0.02 && s.blocker === "driver" ? h.c : dLit} o={h && s.blocker === "driver" ? h.o : drivers} />
            <Spring position={[chamberX(i), springY, 0]} h={Math.max(0.05, TOWER - springY)} lit={springs} />
          </group>
        );
      })}
      {ticks > 0.02 && st.map((s, i) => s.breaks.map((b2, j) => <mesh key={`tk${i}-${j}`} position={[chamberX(i) + P(i)[0], b2 + split * 0.5 + P(i)[1], 0.2 + P(i)[2]]} material={glow(j ? TECH.cyan : TECH.white, Math.round(ticks * 10) / 10)}><boxGeometry args={[0.5, 0.035, 0.03]} /></mesh>))}
      {/* the shear line: a bright band where plug meets housing */}
      {line > 0.02 && (
        <group>
          <mesh position={[(BACKX + 0.1) / 2, R, 0.02]} material={glow(TECH.lime, Math.round(line * 20) / 20)}><boxGeometry args={[0.1 - BACKX, 0.035, 0.04]} /></mesh>
          <mesh position={[(BACKX + 0.1) / 2, 0, 0]} rotation-z={Math.PI / 2} material={glow(TECH.lime, Math.round(0.18 * line * 20) / 20)}><cylinderGeometry args={[R + 0.01, R + 0.01, 0.1 - BACKX, 48, 1, true, Math.PI / 2, Math.PI]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** The door's deadbolt: a steel bar along z that the cam pushes out by `out` (0..1). */
export const Bolt: React.FC<Group & { out: number; lit?: number }> = ({ out, lit = 0, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0, 1.2 + 1.5 * out]} material={mat("white", "#c7ccd5", { ...MET, emissive: TECH.amber, emissiveIntensity: Math.round(lit * 4) / 10 })}><BevelGeometry args={[0.55, 0.62, 2.6]} /></mesh>
    <mesh position={[0, -0.5, 0.2 + 1.5 * out]} material={mat("white", "#8f97a5", MET)}><BevelGeometry args={[0.3, 0.5, 0.5]} /></mesh>
  </group>
);

/** A brass key pin on its own, big, for close-ups (no lock). */
export const LoosePin: React.FC<Group & { len: number; color?: string }> = ({ len, color = PINBRASS, ...g }) => (
  <group {...g}><Pin x={0} y0={0} y1={len} color={color} point /></group>
);

/** Points of a little bright arrow, for labels that point at a pin. */
export const pinTop = (i: number, s: Stack): V3 => [chamberX(i), s.yb + s.kp, 0.2];

export default PinLock;
