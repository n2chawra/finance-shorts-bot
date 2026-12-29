// Kumbhalgarh's wall (Rajasthan) for one Story, in metres (the item draws it at `KS`): a 10 m wide, 11 m high masonry
// wall with a merloned parapet and round, pot-bellied bastions on its outer side, winding along the crests of dry
// Aravalli hills, and eight Rajput riders abreast on top of it. The wall is laid along a path by arc length `s`:
// `off` metres toward the outer side, `y` metres above the ground under the wall. The first stretch is to scale;
// the bends, the hills and the far run of the wall are drawn freely.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { rockMaterial } from "../../three/daylight/nature";
import { canvasTex, mat, speckle, std } from "./art-20261222-kch";

/** drawing scale: 1 unit = 5 m, so 1.5 km of hills fit under the stage's sky */
export const KS = 0.2;
export const WALL = { H: 11, half: 5, s0: -70, s1: 1560, ds: 2, riders: 22, pitch: 1.03 };

const sst = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---- the path ---------------------------------------------------------------------------------------------
// the wall bends toward its outer side first, so its outer face and bastions turn to a viewer at s = 0
const heading = (s: number) => (s < 30 ? 0 : -(0.1 * sst(30, 300, s) + 0.98 * Math.sin((s - 30) / 100) * (0.62 + 0.38 * sst(200, 700, s))));
const groundOf = (s: number) => {
  const up = Math.max(0, s - 110);
  return 0.105 * up * sst(0, 160, up) + 13 * Math.sin(s / 88 + 1.2) * sst(110, 300, s) + 6 * Math.sin(s / 36) * sst(160, 360, s);
};
type Sample = { s: number; x: number; z: number; g: number; tx: number; tz: number; nx: number; nz: number };
const PATH: Sample[] = (() => {
  // integrate forward from s = 0 and backward to s0, so s = 0 is the origin
  const fwd: Sample[] = [], back: Sample[] = [];
  const put = (s: number, x: number, z: number): Sample => { const th = heading(s), tx = Math.sin(th), tz = -Math.cos(th); return { s, x, z, g: groundOf(s), tx, tz, nx: tz, nz: -tx }; };
  let x = 0, z = 0;
  for (let s = 0; s <= WALL.s1; s += WALL.ds) { fwd.push(put(s, x, z)); const th = heading(s + WALL.ds / 2); x += Math.sin(th) * WALL.ds; z -= Math.cos(th) * WALL.ds; }
  x = 0; z = 0;
  for (let s = -WALL.ds; s >= WALL.s0; s -= WALL.ds) { const th = heading(s + WALL.ds / 2); x -= Math.sin(th) * WALL.ds; z += Math.cos(th) * WALL.ds; back.push(put(s, x, z)); }
  return [...back.reverse(), ...fwd];
})();
const at = (s: number): Sample => PATH[Math.min(PATH.length - 1, Math.max(0, Math.round((s - WALL.s0) / WALL.ds)))]!;
/** a point of the wall: `s` along it, `off` toward the outer side, `y` above its ground (metres) */
export const wallPoint = (s: number, off: number, y: number): V3 => { const p = at(s); return [p.x + p.nx * off, p.g + y, p.z + p.nz * off]; };
export const BASTIONS: number[] = (() => { const out: number[] = []; for (let s = 47; s < WALL.s1 - 20; s += s < 500 ? 47 : 62) out.push(s); return out; })();
const B_OFF = 6.4, B_R = 5.3;
const nearBastion = (s: number, pad: number) => BASTIONS.some((b) => Math.abs(s - b) < pad);

