// Two places for one Story, in metres. (1) Umling La: a narrow black tarmac road snaking up bare brown stony slopes with
// thin snow patches, a loaded motorcycle on it and a yellow-topped roadside stone. (2) Everest's base camp in Nepal:
// yellow dome tents on the grey rubble of the Khumbu glacier, ice pinnacles and snowy walls behind, prayer flags.
// The land forms are drawn freely; the sizes of road, bike, stone, tents and people are real.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { BevelGeometry } from "../../three/Bevel";
import { Motorcycle } from "../../three/daylight/bike";
import { rockMaterial } from "../../three/daylight/nature";
import { Human, canvasTex, mat, speckle, std } from "./art-20261222-kch";

const sst = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (i: number, j: number) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x: number, z: number) => {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
};
const fbm = (x: number, z: number, n = 5) => { let s = 0, a = 0.5, f = 1; for (let k = 0; k < n; k++) { s += a * noise(x * f + k * 17.3, z * f - k * 9.1); a *= 0.5; f *= 2.03; } return s / (1 - Math.pow(0.5, n)); };
const ridged = (x: number, z: number, n = 5) => { let s = 0, a = 0.5, f = 1; for (let k = 0; k < n; k++) { s += a * (1 - Math.abs(2 * noise(x * f + k * 11.7, z * f + k * 5.3) - 1)); a *= 0.5; f *= 2.1; } return s / (1 - Math.pow(0.5, n)); };

