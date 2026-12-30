// The Ratha Khala (the chariot-building yard) on Puri's Grand Road, first made for v-20261230-72, in metres around the
// chariot frame's centre on the ground (its front toward +x): the bare timber frame of a chariot going up on its four
// axles and sixteen spoked wheels (iron-shod rims, hubs, axle blocks), longitudinal and cross beams, a deck being laid
// plank by plank and fresh uprights rising inside a bamboo scaffold lashed with rope ties; a pile of fresh logs (bark,
// pale end grain) that shrinks as the frame grows (`k` 0..1 how much timber is in), stacked planks with spacers under a
// blue tarpaulin roped down, saw horses with a log and two sawyers on a long saw, carpenters working a beam with adzes,
// one cutting a joint with chisel and mallet, sawdust heaps and chips; a thatched work shed on bamboo posts with a
// workbench, and a black chalk board on a post with chalk tally strokes (no figures). Pure functions of their props
// (`t` seconds); no figure or word is typed here.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { mergeBufferGeometries } from "three-stdlib";
import type { V3 } from "./stage";
import { canvasTexture } from "../textures";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { Bodies, Houses, Poles, person, type Body } from "./badadanda";

const TAU = Math.PI * 2;
const R = (k: string) => random(`ry-${k}`);
const rr = (s: string, i: number) => random(`${s}-${i}`);

export const RY = {
  size: [26, 10, 28] as V3,
  centre: [0, 0, -1] as V3,
  wheelR: 1.06,
  axleX: [-3.9, -1.3, 1.3, 3.9],
  wheelZ: [4.35, 5.15],
  deckY: 2.55,
  /** the frame's half-length and half-width */
  frame: [5.4, 4.0] as [number, number],
  logs: [11, 0, 2] as V3,
  planks: [-11, 0, 3] as V3,
  shed: [-2, 0, -12] as V3,
  board: [8.5, 0, -7.5] as V3,
};

// ---------------------------------------------------------------------------------------------------- materials
const mats = new Map<string, THREE.Material>();
const cached = <M extends THREE.Material>(k: string, make: () => M): M => { const h = mats.get(k); if (h) return h as M; const m = make(); mats.set(k, m); return m; };
function speck(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, a: number) {
  g.globalAlpha = a;
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(rr(seed, i * 5) * cols.length)]!;
    const rad = r0 + rr(seed, i * 5 + 1) * (r1 - r0);
    g.beginPath(); g.ellipse(rr(seed, i * 5 + 2) * w, rr(seed, i * 5 + 3) * h, rad, rad * (0.5 + rr(seed, i * 5 + 4) * 0.6), rr(seed, i * 7) * 3, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}