// ---- the hills --------------------------------------------------------------------------------------------
const COARSE = PATH.filter((_, i) => i % 4 === 0);
function nearest(x: number, z: number): { d: number; p: Sample; side: number } {
  let best = 1e12, bi = 0;
  for (let i = 0; i < COARSE.length; i++) { const p = COARSE[i]!, dx = x - p.x, dz = z - p.z, d = dx * dx + dz * dz; if (d < best) { best = d; bi = i; } }
  let p = COARSE[bi]!;
  const i0 = Math.max(0, bi * 4 - 4), i1 = Math.min(PATH.length - 1, bi * 4 + 4);
  for (let i = i0; i <= i1; i++) { const q = PATH[i]!, dx = x - q.x, dz = z - q.z, d = dx * dx + dz * dz; if (d < best) { best = d; p = q; } }
  return { d: Math.sqrt(best), p, side: (x - p.x) * p.nx + (z - p.z) * p.nz >= 0 ? 1 : -1 };
}
const hills = (x: number, z: number) => 42 * Math.sin(x / 205 + 1.3) * Math.cos(z / 250 + 0.4) + 24 * Math.sin(x / 97 + z / 131) + 11 * Math.sin(x / 41 - z / 53 + 2) + 5 * Math.sin(x / 19 + z / 23) + 2.2 * Math.sin(x / 7.3 - z / 9.1);
export function groundAt(x: number, z: number): number {
  const { d, p, side } = nearest(x, z);
  const drop = side > 0 ? 58 * sst(5, 150, d) : 26 * sst(5, 210, d);
  const r = Math.hypot(x, z);
  const far = 330 * sst(380, 1150, r) * (0.66 + 0.34 * Math.sin(x / 240 + 1) * Math.sin(z / 300 + 2)) * sst(140, 520, d);
  // the wall keeps to the crests: near it no hill stands higher than its foot
  const hl = hills(x, z), cap = 6 + 90 * sst(230, 520, d);
  return p.g - drop + Math.min(hl, cap) * sst(10, 150, d) + far;
}

const TERRAIN = { x0: -760, x1: 1180, z0: 190, z1: -1440, cell: 6.5 };
const terrainGeo = () => {
  const nx = Math.round((TERRAIN.x1 - TERRAIN.x0) / TERRAIN.cell), nz = Math.round((TERRAIN.z0 - TERRAIN.z1) / TERRAIN.cell);
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3), idx: number[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = TERRAIN.x0 + (i / nx) * (TERRAIN.x1 - TERRAIN.x0), z = TERRAIN.z0 + (j / nz) * (TERRAIN.z1 - TERRAIN.z0), k = (j * (nx + 1) + i) * 3;
    pos[k] = x; pos[k + 1] = groundAt(x, z); pos[k + 2] = z;
    if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // dry grass, bare ochre soil, grey-brown rock on the steep faces, darker scrub in the folds
  const nrm = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(pos.length);
  const grass = new THREE.Color("#a48d55"), soil = new THREE.Color("#8d6d45"), rock = new THREE.Color("#7a6c5a"), scrub = new THREE.Color("#666c3e"), c = new THREE.Color();
  for (let i = 0; i < pos.length / 3; i++) {
    const x = pos[i * 3]!, z = pos[i * 3 + 2]!;
    const n1 = 0.5 + 0.5 * Math.sin(x / 33 + 1.7 * Math.sin(z / 47)) * Math.cos(z / 29 - 0.8 * Math.sin(x / 61));
    const n2 = 0.5 + 0.5 * Math.sin(x / 13 + z / 17) * Math.sin(x / 9 - z / 21);
    c.copy(grass).lerp(soil, sst(0.3, 0.8, n1)).lerp(scrub, 0.55 * sst(0.5, 0.9, n2)).lerp(rock, sst(0.86, 0.68, nrm.getY(i)));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
};

const Hills: React.FC = () => {
  const geo = useMemo(terrainGeo, []);
  const trees = useMemo(() => {
    // dhok and scrub: clumps of two or three rounded crowns; smoother ones near the viewer
    const r = rng(77), o = new THREE.Object3D(), c = new THREE.Color(), cols = ["#4f6030", "#5b6a35", "#43522b", "#6f7040", "#85794a", "#4c5d33"];
    const near: [THREE.Matrix4, THREE.Color][] = [], far: [THREE.Matrix4, THREE.Color][] = [];
    for (let i = 0; i < 60000; i++) {
      const x = TERRAIN.x0 + r() * (TERRAIN.x1 - TERRAIN.x0), z = TERRAIN.z0 + r() * (TERRAIN.z1 - TERRAIN.z0), size = 1.3 + r() * r() * 2.4;
      const q = nearest(x, z);
      if (q.d < 10 + size || (q.d < 17 && nearBastion(q.p.s, 12))) continue;
      // thicker in the folds, thinner on the crests
      if (r() > 0.45 + 0.55 * sst(0.2, -0.6, hills(x, z) / 60)) continue;
      const list = Math.hypot(x, z) < 260 ? near : far, tone = cols[Math.floor(r() * cols.length)]!, n = 1 + Math.floor(r() * 2.6);
      for (let j = 0; j < n; j++) {
        const s = size * (j ? 0.55 + r() * 0.3 : 1), bx = x + (j ? (r() - 0.5) * size * 1.7 : 0), bz = z + (j ? (r() - 0.5) * size * 1.7 : 0);
        o.position.set(bx, groundAt(bx, bz) + s * 0.6, bz); o.scale.set(s * (0.9 + r() * 0.3), s * (0.72 + r() * 0.3), s * (0.9 + r() * 0.3)); o.rotation.set(0, r() * 6.3, 0); o.updateMatrix();
        list.push([o.matrix.clone(), c.set(tone).multiplyScalar(0.82 + r() * 0.34).clone()]);
      }
    }
    return [near, far].map((list, k) => {
      const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, k ? 1 : 3), new THREE.MeshStandardMaterial({ roughness: 0.95 }), list.length);
      list.forEach(([mx, col], i) => { m.setMatrixAt(i, mx); m.setColorAt(i, col); });
      m.castShadow = true; m.receiveShadow = true; m.instanceMatrix.needsUpdate = true;
      return m;
    });
  }, []);
  return (
    <group>
      <mesh geometry={geo} receiveShadow material={rockMaterial({ tint: "#e9dcc6", scale: 3.2, cracks: 0.3, dust: 0.12, bump: 0.8, vertexColors: true, seed: 4 })} />
      {trees.map((m, i) => <primitive key={i} object={m} />)}
    </group>
  );
};