/** land as a fan of rows from the viewer (finer near, coarser far), coloured per point */
function fan(eye: [number, number], half: number, r0: number, r1: number, rows: number, cols: number, h: (x: number, z: number) => number, paint: (c: THREE.Color, x: number, y: number, z: number, up: number) => void) {
  const pos = new Float32Array((rows + 1) * (cols + 1) * 3), idx: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const r = r0 * Math.pow(r1 / r0, j / rows);
    for (let i = 0; i <= cols; i++) {
      const a = -half + (2 * half * i) / cols, x = eye[0] + r * Math.sin(a), z = eye[1] - r * Math.cos(a), k = (j * (cols + 1) + i) * 3;
      pos[k] = x; pos[k + 1] = h(x, z); pos[k + 2] = z;
      if (i < cols && j < rows) { const p = j * (cols + 1) + i, q = p + cols + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(pos.length), c = new THREE.Color();
  for (let i = 0; i < pos.length / 3; i++) { paint(c, pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!, n.getY(i)); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}

/** loose angular stones, instanced */
function stones(seed: number, list: { p: V3; s: number; c: string }[]) {
  const r = rng(seed), g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 0.72 + 0.5 * hash(Math.round(v.x * 50) + 300, Math.round(v.y * 50) * 7 + Math.round(v.z * 50) * 131);
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  g.computeVertexNormals();
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.95 }), list.length), o = new THREE.Object3D(), c = new THREE.Color();
  list.forEach((q, i) => {
    o.position.set(q.p[0], q.p[1] + q.s * 0.2, q.p[2]); o.scale.set(q.s * (0.8 + r() * 0.6), q.s * (0.5 + r() * 0.4), q.s * (0.8 + r() * 0.5)); o.rotation.set(r() * 0.5, r() * 6.3, r() * 0.5); o.updateMatrix();
    m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(q.c).multiplyScalar(0.8 + r() * 0.35));
  });
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ---- 1. the road ------------------------------------------------------------------------------------------
export const ROAD_W = 6;
/** the road's middle at depth z (toward the viewer is +z): swings that widen as it climbs */
export const roadX = (z: number) => { const d = 8 - z; return -2.4 + 1.6 * Math.sin(d / 11) * sst(0, 12, d) + (4 + 0.3 * d) * Math.sin(d / 15.5 - 0.7) * sst(14, 44, d) * (1 - 0.35 * sst(120, 200, d)); };
export const roadY = (z: number) => { const d = Math.max(0, 8 - z); const k = Math.min(d, 115); return 0.03 * k + 0.0021 * k * k + 0.09 * (d - k); };
const slope = (z: number) => (roadX(z + 0.2) - roadX(z - 0.2)) / 0.4;
const bare = (x: number, z: number) => {
  const d = Math.max(0, 8 - z), side = Math.abs(x - 0.02 * d);
  return roadY(z) + 7 * (fbm(x / 34 + 3, z / 34, 4) - 0.5) * sst(10, 60, d) + 1.1 * (fbm(x / 6, z / 6, 4) - 0.5) + 0.0035 * Math.pow(Math.max(0, side - 0.42 * d - 4), 1.7)
    + 150 * sst(125, 262, d) * (ridged(x / 95 + 1.4, z / 95 + 0.6, 6) - 0.42);
};
export const landY = (x: number, z: number) => {
  const s = slope(z), off = Math.abs(x - roadX(z)) / Math.sqrt(1 + s * s), k = sst(ROAD_W / 2 + 0.5, ROAD_W / 2 + 7, off);
  const y = roadY(z) - 0.1 - 0.12 * sst(ROAD_W / 2, ROAD_W / 2 + 1, off);
  return y + (bare(x, z) - y) * k;
};
const RoadStrip: React.FC = () => {
  const { tar, lines } = useMemo(() => {
    const strip = (a: number, b: number, lift: number) => {
      const pos: number[] = [], uv: number[] = [], idx: number[] = []; let len = 0, n = 0;
      for (let z = 9.6; z > -74; z -= 0.4) {
        const s = slope(z), q = Math.sqrt(1 + s * s), nx = 1 / q, nz = -s / q, x = roadX(z), y = roadY(z) + lift; len += 0.4 * q;
        for (const o of [a, b]) { pos.push(x + nx * o, y, z + nz * o); uv.push((o + 3) / 6, len / 6); }
        if (n) idx.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2;
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    return { tar: strip(-ROAD_W / 2, ROAD_W / 2, 0), lines: [strip(-2.78, -2.66, 0.015), strip(2.66, 2.78, 0.015)] };
  }, []);
  const m = mat("um-tar", () => {
    const map = canvasTex("um-tar", 1024, 1024, (g) => {
      g.fillStyle = "#35363a"; g.fillRect(0, 0, 1024, 1024);
      speckle(g, "umt", 1024, 1024, 9000, ["#1f2023", "#54555a", "#44454a", "#6a6966"], 1, 3, 0.6);
      speckle(g, "umd", 1024, 1024, 60, ["#6d5f4c", "#26272a"], 20, 90, 0.12);
      for (const [a, b] of [[0, 90], [1024, 934]] as const) { const e = g.createLinearGradient(a, 0, b, 0); e.addColorStop(0, "rgba(150,122,88,.75)"); e.addColorStop(1, "rgba(150,122,88,0)"); g.fillStyle = e; g.fillRect(Math.min(a, b), 0, 90, 1024); }
    });
    return new THREE.MeshStandardMaterial({ map, roughness: 0.88, side: THREE.DoubleSide });
  });
  return <group><mesh geometry={tar} material={m} receiveShadow />{lines.map((g, i) => <mesh key={i} geometry={g} receiveShadow material={mat("um-line", () => new THREE.MeshStandardMaterial({ color: "#e9e6dc", roughness: 0.8, side: THREE.DoubleSide }))} />)}</group>;
};

/** the roadside stone: white body, round yellow head, on a small plinth; its words are laid over it by the item */
export const STONE = { w: 1.95, h: 1.12, d: 0.34 };
export const Stone: React.FC<{ at: V3; yaw: number }> = ({ at, yaw }) => {
  const head = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-STONE.w / 2, 0); s.lineTo(STONE.w / 2, 0); s.absellipse(0, 0, STONE.w / 2, 0.62, 0, Math.PI, false); const g = new THREE.ExtrudeGeometry(s, { depth: STONE.d - 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 40 }); g.translate(0, 0, -STONE.d / 2 + 0.02); return g; }, []);
  const paint = (key: string, c: string, spots: string[]) => mat(`um-${key}`, () => new THREE.MeshStandardMaterial({ roughness: 0.75, map: canvasTex(`um-${key}`, 512, 512, (g) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); speckle(g, key, 512, 512, 500, spots, 1, 5, 0.3); speckle(g, `${key}b`, 512, 512, 30, spots, 16, 60, 0.12); }) }));
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow material={std("#9b9184", 0.95)}><BevelGeometry args={[STONE.w + 0.3, 0.28, STONE.d + 0.3]} /></mesh>
      <mesh position={[0, 0.14 + STONE.h / 2, 0]} castShadow receiveShadow material={paint("white", "#f3efe4", ["#cfc6b4", "#b8a98f"])}><BevelGeometry args={[STONE.w, STONE.h, STONE.d]} /></mesh>
      <mesh position={[0, 0.14 + STONE.h, 0]} geometry={head} castShadow receiveShadow material={std("#f5b90a", 0.7)} />
    </group>
  );
};