/** fresh-cut timber: pale with long grain lines and a few knots */
function woodMap(key: string, base: string, line: string) {
  return canvasTexture(key, 256, 1024, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 1024);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = line; g.globalAlpha = 0.15 + rr(key + "a", i) * 0.3; g.lineWidth = 0.6 + rr(key + "w", i) * 2;
      const x = rr(key + "x", i) * 256; g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= 1024; y += 64) g.lineTo(x + Math.sin(y * 0.01 + i) * 6, y);
      g.stroke();
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(90,60,30,0.6)"; g.beginPath(); g.ellipse(rr(key + "kx", i) * 256, rr(key + "ky", i) * 1024, 6, 12, 0, 0, TAU); g.fill(); }
    speck(g, key + "s", 256, 1024, 300, ["rgba(120,90,50,0.4)", "rgba(255,240,210,0.4)"], 1, 3, 0.5);
  });
}
function endGrain() {
  return canvasTexture("ryEnd", 256, 256, (g) => {
    g.fillStyle = "#e4c48c"; g.fillRect(0, 0, 256, 256);
    for (let r = 8; r < 128; r += 5 + rr("eg", r) * 4) { g.strokeStyle = `rgba(150,100,50,${0.25 + rr("ega", r) * 0.3})`; g.lineWidth = 1.5; g.beginPath(); g.arc(128 + rr("egx", r) * 4, 128, r, 0, TAU); g.stroke(); }
    g.strokeStyle = "rgba(110,70,30,0.5)"; g.lineWidth = 2; for (let k = 0; k < 5; k++) { const a = rr("cr", k) * TAU; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90); g.stroke(); }
    g.fillStyle = "#5a3a1c"; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.lineWidth = 10; g.strokeStyle = "#5a3a1c"; g.stroke();
  });
}
function barkMap() {
  return canvasTexture("ryBark", 256, 512, (g) => {
    g.fillStyle = "#5e4630"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 160; i++) { g.fillStyle = rr("bk", i) < 0.5 ? "#3e2e20" : "#7a6248"; g.fillRect(rr("bx", i) * 256, rr("by", i) * 512, 3 + rr("bw", i) * 8, 20 + rr("bh", i) * 70); }
    speck(g, "bks", 256, 512, 400, ["#8a7458", "#2e2218"], 1, 3, 0.5);
  });
}
function thatchMap() {
  return canvasTexture("ryThatch", 512, 512, (g) => {
    g.fillStyle = "#a88a52"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const x = rr("th", i) * 512, y = rr("thy", i) * 512, l = 20 + rr("thl", i) * 50;
      g.strokeStyle = ["#c8aa6a", "#8a6c3a", "#b89858", "#6e5430", "#d8c088"][Math.floor(rr("thc", i) * 5)]!; g.globalAlpha = 0.7; g.lineWidth = 1 + rr("thw", i) * 1.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr("thd", i) - 0.5) * 8, y + l); g.stroke();
    }
    g.globalAlpha = 1;
    for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(60,40,20,0.35)"; g.fillRect(0, y, 512, 4); }
  });
}
function chalkMap() {
  return canvasTexture("ryChalk", 512, 384, (g) => {
    g.fillStyle = "#1e2622"; g.fillRect(0, 0, 512, 384);
    speck(g, "cs", 512, 384, 120, ["rgba(220,220,210,0.12)"], 10, 40, 1);
    g.strokeStyle = "rgba(238,236,226,0.85)"; g.lineWidth = 4; g.lineCap = "round";
    // tally strokes in bundles, crossed, and a ruled grid: marks a carpenter keeps, never digits or words
    for (let row = 0; row < 4; row++) for (let b = 0; b < 3; b++) {
      const x0 = 40 + b * 150, y0 = 50 + row * 82;
      const n = 2 + Math.floor(rr("tl", row * 3 + b) * 3);
      for (let k = 0; k < n; k++) { g.beginPath(); g.moveTo(x0 + k * 18, y0); g.lineTo(x0 + k * 18 + 3, y0 + 50); g.stroke(); }
      if (n === 4) { g.beginPath(); g.moveTo(x0 - 8, y0 + 40); g.lineTo(x0 + 70, y0 + 8); g.stroke(); }
    }
    g.lineWidth = 2; g.strokeStyle = "rgba(238,236,226,0.4)";
    for (let row = 1; row < 4; row++) { g.beginPath(); g.moveTo(20, 34 + row * 82); g.lineTo(492, 30 + row * 82); g.stroke(); }
    g.fillStyle = "rgba(240,240,230,0.25)"; g.fillRect(380, 300, 90, 40);
  });
}
const rep = (t: THREE.Texture, x: number, y: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
const M = {
  wood: () => cached("ryWood", () => finish(new THREE.MeshStandardMaterial({ map: woodMap("ryWoodT", "#d4a96a", "#8a5a2a"), roughness: 0.8 }), "clay")),
  woodOld: () => cached("ryWoodO", () => finish(new THREE.MeshStandardMaterial({ map: woodMap("ryWoodOT", "#8a6a48", "#3e2a18"), roughness: 0.85 }), "clay")),
  plank: () => cached("ryPlank", () => finish(new THREE.MeshStandardMaterial({ map: woodMap("ryPlankT", "#e2bc80", "#9a6a36"), roughness: 0.8 }), "clay")),
  bark: () => cached("ryBarkM", () => new THREE.MeshStandardMaterial({ map: rep(barkMap(), 2, 2), roughness: 0.95 })),
  end: () => cached("ryEndM", () => new THREE.MeshStandardMaterial({ map: endGrain(), roughness: 0.85 })),
  iron: () => cached("ryIron", () => finish(new THREE.MeshStandardMaterial({ color: "#2e2b28", metalness: 0.75, roughness: 0.5 }), "metal")),
  steel: () => cached("rySteel", () => finish(new THREE.MeshStandardMaterial({ color: "#9a9ea2", metalness: 0.9, roughness: 0.3 }), "metal")),
  bamboo: () => cached("ryBamboo", () => new THREE.MeshStandardMaterial({ color: "#c4a468", roughness: 0.6 })),
  rope: () => cached("ryRope", () => new THREE.MeshStandardMaterial({ color: "#5e4426", roughness: 0.95 })),
  thatch: () => cached("ryThatchM", () => new THREE.MeshStandardMaterial({ map: thatchMap(), roughness: 1, side: THREE.DoubleSide })),
  tarp: () => cached("ryTarp", () => finish(new THREE.MeshStandardMaterial({ color: "#2a62a8", roughness: 0.55, side: THREE.DoubleSide }), "plastic")),
  sand: () => cached("rySand", () => new THREE.MeshStandardMaterial({ color: "#cdb088", roughness: 1 })),
  dust: () => cached("ryDust", () => new THREE.MeshStandardMaterial({ color: "#ecd29a", roughness: 1 })),
  chalk: () => cached("ryChalkM", () => new THREE.MeshStandardMaterial({ map: chalkMap(), roughness: 0.9 })),
  inst: () => cached("ryInst", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85 })),
};

// ---------------------------------------------------------------------------------------------------- helpers
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const mtx = (p: V3, r: V3 = [0, 0, 0], s: V3 | number = 1) => {
  _e.set(r[0], r[1], r[2]); _q.setFromEuler(_e); _p.set(p[0], p[1], p[2]);
  if (typeof s === "number") _s.set(s, s, s); else _s.set(s[0], s[1], s[2]);
  return new THREE.Matrix4().compose(_p, _q, _s);
};
/** a unit rod (length 1 along y) from a to b, radius scale r */
const rodM = (a: V3, b: V3, r: number) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(r, len, r));
};
const merge = (gs: THREE.BufferGeometry[]) => mergeBufferGeometries(gs) ?? new THREE.BufferGeometry();
const Inst: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material | THREE.Material[]; xs: THREE.Matrix4[]; cols?: THREE.Color[]; shadow?: boolean }> = ({ g, m, xs, cols, shadow = true }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const cap = Math.max(1, xs.length);
  React.useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    xs.forEach((x, i) => { im.setMatrixAt(i, x); if (cols?.[i]) im.setColorAt(i, cols[i]!); });
    im.count = xs.length;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
  }, [xs, cols]);
  return <instancedMesh key={cap} ref={ref} args={[g, m, cap]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; radius?: number }> = ({ p, s, m, r = [0, 0, 0], radius }) => (
  <mesh position={p} rotation={r} material={m} castShadow receiveShadow><BevelGeometry args={s} radius={radius} /></mesh>
);
const G_BOX = new THREE.BoxGeometry(1, 1, 1);
const G_ROD = new THREE.CylinderGeometry(1, 1, 1, 7);
const G_BEAM = new THREE.BoxGeometry(1, 1, 1);
const G_TIE = new THREE.TorusGeometry(0.42, 0.16, 5, 12).rotateX(Math.PI / 2);
const G_DISC = new THREE.CylinderGeometry(1, 1, 1, 16);
const G_HEAP = new THREE.ConeGeometry(1, 1, 14, 3).translate(0, 0.5, 0);