// ---- the wall ---------------------------------------------------------------------------------------------
/** rubble masonry in courses, tawny with darker stones and rain streaks from the top */
const masonry = (key: string, repeat: [number, number], streaks = true) => mat(`kg-${key}`, () => {
  const W = 1024, Hh = 1024, t = canvasTex(`kg-${key}`, W, Hh, (g) => {
    g.fillStyle = "#b3946a"; g.fillRect(0, 0, W, Hh);
    const r = rng(key.length * 31 + 5), rows = 32, rh = Hh / rows, tones = ["#b5966a", "#ad8f65", "#bb9c70", "#a68860", "#b29368", "#c0a175", "#a08259"];
    for (let j = 0; j < rows; j++) {
      let x = -r() * 40;
      while (x < W) {
        const w = 26 + r() * 46;
        g.fillStyle = tones[Math.floor(r() * tones.length)]!; g.fillRect(x + 1.5, j * rh + 1.5, w - 3, rh - 3);
        x += w;
      }
      g.fillStyle = "rgba(70,52,34,.4)"; g.fillRect(0, j * rh - 1, W, 2);
    }
    speckle(g, `kgs${key}`, W, Hh, 420, ["#7d6549", "#cdb38a", "#8d7458"], 6, 26, 0.16);
    speckle(g, `kgf${key}`, W, Hh, 5000, ["#6e5840", "#d6bd96"], 0.8, 2.4, 0.3);
    if (streaks) {
      for (let i = 0; i < 46; i++) {
        const x = r() * W, w = 8 + r() * 46, len = Hh * (0.12 + r() * 0.4), grd = g.createLinearGradient(0, 0, 0, len);
        grd.addColorStop(0, `rgba(48,38,28,${0.3 + r() * 0.3})`); grd.addColorStop(1, "rgba(48,38,28,0)");
        g.fillStyle = grd; g.fillRect(x, 0, w, len);
      }
      const top = g.createLinearGradient(0, 0, 0, Hh * 0.1); top.addColorStop(0, "rgba(52,42,32,.5)"); top.addColorStop(1, "rgba(52,42,32,0)");
      g.fillStyle = top; g.fillRect(0, 0, W, Hh * 0.1);
    }
  }, repeat);
  t.anisotropy = 16;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide });
});
const paving = () => mat("kg-paving", () => {
  const t = canvasTex("kg-paving", 512, 512, (g) => {
    g.fillStyle = "#bfa87f"; g.fillRect(0, 0, 512, 512);
    const r = rng(9), tones = ["#c1aa81", "#baa37a", "#c5ae86", "#b59e76", "#bea77d"];
    for (let j = 0; j < 8; j++) { let x = -r() * 60; while (x < 512) { const w = 50 + r() * 70; g.fillStyle = tones[Math.floor(r() * tones.length)]!; g.fillRect(x + 1.5, j * 64 + 1.5, w - 3, 61); x += w; } }
    speckle(g, "kgp", 512, 512, 160, ["#8f7b5c", "#d8c49f"], 5, 22, 0.16);
    speckle(g, "kgpf", 512, 512, 2600, ["#7f6c50", "#dccaa6"], 0.8, 2.2, 0.3);
  }, [1, 1]);
  t.anisotropy = 16;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide });
});

