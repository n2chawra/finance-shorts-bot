// The Sangam pontoon-bridge set (first made for v-20261231-71, the peepe-ka-pul Short), around the two models it builds
// on and never edits: the bridge (peepapul.tsx, `PeepaPul`) and one pontoon in its own block of river (peepa.tsx,
// `Peepa`). In the bridge's metres: the road along x (the near bank at -x), the Ganga flowing toward +z (upstream -z),
// the water at rest y = 0.
//
// - `SangamWorld`: a winter-morning stage over the Ganga (a low sun from the south-east behind the downstream side,
//   haze far down the river), `KP` camera keys in metres.
// - `EndRow`: one more row at the bridge's far end, two `Peepa` drums turned to lie along the current under a short
//   deck span of their own (link plate, girders, cross channels, chequered plates, kerbs, bamboo posts and ropes), a
//   standing crowd on it, the near drum able to be cut open (`cut`) and flooded (`flood`, a what-if: its downstream
//   end settles and that corner of the deck tips toward the river); `see` turns its deck see-through.
// - `CutRiver`: the river cut open along the plane x = `x`: the surface up to the cut, a brown face of water down to
//   the bed and the bed itself, leaving room (`hole`) for a `Peepa`'s own block of water.
// - `FarBank`: the sandy far bank and the ramp onto it.
// - `GhostBridge`: a see-through red what-if of the whole bridge bowing downstream in the current and drifting off.
// - `RiverAnchors`: the anchors dug into the bed at the end of each drum's wire (peepapul's wires end there), silt
//   puffing as the current tugs; `CableBead`: a bead of light running down one drum's wire.
// - `Balance`: a big beam balance with two pans, a block of steel and a block of river water of the same weight.
// - `HullStencil`: a figure stencilled on a plate on the hull's flank (text from props), `PwdBoard`: a PWD hoarding with
//   rows of label and figure (text from props), `HandCart`: a thela of sacks, `Motes`: air or silt specks drifting in
//   a box, `DrumRings`: a warm ring of light round every drum of a bridge at the waterline, lit one row after another.
// Pure functions of their props (`t` seconds, frames only where named); no clocks, no Math.random, no figure typed here.
import React, { useMemo } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage, type V3 } from "./stage";
import type { PathKey } from "./jamnagar";
import { PUL, pulSink } from "./peepapul";
import { Peepa, PEEPA, peepaPose } from "./peepa";
import { RiverSurface } from "./nature";
import { Bodies, person, type Body } from "./badadanda";
import { canvasTexture } from "../textures";
import { finish, steel } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const R = (k: string) => random(`pset-${k}`);

// ---- the stage ----------------------------------------------------------------------------------------------------------

/** a low winter-morning sun over the Sangam, from the south-east: behind the downstream (+z) side and the far end */
export const SANGAM_SUN: V3 = [22, 24, 30];

export const SangamWorld: React.FC<{
  f: number; look: V3; shadowBox?: number; exposure?: number; fog?: { near: number; far: number };
  overlay?: React.ReactNode; focus?: V3 | null; children: React.ReactNode;
}> = ({ f, look, shadowBox = 14, exposure = 1.3, fog = { near: 140, far: 520 }, overlay, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={SANGAM_SUN} fog={fog} fogColor="#d9dcd6" shadowBox={shadowBox} shadowAt={look} quality="fast" softShadows={0}
      exposure={exposure} overlay={overlay} focus={focus}>
      {children}
    </DayStage>
  </Freeze>
);

/** a camera key in the bridge's metres */
export const KP = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos, look, fov, ...(glide !== undefined ? { glide } : {}) });

// ---- the end row ------------------------------------------------------------------------------------------------------

const LAST = PUL.rows[PUL.rows.length - 1]!;
const PAIR = PUL.pontoonX[1]! - PUL.rows[0]!;
const WL = PEEPA.waterline;
const PR = PEEPA.radius;
/** the extra row's line, its near (cut-open) drum toward +x and its partner */
export const END = {
  row: LAST + PUL.step,
  near: LAST + PUL.step + PAIR,
  far: LAST + PUL.step - PAIR,
  /** the patch deck from the link plate's foot to its end */
  x0: PUL.deck.to + 1.4,
  x1: LAST + PUL.step + PAIR + 1.55,
  half: PUL.halfWidth,
  /** the near drum's block of water: from its back face (x) across z */
  block: { x0: LAST + PUL.step + PAIR - 2.6, z0: -6.9, z1: 5.7 },
};

/** the drum's top above the water at Peepa sink s (heave left out) */
const peepaTop = (s: number) => peepaPose(0, s, 0).cy - 0.008 * Math.sin(1) + PR - WL;
/** the Peepa `sink` that rides its top level with the bridge's drums at this load */
export function endSink(load: number): number {
  const target = PUL.pontoon.centreY + PUL.pontoon.radius - pulSink(load);
  const a = peepaTop(0), b = peepaTop(1);
  return cl((a - target) / (a - b));
}
/** how far the cut-open river's face has come in (metres past the near drum's middle) for a Peepa `cut` */
export const cutFace = (cut: number) => {
  const s = sm(cut / 0.8), zc = 1.3 * (1 - s);
  return zc + (2.6 - zc) * (1 - sm(cut / 0.3));
};

/** the end span's pose: its plates' height and its tilt (+: the downstream edge down) for this load, flood and time;
 * `heave` (metres, + up) carries both drums and the span bodily up or down past what Peepa's own sink can reach (a knot
 * of people pressing it deep, the river shoving it back) */
export function endPose(t: number, load: number, flood: number, extra = 0, heave = 0) {
  const s = Math.min(1, endSink(load) + extra);
  const n0 = peepaPose(t, s, flood), p0 = peepaPose(t, s, 0);
  const n = { ...n0, cy: n0.cy + heave }, p = { ...p0, cy: p0.cy + heave };
  const topN = n.cy - WL + PR, topP = p.cy - WL + PR;
  const base = (topN + topP) / 2 + 0.2 + 0.475;
  return { sink: s, deck: base + 0.112, tilt: 0.55 * n.pitch - 0.004 * Math.sin(t * 0.9), drop: (topP - topN) / 2, near: n };
}
/** a point on the end span's plates (world), at x along it and z across */
export const endDeckAt = (x: number, z: number, t: number, load: number, flood: number, extra = 0, heave = 0): V3 => {
  const e = endPose(t, load, flood, extra, heave);
  return [x, e.deck - z * Math.sin(e.tilt), z];
};

