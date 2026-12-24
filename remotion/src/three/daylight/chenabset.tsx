// The Chenab set's stage and small pieces (first made for v-20261225-72, the Chenab Rail Bridge arch-closure Short),
// next to the bridge and crane models (chenab.tsx, chenabcrane.tsx, never edited here): a Reasi morning (a low sun from
// the east, haze down the gorge), camera keys in metres, the cable crane placed over the bridge's axis, and the small
// pieces the story needs: a see-through ghost of a half-arch that tips, sags or falls (a what-if, never the real arm),
// stay cables that glow taut and that snap and whip back, a ghost of the crown piece with red clash marks where it
// meets the tips' edges, the arch drawn as a curve of stones with its empty crown slot, arrows running down the arch's
// legs into the rock and rings where the rock takes the push, and bolt sparks at a tip. Units: metres in the bridge's
// frame (x along the bridge, west -x; y up from the river bed; z across), inside `ChenabScale`. Pure functions of their
// props (no clocks, no Math.random); no figure is typed here.
import React, { useMemo } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage } from "./stage";
import type { V3 } from "./stage";
import type { PathKey } from "./jamnagar";
import { CH, HOIST_TOP, STAY_NODES, anchorBase, archPt, chenabGround, cs, depth, nodeX, yB, zc } from "./chenab";
import { CableCrane, CRANE } from "./chenabcrane";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** 0..1..0 over `len` frames from `hit` */
const kick = (f: number, hit: number | undefined, len = 14) => (hit === undefined || f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));

// ---- the stage and the camera ------------------------------------------------------------------------------------------

/** the morning sun over the Chenab: from the east (+x, the Kauri side), a little downstream, fairly low */
export const CHENAB_SUN: V3 = [30, 40, 22];

/** the gorge stage: morning light, haze down the valley; `shadowBox` in stage units round the camera's look point */
export const ChenabWorld: React.FC<{ f: number; look: V3; shadowBox?: number; exposure?: number; children: React.ReactNode }> = ({ f, look, shadowBox = 12, exposure = 1.25, children }) => (
  <Freeze frame={f}>
    <DayStage sun={CHENAB_SUN} fog={{ near: 45, far: 240 }} fogColor="#d8e0e6" shadowBox={shadowBox} shadowAt={look}
      quality="fast" softShadows={0} exposure={exposure}>
      {children}
    </DayStage>
  </Freeze>
);

/** a camera key in bridge metres (converted to the stage's units) */
export const KC = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos: cs(pos), look: cs(look), fov, ...(glide !== undefined ? { glide } : {}) });

// ---- points of the arch -------------------------------------------------------------------------------------------------

/** a point of half h (-1 west, +1 east) at node k (0 springing .. CH.N tip), on the axis, c from the lower (0) to the
 * upper chord (1) */
export const nodeAt = (h: number, k: number, c = 0.5): V3 => archPt(h * nodeX(k), 0, 0, c);
/** the springing of half h (lower chord on the skewback) */
export const springAt = (h: number): V3 => [h * CH.L, CH.spring, 0];

// ---- the cable crane over the bridge's axis ------------------------------------------------------------------------------

/** the crane as it stands over the gorge: its pylons on the two rims 915 m apart on the bridge's line (the Kauri pylon on
 * the east, +x), raised so the track ropes clear the stay towers' heads (the stay towers stand on the end piers right
 * under the ropes' line), ropes a little tauter than the model's default */