type Edge = [number, number];
/** a ribbon between two profile points along the wall; `skip` leaves gaps (the bastions) */
function ribbon(a: Edge, b: Edge, uPer: number, v: [number, number], skip?: (s: number) => boolean): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let run = false, n = 0;
  for (const p of PATH) {
    if (skip?.(p.s)) { run = false; continue; }
    pos.push(p.x + p.nx * a[0], p.g + a[1], p.z + p.nz * a[0], p.x + p.nx * b[0], p.g + b[1], p.z + p.nz * b[0]);
    uv.push(p.s / uPer, v[0], p.s / uPer, v[1]);
    if (run) idx.push(n - 2, n - 1, n, n - 1, n + 1, n);
    run = true; n += 2;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/** one merlon: a slab with a pointed-arch top, standing on y = 0, its face along x */
const merlonGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => {
  if (g) return g;
  const sh = new THREE.Shape(); sh.moveTo(-0.62, 0); sh.lineTo(0.62, 0); sh.lineTo(0.62, 0.8); sh.quadraticCurveTo(0.6, 1.3, 0, 1.6); sh.quadraticCurveTo(-0.6, 1.3, -0.62, 0.8); sh.closePath();
  g = new THREE.ExtrudeGeometry(sh, { depth: 0.66, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -0.33);
  return g;
}; })();

const B_PROFILE: Edge[] = [[7.1, -18], [7.1, -1.5], [7.5, 0.6], [7.85, 2.2], [7.9, 3.4], [7.65, 4.8], [7.15, 6.2], [6.5, 7.5], [5.9, 8.7], [5.52, 9.7], [5.45, 9.95], [5.8, 10.05], [5.86, 10.35], [5.5, 10.5], [B_R + 0.05, 10.6], [B_R + 0.05, WALL.H + 0.02]];
const B_PARAPET: Edge[] = [[B_R + 0.05, WALL.H], [B_R + 0.05, WALL.H + 1.2], [B_R - 0.65, WALL.H + 1.2], [B_R - 0.65, WALL.H]];
const B_ARC = 1.92;