// ---------------------------------------------------------------------------------------------------- the wheel
/** one spoked wheel, axis along z, radius RY.wheelR: a felloe of curved segments, an iron tyre, sixteen spokes, the hub */
const G_FELLOE = (() => {
  const r = RY.wheelR, sh = new THREE.Shape();
  sh.absarc(0, 0, r - 0.02, 0, TAU, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, r - 0.2, 0, TAU, true); sh.holes.push(hole);
  return new THREE.ExtrudeGeometry(sh, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -0.13);
})();
const G_TYRE = new THREE.CylinderGeometry(RY.wheelR + 0.005, RY.wheelR + 0.005, 0.22, 48, 1, true).rotateX(Math.PI / 2);
const G_HUB = (() => {
  const pts = [[0.01, -0.34], [0.2, -0.34], [0.26, -0.22], [0.3, 0], [0.26, 0.22], [0.2, 0.34], [0.01, 0.34]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 20).rotateX(Math.PI / 2);
})();
const G_SPOKE = new THREE.CylinderGeometry(0.045, 0.06, RY.wheelR - 0.45, 8).translate(0, 0.3 + (RY.wheelR - 0.45) / 2, 0);
const G_JOINT = new THREE.BoxGeometry(0.06, 0.2, 0.3);

// ---------------------------------------------------------------------------------------------------- the yard
/** the yard. `t` seconds; `k` 0..1 how much timber is in the frame (deck planks, uprights; the log pile shrinks) */
export const RathYard: React.FC<{ t: number; k?: number; people?: boolean }> = ({ t, k = 0.55, people = true }) => {
  const kq = Math.round(k * 40) / 40;
  // ---- the frame
  const F = useMemo(() => {
    const wheels: THREE.Matrix4[] = [], spokes: THREE.Matrix4[] = [], beams: THREE.Matrix4[] = [], fresh: THREE.Matrix4[] = [], deck: THREE.Matrix4[] = [], pegs: THREE.Matrix4[] = [], joints: THREE.Matrix4[] = [];
    const R0 = RY.wheelR;
    RY.axleX.forEach((ax, ai) => {
      beams.push(mtx([ax, R0, 0], [0, 0, 0], [0.42, 0.42, 2 * RY.wheelZ[1]! + 0.9]));              // the axle beam
      for (const s of [-1, 1]) {
        beams.push(mtx([ax, R0 + 0.48, s * 3.6], [0, 0, 0], [0.7, 0.55, 0.9]));                      // axle block
        for (const wz of RY.wheelZ) {
          const rot = (ai * 0.37 + wz) % (TAU / 16);
          const m = mtx([ax, R0, s * wz], [0, 0, rot]);
          wheels.push(m);
          for (let j = 0; j < 16; j++) spokes.push(m.clone().multiply(mtx([0, 0, 0], [0, 0, (j / 16) * TAU])));
          for (let j = 0; j < 8; j++) joints.push(m.clone().multiply(mtx([Math.cos((j / 8) * TAU) * (R0 - 0.11), Math.sin((j / 8) * TAU) * (R0 - 0.11), 0], [0, 0, (j / 8) * TAU])));
          pegs.push(mtx([ax, R0, s * (wz + 0.42)], [Math.PI / 2, 0, 0], [0.07, 0.25, 0.07]));        // linchpin
        }
      }
    });
    // longitudinal beams on the blocks, cross beams over them, the deck's joists
    for (const z of [-3.6, -1.8, 0, 1.8, 3.6]) beams.push(mtx([0, R0 + 0.98, z], [0, 0, 0], [2 * RY.frame[0], 0.42, 0.38]));
    for (let i = 0; i < 9; i++) beams.push(mtx([-RY.frame[0] + 0.3 + i * ((2 * RY.frame[0] - 0.6) / 8), R0 + 1.36, 0], [0, 0, 0], [0.32, 0.34, 2 * RY.frame[1] + 0.4]));
    // the deck planks laid from the back so far (k), and the uprights rising inside the scaffold
    const n = 30, laid = Math.round(n * Math.min(1, kq * 1.4));
    for (let i = 0; i < laid; i++) deck.push(mtx([-RY.frame[0] + 0.18 + i * ((2 * RY.frame[0] - 0.36) / (n - 1)), RY.deckY - 0.03, 0], [0, (R(`dk${i}`) - 0.5) * 0.01, 0], [0.33, 0.07, 2 * RY.frame[1] + 0.2 - R(`dl${i}`) * 0.3]));
    const up = Math.max(0, (kq - 0.25) / 0.75);
    const postH = 0.4 + up * 5.2;
    for (const px of [-4.2, -1.4, 1.4, 4.2]) for (const pz of [-3.2, 3.2]) {
      fresh.push(mtx([px, RY.deckY + postH / 2, pz], [0, 0, 0], [0.32, postH, 0.32]));
      if (up > 0.3) fresh.push(rodM([px, RY.deckY + 0.2, pz], [px + 1.3 * Math.sign(-px || 1), RY.deckY + Math.min(postH, 2.4), pz], 1).multiply(mtx([0, 0, 0], [0, 0, 0], [0.14, 1, 0.14])));
    }
    if (up > 0.7) for (const pz of [-3.2, 3.2]) fresh.push(mtx([0, RY.deckY + postH - 0.15, pz], [0, 0, 0], [8.9, 0.3, 0.3]));
    return { wheels, spokes, beams, fresh, deck, pegs, joints };
  }, [kq]);
  // ---- the bamboo scaffold round the frame
  const S = useMemo(() => {
    const poles: THREE.Matrix4[] = [], ties: THREE.Matrix4[] = [];
    const X = 6.3, Z = 6.2, H = 9.2;
    // uprights a little out of line and out of plumb, of uneven heights
    type Up = { x: number; z: number; lx: number; lz: number; face: "x" | "z"; i: number };
    const ups: Up[] = [];
    const add = (x: number, z: number, face: "x" | "z") => { const i = ups.length; ups.push({ x: x + (face === "z" ? (R(`ux${i}`) - 0.5) * 0.5 : (R(`ux${i}`) - 0.5) * 0.15), z: z + (face === "x" ? (R(`uz${i}`) - 0.5) * 0.5 : (R(`uz${i}`) - 0.5) * 0.15), lx: (R(`ul${i}`) - 0.5) * 0.16, lz: (R(`um${i}`) - 0.5) * 0.16, face, i }); };
    for (let x = -X; x <= X + 0.01; x += X / 4) { add(x, -Z, "z"); add(x, Z, "z"); }
    for (let z = -Z + Z / 3; z < Z - 0.01; z += Z / 3) { add(-X, z, "x"); add(X, z, "x"); }
    const at = (u: Up, y: number): V3 => [u.x + u.lx * y, y, u.z + u.lz * y];
    ups.forEach((u) => { if (R(`ugap${u.i}`) < 0.15 && Math.abs(u.x) < X - 0.5) return; poles.push(rodM([u.x, -0.1, u.z], at(u, 6.2 + R(`uh${u.i}`) * 4.2), 0.045 + R(`ur${u.i}`) * 0.02)); });
    // ledgers: lengths of bamboo lashed to the outside of the uprights, overlapping, each level a little uneven
    const lash = (p: V3, i: number) => {
      ties.push(mtx(p, [0, 0, 0], 0.16 + R(`tz${i}`) * 0.03));
      ties.push(mtx([p[0], p[1] + 0.06, p[2]], [0.6, 0.4, 0], 0.15));
      ties.push(mtx([p[0], p[1] - 0.06, p[2]], [-0.6, -0.4, 0], 0.15));
    };
    let li = 0;
    for (let lv = 0, y = 1.7; y < H - 0.4; lv++, y += 2.0 + R(`lv${lv}`) * 0.9) {
      for (const side of ["zn", "zp", "xn", "xp"] as const) {
        const row = ups.filter((u) => (side === "zn" ? u.face === "z" && u.z < 0 : side === "zp" ? u.face === "z" && u.z > 0 : side === "xn" ? u.face === "x" && u.x < 0 : u.face === "x" && u.x > 0));
        if (side === "xn" || side === "xp") row.push(...ups.filter((u) => u.face === "z" && Math.abs(Math.abs(u.x) - X) < 0.3 && Math.sign(u.x) === (side === "xn" ? -1 : 1)));
        row.sort((p, q) => (side[0] === "z" ? p.x - q.x : p.z - q.z));
        if (R(`skip${lv}${side}`) < 0.4) continue;
        const off = side === "zn" ? -0.08 : side === "zp" ? 0.08 : 0, offx = side === "xn" ? -0.08 : side === "xp" ? 0.08 : 0;
        for (let k = 0; k + 1 < row.length; k += 2) {
          const u0 = row[k]!, u1 = row[Math.min(row.length - 1, k + 2)]!;
          const y0 = y + (R(`ly${li}`) - 0.5) * 0.6, y1 = y + (R(`ly2${li}`) - 0.5) * 0.6;
          const p0 = at(u0, y0), p1 = at(u1, y1);
          const ext = side[0] === "z" ? [0.35, 0, 0] : [0, 0, 0.35];
          poles.push(rodM([p0[0] - ext[0]! + offx, p0[1], p0[2] - ext[2]! + off], [p1[0] + ext[0]! + offx, p1[1], p1[2] + ext[2]! + off], 0.038 + R(`lr${li}`) * 0.01));
          for (const u of [u0, row[k + 1]!, u1]) { const q = at(u, y0 + (y1 - y0) * 0.5); lash([q[0] + offx, q[1], q[2] + off], li * 3 + u.i); }
          li++;
        }
      }
    }
    // braces across the long faces, lashed where they cross
    for (const z of [-Z, Z]) for (let x = -X; x < X - 0.01; x += X / 2) {
      const tip = 4.2 + R(`br${x}${z}`) * 3.4, flip = R(`bf${x}${z}`) < 0.5;
      const a: V3 = [flip ? x + X / 2 : x + 0.2, 0.2, z + Math.sign(z) * 0.16], b: V3 = [flip ? x + 0.2 : x + X / 2 - 0.1, tip, z + Math.sign(z) * 0.16];
      poles.push(rodM(a, b, 0.036));
      lash([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], 900 + Math.round(x * 10));
    }
    for (const x of [-X, X]) for (const flip of [0, 1]) {
      const a: V3 = [x + Math.sign(x) * 0.16, 0.2, flip ? -Z : Z * 0.1], b: V3 = [x + Math.sign(x) * 0.16, 3.5 + R(`bx${x}${flip}`) * 3, flip ? -Z * 0.1 : Z];
      poles.push(rodM(a, b, 0.036));
    }
    // walking planks on two levels of the scaffold
    const walk: THREE.Matrix4[] = [];
    for (const z of [-Z, Z]) for (const y of [3.4, 6.95]) for (let k = 0; k < 4; k++) walk.push(mtx([-X + 1.6 + k * 3.1 + (R(`wk${z}${y}${k}`) - 0.5) * 0.3, y + 0.06 + k * 0.01, z - Math.sign(z) * 0.32], [0, (R(`wr${k}${y}`) - 0.5) * 0.05, 0], [3.2, 0.05, 0.42]));
    return { poles, ties, walk };
  }, []);
  // ---- logs and planks
  const L = useMemo(() => {
    const logs: THREE.Matrix4[] = [], ends: THREE.Matrix4[] = [];
    const left = Math.max(3, Math.round(15 * (1 - kq * 0.8)));
    let c = 0;
    for (let row = 0; row < 5 && c < left; row++) for (let i = 0; i < 5 - row && c < left; i++, c++) {
      const r = 0.3 + R(`lr${c}`) * 0.1, len = 5.5 + R(`ll${c}`) * 1.5;
      const z = RY.logs[2] + (i - (4 - row) / 2) * 0.82, y = 0.36 + row * 0.68;
      logs.push(mtx([RY.logs[0] + (R(`lx${c}`) - 0.5) * 0.4, y, z], [0, 0, Math.PI / 2], [r, len, r]));
      for (const e of [-1, 1]) ends.push(mtx([RY.logs[0] + e * len / 2 + (R(`lx${c}`) - 0.5) * 0.4, y, z], [0, 0, -e * Math.PI / 2], [r * 0.97, 0.02, r * 0.97]));
    }
    const planks: THREE.Matrix4[] = [], spacers: THREE.Matrix4[] = [];
    for (let layer = 0; layer < 9; layer++) {
      for (let j = 0; j < 6; j++) planks.push(mtx([RY.planks[0] + (R(`pk${layer}${j}`) - 0.5) * 0.12, 0.25 + layer * 0.12, RY.planks[2] + (j - 2.5) * 0.34], [0, (R(`pr${layer}${j}`) - 0.5) * 0.02, 0], [4.2, 0.07, 0.3]));
      for (const x of [-1.6, 0, 1.6]) spacers.push(mtx([RY.planks[0] + x, 0.2 + layer * 0.12, RY.planks[2]], [0, 0, 0], [0.06, 0.05, 2.1]));
    }
    // an open stack at the front of the yard, crossed layers
    for (let layer = 0; layer < 10; layer++) for (let j = 0; j < 5; j++) {
      const cross = layer % 3 === 2;
      planks.push(mtx([1.6 + (cross ? (j - 2) * 0.8 : (R(`fo${layer}${j}`) - 0.5) * 0.15), 0.06 + layer * 0.12, 8.7 + (cross ? 0 : (j - 2) * 0.34)], [0, cross ? Math.PI / 2 : (R(`fr${layer}${j}`) - 0.5) * 0.03, 0], [cross ? 1.8 : 3.8, 0.08, cross ? 0.12 : 0.3]));
    }
    // a second, loose stack beside the frame, being used
    for (let j = 0; j < 7; j++) planks.push(mtx([-7.6, 0.06 + j * 0.075, -2 + (R(`lp${j}`) - 0.5) * 0.3], [0, 0.1 + (R(`lq${j}`) - 0.5) * 0.25, 0], [3.4, 0.07, 0.32]));
    return { logs, ends, planks, spacers };
  }, [kq]);
  // ---- sawdust and chips
  const D = useMemo(() => {
    const heaps: THREE.Matrix4[] = [], chips: THREE.Matrix4[] = [];
    const spots: V3[] = [[7.4, 0, 7.6], [-6.6, 0, 8.4], [0, 0, 0], [3.5, 0, -6.8], [-3.5, 0, 7], [6.6, 0, -2]];
    spots.forEach((p, i) => { for (let q = 0; q < 4; q++) { const a = R(`hq${i}${q}`) * TAU, d = q ? 0.5 + R(`hd${i}${q}`) * 0.9 : 0; heaps.push(mtx([p[0] + Math.cos(a) * d, 0, p[2] + Math.sin(a) * d], [0, R(`hp${i}${q}`) * TAU, 0], [0.35 + R(`hs${i}${q}`) * 0.4, 0.22 + R(`hh${i}${q}`) * 0.25, 0.35 + R(`hw${i}${q}`) * 0.4])); } });
    for (let i = 0; i < 700; i++) {
      const sp = spots[i % spots.length]!, a = R(`ca${i}`) * TAU, d = Math.pow(R(`cd${i}`), 0.6) * 3.2;
      chips.push(mtx([sp[0] + Math.cos(a) * d, 0.02, sp[2] + Math.sin(a) * d], [(R(`cx${i}`) - 0.5) * 2.4, R(`cr${i}`) * TAU, (R(`cz${i}`) - 0.5) * 2.4], [0.05 + R(`cs${i}`) * 0.1, 0.03 + R(`ct${i}`) * 0.05, 0.018]));
    }
    return { heaps, chips };
  }, []);
  // ---- the people at work
  const adzers: { p: V3; ph: number }[] = [{ p: [-3.8, 0, 8.9], ph: 0 }, { p: [-2.6, 0, 8.9], ph: 1.9 }, { p: [-1.4, 0, 8.9], ph: 3.6 }];
  const sawX = Math.sin(t * 3.4) * 0.32;
  const P = useMemo(() => {
    const crew: Body[] = [];
    const dress = (seed: string, p: V3, yaw: number) => person(seed, p, yaw, { kind: 0, raise: 0, top: random(seed + "v") < 0.5 ? "#f2ede0" : random(seed + "v2") < 0.5 ? "#e08a3a" : "#8aa0b8", low: "#efe6d0", hat: random(seed + "c") < 0.5 ? 1 : 0, hatC: "#f2ede0" });
    adzers.forEach((a, i) => crew.push(dress(`adz${i}`, [a.p[0], 0, a.p[2]], Math.PI / 2)));
    crew.push(dress("saw0", [-6.6, 0, 9.4], -Math.PI / 2), dress("saw1", [-6.6, 0, 7.4], Math.PI / 2));
    crew.push(dress("chis", [3.5, RY.deckY, 3.2], 0));
    crew.push(dress("scaf", [0.5, 3.5, 5.9], Math.PI / 2), dress("carry0", [-9.2, 0, -1.2], 0.2), dress("carry1", [-5.8, 0, -0.6], 0.2));
    crew.push(dress("bench", [-3, 0, -11], -Math.PI / 2 + 0.2), dress("watch", [9.4, 0, -6.6], Math.PI + 0.5));
    return crew;
  }, []);
  const swing = (ph: number) => { const c = (t * 1.3 + ph / TAU) % 1; return c < 0.6 ? c / 0.6 : 1 - Math.pow((c - 0.6) / 0.4, 0.5); };
  const handsOf = (i: number): [V3, V3] | null => {
    if (i < 3) { const a = adzers[i]!, s = swing(a.ph), y = 0.55 + s * 0.9; return [[a.p[0] - 0.05, y, a.p[2] - 0.42 + s * 0.2], [a.p[0] + 0.05, y - 0.05, a.p[2] - 0.38 + s * 0.2]]; }
    if (i === 3) return [[-6.75 + sawX, 0.98, 8.85], [-6.45 + sawX, 0.98, 8.85]];
    if (i === 4) return [[-6.75 + sawX, 0.98, 7.95], [-6.45 + sawX, 0.98, 7.95]];
    if (i === 5) { const h = Math.max(0, Math.sin(t * 5)) * 0.3; return [[3.95, RY.deckY + 1.05, 3.16], [3.92, RY.deckY + 1.3 + h, 3.34]]; }
    if (i === 6) return [[0.15, 5.15, 5.5], [0.85, 5.15, 5.5]];
    if (i === 7 || i === 8) { const x = i === 7 ? -9.2 : -5.8; return [[x - 0.15, 1.75, -1.1], [x + 0.15, 1.75, -1.1]]; }
    if (i === 9) return [[-2.4, 0.95, -11.45], [-2.6, 0.95, -11.0]];
    return null;
  };
  const pose = (_b: Body, i: number) => {
    const h = handsOf(i);
    if (!h) return {};
    const lean = i < 3 ? -0.35 - swing(adzers[i]!.ph) * -0.2 : i === 9 ? -0.25 : i === 5 ? -0.05 : 0;
    return { hL: h[0], hR: h[1], lean, legL: i < 3 ? -0.25 : 0, legR: i < 3 ? 0.2 : 0 };
  };
  return (
    <group>
      {/* the yard's ground: sand with darker trodden patches */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]} material={M.sand()} receiveShadow><planeGeometry args={[34, 34]} /></mesh>
      {/* frame */}
      <Inst g={G_FELLOE} m={M.woodOld()} xs={F.wheels} />
      <Inst g={G_TYRE} m={M.iron()} xs={F.wheels} />
      <Inst g={G_HUB} m={M.woodOld()} xs={F.wheels} />
      <Inst g={G_SPOKE} m={M.wood()} xs={F.spokes} />
      <Inst g={G_JOINT} m={M.iron()} xs={F.joints} shadow={false} />
      <Inst g={G_BEAM} m={M.woodOld()} xs={F.beams} />
      <Inst g={G_ROD} m={M.iron()} xs={F.pegs} />
      <Inst g={G_BEAM} m={M.plank()} xs={F.deck} />
      <Inst g={G_BEAM} m={M.wood()} xs={F.fresh} />
      {/* scaffold */}
      <Inst g={G_ROD} m={M.bamboo()} xs={S.poles} />
      <Inst g={G_TIE} m={M.rope()} xs={S.ties} shadow={false} />
      <Inst g={G_BOX} m={M.woodOld()} xs={S.walk} />
      {/* logs and planks; a tarpaulin roped over the plank stack */}
      <Inst g={G_ROD} m={M.bark()} xs={L.logs} />
      <Inst g={G_DISC} m={M.end()} xs={L.ends} shadow={false} />
      <Inst g={G_BOX} m={M.plank()} xs={L.planks} />
      <Inst g={G_BOX} m={M.woodOld()} xs={L.spacers} />
      <Tarp at={[RY.planks[0], 1.38, RY.planks[2]]} t={t} />
      {/* saw horses with a log on them, and the long saw in it */}
      {[-7.6, -5.6].map((x) => (
        <group key={x} position={[x, 0, 8.4]}>
          {[-1, 1].map((e) => [-1, 1].map((f) => <mesh key={`${e}${f}`} position={[f * 0.14, 0.42, e * 0.3]} rotation-x={e * 0.38} rotation-z={-f * 0.22} material={M.wood()} castShadow><boxGeometry args={[0.12, 0.92, 0.12]} /></mesh>))}
          <Box p={[0, 0.86, 0]} s={[0.24, 0.16, 0.62]} m={M.wood()} radius={0.02} />
          <Box p={[0, 0.4, 0]} s={[0.08, 0.08, 0.6]} m={M.wood()} radius={0.01} />
        </group>
      ))}
      <mesh position={[-6.6, 1.28, 8.4]} rotation-z={Math.PI / 2} material={M.bark()} castShadow><cylinderGeometry args={[0.36, 0.38, 3.6, 18]} /></mesh>
      <group position={[-6.6 + sawX, 1.25, 8.4]} scale={[1.6, 1.6, 1]}>
        <mesh material={M.iron()} castShadow><boxGeometry args={[0.008, 0.26, 1.9]} /></mesh>
        {Array.from({ length: 34 }, (_, j) => <mesh key={`t${j}`} position={[0, -0.135, -0.92 + j * 0.056]} rotation-x={Math.PI / 4} material={M.iron()}><boxGeometry args={[0.008, 0.04, 0.04]} /></mesh>)}
        <mesh position={[0, -0.13, 0]} material={M.iron()}><boxGeometry args={[0.008, 0.03, 1.9]} /></mesh>
        {[-1, 1].map((e) => <mesh key={e} position={[0, 0.02, e * 1.0]} material={M.wood()} castShadow><cylinderGeometry args={[0.035, 0.035, 0.42, 8]} /></mesh>)}
      </group>
      {/* the beam on the ground the adzes are dressing */}
      <Box p={[-2.4, 0.2, 8.0]} s={[3.6, 0.4, 0.42]} m={M.wood()} radius={0.03} />
      {adzers.map((a, i) => { const s = swing(a.ph), y = 0.55 + s * 0.9; return <Adze key={i} at={[a.p[0], y, a.p[2] - 0.38]} a={0.55 - s * 2.5} />; })}
      {/* chisel and mallet at a joint on the frame */}
      <group position={[4.02, RY.deckY + 1.05, 3.18]} rotation-z={-Math.PI / 2 + 0.2} scale={1.8}>
        <mesh material={M.steel()} castShadow><boxGeometry args={[0.04, 0.22, 0.04]} /></mesh>
        <mesh position={[0, 0.2, 0]} material={M.wood()} castShadow><cylinderGeometry args={[0.035, 0.03, 0.2, 8]} /></mesh>
      </group>
      <group position={[3.98, RY.deckY + 1.32 + Math.max(0, Math.sin(t * 5)) * 0.3, 3.4]} rotation-y={Math.PI / 2} scale={1.8}>
        <mesh material={M.woodOld()} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.11, 0.11, 0.3, 12]} /></mesh>
        <mesh position={[0.22, 0, 0]} rotation-z={Math.PI / 2} material={M.wood()} castShadow><cylinderGeometry args={[0.028, 0.028, 0.45, 6]} /></mesh>
      </group>
      {people && <Box p={[0.5, 5.25, 5.5]} s={[3.4, 0.3, 0.3]} m={M.wood()} radius={0.03} />}
      {/* sawdust heaps and chips */}
      <Inst g={G_HEAP} m={M.dust()} xs={D.heaps} shadow={false} />
      <Inst g={G_BOX} m={M.dust()} xs={D.chips} shadow={false} />
      <Shed />
      <ChalkBoard />
      {/* the Grand Road round the yard: its house fronts and poles, and people watching at the yard's rope */}
      <Houses t={t} sides={[-1]} />
      <Poles t={t} />
      {people && <Bodies list={WATCH} t={t} shadow />}
      <Inst g={G_ROD} m={M.bamboo()} xs={CORDON.posts} />
      <mesh geometry={CORDON.rope} material={M.rope()} />
      {people && <Bodies list={P} t={t} pose={pose} />}
      {/* the plank two men carry on their shoulders */}
      {people && <Box p={[-7.5, 1.78, -1.1]} s={[4.2, 0.07, 0.32]} m={M.plank()} r={[0, 0.17, 0]} />}
    </group>
  );
};

