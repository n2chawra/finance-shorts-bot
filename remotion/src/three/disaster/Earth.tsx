// Earth dam (2026-12-02, for v-20261202-42 Teton Dam): an earth-fill embankment across a canyon, built in
// slices along z so its crest can sag and open at a breach, with rip-rap on the upstream face; and a seeded
// canyon terrain (river bed along x, downstream +x, walls past |z| > 6). Illustrations, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { type V3 } from "../core";
import { useDLook } from "./look";

/** earth dam proportions: height, crest and base half-widths, length along z, the breach's z */
export const EARTH_DAM = { DH: 3, CREST: 0.4, BASE: 4, LEN: 14, BREACH_Z: 4.2 } as const;
const { DH, CREST, BASE, LEN, BREACH_Z } = EARTH_DAM;
const sm = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

/** The downstream face at height y: its x. */
export const earthFaceX = (y: number) => CREST + ((DH - y) / DH) * (BASE - CREST);
/** A point on the downstream face at height y and position z. */
export const earthFacePt = (y: number, z: number): V3 => [earthFaceX(y), y, z];
/** the downstream face's angle from vertical */
export const EARTH_FACE_TILT = Math.atan((BASE - CREST) / DH);
const faceX = earthFaceX;

// ---------------------------------------------------------------- the canyon

export function canyonHeight(x: number, z: number): number {
  const a = Math.abs(z);
  const wall = sm((a - 6) / 3) * 5.2 + sm((a - 9) / 6) * 1.5;
  const n = (random(`tc-${Math.round(x * 1.3)}-${Math.round(z * 1.3)}`) - 0.5) * 0.35 * sm((a - 5) / 2);
  return -0.25 + wall + n;
}

export const Canyon: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(90, 50, 180, 100);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const rock = new THREE.Color("#a8875f"), dark = new THREE.Color("#7a5f42"), sage = new THREE.Color("#7f8a5a"), sand = new THREE.Color("#c8ab7d");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const y = canyonHeight(x, z);
      p.setY(i, y);
      const r = random(`tcc-${i}`);
      const c = y > 4.8 ? (r > 0.5 ? sage : sand) : y > 0.6 ? (r > 0.6 ? dark : rock) : sand;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow castShadow>
      <meshStandardMaterial vertexColors roughness={0.95} metalness={0} flatShading />
    </mesh>
  );
};

/** CanyonBrush: sagebrush on the canyon rims: seeded small dark-green clumps. */
export const CanyonBrush: React.FC = () => (
  <group>
    {Array.from({ length: 140 }, (_, i) => {
      const x = -30 + random(`tb-x${i}`) * 60, side = random(`tb-s${i}`) > 0.5 ? 1 : -1, z = side * (9.5 + random(`tb-z${i}`) * 12);
      return (
        <mesh key={i} position={[x, canyonHeight(x, z) + 0.12, z]} scale={[1, 0.7, 1]} castShadow>
          <sphereGeometry args={[0.16 + 0.12 * random(`tb-r${i}`), 7, 5]} />
          <meshStandardMaterial color={random(`tb-c${i}`) > 0.5 ? "#5d6b45" : "#6f7a52"} roughness={1} />
        </mesh>
      );
    })}
  </group>
);

// ---------------------------------------------------------------- the dam

/** One slice of the embankment between z0 and z1, its top lowered by `drop` (0..DH). */
function sliceGeometry(z0: number, z1: number, drop: number, gone: number): THREE.BufferGeometry {
  const h = Math.max(0.02, DH - drop);
  const crest = CREST + (BASE - CREST) * (drop / DH) * (1 - gone);
  const s = new THREE.Shape();
  s.moveTo(-BASE, 0); s.lineTo(BASE, 0); s.lineTo(crest, h); s.lineTo(-crest, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false });
  g.translate(0, 0, z0);
  g.computeVertexNormals();
  return g;
}

/** EarthDam: `breach` 0..1 sags and opens the slices round BREACH_Z (wider as it grows). */
export const EarthDam: React.FC<{ breach?: number; hot?: number }> = ({ breach = 0, hot = 0 }) => {
  const { paint } = useDLook();
  const n = 42, dz = LEN / n;
  const slices = useMemo(() => Array.from({ length: n }, (_, i) => {
    const z0 = -LEN / 2 + i * dz, zc = z0 + dz / 2;
    const w = 0.6 + 2.4 * breach;
    const d = Math.abs(zc - BREACH_Z);
    const drop = breach <= 0 ? 0 : DH * Math.min(1, breach * 1.6) * (d < w ? 1 : Math.exp(-((d - w) ** 2) / 0.6));
    const gone = d < w * 0.8 ? breach : 0;
    return { geo: sliceGeometry(z0, z0 + dz + 0.002, Math.round(drop * 40) / 40, Math.round(gone * 20) / 20), zc };
  }), [breach, dz]);
  const earth = paint("ground", "#b49a72"), rip = paint("concrete", "#8d8a84");
  return (
    <group>
      {slices.map((s, i) => <mesh key={i} geometry={s.geo} material={earth} castShadow receiveShadow />)}
      {/* rip-rap on the upstream face: seeded stones */}
      {Array.from({ length: 160 }, (_, i) => {
        const y = 0.4 + random(`tr-y${i}`) * (DH - 0.6), z = -LEN / 2 + 0.3 + random(`tr-z${i}`) * (LEN - 0.6);
        if (breach > 0 && Math.abs(z - BREACH_Z) < 0.8 + 2.6 * breach) return null;
        return <mesh key={i} position={[-faceX(y) + 0.04, y, z]} material={rip}><dodecahedronGeometry args={[0.08 + 0.05 * random(`tr-r${i}`), 0]} /></mesh>;
      })}
      {/* the crest road and its white edge posts */}
      {breach < 0.05 ? (
        <group>
          <mesh position={[0, DH + 0.01, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[CREST * 1.6, LEN]} /><meshStandardMaterial color="#6d665c" roughness={0.9} /></mesh>
          {Array.from({ length: 20 }, (_, i) => <mesh key={`p${i}`} position={[CREST * 0.9, DH + 0.08, -LEN / 2 + 0.4 + i * 0.7]}><boxGeometry args={[0.04, 0.16, 0.04]} /><meshStandardMaterial color="#f1efe8" /></mesh>)}
        </group>
      ) : null}
      {hot > 0 ? <pointLight position={[faceX(1.3) + 0.6, 1.3, BREACH_Z]} intensity={4 * hot} distance={3} color="#ff8a3c" /> : null}
    </group>
  );
};