const Wall: React.FC = () => {
  const H = WALL.H, h = WALL.half, gap = (s: number) => nearBastion(s, 4.6);
  const parts = useMemo(() => ({
    outer: ribbon([h + 1.0, -16], [h, H], 15, [1.75, 0]),
    inner: ribbon([-h - 0.5, -16], [-h, H + 0.45], 15, [1.75, 0]),
    walk: ribbon([h - 0.7, H], [-h + 0.6, H], 9, [0, 1]),
    kerbA: ribbon([-h + 0.6, H], [-h + 0.6, H + 0.45], 9, [0, 0.06]),
    kerbB: ribbon([-h + 0.6, H + 0.45], [-h, H + 0.45], 9, [0, 0.08]),
    parOut: ribbon([h, H - 0.02], [h, H + 1.2], 22, [0.07, 0], gap),
    parTop: ribbon([h, H + 1.2], [h - 0.7, H + 1.2], 22, [0, 0.05], gap),
    parIn: ribbon([h - 0.7, H + 1.2], [h - 0.7, H], 22, [0, 0.07], gap),
    body: new THREE.LatheGeometry(B_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 56),
    ring: new THREE.LatheGeometry(B_PARAPET.map(([r, y]) => new THREE.Vector2(r, y)), 40, -B_ARC, 2 * B_ARC),
  }), [H, h]);
  const merlons = useMemo(() => {
    const list: THREE.Matrix4[] = [], o = new THREE.Object3D();
    for (let s = WALL.s0 + 1; s < WALL.s1; s += 1.72) {
      if (nearBastion(s, 5.3)) continue;
      const p = at(s);
      o.position.set(p.x + p.nx * (h - 0.35), p.g + H + 1.2, p.z + p.nz * (h - 0.35)); o.rotation.set(0, Math.atan2(p.nx, p.nz), 0); o.updateMatrix(); list.push(o.matrix.clone());
    }
    for (const b of BASTIONS) {
      const p = at(b), yaw = Math.atan2(p.nx, p.nz), cx = p.x + p.nx * B_OFF, cz = p.z + p.nz * B_OFF, n = 11;
      for (let i = 0; i < n; i++) {
        const a = yaw - B_ARC + 0.1 + ((2 * B_ARC - 0.2) * i) / (n - 1), rr = B_R - 0.3;
        o.position.set(cx + Math.sin(a) * rr, p.g + H + 1.2, cz + Math.cos(a) * rr); o.rotation.set(0, a, 0); o.updateMatrix(); list.push(o.matrix.clone());
      }
    }
    const m = new THREE.InstancedMesh(merlonGeo(), masonry("merlon", [0.4, 0.12], false), list.length);
    list.forEach((mx, i) => m.setMatrixAt(i, mx));
    m.castShadow = true; m.receiveShadow = true; m.instanceMatrix.needsUpdate = true;
    return m;
  }, [H, h]);
  const face = masonry("face", [1, 1]), top = masonry("top", [1, 1], false), drum = masonry("drum", [3, 1.9]);
  return (
    <group>
      <mesh geometry={parts.outer} material={face} castShadow receiveShadow />
      <mesh geometry={parts.inner} material={face} castShadow receiveShadow />
      <mesh geometry={parts.walk} material={paving()} receiveShadow />
      {[parts.kerbA, parts.kerbB, parts.parOut, parts.parTop, parts.parIn].map((g, i) => <mesh key={i} geometry={g} material={top} castShadow receiveShadow />)}
      {BASTIONS.map((b) => {
        const p = at(b);
        return (
          <group key={b} position={[p.x + p.nx * B_OFF, p.g, p.z + p.nz * B_OFF]} rotation-y={Math.atan2(p.nx, p.nz)}>
            <mesh geometry={parts.body} material={drum} castShadow receiveShadow />
            <mesh geometry={parts.ring} material={top} castShadow receiveShadow />
            <mesh position={[0, H + 0.03, 0]} rotation-x={-Math.PI / 2} material={paving()} receiveShadow><circleGeometry args={[B_R + 0.05, 40]} /></mesh>
          </group>
        );
      })}
      <primitive object={merlons} />
    </group>
  );
};