const Loaded: React.FC<{ at: V3; yaw: number; pitch: number }> = ({ at, yaw, pitch }) => (
  <group position={at} rotation-y={yaw}><group rotation-z={pitch}>
    <Motorcycle at={[0, 0, 0]} f={0} roll={0.4} rider />
    {/* touring load: side bags, a rolled mat and a jacket's sleeves and gloves over the kit rider's arms */}
    {[-1, 1].map((s) => <mesh key={s} position={[-0.5, 0.62, s * 0.24]} castShadow material={std("#d9601e", 0.85)}><BevelGeometry args={[0.42, 0.34, 0.18]} /></mesh>)}
    <mesh position={[-0.55, 1.0, 0]} rotation-x={Math.PI / 2} castShadow material={std("#3f4a3a", 0.9)}><capsuleGeometry args={[0.12, 0.46, 6, 16]} /></mesh>
    <mesh position={[-0.19, 1.2, 0]} rotation-z={-0.25} castShadow material={std("#c8281e", 0.8)}><capsuleGeometry args={[0.19, 0.36, 8, 20]} /></mesh>
    {[-1, 1].map((s) => { const a = new THREE.Vector3(-0.12, 1.36, s * 0.17), b = new THREE.Vector3(0.18, 1.18, s * 0.25), c = new THREE.Vector3(0.44, 1.11, s * 0.3); return [[a, b], [b, c]].map(([p, q], i) => {
      const d = q!.clone().sub(p!), quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      return <mesh key={`${s}${i}`} position={p!.clone().add(q!).multiplyScalar(0.5)} quaternion={quat} castShadow material={std("#c8281e", 0.8)}><capsuleGeometry args={[0.06, d.length(), 6, 12]} /></mesh>;
    }); })}
  </group></group>
);

export const BIKE_Z = -3.6;
export const RoadScene: React.FC<{ eye: [number, number]; stone: V3; stoneYaw: number }> = ({ eye, stone, stoneYaw }) => {
  const land = useMemo(() => {
    const soil = new THREE.Color("#8f7459"), dark = new THREE.Color("#65513f"), pale = new THREE.Color("#a68f74"), red = new THREE.Color("#7d5a48"), snow = new THREE.Color("#fbfdff");
    return fan(eye, 0.95, 1.6, 285, 620, 620, landY, (c, x, y, z, up) => {
      const d = 8 - z, s = slope(z), off = Math.abs(x - roadX(z)) / Math.sqrt(1 + s * s);
      c.copy(soil).lerp(pale, sst(0.45, 0.7, fbm(x / 14, z / 14, 4))).lerp(dark, 0.7 * sst(0.5, 0.72, fbm(x / 23 + 9, z / 23 + 4, 5))).lerp(red, 0.5 * sst(0.5, 0.75, fbm(x / 60 + 2, z / 60, 3)));
      c.lerp(dark, 0.5 * sst(0.93, 0.78, up));
      // wind-packed snow in the hollows, more of it high up
      const n = fbm(x / 13 + 31, z / 7 + 12, 5) + 0.07 * sst(60, 200, d) + 0.05 * sst(60, 110, y), t = 0.635;
      c.lerp(snow, sst(t, t + 0.018, n) * sst(ROAD_W / 2 + 0.8, ROAD_W / 2 + 2, off));
    });
  }, [eye]);
  const rocks = useMemo(() => {
    const r = rng(5), out: { p: V3; s: number; c: string }[] = [], cols = ["#8a7258", "#6f5b48", "#a08a6c", "#5f5449"];
    for (let i = 0; i < 5200; i++) {
      const d = 2.2 * Math.pow(60, r()), a = (r() - 0.5) * 1.6, x = eye[0] + d * Math.sin(a), z = eye[1] - d * Math.cos(a), s = slope(z), off = Math.abs(x - roadX(z)) / Math.sqrt(1 + s * s);
      if (off < ROAD_W / 2 + 0.35 || Math.hypot(x - stone[0], z - stone[2]) < 1.7) continue;
      out.push({ p: [x, landY(x, z), z], s: 0.03 + 0.24 * Math.pow(r(), 5) + 0.0025 * d, c: cols[Math.floor(r() * 4)]! });
    }
    return stones(6, out);
  }, [eye, stone]);
  const bz = BIKE_Z, bx = roadX(bz) - 0.9;
  return (
    <group>
      <mesh geometry={land} receiveShadow material={rockMaterial({ tint: "#ffffff", scale: 3, cracks: 0.05, dust: 0, bump: 0.7, vertexColors: true, seed: 8 })} />
      <primitive object={rocks} />
      <RoadStrip />
      <Stone at={stone} yaw={stoneYaw} />
      <Loaded at={[bx, roadY(bz) + 0.01, bz]} yaw={Math.PI / 2 + Math.atan(slope(bz)) + 0.12} pitch={0.05} />
    </group>
  );
};