export const CRANE_SET = {
  span: CRANE.span,
  pylonH: [190, 165] as [number, number],
  baseY: [chenabGround(CRANE.span / 2, 0), chenabGround(-CRANE.span / 2, 0)] as [number, number],
  sag: 0.04,
};
/** the trolley's 0..1 for a point x along the bridge (the crane is turned half round: its -x is the bridge's +x) */
const trolleyFor = (x: number) => clamp01((-x - (-CRANE_SET.span / 2 + 6)) / (CRANE_SET.span - 12));
/** the trolley's point in bridge metres when it stands over bridge x (`load` 1 with a segment hanging) */
export const craneTrolleyAt = (x: number, load = 0): V3 => {
  const p = CRANE.trolleyAt(trolleyFor(x), { ...CRANE_SET, load }).pos;
  return [-p[0], p[1], -p[2]];
};
/** the hoist length that puts the hanging segment's centre at height y with the trolley over bridge x */
export const craneDropTo = (x: number, y: number): number => {
  const at = (d: number) => CRANE.segmentAt({ ...CRANE_SET, trolley: trolleyFor(x), drop: d, load: 1 })[1];
  const c = at(10) + 10;
  return Math.max(2, c - y);
};
/** the hoist length that hangs the crane's hook block at HOIST_TOP, where the bridge model's own hoist ropes (on the
 * panel being set and on the crown piece) end, so the two read as one rope from trolley to load */
export const craneHookDrop = (x: number) => Math.max(2, craneTrolleyAt(x)[1] - 1.8 - HOIST_TOP - 0.6);
/** the cable crane in the bridge's frame, its trolley over bridge x; `drop` hoist length (default: down to the bridge
 * model's hoist ropes), `load` a segment hangs */
export const ChenabCrane: React.FC<{ x: number; drop?: number; load?: number; sway?: number; rope?: number }> = ({ x, drop, load = 0, sway = 0, rope = 4 }) => (
  <group rotation-y={Math.PI}>
    <CableCrane {...CRANE_SET} trolley={trolleyFor(x)} drop={drop ?? craneHookDrop(x)} load={load} sway={sway} rope={rope} />
  </group>
);

// ---- rods -------------------------------------------------------------------------------------------------------------------

const ROD = new THREE.CylinderGeometry(1, 1, 1, 8, 1);
const UP = new THREE.Vector3(0, 1, 0);
/** a rod from a to b of radius r, as position / quaternion / scale */
function rod(a: V3, b: V3, r: number) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(1e-4, dir.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
  return { p: va.add(vb).multiplyScalar(0.5), q, s: new THREE.Vector3(r, len, r) };
}
const Rod: React.FC<{ a: V3; b: V3; r: number; mat: THREE.Material }> = ({ a, b, r, mat }) => {
  const g = rod(a, b, r);
  return <mesh position={g.p} quaternion={g.q} scale={g.s} geometry={ROD} material={mat} />;
};
const glowMat = (color: string) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false });

// ---- the ghost of a half-arch ---------------------------------------------------------------------------------------------

/**
 * A see-through outline of half h (both ribs, upper and lower chords, a post at every other node) built out to node
 * `upto`: a what-if, never the real arm. `tilt` radians turns it about its springing so the tip goes down (it tips off
 * its foundation, or sags); `fall` metres drops it straight down too; `k` 0..1 how present; `color` its glow; `thick`
 * scales the rods (fatter for a wide shot, so the ghost still reads), `alpha` its base opacity.
 */
export const GhostArm: React.FC<{ h: number; upto?: number; tilt?: number; fall?: number; k: number; color?: string; f?: number; thick?: number; alpha?: number }> = ({ h, upto = CH.N, tilt = 0, fall = 0, k, color = "#ff6a4a", f = 0, thick = 1, alpha = 0.5 }) => {
  const mat = useMemo(() => glowMat(color), [color]);
  const rods = useMemo(() => {
    const out: { a: V3; b: V3; r: number }[] = [];
    const steps = Math.max(2, Math.round(upto * 3));
    for (const r of [-1, 1]) for (const c of [0, 1]) {
      for (let i = 0; i < steps; i++) {
        const k0 = (upto * i) / steps, k1 = (upto * (i + 1)) / steps;
        out.push({ a: archPt(h * nodeX(k0), r, 0, c), b: archPt(h * nodeX(k1), r, 0, c), r: 1.1 * thick });
      }
    }
    for (let n = 0; n <= upto; n += 2) {
      for (const r of [-1, 1]) out.push({ a: archPt(h * nodeX(n), r, 0, 0), b: archPt(h * nodeX(n), r, 0, 1), r: 0.7 * thick });
      out.push({ a: archPt(h * nodeX(n), -1, 0, 1), b: archPt(h * nodeX(n), 1, 0, 1), r: 0.6 * thick });
    }
    return out;
  }, [h, upto, thick]);
  if (k < 0.01) return null;
  mat.opacity = (alpha + 0.08 * Math.sin(f * 0.5)) * clamp01(k);
  const s = springAt(h);
  return (
    <group position={[s[0], s[1] - fall, s[2]]} rotation-z={h * tilt}>
      <group position={[-s[0], -s[1], -s[2]]}>
        {rods.map((q, i) => <Rod key={i} a={q.a} b={q.b} r={q.r} mat={mat} />)}
      </group>
    </group>
  );
};