// ---- the riders -------------------------------------------------------------------------------------------
const Limb: React.FC<{ a: V3; b: V3; r0: number; r1: number; m: THREE.Material }> = ({ a, b, r0, r1, m }) => {
  const { mid, q, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    return { mid: A.clone().add(B).multiplyScalar(0.5), len: d.length(), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) };
  }, [a, b]);
  return (
    <group>
      <mesh position={mid} quaternion={q} material={m} castShadow><cylinderGeometry args={[r1, r0, len, 14]} /></mesh>
      <mesh position={a} material={m} castShadow><sphereGeometry args={[r0, 14, 10]} /></mesh>
      <mesh position={b} material={m} castShadow><sphereGeometry args={[r1, 14, 10]} /></mesh>
    </group>
  );
};
type RiderLook = { coat: string; mane: string; turban: string; tunic: string; cloth: string; phase: number; s?: number };
const LOOKS: RiderLook[] = [
  { coat: "#6b3d21", mane: "#1c130d", turban: "#e0452b", tunic: "#f2ead8", cloth: "#1f6f78", phase: 0.3 },
  { coat: "#d9d2c4", mane: "#b9b0a0", turban: "#f0a21f", tunic: "#f4eee0", cloth: "#b3122c", phase: 2.1, s: 1.03 },
  { coat: "#2a211c", mane: "#0f0c0a", turban: "#e9c22a", tunic: "#efe6d2", cloth: "#b3122c", phase: 4.0 },
  { coat: "#8a4a22", mane: "#3a1f10", turban: "#d6336c", tunic: "#f2ead8", cloth: "#22577a", phase: 1.2, s: 0.98 },
  { coat: "#9b958b", mane: "#4d4a45", turban: "#e0452b", tunic: "#f4eee0", cloth: "#7a2d8a", phase: 5.1 },
  { coat: "#5a2f1a", mane: "#1c130d", turban: "#f0a21f", tunic: "#efe6d2", cloth: "#1f6f78", phase: 3.0, s: 1.02 },
  { coat: "#e6dfd2", mane: "#cfc6b6", turban: "#2f9e62", tunic: "#f2ead8", cloth: "#b3122c", phase: 0.9 },
  { coat: "#74401f", mane: "#23150c", turban: "#e9c22a", tunic: "#f4eee0", cloth: "#22577a", phase: 4.6, s: 0.99 },
];
/** a horse walking toward +x with a Rajput rider holding a lance; feet on y = 0 */
const Rider: React.FC<{ look: RiderLook }> = ({ look }) => {
  const coat = std(look.coat, 0.55), dark = std(look.mane, 0.8), hoof = std("#221a14", 0.6), tunic = std(look.tunic, 0.8), turban = std(look.turban, 0.75), cloth = std(look.cloth, 0.8),
    skin = std("#a56b43", 0.7), gold = std("#d9a93a", 0.4, 0.6), wood = std("#5b3a1e", 0.7), steel = std("#c9ccd0", 0.3, 0.9), boot = std("#3a2616", 0.7);
  const leg = (hx: number, hip: number, z: number, ph: number, hind: boolean) => {
    const a = 0.34 * Math.sin(ph), lift = Math.max(0, Math.cos(ph)), b = (hind ? -0.55 : 0.6) * lift, L1 = hind ? 0.52 : 0.5, L2 = hip - L1 - 0.1;
    const knee: V3 = [hx + L1 * Math.sin(a), hip - L1 * Math.cos(a), z], k2 = a - b;
    const foot: V3 = [knee[0] + L2 * Math.sin(k2), Math.max(0.1, knee[1] - L2 * Math.cos(k2)), z];
    return (
      <group key={`${hx}${z}`}>
        <Limb a={[hx, hip + 0.12, z * 0.9]} b={knee} r0={hind ? 0.17 : 0.14} r1={0.08} m={coat} />
        <Limb a={knee} b={foot} r0={0.075} r1={0.058} m={coat} />
        <mesh position={[foot[0] + 0.02, foot[1] - 0.04, z]} material={hoof} castShadow><cylinderGeometry args={[0.072, 0.095, 0.13, 10]} /></mesh>
      </group>
    );
  };
  const p = look.phase;
  return (
    <group scale={look.s ?? 1}>
      {/* the horse */}
      <mesh position={[0, 1.27, 0]} rotation-z={Math.PI / 2} scale={[1, 1, 1.02]} material={coat} castShadow><capsuleGeometry args={[0.33, 0.95, 8, 18]} /></mesh>
      <mesh position={[0.52, 1.3, 0]} scale={[1, 1.1, 1.04]} material={coat} castShadow><sphereGeometry args={[0.36, 18, 14]} /></mesh>
      <mesh position={[-0.5, 1.33, 0]} scale={[1.05, 1, 1.06]} material={coat} castShadow><sphereGeometry args={[0.37, 18, 14]} /></mesh>
      <Limb a={[0.6, 1.4, 0]} b={[1.0, 1.98, 0]} r0={0.29} r1={0.16} m={coat} />
      <Limb a={[0.98, 2.02, 0]} b={[1.46, 1.66, 0]} r0={0.165} r1={0.095} m={coat} />
      {[0.07, -0.07].map((z) => <mesh key={z} position={[0.95, 2.24, z]} rotation-z={0.25} rotation-x={z * 3} material={coat}><coneGeometry args={[0.04, 0.16, 6]} /></mesh>)}
      <mesh position={[0.74, 1.86, 0]} rotation-z={-0.61} material={dark} castShadow><boxGeometry args={[0.1, 0.78, 0.07]} /></mesh>
      <mesh position={[1.12, 2.13, 0]} rotation-z={0.9} material={dark}><boxGeometry args={[0.08, 0.3, 0.07]} /></mesh>
      <Limb a={[-0.84, 1.45, 0]} b={[-1.08, 0.62, 0]} r0={0.075} r1={0.03} m={dark} />
      {leg(0.5, 0.98, 0.2, p, false)}{leg(0.5, 0.98, -0.2, p + Math.PI, false)}
      {leg(-0.55, 1.02, 0.18, p + Math.PI * 0.5, true)}{leg(-0.55, 1.02, -0.18, p + Math.PI * 1.5, true)}
      {/* saddle cloth, girth and breast band */}
      <mesh position={[-0.02, 1.33, 0]} rotation-z={Math.PI / 2} scale={[1, 1, 0.95]} material={cloth} castShadow><cylinderGeometry args={[0.335, 0.335, 0.62, 20, 1, true, Math.PI * 0.1, Math.PI * 0.8]} /></mesh>
      <mesh position={[-0.02, 1.33, 0]} rotation-z={Math.PI / 2} scale={[1, 1, 0.95]} material={gold}><cylinderGeometry args={[0.338, 0.338, 0.05, 20, 1, true, Math.PI * 0.1, Math.PI * 0.8]} /></mesh>
      <mesh position={[0.62, 1.38, 0]} rotation-y={Math.PI / 2} rotation-x={0.3} material={gold}><torusGeometry args={[0.3, 0.03, 6, 20]} /></mesh>
      <mesh position={[1.2, 1.92, 0]} rotation-y={Math.PI / 2} rotation-x={-0.6} material={wood}><torusGeometry args={[0.125, 0.018, 6, 16]} /></mesh>
      {/* the rider */}
      <Limb a={[-0.05, 1.66, 0]} b={[0, 2.2, 0]} r0={0.19} r1={0.2} m={tunic} />
      <mesh position={[-0.03, 1.86, 0]} material={cloth}><cylinderGeometry args={[0.205, 0.2, 0.09, 16]} /></mesh>
      <mesh position={[0.03, 2.47, 0]} material={skin} castShadow><sphereGeometry args={[0.125, 16, 12]} /></mesh>
      <mesh position={[0.02, 2.57, 0]} scale={[1.08, 0.72, 1.12]} material={turban} castShadow><sphereGeometry args={[0.16, 16, 12]} /></mesh>
      <mesh position={[-0.12, 2.5, 0.04]} rotation-z={0.5} material={turban}><boxGeometry args={[0.05, 0.3, 0.1]} /></mesh>
      {[1, -1].map((k) => (
        <group key={k}>
          <Limb a={[-0.02, 1.64, 0.2 * k]} b={[0.3, 1.3, 0.36 * k]} r0={0.11} r1={0.085} m={tunic} />
          <Limb a={[0.3, 1.3, 0.36 * k]} b={[0.22, 0.86, 0.37 * k]} r0={0.075} r1={0.06} m={boot} />
          <Limb a={[0, 2.17, 0.23 * k]} b={[0.16, 1.86, 0.3 * k]} r0={0.07} r1={0.06} m={tunic} />
          <Limb a={[0.16, 1.86, 0.3 * k]} b={k > 0 ? [0.36, 1.84, 0.4] : [0.46, 1.74, -0.08]} r0={0.06} r1={0.05} m={skin} />
        </group>
      ))}
      <Limb a={[0.46, 1.74, -0.08]} b={[1.2, 1.86, 0]} r0={0.012} r1={0.012} m={wood} />
      {/* lance with a pennant */}
      <mesh position={[0.36, 2.55, 0.42]} material={wood} castShadow><cylinderGeometry args={[0.022, 0.022, 3.5, 8]} /></mesh>
      <mesh position={[0.36, 4.42, 0.42]} material={steel}><coneGeometry args={[0.04, 0.28, 8]} /></mesh>
      <mesh position={[0.1, 4.05, 0.42]} material={mat(`pen${look.turban}`, () => new THREE.MeshStandardMaterial({ color: look.turban, roughness: 0.8, side: THREE.DoubleSide }))} castShadow>
        <bufferGeometry onUpdate={(g) => { g.setAttribute("position", new THREE.Float32BufferAttribute([0.26, 0.2, 0, 0.26, -0.2, 0, -0.36, 0, 0.03], 3)); g.computeVertexNormals(); }} />
      </mesh>
      {/* a round shield on the back */}
      <mesh position={[-0.2, 1.98, 0]} rotation-z={Math.PI / 2} material={std("#3b2a1c", 0.5, 0.3)} castShadow><cylinderGeometry args={[0.2, 0.2, 0.05, 18]} /></mesh>
    </group>
  );
};