let endMats: ReturnType<typeof makeEndMats> | null = null;
function makeEndMats() {
  const plateTex = canvasTexture("pset-plate", 256, 256, (g) => {
    g.fillStyle = "#6b6c68"; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) {
      const a = ((x + y) / 16) % 2 ? 0.7 : -0.7;
      g.save(); g.translate(x + 8, y + 8); g.rotate(a);
      g.fillStyle = "#8d8e89"; g.fillRect(-5, -1.6, 10, 3.2);
      g.fillStyle = "#4d4e4a"; g.fillRect(-5, 1.6, 10, 1);
      g.restore();
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,70,40,${0.05 + 0.08 * R(`pr${i}`)})`; g.beginPath(); g.arc(R(`px${i}`) * 256, R(`py${i}`) * 256, 6 + 16 * R(`ps${i}`), 0, TAU); g.fill(); }
  });
  plateTex.wrapS = plateTex.wrapT = THREE.RepeatWrapping;
  const bamboo = canvasTexture("pset-bamboo", 64, 256, (g) => {
    g.fillStyle = "#b99a5e"; g.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 256; y += 64) { g.fillStyle = "#8a6c3a"; g.fillRect(0, y, 64, 5); }
    for (let x = 0; x < 64; x += 6) { g.fillStyle = "rgba(90,60,30,0.15)"; g.fillRect(x, 0, 2, 256); }
  });
  return {
    plate: finish(new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.55, metalness: 0.55, transparent: true }), "metal"),
    girder: finish(new THREE.MeshStandardMaterial({ color: "#4a4b49", roughness: 0.6, metalness: 0.5, transparent: true }), "metal"),
    rust: finish(new THREE.MeshStandardMaterial({ color: "#6a4630", roughness: 0.8, metalness: 0.4, transparent: true }), "metal"),
    primer: finish(new THREE.MeshStandardMaterial({ color: "#7c3626", roughness: 0.7, metalness: 0.2 }), "paint"),
    bamboo: new THREE.MeshStandardMaterial({ map: bamboo, roughness: 0.6 }),
    rope: new THREE.MeshStandardMaterial({ color: "#a98a5a", roughness: 0.95 }),
    sand: new THREE.MeshStandardMaterial({ color: "#c7b28c", roughness: 1 }),
  };
}

/** people standing packed on the end span, facing on along the road (+x), every one seeded */
function standing(seed: string, density: number, gap: [number, number] | null): Body[] {
  const out: Body[] = [];
  for (let i = 0, x = END.x0 + 0.35; x < END.x1 - 0.45; x += 0.6, i++) {
    for (let j = 0; j < 8; j++) {
      const z = -2.3 + j * (4.6 / 7) + (R(`${seed}z${i}-${j}`) - 0.5) * 0.25;
      if (gap && z > gap[0] && z < gap[1]) continue;
      if (R(`${seed}k${i}-${j}`) > density) continue;
      const child = R(`${seed}c${i}-${j}`) < 0.07;
      out.push(person(`${seed}${i}-${j}`, [x + (R(`${seed}x${i}-${j}`) - 0.5) * 0.3, 0, z], (R(`${seed}y${i}-${j}`) - 0.5) * 0.7, { child, raise: 0.05 }));
    }
  }
  return out;
}

export type EndRowProps = {
  t: number;
  /** the bridge's load (0..1), the same as PeepaPul's */
  load: number;
  /** the near drum: Peepa's cut (0..1) and flood (0..1) */
  cut?: number;
  flood?: number;
  /** extra sink on both drums (0..1 of Peepa's sink): a knot of people or a cart on this span */
  extra?: number;
  /** draw the near drum's own block of river (the cut-open river) */
  block?: boolean;
  /** 0..1: the span's plates and girders turn see-through */
  see?: number;
  /** density of the standing crowd */
  crowd?: number;
  /** keep this band of z clear of the crowd (a lane for walkers of the beat's own) */
  gap?: [number, number] | null;
  /** the ramp on to the far bank */
  ramp?: boolean;
  /** a frame (on the beat's clock `f`) when a crowd's step jolts the span: it dips and bobs back */
  hit?: number;
  /** metres (+ up): both drums and the span carried bodily up or down (endPose) */
  heave?: number;
  f?: number;
};

/** the far end's extra row: two drums along the current, their short span, its crowd */
export const EndRow: React.FC<EndRowProps> = ({ t, load, cut = 0, flood = 0, extra = 0, block = false, see = 0, crowd = 0.8, gap = null, ramp = false, hit, f = 0, heave = 0 }) => {
  const M = (endMats ??= makeEndMats());
  const jolt = hit === undefined || f < hit ? 0 : 0.09 * Math.exp(-(f - hit) / 12) * Math.max(0, Math.sin((f - hit) * 0.35 + 0.4));
  const e = endPose(t, load, flood, extra + jolt, heave);
  const people = useMemo(() => standing("end", crowd, gap), [Math.round(crowd * 50), gap?.[0], gap?.[1]]);
  const op = 1 - 0.85 * cl(see);
  for (const m of [M.plate, M.girder, M.rust]) { m.opacity = op; m.depthWrite = op > 0.99; }
  const L = END.x1 - END.x0, cx = (END.x0 + END.x1) / 2;
  const pudlY = PUL.deck.y - pulSink(load);
  // the link plate from the bridge's last plates up onto this span
  const lx0 = PUL.deck.to - 0.05, lx1 = END.x0 + 0.05;
  const lLen = Math.hypot(lx1 - lx0, e.deck - pudlY), lAng = Math.atan2(e.deck - pudlY, lx1 - lx0);
  const chans = useMemo(() => Array.from({ length: Math.floor(L / 0.725) }, (_, i) => END.x0 + 0.36 + i * 0.725), [L]);
  const posts = useMemo(() => Array.from({ length: Math.floor(L / 1.45) + 1 }, (_, i) => END.x0 + 0.2 + i * 1.45), [L]);
  const pose = (b: Body) => ({ dx: Math.sin(t * 0.5 + b.ph) * 0.03, lean: 0.02 });
  const placed = people.map((b) => ({ ...b, p: [b.p[0], e.deck - b.p[2] * Math.sin(e.tilt) + 0.004, b.p[2]] as V3 }));
  const base = e.deck - 0.112;   // girders' top
  return (
    <group>
      {/* the two drums, turned to lie along the current, riding at the bridge's level */}
      {[END.near, END.far].map((x, i) => (
        <group key={i} position={[x, -WL + heave, 0]} rotation-y={Math.PI / 2}>
          <Peepa t={t} cut={i === 0 ? cut : 0} sink={e.sink} flood={i === 0 ? flood : 0} water={i === 0 && block} />
        </group>
      ))}
      {/* the span: tipping with the near drum's downstream end */}
      <group position={[cx, base, 0]} rotation-x={e.tilt}>
        {/* the outer girders on red-primer saddles over both drums */}
        {[-2.4, 2.4].map((z) => (
          <group key={z}>
            <mesh position={[0, -0.2375, z]} material={M.girder} castShadow receiveShadow><BevelGeometry args={[L - 0.1, 0.45, 0.02]} radius={0.004} /></mesh>
            {[-0.2375 + 0.215, -0.2375 - 0.215].map((y) => (
              <mesh key={y} position={[0, y, z]} material={M.girder} castShadow receiveShadow><BevelGeometry args={[L - 0.1, 0.02, 0.3]} radius={0.004} /></mesh>
            ))}
            {[END.near, END.far].map((x) => (
              <mesh key={x} position={[x - cx, -0.475 - 0.1, z]} material={M.primer} castShadow receiveShadow><BevelGeometry args={[0.5, 0.2, 0.36]} radius={0.02} /></mesh>
            ))}
          </group>
        ))}
        {/* the cross channels on the girders, the plates on them, the kerbs and the fascias */}
        {chans.map((x) => <mesh key={x} position={[x - cx, 0.05, 0]} material={M.rust} castShadow receiveShadow><boxGeometry args={[0.1, 0.1, 2 * END.half - 0.1]} /></mesh>)}
        <mesh position={[0, 0.106, 0]} material={M.plate} castShadow receiveShadow><BevelGeometry args={[L, 0.012, 2 * END.half]} radius={0.003} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[0, 0.16, s * (END.half - 0.04)]} material={M.girder} castShadow><boxGeometry args={[L, 0.1, 0.012]} /></mesh>
            <mesh position={[0, 0.0, s * (END.half + 0.03)]} material={M.rust} castShadow><boxGeometry args={[L, 0.16, 0.05]} /></mesh>
            {/* bamboo posts and two coir ropes */}
            {posts.map((x) => <mesh key={x} position={[x - cx, 0.62, s * (END.half + 0.09)]} material={M.bamboo} castShadow><cylinderGeometry args={[0.035, 0.04, 1.05, 10]} /></mesh>)}
            {[0.62, 1.0].map((y) => <mesh key={y} position={[0, y, s * (END.half + 0.09)]} rotation-z={Math.PI / 2} material={M.rope}><cylinderGeometry args={[0.012, 0.012, L, 6]} /></mesh>)}
          </group>
        ))}
      </group>
      {/* the link plate */}
      <group position={[lx0, pudlY, 0]} rotation-z={lAng}>
        <mesh position={[lLen / 2, -0.006, 0]} material={M.plate} castShadow receiveShadow><BevelGeometry args={[lLen, 0.014, 2 * END.half]} radius={0.003} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[lLen / 2, -0.06, s * (END.half - 0.25)]} material={M.girder} castShadow><boxGeometry args={[lLen, 0.1, 0.12]} /></mesh>)}
      </group>
      {ramp && <EndRamp deck={e.deck} M={M} />}
      <Bodies list={placed} t={t} pose={pose} />
    </group>
  );
};

/** the far bank's top and its shore */
export const FAR = { shore: END.x1 + 2.2, top: 1.45, brow: END.x1 + 7.5 };
const EndRamp: React.FC<{ deck: number; M: ReturnType<typeof makeEndMats> }> = ({ deck, M }) => {
  const x0 = END.x1 - 0.05, x1 = FAR.brow + 0.6;
  const len = Math.hypot(x1 - x0, FAR.top - deck), ang = Math.atan2(FAR.top - deck, x1 - x0);
  return (
    <group position={[x0, deck, 0]} rotation-z={ang}>
      <mesh position={[len / 2, -0.008, 0]} material={M.plate} castShadow receiveShadow><BevelGeometry args={[len, 0.016, 2 * END.half]} radius={0.003} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[len / 2, -0.09, s * (END.half - 0.3)]} material={M.girder} castShadow><boxGeometry args={[len, 0.16, 0.14]} /></mesh>)}
    </group>
  );
};

/** the sandy far bank beyond the end row (leave it out when the river is cut open there) */
export const FarBank: React.FC = () => {
  const M = (endMats ??= makeEndMats());
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(240, 600, 120, 60).rotateX(-Math.PI / 2).translate(FAR.shore - 4 + 120, 0, 0);
    const p = g.attributes.position!;
    const c = new Float32Array(p.count * 3);
    const dry = new THREE.Color("#d2bf98"), wet = new THREE.Color("#8a7660");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const shore = FAR.shore + Math.sin(z * 0.05) * 1.2 + Math.sin(z * 0.17 + 2) * 0.5;
      const u = cl((x - shore) / (FAR.brow - FAR.shore));
      const y = -1.6 + (FAR.top + 1.6) * sm(u) + 0.04 * Math.sin(x * 0.7 + z * 0.3) * u;
      p.setY(i, y);
      const k = cl((0.3 - y) / 0.5);
      const cc = dry.clone().lerp(wet, k);
      c.set([cc.r, cc.g, cc.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: "#ffffff" }), []);
  void M;
  return <mesh geometry={geo} material={mat} receiveShadow />;
};

// ---- the cut-open river -----------------------------------------------------------------------------------------------

type Rect = [number, number, number, number];   // x0, x1, z0, z1
const WATER = { deep: "#3c2c1a", shallow: "#6a5232" };

/** the Ganga cut open along the plane x = `x`: its surface up to the cut, the face of brown water down to the bed, the
 * bed; `hole` leaves a Peepa's own block of water (its back face x0 and its z range) out of all three */
export const CutRiver: React.FC<{ t: number; x: number; bed: number; hole?: { x0: number; z0: number; z1: number } | null; opacity?: number; from?: number }> = ({
  t, x, bed, hole = null, opacity = 0.72, from = -180,
}) => {
  const rects: Rect[] = hole
    ? [[from, hole.x0, -320, 320], [hole.x0, x, -320, hole.z0], [hole.x0, x, hole.z1, 320]]
    : [[from, x, -320, 320]];
  const bedX0 = PUL.bank.shore + -bed / 1.1 - 0.4;
  const beds: Rect[] = hole
    ? [[bedX0, hole.x0, -320, 320], [hole.x0, x, -320, hole.z0], [hole.x0, x, hole.z1, 320]]
    : [[bedX0, x, -320, 320]];
  const face = useMemo(() => {
    const pos: number[] = [], col: number[] = [];
    const top = new THREE.Color("#6e5a36"), deep = new THREE.Color("#241d12");
    const spans: [number, number][] = hole ? [[-320, hole.z0], [hole.z1, 320]] : [[-320, 320]];
    const rows = 8;
    for (const [z0, z1] of spans) for (let r = 0; r < rows; r++) {
      const ya = bed + (-bed * r) / rows, yb = bed + (-bed * (r + 1)) / rows;
      const ca = deep.clone().lerp(top, (ya - bed) / -bed), cb = deep.clone().lerp(top, (yb - bed) / -bed);
      const quad: [V3, THREE.Color][] = [[[x, ya, z0], ca], [[x, ya, z1], ca], [[x, yb, z1], cb], [[x, ya, z0], ca], [[x, yb, z1], cb], [[x, yb, z0], cb]];
      for (const [p, c] of quad) { pos.push(...p); col.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, [x, bed, hole?.z0, hole?.z1]);
  const faceM = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide }), []);
  faceM.opacity = opacity;
  const bedM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6f604a", roughness: 1 }), []);
  return (
    <group>
      {rects.map(([x0, x1, z0, z1], i) => x1 - x0 > 0.05 && (
        <RiverSurface key={i} size={[x1 - x0, z1 - z0]} at={[(x0 + x1) / 2, 0, (z0 + z1) / 2]} t={t} flow={[0, 1.1]} wave={0.04} scale={5} foam={0.12} murk={0.7}
          deep={WATER.deep} shallow={WATER.shallow} segments={[Math.max(4, Math.min(160, Math.round((x1 - x0) / 1.5))), Math.max(4, Math.min(160, Math.round((z1 - z0) / 4)))]} />
      ))}
      {beds.map(([x0, x1, z0, z1], i) => x1 - x0 > 0.05 && (
        <mesh key={i} position={[(x0 + x1) / 2, bed, (z0 + z1) / 2]} rotation-x={-Math.PI / 2} material={bedM} receiveShadow>
          <planeGeometry args={[x1 - x0, z1 - z0]} />
        </mesh>
      ))}
      <mesh geometry={face} material={faceM} renderOrder={2} />
    </group>
  );
};

// ---- the what-if: the bridge bowing in the current -----------------------------------------------------------------------

/** a see-through ghost of the whole bridge, its deck and its drums, bowed `bow` metres downstream at the middle and
 * carried `drift` metres on down the river; `k` 0..1 how much of it shows */
export const GhostBridge: React.FC<{ k: number; bow: number; drift: number; hit?: number; f?: number; color?: string }> = ({ k, bow, drift, hit, f = 0, color = "#ff4a30" }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, transparent: true, depthWrite: false, roughness: 0.5 }), [color]);
  const kick = hit === undefined || f < hit ? 0 : Math.exp(-(f - hit) / 10) * Math.sin((f - hit) * 0.5);
  mat.opacity = 0.55 * cl(k);
  if (k <= 0.01) return null;
  const x0 = PUL.deck.from, x1 = END.x1, n = 48;
  const zAt = (x: number) => bow * Math.sin(Math.PI * cl((x - x0) / (x1 - x0))) + drift + 0.6 * kick;
  const segs = Array.from({ length: n }, (_, i) => {
    const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n;
    const za = zAt(a), zb = zAt(b);
    return { c: [(a + b) / 2, 1.42, (za + zb) / 2] as V3, len: Math.hypot(b - a, zb - za) + 0.05, yaw: -Math.atan2(zb - za, b - a) };
  });
  const xs = [...PUL.pontoonX, END.far, END.near];
  return (
    <group>
      {segs.map((s, i) => (
        <mesh key={i} position={s.c} rotation-y={s.yaw} material={mat} renderOrder={3}><boxGeometry args={[s.len, 0.3, 2 * PUL.halfWidth]} /></mesh>
      ))}
      {xs.map((x, i) => {
        return (
          <mesh key={`d${i}`} position={[x, 0.3, zAt(x)]} rotation-x={Math.PI / 2} material={mat} renderOrder={3}>
            <capsuleGeometry args={[0.78, 8.0, 4, 12]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- the anchors on the bed ---------------------------------------------------------------------------------------------

/** where drum i's wire ends on the bed (peepapul.tsx draws the wire from the drum's nose to here) */
export const anchorEnd = (i: number): V3 => [(PUL.pontoonX[i] ?? 0) + (random(`pp-ax${i}`) - 0.5) * 1.2, -3.2, -PUL.pontoon.length / 2 - 10.5];

let anchorMats: { iron: THREE.Material; mound: THREE.Material; silt: THREE.Material } | null = null;
/** a heavy fluked anchor dug into the bed at the end of every drum's wire (`from` the first drum index to draw), silt
 * puffing round its flukes on `hit` (frames, `f` the beat's frame) */
export const RiverAnchors: React.FC<{ bed: number; from?: number; f: number; hit?: number; t: number }> = ({ bed, from = 0, f, hit, t }) => {
  const M = (anchorMats ??= {
    iron: finish(new THREE.MeshStandardMaterial({ color: "#3a332d", roughness: 0.75, metalness: 0.5 }), "metal"),
    mound: new THREE.MeshStandardMaterial({ color: "#76664d", roughness: 1 }),
    silt: new THREE.MeshStandardMaterial({ color: "#9a8664", roughness: 1, transparent: true, depthWrite: false }),
  });
  const puff = hit === undefined || f < hit ? 0 : cl((f - hit) / 40);
  (M.silt as THREE.MeshStandardMaterial).opacity = 0.45 * (1 - puff) * (puff > 0 ? 1 : 0);
  const ids = PUL.pontoonX.map((_, i) => i).filter((i) => i >= from);
  return (
    <group>
      {ids.map((i) => {
        const e = anchorEnd(i);
        const nose = PUL.nose(i, 0.6);
        // the shank points back along the wire, up toward the nose; the crown and flukes are in the bed
        const yaw = Math.atan2(nose[0] - e[0], nose[2] - e[2]);
        const tug = 0.03 * Math.sin(t * 2.1 + i);
        return (
          <group key={i} position={[e[0], bed, e[2]]} rotation-y={yaw}>
            <group rotation-x={0.55 + tug}>
              <mesh position={[0, 0.55, 0]} material={M.iron} castShadow><cylinderGeometry args={[0.06, 0.07, 1.4, 12]} /></mesh>
              <mesh position={[0, 1.27, 0]} rotation-y={Math.PI / 2} material={M.iron} castShadow><torusGeometry args={[0.12, 0.03, 8, 20]} /></mesh>
              <mesh position={[0, -0.05, 0]} rotation-z={Math.PI / 2} material={M.iron} castShadow><cylinderGeometry args={[0.05, 0.05, 1.1, 10]} /></mesh>
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 0.45, -0.18, 0.12]} rotation-x={-0.5} material={M.iron} castShadow><BevelGeometry args={[0.32, 0.4, 0.05]} radius={0.02} /></mesh>
              ))}
            </group>
            <mesh position={[0, 0.02, -0.15]} scale={[1.1, 0.18, 1.3]} material={M.mound} receiveShadow><sphereGeometry args={[0.6, 16, 8]} /></mesh>
            {puff > 0 && puff < 1 && [0, 1, 2, 3, 4].map((j) => {
              const a = (j / 5) * TAU + i, r = 0.3 + 0.9 * puff;
              return <mesh key={j} position={[Math.cos(a) * r, 0.15 + 0.5 * puff, Math.sin(a) * r]} scale={0.25 + 0.5 * puff} material={M.silt}><sphereGeometry args={[0.5, 10, 8]} /></mesh>;
            })}
          </group>
        );
      })}
    </group>
  );
};

/** a bead of light running from drum i's nose down its wire to the anchor (`k` 0..1 how far along) */
export const CableBead: React.FC<{ i: number; k: number; load: number; on?: number }> = ({ i, k, load, on = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fff2c8", emissive: "#ffd27a", emissiveIntensity: 2.2, transparent: true, depthWrite: false }), []);
  mat.opacity = cl(on);
  if (on <= 0.01) return null;
  const a = PUL.nose(i, load), b = anchorEnd(i), u = cl(k);
  const p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  return <mesh position={p} material={mat}><sphereGeometry args={[0.09, 14, 10]} /></mesh>;
};

// ---- the balance --------------------------------------------------------------------------------------------------------

/** the balance's half-beam and how far its pans hang below the beam (metres) */
export const BAL = { half: 2.3, hang: 1.5 };
/** the top of the load on a pan (`side` -1 left, 1 right) of a Balance at `at`, `yaw`, `tilt`, post `H`, for a cube of side s */
export function balancePanTop(at: V3, yaw: number, tilt: number, H: number, side: -1 | 1, s: number): V3 {
  const lx = side * BAL.half * Math.cos(tilt), ly = H + side * BAL.half * Math.sin(tilt) - BAL.hang + 0.04 + s / 2;
  return [at[0] + lx * Math.cos(yaw), at[1] + ly, at[2] - lx * Math.sin(yaw)];
}

let balMats: { wood: THREE.Material; iron: THREE.Material; pan: THREE.Material; water: THREE.MeshPhysicalMaterial } | null = null;
/** a big beam balance standing at `at` (its foot), turned `yaw`, its beam `tilt` radians (+: the left pan down); a
 * steel cube of side `steelS` on the left pan, a cube of river water of side `waterS` on the right; `steelK`/`waterK`
 * 0..1 how far each has come down onto its pan from `lift` metres above; `hit` (frame) jolts the beam */
export const Balance: React.FC<{ at: V3; yaw?: number; tilt: number; steelS: number; waterS: number; steelK: number; waterK: number; lift?: number; f: number; hit?: number; t: number; H?: number }> = ({
  at, yaw = 0, tilt, steelS, waterS, steelK, waterK, lift = 4, f, hit, t, H = 2.6,
}) => {
  const M = (balMats ??= {
    wood: finish(new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.85 }), "clay"),
    iron: finish(new THREE.MeshStandardMaterial({ color: "#2f3236", roughness: 0.55, metalness: 0.6 }), "metal"),
    pan: finish(new THREE.MeshStandardMaterial({ color: "#8a6a3a", roughness: 0.45, metalness: 0.8 }), "metal"),
    water: new THREE.MeshPhysicalMaterial({ color: "#7a6140", roughness: 0.08, transparent: true, opacity: 0.85, clearcoat: 0.6 }),
  });
  const jolt = hit === undefined || f < hit ? 0 : 0.05 * Math.exp(-(f - hit) / 8) * Math.sin((f - hit) * 0.7);
  const a = tilt + jolt;
  const B = BAL.half, panR = Math.max(0.9, waterS * 0.62);
  // the left end (x = -B) goes down when a > 0
  const endL: V3 = [-B * Math.cos(a), H - B * Math.sin(a), 0], endR: V3 = [B * Math.cos(a), H + B * Math.sin(a), 0];
  const hang = BAL.hang;
  const sway = 0.02 * Math.sin(t * 1.4);
  const pan = (e: V3): V3 => [e[0] + sway, e[1] - hang, e[2]];
  const pL = pan(endL), pR = pan(endR);
  const drop = (k: number) => (1 - sm(k)) * lift;
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 0.12, 0]} material={M.wood} castShadow receiveShadow><BevelGeometry args={[1.2, 0.24, 1.2]} radius={0.03} /></mesh>
      <mesh position={[0, H / 2, 0]} material={M.wood} castShadow><BevelGeometry args={[0.2, H, 0.2]} radius={0.02} /></mesh>
      <mesh position={[0, H + 0.05, 0]} rotation-x={Math.PI / 2} material={M.iron} castShadow><cylinderGeometry args={[0.07, 0.07, 0.34, 14]} /></mesh>
      <group position={[0, H, 0]} rotation-z={a}>
        <mesh material={M.iron} castShadow><BevelGeometry args={[2 * B + 0.2, 0.16, 0.12]} radius={0.02} /></mesh>
        <mesh position={[0, 0.35, 0]} material={M.iron} castShadow><BevelGeometry args={[0.05, 0.6, 0.05]} radius={0.01} /></mesh>
      </group>
      {([[endL, pL], [endR, pR]] as [V3, V3][]).map(([e, p], i) => (
        <group key={i}>
          {[0, 1, 2].map((j) => {
            const ang = (j / 3) * TAU, q: V3 = [p[0] + Math.cos(ang) * panR * 0.92, p[1], p[2] + Math.sin(ang) * panR * 0.92];
            const mid: V3 = [(e[0] + q[0]) / 2, (e[1] + q[1]) / 2, (e[2] + q[2]) / 2];
            const d = new THREE.Vector3(q[0] - e[0], q[1] - e[1], q[2] - e[2]);
            const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
            return <mesh key={j} position={mid} quaternion={quat} material={M.iron}><cylinderGeometry args={[0.012, 0.012, d.length(), 5]} /></mesh>;
          })}
          <mesh position={p} material={M.pan} castShadow receiveShadow><cylinderGeometry args={[panR, panR * 0.92, 0.08, 40]} /></mesh>
        </group>
      ))}
      {steelK > 0.001 && (
        <mesh position={[pL[0], pL[1] + 0.04 + steelS / 2 + drop(steelK), pL[2]]} material={steel("#7d8186")} castShadow>
          <BevelGeometry args={[steelS, steelS, steelS]} radius={0.02} />
        </mesh>
      )}
      {waterK > 0.001 && (
        <mesh position={[pR[0], pR[1] + 0.04 + waterS / 2 + drop(waterK), pR[2]]} material={M.water} castShadow>
          <BevelGeometry args={[waterS, waterS, waterS]} radius={0.06} />
        </mesh>
      )}
    </group>
  );
};

/** a cube of brown river water of side `s` at `at` (its centre), `k` 0..1 how much of it has risen out of the river
 * (it grows up from the surface), `wob` a wobble */
export const WaterBlock: React.FC<{ at: V3; s: number; k: number; wob?: number }> = ({ at, s, k, wob = 0 }) => {
  const mat = (balMats?.water as THREE.MeshPhysicalMaterial | undefined) ?? new THREE.MeshPhysicalMaterial({ color: "#7a6140", roughness: 0.08, transparent: true, opacity: 0.85, clearcoat: 0.6 });
  if (k <= 0.01) return null;
  const h = s * sm(k);
  return (
    <mesh position={[at[0], at[1] - s / 2 + h / 2, at[2]]} scale={[1 + wob, 1 - wob, 1 + wob]} material={mat} castShadow>
      <BevelGeometry args={[s, Math.max(0.02, h), s]} radius={0.06} />
    </mesh>
  );
};

// ---- the river acting on a hull ---------------------------------------------------------------------------------------

let washMats: { foam: THREE.MeshStandardMaterial; hump: THREE.MeshStandardMaterial; streak: THREE.MeshStandardMaterial } | null = null;
/** the river working on one drum lying along z at `x` (its hull axis `axisY` metres above the water at rest, radius `r`,
 * half-length `half`): a churning collar of foam where the water meets the hull, climbing up its sides as `push` grows;
 * the surface round it heaving up into a low brown swell (`surge` 0..1, rolling with `t`); under it (seen through a cut
 * face) streaks of silty water running in from both ends and up under the belly. `hit` (frames, on `f`) throws a ring
 * of splashes up the sides. Water, never a lit band. */
export const HullWash: React.FC<{ x: number; axisY: number; t: number; push: number; surge: number; f: number; hit?: number; r?: number; half?: number; under?: boolean }> = ({
  x, axisY, t, push, surge, f, hit, r = PEEPA.radius, half = 4.6, under = true,
}) => {
  const M = (washMats ??= {
    foam: new THREE.MeshStandardMaterial({ color: "#e9e1cf", roughness: 0.9, transparent: true, depthWrite: false }),
    hump: new THREE.MeshStandardMaterial({ color: "#5e4a2e", roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.9 }),
    streak: new THREE.MeshStandardMaterial({ color: "#b8a27a", roughness: 0.6, transparent: true, depthWrite: false }),
  });
  const kick = hit === undefined || f < hit ? 0 : Math.exp(-(f - hit) / 14);
  const p = cl(push + 0.5 * kick);
  // the hull's half-width where the swell's top meets it
  const swellY = 0.22 * surge * (0.85 + 0.15 * Math.sin(t * 2.2)) + 0.08 * kick;
  const hw = (y: number) => { const d = y - axisY; return d * d < r * r ? Math.sqrt(r * r - d * d) : 0.05; };
  const blobs = useMemo(() => Array.from({ length: 64 }, (_, i) => ({ u: R(`hw-u${i}`), s: R(`hw-s${i}`), ph: R(`hw-p${i}`) * TAU, side: i % 2 ? 1 : -1 })), []);
  const streaks = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ u: R(`hs-u${i}`), v: R(`hs-v${i}`), ph: R(`hs-p${i}`), end: i % 2 ? 1 : -1 })), []);
  M.foam.opacity = 0.55 + 0.35 * p;
  M.streak.opacity = 0.5 * cl(push * 1.5) * (under ? 1 : 0);
  const bottom = axisY - r;
  return (
    <group>
      {/* the swell: the river heaped up round the hull, highest against it */}
      {surge > 0.01 && (
        <mesh position={[x, -0.02, 0]} scale={[2.3 + 0.2 * surge, Math.max(0.01, swellY), half + 1.6]} material={M.hump} receiveShadow>
          <sphereGeometry args={[1, 40, 16, 0, TAU, 0, Math.PI / 2]} />
        </mesh>
      )}
      {/* the foam collar: churning where the water meets the hull, climbing its sides as it pushes */}
      {blobs.map((b, i) => {
        const z = (b.u - 0.5) * 2 * (half - 0.4);
        const climb = 0.18 * p * (0.6 + 0.4 * Math.sin(t * 3 + b.ph));
        const y = swellY + climb;
        const w = hw(Math.min(axisY + r * 0.95, y));
        const out = 0.05 + 0.08 * (1 - p) + 0.04 * Math.sin(t * 2.4 + b.ph);
        const sc = 0.12 + 0.12 * b.s + 0.08 * p;
        return <mesh key={i} position={[x + b.side * (w + out), y, z + 0.15 * Math.sin(t * 1.7 + b.ph)]} scale={[sc, sc * 0.35, sc * 1.6]} material={M.foam}><sphereGeometry args={[1, 10, 6]} /></mesh>;
      })}
      {/* under the belly: silty water running in from both ends and up against it */}
      {under && push > 0.01 && streaks.map((s, i) => {
        const k = (s.ph + t * 0.55) % 1;
        const z = s.end * (half + 1.2) * (1 - k);
        const y = -WL + 0.15 + (bottom - 0.05 + WL - 0.15) * (0.3 + 0.7 * k) * (0.5 + 0.5 * s.v);
        const xx = x + (s.u - 0.5) * 1.4 * r;
        return (
          <mesh key={`s${i}`} position={[xx, Math.min(bottom - 0.04, y), z]} rotation-x={Math.PI / 2 - s.end * 0.35 * k} scale={[0.025, 0.35 + 0.3 * push, 0.025]} material={M.streak}>
            <capsuleGeometry args={[1, 1, 3, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- painted plates, boards, the cart, specks, rings --------------------------------------------------------------------

/** a figure stencilled in white on a dark painted plate (text from props) fixed to a hull's flank at `at`, facing `n`
 * (a unit normal); it brightens on `hit` (frames, `f` the beat's frame), `k` 0..1 fades it in */
export const HullStencil: React.FC<{ at: V3; n: V3; text: string; w?: number; k: number; f: number; hit: number }> = ({ at, n, text, w = 0.9, k, f, hit }) => {
  const tex = useMemo(() => canvasTexture(`pset-stencil-${text}`, 1024, 512, (g) => {
    g.fillStyle = "#26282a"; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(120,70,40,${0.08 + 0.1 * R(`st${i}`)})`; g.beginPath(); g.arc(R(`sx${i}`) * 1024, R(`sy${i}`) * 512, 10 + 40 * R(`ss${i}`), 0, TAU); g.fill(); }
    g.strokeStyle = "#e8e4da"; g.lineWidth = 14; g.strokeRect(30, 30, 964, 452);
    let size = 300;
    g.font = `700 ${size}px Poppins, sans-serif`;
    while (g.measureText(text).width > 880 && size > 80) { size -= 10; g.font = `700 ${size}px Poppins, sans-serif`; }
    g.fillStyle = "#f1ede2"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 512, 270);
  }), [text]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.2, transparent: true, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0 }), [tex]);
  const flash = f < hit ? 0 : Math.exp(-(f - hit) / 12);
  mat.opacity = cl(k);
  mat.emissiveIntensity = 0.12 + 0.5 * flash;
  if (k <= 0.01) return null;
  // face n with the text upright: x across (world up × n), y up the plate
  const nz = new THREE.Vector3(...n).normalize();
  const nx = new THREE.Vector3(0, 1, 0).cross(nz);
  if (nx.lengthSq() < 1e-6) nx.set(1, 0, 0);
  nx.normalize();
  const ny = nz.clone().cross(nx);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(nx, ny, nz));
  const s = 1 + 0.08 * flash;
  return <mesh position={at} quaternion={q} scale={s} material={mat}><planeGeometry args={[w, w / 2]} /></mesh>;
};