// ---- the stay cables: taut glow and the snap ----------------------------------------------------------------------------

/** the back-stay anchor blocks' distance out from the end piers (chenab.tsx's ANCHOR_D, not exported) */
const ANCHOR_D = 150;
/** the stays of half h as the model draws them (chenab.tsx `Stays`): node bracket, the tower saddle, the anchor head */
function stayLines(h: number, built: number) {
  const out: { node: V3; saddle: V3; anchor: V3 }[] = [];
  STAY_NODES.forEach((k, j) => {
    if (k > built) return;
    for (const r of [-1, 1]) {
      const node = add(archPt(h * nodeX(k), r, 0, 1), [0, 1.3, 0]);
      const saddle: V3 = [h * CH.endPier, CH.soffit + 1.2 + CH.towerH + 4.0 + 1.1, r * (3.5 + j * 1.7)];
      const a: V3 = [h * (CH.endPier + ANCHOR_D), anchorBase(h), r * 18];
      out.push({ node, saddle, anchor: [a[0] - h * 8.2, a[1] + 3 + (j % 2) * 1.6, a[2] + (j - 2) * 1.8] });
    }
  });
  return out;
}

/** a light running along every stay of half h built to node `built` (forward stays and back-stays): `k` how lit; a
 * bright bead runs from the arm to the tower to the anchor on `hit`, the cables "pulling" */