// ---- 2. the base camp -------------------------------------------------------------------------------------
export const campY = (x: number, z: number) => {
  const d = Math.max(0, 6 - z), side = Math.abs(x + 4);
  return 0.045 * d + 2.6 * (fbm(x / 9 + 5, z / 9 + 2, 5) - 0.5) + 1.5 * (fbm(x / 26, z / 26, 3) - 0.5) + 92 * sst(66, 235, d) * (0.22 + 0.85 * ridged(x / 80 + 2.1, z / 80 + 0.4, 8)) * (0.55 + 0.45 * sst(8, 95, side));
};
const Tent: React.FC<{ at: V3; yaw: number; s: number; tone: string }> = ({ at, yaw, s, tone }) => {
  const arc = (key: string, a: number) => <mesh key={key} rotation-y={a} castShadow material={std("#c77f08", 0.6)}><torusGeometry args={[1.005, 0.016, 6, 40, Math.PI]} /></mesh>;
  return (
    <group position={at} rotation-y={yaw} scale={[s * 1.3, s * 1.18, s * 1.3]}>
      <mesh castShadow receiveShadow material={std(tone, 0.62)}><sphereGeometry args={[1, 10, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {[0.4, 1.2, 1.95, 2.75].map((a) => arc(`${a}`, a))}
      {/* the porch and its dark open door, toward +z */}
      <group position={[0, 0, 0.62]} scale={[0.62, 0.74, 0.66]}>
        <mesh castShadow material={std(tone, 0.62)}><sphereGeometry args={[1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh material={std("#33291c", 0.95)}><sphereGeometry args={[1.014, 16, 12, Math.PI / 2 - 0.5, 1.0, 0.7, Math.PI / 2 - 0.7]} /></mesh>
      </group>
      <mesh position={[0, 0.03, 0]} material={std("#6d6a66", 0.9)}><cylinderGeometry args={[1.05, 1.08, 0.1, 24]} /></mesh>
    </group>
  );
};
const FLAGS = ["#2c62b8", "#f4f3ee", "#c8322b", "#2f8a4c", "#f0bd22"];
const FlagLine: React.FC<{ a: V3; b: V3; sag: number; n: number }> = ({ a, b, sag, n }) => {
  const p = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  const cord = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => new THREE.Vector3(...p(i / 20)))), 60, 0.012, 5), [a, b, sag]);
  const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  return <group><mesh geometry={cord} material={std("#4b463e")} />{Array.from({ length: n }, (_, i) => { const q = p((i + 0.5) / n); return <mesh key={i} position={[q[0], q[1] - 0.17, q[2]]} rotation={[0.25 * Math.sin(i * 1.7), yaw, 0.08 * Math.sin(i * 2.3)]} castShadow material={mat(`fl${i % 5}`, () => new THREE.MeshStandardMaterial({ color: FLAGS[i % 5]!, side: THREE.DoubleSide, roughness: 0.9 }))}><planeGeometry args={[0.3, 0.32]} /></mesh>; })}</group>;
};
/** the flag mast's foot */
const MAST: [number, number] = [5.4, -9];