/** a PWD hoarding on two posts on the bank: a header and rows of label and figure (all text from props); `k` 0..1
 * unrolls it, `hits` (frames, one a row) punch each row's figure as it lands */
export const PwdBoard: React.FC<{ at: V3; yaw?: number; w?: number; head: string; rows: { label: string; value: string }[]; k: number; f: number; hits: number[] }> = ({
  at, yaw = 0, w = 12, head, rows, k, f, hits,
}) => {
  const key = `pset-pwd-${head}-${rows.map((r) => `${r.label}:${r.value}`).join("|")}`;
  const tex = useMemo(() => canvasTexture(key, 1200, 760, (g) => {
    g.fillStyle = "#f2efe4"; g.fillRect(0, 0, 1200, 760);
    g.fillStyle = "#1d5a3a"; g.fillRect(0, 0, 1200, 170);
    g.strokeStyle = "#1d5a3a"; g.lineWidth = 18; g.strokeRect(9, 9, 1182, 742);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "700 92px Poppins, sans-serif"; g.fillText(head, 600, 90);
    rows.forEach((r, i) => {
      const y = 290 + i * 270;
      g.fillStyle = "#3a3a36"; g.textAlign = "left"; g.font = "700 120px Poppins, sans-serif"; g.fillText(r.label, 70, y);
      g.fillStyle = "#b8321e"; g.textAlign = "right"; g.font = "800 190px Poppins, sans-serif"; g.fillText(r.value, 1130, y);
      if (i < rows.length - 1) { g.fillStyle = "#c9c3b2"; g.fillRect(60, y + 132, 1080, 6); }
    });
  }), [key]);
  const h = (w * 760) / 1200;
  const punch = hits.reduce((acc, hh) => acc + (f >= hh ? Math.exp(-(f - hh) / 7) * Math.sin(((f - hh) / 7) * 1.3) : 0), 0);
  if (k <= 0.01) return null;
  return (
    <group position={at} rotation-y={yaw} scale={1 + 0.025 * punch}>
      {[-w * 0.4, w * 0.4].map((x) => (
        <mesh key={x} position={[x, -h / 2 - 1.6, -0.15]} castShadow material={steel("#5f6468")}><BevelGeometry args={[0.24, h + 3.2, 0.24]} radius={0.03} /></mesh>
      ))}
      <group scale={[1, sm(k), 1]}>
        <mesh position={[0, 0, -0.07]} castShadow><BevelGeometry args={[w + 0.3, h + 0.3, 0.12]} radius={0.04} /><meshStandardMaterial color="#2b2d2f" roughness={0.6} /></mesh>
        <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.65} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.12} /></mesh>
      </group>
    </group>
  );
};