export const StayGlow: React.FC<{ h: number; built?: number; k: number; f: number; hit?: number; color?: string; r?: number }> = ({ h, built = CH.N, k, f, hit, color = "#ffd36a", r = 1.0 }) => {
  const mat = useMemo(() => glowMat(color), [color]);
  const bead = useMemo(() => glowMat("#ffffff"), []);
  const lines = useMemo(() => stayLines(h, built), [h, built]);
  if (k < 0.01) return null;
  mat.opacity = (0.55 + 0.25 * kick(f, hit, 16)) * clamp01(k);
  bead.opacity = 0.9 * clamp01(k);
  const u = hit === undefined ? -1 : (f - hit) / 22;
  return (
    <group>
      {lines.map((l, i) => (
        <group key={i}>
          <Rod a={l.node} b={l.saddle} r={r * (1 + 0.6 * kick(f, hit, 16))} mat={mat} />
          <Rod a={l.saddle} b={l.anchor} r={r * (1 + 0.6 * kick(f, hit, 16))} mat={mat} />
          {u >= 0 && u <= 2 && (
            <mesh position={u < 1 ? lerp3(l.node, l.saddle, ease(u)) : lerp3(l.saddle, l.anchor, ease(u - 1))} material={bead} scale={r * 3.2}>
              <sphereGeometry args={[1, 12, 8]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

/** the what-if snap: from `hit` every stay of half h breaks at its middle, a flash there, and both ends whip back toward
 * where they are held (the tower and the arm), sagging as they go slack; `out` fades them away */
export const SnapCables: React.FC<{ h: number; built?: number; f: number; hit: number; out?: number; r?: number }> = ({ h, built = CH.N, f, hit, out = 1e9, r = 0.6 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3d4146", roughness: 0.45, metalness: 0.8, transparent: true }), []);
  const flash = useMemo(() => glowMat("#fff2c8"), []);
  const lines = useMemo(() => stayLines(h, built), [h, built]);
  if (f < hit) return null;
  const u = (f - hit) / 16;
  const fade = 1 - clamp01((f - out) / 10);
  if (fade <= 0) return null;
  mat.opacity = fade;
  flash.opacity = 0.95 * (1 - clamp01(u * 1.5)) * fade;
  const n = 10;
  const whip = (from: V3, mid: V3, j: number, side: number) => {
    // the free end runs back toward `from` and drops; the strand curls with a travelling wave
    const back = ease(u * 0.9) * (0.55 + 0.1 * random(`sn${j}${side}`));
    const end = add(lerp3(mid, from, back), [0, -60 * ease(u * 0.6) * (0.6 + 0.4 * random(`sd${j}${side}`)), 0]);
    const pts: V3[] = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const p = lerp3(from, end, s);
      const wave = Math.sin(s * TAU * 1.2 - u * 9) * 6 * s * (1 - clamp01(u - 0.6));
      pts.push(add(p, [0, -18 * s * s * ease(u) + wave, wave * 0.4]));
    }
    return pts;
  };
  return (
    <group>
      {lines.map((l, j) => {
        const mid = lerp3(l.node, l.saddle, 0.5);
        const a = whip(l.saddle, mid, j, 0), b = whip(l.node, mid, j, 1);
        return (
          <group key={j}>
            {[a, b].map((pts, s) => pts.slice(1).map((p, i) => <Rod key={`${s}${i}`} a={pts[i]!} b={p} r={r} mat={mat} />))}
            {u < 0.7 && <mesh position={mid} material={flash} scale={4 + 10 * u}><sphereGeometry args={[1, 14, 10]} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};

// ---- the crown piece: a ghost and where it clashes ------------------------------------------------------------------------

/** a see-through ghost of the crown closure piece (both ribs, the piece's width `w` metres along x), `dy` above its seat;
 * `k` how present, `alpha` its body's opacity. For "it would not fit": drop it toward the gap and stop it on the tips'
 * edges */
export const GhostPiece: React.FC<{ dy: number; k: number; w?: number; f?: number; color?: string; alpha?: number }> = ({ dy, k, w = 2 * CH.closer, f = 0, color = "#9fe3ff", alpha = 0.32 }) => {
  const body = useMemo(() => glowMat(color), [color]);
  const edge = useMemo(() => glowMat("#ffffff"), []);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  if (k < 0.01) return null;
  body.opacity = (alpha + 0.06 * Math.sin(f * 0.6)) * clamp01(k);
  edge.opacity = 0.9 * clamp01(k);
  const d = depth(0), zw = 2 * CH.truss + 1.4;
  return (
    <group position={[0, yB(0) + d / 2 + dy, 0]}>
      {[-1, 1].map((r) => (
        <group key={r} position={[0, 0, r * zc(0)]} scale={[w, d, zw]}>
          <mesh geometry={geo} material={body} />
          <lineSegments geometry={edges} material={edge} />
        </group>
      ))}
    </group>
  );
};

/** red clash marks where two pieces meet and stop: a flash ring and sparks at each point from `hit`, pulsing after */
export const ClashMark: React.FC<{ pts: V3[]; f: number; hit: number; s?: number; out?: number }> = ({ pts, f, hit, s = 1, out = 1e9 }) => {
  const ring = useMemo(() => glowMat("#ff3b2f"), []);
  const spark = useMemo(() => glowMat("#ffd36a"), []);
  if (f < hit || f > out + 8) return null;
  const u = (f - hit) / 14;
  const fade = 1 - clamp01((f - out) / 8);
  ring.opacity = (0.5 + 0.4 * Math.abs(Math.sin((f - hit) * 0.35))) * fade;
  spark.opacity = (1 - clamp01(u)) * fade;
  return (
    <group>
      {pts.map((p, i) => (
        <group key={i} position={p}>
          <mesh material={ring} rotation-y={Math.PI / 2} scale={s * (1.2 + 0.5 * Math.min(1, u))}><torusGeometry args={[1, 0.12, 8, 28]} /></mesh>
          {u < 1 && Array.from({ length: 14 }, (_, j) => {
            const a = random(`ca${i}${j}`) * TAU, v = (2 + random(`cv${i}${j}`) * 4) * s;
            return <mesh key={j} material={spark} position={[Math.cos(a) * v * u, Math.sin(a) * v * u - 3 * u * u * s, (random(`cz${i}${j}`) - 0.5) * v * u]} scale={0.18 * s}><sphereGeometry args={[1, 6, 4]} /></mesh>;
          })}
        </group>
      ))}
    </group>
  );
};

/** quick sparks of an impact wrench at a bolted joint, from `hit` for `len` frames */
export const BoltSparks: React.FC<{ at: V3; f: number; hit: number; len?: number; s?: number }> = ({ at, f, hit, len = 30, s = 1 }) => {
  const mat = useMemo(() => glowMat("#ffcf6a"), []);
  if (f < hit || f > hit + len) return null;
  mat.opacity = 0.95;
  return (
    <group position={at}>
      {Array.from({ length: 10 }, (_, j) => {
        const born = hit + ((j * 3) % len), u = (f - born) / 8;
        if (u < 0 || u > 1) return null;
        const a = random(`bs${j}`) * TAU, v = (1 + random(`bv${j}`)) * s;
        return <mesh key={j} material={mat} position={[Math.cos(a) * v * u, v * u - 2 * u * u * s, Math.sin(a) * v * u]} scale={0.12 * s}><sphereGeometry args={[1, 6, 4]} /></mesh>;
      })}
    </group>
  );
};

// ---- the crown jacks pushing -------------------------------------------------------------------------------------------

/** a light on every hydraulic jack at the crown (chenab.tsx `CrownJacks`: one on each chord's faces, the ram running
 * from the west bracket to the east spacer across the gap): bright rings run along each ram from the jack body toward
 * the east tip while `k` is on (the oil pushing), a flash on `hit`; `dx` the arms' extra opening, as the model's */
export const JackGlow: React.FC<{ dx: number; k: number; f: number; hit?: number; color?: string }> = ({ dx, k, f, hit, color = "#7fe8ff" }) => {
  const mat = useMemo(() => glowMat(color), [color]);
  const halo = useMemo(() => glowMat("#ffffff"), []);
  if (k < 0.01) return null;
  mat.opacity = 0.9 * clamp01(k);
  halo.opacity = (0.18 + 0.5 * kick(f, hit, 14)) * clamp01(k);
  const xL = -CH.gap - dx, xR = CH.gap + dx;
  const r0 = xL - 0.2 + 2.3, r1 = xR + 0.2 - 2.0;
  const out: React.ReactNode[] = [];
  for (const r of [-1, 1]) for (const t of [-1, 1]) for (const c of [0, 1]) {
    const p = archPt(0, r, t, c);
    const z = p[2] + t * 1.35, y = p[1];
    for (let i = 0; i < 3; i++) {
      const u = (f * 0.06 + i / 3) % 1;
      const x = r0 + (Math.max(r0 + 0.1, r1) - r0) * u;
      out.push(<mesh key={`${r}${t}${c}${i}`} position={[x, y, z]} rotation-y={Math.PI / 2} material={mat} scale={0.55 * (1 - 0.3 * u)}><torusGeometry args={[1, 0.32, 8, 20]} /></mesh>);
    }
    out.push(<mesh key={`h${r}${t}${c}`} position={[(r0 + r1) / 2, y, z]} material={halo} scale={[Math.max(0.6, r1 - r0) * 0.7, 0.9, 0.9]}><sphereGeometry args={[1, 14, 10]} /></mesh>);
  }
  return <group>{out}</group>;
};

// ---- the arch as a curve of stones ----------------------------------------------------------------------------------------

/**
 * The arch drawn as stones of a curve over the real steel: `n` wedge outlines down each half, laid from the springings
 * up as `k` goes 0..1 (each stone squared to the curve), and the crown slot left empty: `slot` 0..1 lights it red and
 * it flashes on `hit`. `glow` 0..1 runs light along all the stones (the arch "stiffening" as one); `keystone` 0..1 sets
 * the last stone into the slot (gold, dropping in from above; it flashes on `hit` too).
 */
export const ArchStones: React.FC<{ k: number; f: number; n?: number; slot?: number; hit?: number; glow?: number; only?: -1 | 1; keystone?: number }> = ({ k, f, n = 9, slot = 0, hit, glow = 0, only, keystone = 0 }) => {
  const body = useMemo(() => glowMat("#ffc46a"), []);
  const edge = useMemo(() => glowMat("#fff4d6"), []);
  const hole = useMemo(() => glowMat("#ff3b2f"), []);
  const key = useMemo(() => glowMat("#ffd36a"), []);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  const stones = useMemo(() => {
    const out: { p: V3; rot: number; len: number; d: number; i: number }[] = [];
    for (const h of [-1, 1]) {
      if (only !== undefined && h !== only) continue;
      for (let i = 0; i < n; i++) {
        const k0 = (CH.N * i) / n, k1 = (CH.N * (i + 1)) / n;
        const a = archPt(h * nodeX(k0), 0, 0, 0.5), b = archPt(h * nodeX(k1), 0, 0, 0.5);
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) - 1.6;
        out.push({ p: lerp3(a, b, 0.5), rot: Math.atan2(b[1] - a[1], b[0] - a[0]), len, d: depth(h * nodeX((k0 + k1) / 2)) + 4, i });
      }
    }
    return out;
  }, [n, only]);
  const zw = 2 * zc(CH.L * 0.5) + 6;
  body.opacity = (0.18 + 0.3 * clamp01(glow)) * (0.9 + 0.1 * Math.sin(f * 0.3));
  edge.opacity = 0.85;
  hole.opacity = clamp01(slot) * (0.35 + 0.3 * Math.abs(Math.sin(f * 0.25)) + 0.35 * kick(f, hit, 14));
  key.opacity = clamp01(keystone) * (0.3 + 0.3 * clamp01(glow) + 0.4 * kick(f, hit, 16));
  return (
    <group>
      {stones.map((s, j) => {
        const show = clamp01(k * (n + 1) - s.i);
        if (show < 0.01) return null;
        const run = glow > 0 ? 1 + 0.25 * Math.max(0, Math.sin(f * 0.25 - s.i * 0.7)) * glow : 1;
        return (
          <group key={j} position={s.p} rotation-z={s.rot} scale={[s.len * ease(show), s.d * run, zw]}>
            <mesh geometry={geo} material={body} />
            <lineSegments geometry={edges} material={edge} />
          </group>
        );
      })}
      {keystone > 0.01 && (
        <group position={[0, yB(0) + depth(0) / 2 + (1 - ease(keystone)) * 30, 0]} scale={[2 * CH.gap, depth(0) + 4, zw]}>
          <mesh geometry={geo} material={key} />
          <lineSegments geometry={edges} material={edge} />
        </group>
      )}
      {slot > 0.01 && (
        <group position={[0, yB(0) + depth(0) / 2, 0]} scale={[2 * CH.gap, depth(0) + 4, zw]}>
          <mesh geometry={geo} material={hole} />
          <lineSegments geometry={edges} material={edge} />
        </group>
      )}
    </group>
  );
};

// ---- the push into the rock ---------------------------------------------------------------------------------------------

/** a point on the path of the arch's thrust for half h: s 0 at the crown, 1 at the springing, past 1 into the rock along
 * the arch's line (`deep` metres at s = 1.3) */
function thrustPt(h: number, s: number, deep = 70): V3 {
  if (s <= 1) return archPt(h * CH.L * s, 0, 0, 0.45);
  const a = archPt(h * CH.L * 0.98, 0, 0, 0.45), b = archPt(h * CH.L, 0, 0, 0.45);
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], 0).normalize();
  const e = ((s - 1) / 0.3) * deep;
  return [b[0] + d.x * e, b[1] + d.y * e, 0];
}

/** orange arrows streaming down both legs of the arch from the crown and on into the rock behind the springings: the
 * closed arch pushing on its mountains; `k` how present, `only` one half */
export const PushArrows: React.FC<{ k: number; f: number; n?: number; speed?: number; s?: number; only?: -1 | 1; color?: string }> = ({ k, f, n = 7, speed = 0.012, s = 1, only, color = "#ff9a2e" }) => {
  const mat = useMemo(() => glowMat(color), [color]);
  if (k < 0.01) return null;
  mat.opacity = 0.95 * clamp01(k);
  const halves = only === undefined ? [-1, 1] : [only];
  return (
    <group>
      {halves.map((h) => Array.from({ length: n }, (_, i) => {
        const u = ((f * speed + i / n) % 1) * 1.3;
        const p = thrustPt(h, u), q = thrustPt(h, Math.min(1.3, u + 0.02));
        const dir = new THREE.Vector3(q[0] - p[0], q[1] - p[1], 0).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(UP, dir);
        const fade = Math.min(1, u * 6) * Math.min(1, (1.3 - u) * 6);
        const z = zc(Math.min(CH.L, Math.abs(p[0]))) + 6;
        return [-1, 1].map((r) => (
          <group key={`${h}${i}${r}`} position={[p[0], p[1], r * z]} quaternion={quat} scale={s * (0.35 + 0.65 * fade)}>
            <mesh material={mat} position={[0, -7, 0]}><cylinderGeometry args={[2.2, 2.2, 14, 10]} /></mesh>
            <mesh material={mat} position={[0, 4, 0]}><coneGeometry args={[5.5, 9, 14]} /></mesh>
          </group>
        ));
      }))}
    </group>
  );
};

/** where the rock takes the push behind the springing of half h: rings that run out from the skewback into the cliff
 * along the arch's line and a warm glow in the rock; `k` how present, a strong ring on `hit` */
export const RockTake: React.FC<{ h: number; k: number; f: number; hit?: number; s?: number }> = ({ h, k, f, hit, s = 1 }) => {
  const ring = useMemo(() => glowMat("#ffb347"), []);
  const glow = useMemo(() => glowMat("#ffd27a"), []);
  if (k < 0.01) return null;
  const a = thrustPt(h, 1), b = thrustPt(h, 1.3);
  const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], 0).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
  glow.opacity = (0.22 + 0.12 * Math.sin(f * 0.2) + 0.3 * kick(f, hit, 16)) * clamp01(k);
  ring.opacity = 0.75 * clamp01(k);
  return (
    <group>
      <mesh position={lerp3(a, b, 0.4)} material={glow} scale={s * (24 + 6 * kick(f, hit, 16))}><sphereGeometry args={[1, 20, 14]} /></mesh>
      {Array.from({ length: 4 }, (_, i) => {
        const u = ((f * 0.03 + i / 4) % 1);
        const p = lerp3(a, b, u);
        return (
          <group key={i} position={p} quaternion={quat}>
            <mesh material={ring} scale={s * (10 + 34 * u)}><torusGeometry args={[1, 0.06, 8, 40]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** the river surface right under the crown, for things that land in it (a falling ghost, a ghost pillar's foot) */
export const RIVER_Y = CH.water;
/** a point above the gorge's ground at (x, z), `up` metres over it */
export const onGround = (x: number, z: number, up = 0): V3 => [x, chenabGround(x, z) + up, z];
export default {};