export const CampScene: React.FC<{ eye: [number, number] }> = ({ eye }) => {
  const land = useMemo(() => {
    const grey = new THREE.Color("#8f8c87"), dark = new THREE.Color("#5e5a56"), tan = new THREE.Color("#a59a8a"), snow = new THREE.Color("#fafdff"), rock = new THREE.Color("#544c47");
    return fan(eye, 0.75, 2, 285, 860, 720, campY, (c, x, y, z, up) => {
      const d = 6 - z, hi = sst(55, 80, d);
      c.copy(grey).lerp(tan, sst(0.45, 0.7, fbm(x / 5, z / 5, 4))).lerp(dark, 0.6 * sst(0.5, 0.7, fbm(x / 3 + 8, z / 3, 4)));
      const f = sst(0.6, 0.63, fbm(x / 6 + 40, z / 5, 5)) * (1 - hi);
      c.lerp(snow, 0.9 * f);
      if (hi > 0) c.lerp(rock, hi).lerp(dark, hi * 0.6 * noise(x / 3, y / 2.2)).lerp(snow, hi * sst(0.735, 0.775, up + 0.34 * (fbm(x / 4, y / 13 + z / 13, 5) - 0.5) + 0.12 * (fbm(x / 26 + 7, z / 26, 3) - 0.5)));
    });
  }, [eye]);
  const tents = useMemo(() => {
    const r = rng(21), out: { p: [number, number]; s: number; yaw: number; tone: string }[] = [
      { p: [-3.1, -4.6], s: 1.0, yaw: 0.35, tone: "#f5a800" }, { p: [1.6, -6.4], s: 1.0, yaw: -0.3, tone: "#f8b106" }];
    for (let i = 0; i < 3000 && out.length < 62; i++) {
      const d = 13 + 45 * Math.pow(r(), 0.8), x = (r() - 0.5) * d * 1.05, z = 6 - d;
      if (out.some((t) => Math.hypot(t.p[0] - x, t.p[1] - z) < 3.3) || Math.hypot(x - MAST[0], z - MAST[1]) < 2.5) continue;
      out.push({ p: [x, z], s: 0.85 + r() * 0.3, yaw: (r() - 0.5) * 1.6, tone: ["#f5a800", "#f8b106", "#ef9f00", "#fab915"][Math.floor(r() * 4)]! });
    }
    return out;
  }, []);
  const rocks = useMemo(() => {
    const r = rng(15), out: { p: V3; s: number; c: string }[] = [], cols = ["#8b8781", "#6d6965", "#a7a098", "#59554f"];
    for (let i = 0; i < 9000; i++) {
      const d = 2.4 * Math.pow(26, r()), a = (r() - 0.5) * 1.6, x = eye[0] + d * Math.sin(a), z = eye[1] - d * Math.cos(a);
      if (tents.some((t) => Math.hypot(t.p[0] - x, t.p[1] - z) < 1.6)) continue;
      out.push({ p: [x, campY(x, z), z], s: 0.05 + 0.3 * Math.pow(r(), 4) + 0.003 * d, c: cols[Math.floor(r() * 4)]! });
    }
    return stones(16, out);
  }, [eye, tents]);
  const ice = useMemo(() => {
    // the glacier's white ice pinnacles between the camp and the walls
    const r = rng(33), o = new THREE.Object3D(), g = new THREE.CylinderGeometry(0.16, 1, 2, 6, 1), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: "#dcecf6", roughness: 0.45, flatShading: true }), 620);
    for (let i = 0; i < 620; i++) { const z = -56 - r() * 26, x = (r() - 0.5) * 110, s = 0.7 + r() * r() * 2.3; o.position.set(x, campY(x, z) + s * 0.5, z); o.scale.set(s * 0.9, s * (0.8 + r() * 0.6), s * 0.8); o.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.35); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }, []);
  const top: V3 = [MAST[0], campY(...MAST) + 4.6, MAST[1]], g = (x: number, z: number, y = 0.4): V3 => [x, campY(x, z) + y, z];
  return (
    <group>
      <mesh geometry={land} receiveShadow material={rockMaterial({ tint: "#ffffff", scale: 2.4, cracks: 0.1, dust: 0, bump: 0.45, vertexColors: true, seed: 3 })} />
      <primitive object={rocks} /><primitive object={ice} />
      {tents.map((t, i) => <Tent key={i} at={[t.p[0], campY(...t.p) - 0.12, t.p[1]]} yaw={t.yaw} s={t.s} tone={t.tone} />)}
      <mesh position={[top[0], top[1] - 2.3, top[2]]} castShadow material={std("#6b5136")}><cylinderGeometry args={[0.04, 0.06, 4.8, 10]} /></mesh>
      <FlagLine a={top} b={g(-9, -17, 1)} sag={0.9} n={34} /><FlagLine a={top} b={g(14, -20, 1)} sag={0.7} n={22} /><FlagLine a={top} b={g(9.5, -2.5)} sag={0.4} n={14} />
      <Human at={g(-0.9, -4.2, 0)} yaw={-0.7} shirt="#c8281e" pants="#22262e" cap="#22406b" />
      <Human at={g(0.1, -8.6, 0)} yaw={2.6} shirt="#1f5fae" pants="#2b2b30" cap="#d9601e" stride={0.5} />
    </group>
  );
};