/** where rider i (0 on the outer side) walks: a point on the walkway */
export const riderAt = (i: number): V3 => wallPoint(WALL.riders + (i % 2 ? 0.25 : -0.2) + (i === 3 ? 0.3 : 0), 3.7 - 0.25 - i * WALL.pitch, WALL.H);
const Riders: React.FC = () => {
  const p = at(WALL.riders), yaw = Math.atan2(p.tz, -p.tx);   // toward the camera: against the path
  return (
    <group>
      {LOOKS.map((look, i) => <group key={i} position={riderAt(i)} rotation-y={yaw}><Rider look={look} /></group>)}
    </group>
  );
};

/** the fort's palace on its hill inside the wall, far off: plain blocks with domes */
const Palace: React.FC<{ at: [number, number] }> = ({ at: [x, z] }) => {
  const y = groundAt(x, z), wall = std("#cdb891", 0.9), dome = std("#d9c8a3", 0.8);
  return (
    <group position={[x, y - 3, z]} rotation-y={0.5}>
      <mesh position={[0, 12, 0]} material={wall} castShadow><boxGeometry args={[46, 24, 26]} /></mesh>
      <mesh position={[-8, 29, 0]} material={wall} castShadow><boxGeometry args={[22, 12, 18]} /></mesh>
      <mesh position={[-8, 37, 0]} material={wall} castShadow><boxGeometry args={[12, 6, 12]} /></mesh>
      {[[-8, 41, 0, 4.5], [14, 25, 6, 3.5], [14, 25, -6, 3.5], [-20, 25, 8, 3]].map(([a, b, c, r], i) => <mesh key={i} position={[a!, b!, c!]} material={dome} castShadow><sphereGeometry args={[r!, 14, 10, 0, 6.3, 0, 1.6]} /></mesh>)}
      <mesh position={[30, 7, 4]} material={wall} castShadow><boxGeometry args={[18, 14, 20]} /></mesh>
    </group>
  );
};

export const Kumbhalgarh: React.FC<{ palace?: [number, number] }> = ({ palace }) => (
  <group scale={KS}>
    <Hills />
    <Wall />
    <Riders />
    {palace ? <Palace at={palace} /> : null}
  </group>
);