/** a rope cordon on bamboo posts round the yard, with onlookers behind it */
const CORDON = (() => {
  const posts: THREE.Matrix4[] = [], segs: THREE.BufferGeometry[] = [];
  const pts: V3[] = [];
  for (let x = -12.5; x <= 12.5; x += 2.5) pts.push([x, 0, 10.8]);
  for (let x = 12.5; x >= -12.5; x -= 2.5) pts.push([x, 0, -14.6]);
  pts.forEach((p) => posts.push(rodM([p[0], 0, p[2]], [p[0], 1.0, p[2]], 0.035)));
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i]!, b = pts[i + 1]!;
    if (a[2] !== b[2]) continue;
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a[0], 0.95, a[2]), new THREE.Vector3((a[0] + b[0]) / 2, 0.8, a[2]), new THREE.Vector3(b[0], 0.95, b[2]));
    segs.push(new THREE.TubeGeometry(c, 8, 0.015, 4, false));
  }
  return { posts, rope: merge(segs) };
})();
const WATCH: Body[] = (() => {
  const out: Body[] = [];
  for (let i = 0; i < 70; i++) {
    const side = i % 3 === 0 ? -1 : 1;
    const x = -12 + R(`wx${i}`) * 24, z = side > 0 ? 11.4 + R(`wz${i}`) * 2.4 : -15.2 + R(`wz${i}`) * 0.0 + 0;
    if (side < 0 && Math.abs(x + 2) < 5) continue;
    out.push(person(`yw${i}`, [x, 0, side > 0 ? z : 11.4 + R(`wq${i}`) * 2.6], -Math.PI / 2 + (R(`wy${i}`) - 0.5) * 1.2, { raise: 0.1, child: R(`wc${i}`) < 0.12 }));
  }
  return out;
})();