/** a pilgrims' handcart (thela) of sacks, its wheels turning as it rolls along x; `at` its axle on the deck */
export const HandCart: React.FC<{ at: V3; tilt?: number }> = ({ at, tilt = 0 }) => {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a6a44", roughness: 0.85 }), []);
  const iron = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#2e2f31", roughness: 0.6, metalness: 0.5 }), "metal"), []);
  const sack = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e8e1cf", roughness: 0.95 }), []);
  const spin = -at[0] / 0.45;
  return (
    <group position={at} rotation-x={tilt}>
      <mesh position={[0, 0.5, 0]} material={wood} castShadow receiveShadow><BevelGeometry args={[2.0, 0.08, 1.1]} radius={0.015} /></mesh>
      {[-0.95, 0.95].map((x) => <mesh key={x} position={[x, 0.62, 0]} material={wood} castShadow><BevelGeometry args={[0.06, 0.2, 1.1]} radius={0.01} /></mesh>)}
      <mesh position={[1.45, 0.6, 0]} rotation-z={Math.PI / 2} material={wood} castShadow><cylinderGeometry args={[0.03, 0.03, 1.0, 8]} /></mesh>
      {[-0.6, 0.6].map((z) => (
        <group key={z} position={[0, 0.45, z]} rotation-z={spin}>
          <mesh rotation-x={Math.PI / 2} material={iron} castShadow><torusGeometry args={[0.42, 0.035, 8, 28]} /></mesh>
          {[0, 1, 2, 3].map((j) => <mesh key={j} rotation-z={(j / 4) * Math.PI} material={iron}><boxGeometry args={[0.84, 0.03, 0.03]} /></mesh>)}
        </group>
      ))}
      {[[-0.5, -0.25], [0.15, 0.25], [0.6, -0.2], [-0.1, 0.1]].map(([x, z], i) => (
        <mesh key={i} position={[x!, 0.72 + (i === 3 ? 0.3 : 0), z!]} rotation-y={i * 0.7} scale={[0.5, 0.28, 0.36]} material={sack} castShadow><sphereGeometry args={[1, 16, 10]} /></mesh>
      ))}
    </group>
  );
};