/** an adze: a wooden handle with an iron blade across its end, held at `at`, swung by `a` (radians, 0 = blade down) */
const Adze: React.FC<{ at: V3; a: number }> = ({ at, a }) => (
  <group position={at} rotation-x={a} scale={1.9}>
    <mesh position={[0, -0.36, 0.0]} material={M.wood()} castShadow><cylinderGeometry args={[0.03, 0.036, 0.8, 8]} /></mesh>
    <mesh position={[0, -0.8, 0.16]} rotation-x={0.35} material={M.iron()} castShadow><boxGeometry args={[0.26, 0.17, 0.52]} /></mesh>
    <mesh position={[0, -0.9, 0.4]} rotation-x={0.6} material={M.steel()} castShadow><boxGeometry args={[0.28, 0.035, 0.12]} /></mesh>
  </group>
);

/** a blue tarpaulin over a stack, sagging between its edges, its corners roped to pegs */
const Tarp: React.FC<{ at: V3; t: number }> = ({ at, t }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(4.8, 2.9, 24, 14).rotateX(-Math.PI / 2);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), ex = Math.max(0, Math.abs(x) - 2.15), ez = Math.max(0, Math.abs(z) - 1.0);
      p.setY(i, -ez * 2.2 - ex * 2.2 + Math.sin(x * 3.1) * Math.cos(z * 2.3) * 0.03 + (Math.abs(z) < 1 && Math.abs(x) < 2.1 ? 0 : 0));
    }
    g.computeVertexNormals();
    return g;
  }, []);
  void t;
  return (
    <group position={at}>
      <mesh geometry={geo} material={M.tarp()} castShadow receiveShadow />
      {[-1, 1].map((sx) => [-1, 1].map((sz) => (
        <mesh key={`${sx}${sz}`} position={[sx * 2.5, -0.95, sz * 1.65]} rotation-x={sz * 0.4} material={M.rope()}><cylinderGeometry args={[0.012, 0.012, 0.9, 4]} /></mesh>
      )))}
      <mesh position={[0, 0.02, 0]} rotation-z={Math.PI / 2} material={M.rope()}><cylinderGeometry args={[0.012, 0.012, 4.7, 4]} /></mesh>
    </group>
  );
};

/** the thatched work shed: bamboo posts, a ridge and rafters, two thick straw slopes with a ragged fringe, a workbench */
const Shed: React.FC = () => {
  const [sx, , sz] = RY.shed;
  const W = 8, D = 4.6, H = 2.6, rise = 1.5;
  const slope = Math.atan2(rise, D / 2);
  const fringe = useMemo(() => Array.from({ length: 80 }, (_, i) => {
    const e = i % 2 ? 1 : -1, x = -W / 2 - 0.4 + ((i >> 1) / 40) * (W + 0.8);
    return mtx([sx + x, H - 0.1 - R(`fr${i}`) * 0.1, sz + e * (D / 2 + 0.42)], [e * 0.3, 0, (R(`frr${i}`) - 0.5) * 0.3], [0.12 + R(`frw${i}`) * 0.1, 0.25 + R(`frh${i}`) * 0.15, 0.02]);
  }), [sx, sz]);
  return (
    <group>
      {[-1, 0, 1].map((ix) => [-1, 1].map((e) => (
        <mesh key={`${ix}${e}`} position={[sx + ix * (W / 2 - 0.2), H / 2, sz + e * (D / 2 - 0.1)]} material={M.bamboo()} castShadow><cylinderGeometry args={[0.07, 0.08, H, 8]} /></mesh>
      )))}
      {[-1, 0, 1].map((ix) => <mesh key={`c${ix}`} position={[sx + ix * (W / 2 - 0.2), H + rise / 2, sz]} material={M.bamboo()} castShadow><cylinderGeometry args={[0.06, 0.06, rise, 8]} /></mesh>)}
      <mesh position={[sx, H + rise, sz]} rotation-z={Math.PI / 2} material={M.bamboo()} castShadow><cylinderGeometry args={[0.07, 0.07, W + 0.8, 8]} /></mesh>
      {[-1, 1].map((e) => (
        <group key={e}>
          <mesh position={[sx, H + 0.02, sz + e * (D / 2 - 0.1)]} rotation-z={Math.PI / 2} material={M.bamboo()}><cylinderGeometry args={[0.06, 0.06, W + 0.6, 8]} /></mesh>
          <mesh position={[sx, H + rise / 2 + 0.12, sz + e * (D / 4 + 0.1)]} rotation-x={e * slope} material={M.thatch()} castShadow receiveShadow>
            <boxGeometry args={[W + 1.0, 0.24, Math.hypot(D / 2, rise) + 0.8]} />
          </mesh>
        </group>
      ))}
      <mesh position={[sx, H + rise + 0.2, sz]} rotation-z={Math.PI / 2} material={M.thatch()} castShadow><cylinderGeometry args={[0.2, 0.2, W + 1.0, 10]} /></mesh>
      <Inst g={G_BOX} m={M.thatch()} xs={fringe} shadow={false} />
      {/* workbench with a vice block, tools and shavings */}
      <Box p={[sx - 1.2, 0.82, sz + 0.6]} s={[3.2, 0.12, 0.8]} m={M.woodOld()} radius={0.03} />
      {[-1, 1].map((e) => [-1, 1].map((f) => <Box key={`${e}${f}`} p={[sx - 1.2 + e * 1.45, 0.4, sz + 0.6 + f * 0.3]} s={[0.1, 0.8, 0.1]} m={M.woodOld()} />))}
      <Box p={[sx - 2.3, 0.98, sz + 0.6]} s={[0.3, 0.2, 0.35]} m={M.woodOld()} radius={0.03} />
      <Box p={[sx - 0.8, 0.94, sz + 0.5]} s={[1.4, 0.12, 0.16]} m={M.wood()} radius={0.02} />
      <mesh position={[sx + 0.1, 0.9, sz + 0.75]} rotation-y={0.4} material={M.iron()} castShadow><boxGeometry args={[0.3, 0.03, 0.06]} /></mesh>
      <mesh position={[sx - 0.2, 0.9, sz + 0.85]} rotation-z={Math.PI / 2} rotation-y={0.2} material={M.woodOld()} castShadow><cylinderGeometry args={[0.025, 0.025, 0.4, 6]} /></mesh>
      {/* stacked spoke blanks leaning on the back posts */}
      {Array.from({ length: 10 }, (_, i) => <mesh key={`sp${i}`} position={[sx + 1.2 + i * 0.16, 0.7, sz - D / 2 + 0.35]} rotation-x={-0.2} material={M.wood()} castShadow><cylinderGeometry args={[0.05, 0.06, 1.4, 8]} /></mesh>)}
    </group>
  );
};

/** a black chalk board on a timber post: tally strokes and ruled lines (marks, never figures) */
const ChalkBoard: React.FC = () => {
  const [bx, , bz] = RY.board;
  return (
    <group position={[bx, 0, bz]} rotation-y={-0.6}>
      <mesh position={[0, 1.0, 0]} material={M.woodOld()} castShadow><boxGeometry args={[0.14, 2.0, 0.14]} /></mesh>
      <Box p={[0, 1.65, 0.1]} s={[1.3, 0.98, 0.05]} m={M.woodOld()} radius={0.015} />
      <mesh position={[0, 1.65, 0.128]} material={M.chalk()}><planeGeometry args={[1.18, 0.86]} /></mesh>
      <Box p={[0, 1.16, 0.16]} s={[1.0, 0.04, 0.07]} m={M.woodOld()} radius={0.01} />
      <mesh position={[0.25, 1.19, 0.17]} rotation-z={Math.PI / 2} material={cached("ryChalkStick", () => new THREE.MeshStandardMaterial({ color: "#f4f2ea", roughness: 0.9 }))}><cylinderGeometry args={[0.01, 0.01, 0.07, 6]} /></mesh>
    </group>
  );
};

export default {};