/** specks drifting in a box (round): air shimmering in an empty drum (`kind` "air") or silt in the river ("silt");
 * `push` 0..1 lifts them toward the box's top and flattens them against it (the water pressing up) */
export const Motes: React.FC<{ box: [V3, V3]; t: number; k: number; kind?: "air" | "silt"; n?: number; push?: number; seed?: string }> = ({ box, t, k, kind = "air", n = 60, push = 0, seed = "m" }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial(kind === "air"
    ? { color: "#fff3d6", emissive: "#ffe2a8", emissiveIntensity: 0.9, transparent: true, depthWrite: false }
    : { color: "#a08a66", roughness: 1, transparent: true, depthWrite: false }), [kind]);
  mat.opacity = (kind === "air" ? 0.55 : 0.7) * cl(k);
  const pts = useMemo(() => Array.from({ length: n }, (_, i) => ({ u: R(`${seed}u${i}`), v: R(`${seed}v${i}`), w: R(`${seed}w${i}`), ph: R(`${seed}p${i}`) * TAU, s: 0.5 + R(`${seed}s${i}`) })), [n, seed]);
  if (k <= 0.01) return null;
  const [a, b] = box;
  return (
    <group>
      {pts.map((p, i) => {
        const y0 = (p.v + 0.08 * Math.sin(t * 0.6 + p.ph) + (kind === "air" ? 0.05 * t % 1 : 0)) % 1;
        const y = a[1] + (b[1] - a[1]) * (y0 + (1 - y0) * sm(push) * 0.85);
        const x = a[0] + (b[0] - a[0]) * (p.u + 0.03 * Math.sin(t * 0.8 + p.ph));
        const z = a[2] + (b[2] - a[2]) * (p.w + 0.03 * Math.cos(t * 0.7 + p.ph));
        const r = (kind === "air" ? 0.022 : 0.03) * p.s;
        return <mesh key={i} position={[x, y, z]} scale={[r, r * (1 - 0.5 * sm(push)), r]} material={mat}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

/** a warm ring of light round every drum of a bridge (offset `dz` across the river) at the waterline, lit from the near
 * bank on: `k` 0..1 how far along the bridge they are lit */
export const DrumRings: React.FC<{ dz?: number; k: number; end?: boolean; sink?: number }> = ({ dz = 0, k, end = false, sink = 0.14 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffd48a", emissive: "#ffb347", emissiveIntensity: 2.4, transparent: true, depthWrite: false }), []);
  const xs = [...PUL.pontoonX, ...(end ? [END.far, END.near] : [])];
  const x0 = xs[0]!, x1 = xs[xs.length - 1]!;
  if (k <= 0.01) return null;
  void sink;
  return (
    <group>
      {xs.map((x, i) => {
        const on = cl((k * (x1 - x0 + 6) - (x - x0)) / 3);
        if (on <= 0.01) return null;
        return (
          <mesh key={i} position={[x, 0.06, dz]} rotation-x={Math.PI / 2} scale={[1, 5.9, 1]} material={mat} renderOrder={4}>
            <torusGeometry args={[0.84, 0.05 * on, 6, 40]} />
          </mesh>
        );
      })}
    </group>
  );
};

export default {};
