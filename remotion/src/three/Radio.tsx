// Early radio (2026-12-03, for v-20261203-22): a globe with real coastlines with an Atlantic between two shores, a glowing signal
// arc that draws over the curve, a kite on a long wire, a ring of masts with a fan of wires, a spark gap, an old
// telephone earpiece and a wooden hut. Illustrations, not to scale. Pure functions of their props (no clocks or
// randomness; seeded `rnd` from core only).
import React, { useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { glow, mat } from "./Proc";
import { canvasTexture } from "./textures";
import { countries } from "../flat/map";
import type { V3 } from "./core";

type Group = ThreeElements["group"];

/** A point on a sphere of radius r from latitude/longitude in degrees (lon 0 faces +z, east toward +x). */
export function onSphere(r: number, lat: number, lon: number): V3 {
  const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180;
  return [r * Math.cos(a) * Math.sin(b), r * Math.sin(a), r * Math.cos(a) * Math.cos(b)];
}

function worldMap(): THREE.Texture {
  return canvasTexture("radio-world", 2048, 1024, (g) => {
    g.fillStyle = "#0d3a5c";
    g.fillRect(0, 0, 2048, 1024);
    g.fillStyle = "#4a7a52";
    g.strokeStyle = "#8fbf8a";
    g.lineWidth = 2;
    const X = (lon: number) => ((lon + 180) / 360) * 2048;
    const Y = (lat: number) => ((90 - lat) / 180) * 1024;
    for (const c of countries("110m")) {
      const geom = c.geometry;
      const polys: number[][][][] = geom.type === "Polygon" ? [geom.coordinates as number[][][]] : geom.type === "MultiPolygon" ? (geom.coordinates as number[][][][]) : [];
      for (const poly of polys) {
        g.beginPath();
        for (const ring of poly) {
          ring.forEach((pt, i) => { const x = X(pt[0]!), y = Y(pt[1]!); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
          g.closePath();
        }
        g.fill("evenodd");
        g.stroke();
      }
    }
  });
}

/** A globe with the real coastlines (the map kit's Natural Earth outlines), lon 0 toward +z, east toward +x;
 * a faint atmosphere rim. `r` its radius. */
export const Globe: React.FC<Group & { r?: number; lit?: number }> = ({ r = 3, lit = 0, ...g }) => {
  const tex = useMemo(() => worldMap(), []);
  return (
    <group {...g}>
      <mesh rotation-y={-Math.PI / 2}>
        <sphereGeometry args={[r, 96, 64]} />
        <meshStandardMaterial map={tex} roughness={0.85} metalness={0} />
      </mesh>
      <mesh scale={1.04}>
        <sphereGeometry args={[r, 64, 48]} />
        <meshBasicMaterial color="#3fa9ff" transparent opacity={0.06 + 0.06 * lit} side={1} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** A glowing arc from a to b (points on a sphere of radius r centred at the origin), lifted `lift` above it at the
 * middle; `u` 0..1 draws it on, with a bright head. `straight` instead draws a line leaving a along the tangent. */
export const SignalArc: React.FC<{ a: V3; b: V3; r: number; lift?: number; u: number; color?: string; width?: number }> = ({ a, b, r, lift = 0.15, u, color = "#ffb340", width = 0.035 }) => {
  const pts = useMemo(() => {
    const va = new THREE.Vector3(...a).normalize(), vb = new THREE.Vector3(...b).normalize();
    const out: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
      const t = i / 64;
      const v = va.clone().lerp(vb, t).normalize();
      out.push(v.multiplyScalar(r * (1 + lift * Math.sin(Math.PI * t))));
    }
    return out;
  }, [a[0], a[1], a[2], b[0], b[1], b[2], r, lift]);
  const k = Math.max(0, Math.min(1, u));
  const n = Math.max(2, Math.round(k * 64) + 1);
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, n)), Math.max(4, n * 2), width, 8, false), [pts, n, width]);
  if (k <= 0) return null;
  const head = pts[n - 1]!;
  return (
    <group>
      <mesh geometry={geo} material={glow(color, 0.9)} />
      <mesh position={head} material={glow("#ffffff", 1)}><sphereGeometry args={[width * 3, 12, 10]} /></mesh>
    </group>
  );
};

/** A diamond kite on a cross of sticks with a tail; `tug` 0..1 tilts it in the wind; `t` (frames) drives the flutter. */
export const Kite: React.FC<Group & { t: number; tug?: number; size?: number; color?: string }> = ({ t, tug = 0.5, size = 1, color = "#d8c9a6", ...g }) => {
  const sway = 0.12 * Math.sin(t / 7) + 0.05 * Math.sin(t / 3.1);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.7); s.lineTo(0.45, 0.15); s.lineTo(0, -0.75); s.lineTo(-0.45, 0.15); s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  return (
    <group {...g} scale={size}>
      <group rotation={[-0.5 - 0.3 * tug, 0, sway]}>
        <mesh geometry={shape} material={mat("clay", color, { side: THREE.DoubleSide })} />
        <mesh position={[0, -0.02, 0.01]} material={mat("clay", "#5a3a20")}><boxGeometry args={[0.03, 1.45, 0.03]} /></mesh>
        <mesh position={[0, 0.15, 0.01]} material={mat("clay", "#5a3a20")}><boxGeometry args={[0.9, 0.03, 0.03]} /></mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[0.06 * Math.sin(t / 4 + i), -0.85 - i * 0.16, 0]} rotation-z={0.4 * Math.sin(t / 5 + i)} material={mat("clay", i % 2 ? "#b8322a" : "#eef1f8")}>
            <boxGeometry args={[0.1, 0.04, 0.01]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** A wire from `a` to `b` sagging by `sag`; `pulse` 0..1 runs a bright bead along it from a to b (−1 = none). */
export const SagWire: React.FC<{ a: V3; b: V3; sag?: number; pulse?: number; lit?: number; r?: number }> = ({ a, b, sag = 0.3, pulse = -1, lit = 0, r = 0.012 }) => {
  const curve = useMemo(() => {
    const m = new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2);
    return new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), m, new THREE.Vector3(...b));
  }, [a[0], a[1], a[2], b[0], b[1], b[2], sag]);
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 40, r, 6, false), [curve, r]);
  const p = pulse >= 0 && pulse <= 1 ? curve.getPoint(pulse) : null;
  return (
    <group>
      <mesh geometry={geo} material={lit > 0.02 ? glow("#ffb340", Math.min(1, 0.35 + lit)) : mat("brushed", "#9aa3b2")} />
      {p && <mesh position={p} material={glow("#ffffff", 1)}><sphereGeometry args={[r * 5, 10, 8]} /></mesh>}
    </group>
  );
};

/** A ring of `n` timber masts of height `h` round a radius `R`, with a fan of `wires` hanging from the ring's top
 * rope down to a point above the centre (the station). `lit` glows the wires; `wave` 0..1 sends a pulse out. */
export const MastRing: React.FC<Group & { n?: number; h?: number; R?: number; wires?: number; lit?: number }> = ({ n = 20, h = 4, R = 3, wires = 40, lit = 0, ...g }) => {
  const top = (i: number, k: number): V3 => {
    const a = (i / k) * Math.PI * 2;
    return [Math.cos(a) * R, h, Math.sin(a) * R];
  };
  const hub: V3 = [0, h * 0.2, 0];
  return (
    <group {...g}>
      {Array.from({ length: n }, (_, i) => {
        const p = top(i, n);
        return <mesh key={i} position={[p[0], h / 2, p[2]]} material={mat("clay", "#6b4526")} castShadow><cylinderGeometry args={[0.04, 0.07, h, 8]} /></mesh>;
      })}
      {Array.from({ length: n }, (_, i) => {
        const a = top(i, n), b = top(i + 1, n);
        return <SagWire key={`r${i}`} a={a} b={b} sag={0.15} r={0.01} />;
      })}
      {Array.from({ length: wires }, (_, i) => {
        const a = top(i, wires);
        return <SagWire key={`w${i}`} a={a} b={hub} sag={0.2} r={0.007} lit={lit} />;
      })}
    </group>
  );
};

/** A spark gap: two brass balls on insulating posts; `fire` 0..1 draws a jagged spark between them, `t` jitters it. */
export const SparkGap: React.FC<Group & { fire?: number; t?: number; gap?: number }> = ({ fire = 0, t = 0, gap = 0.5, ...g }) => {
  const pts = useMemo(() => {
    const out: THREE.Vector3[] = [];
    const ph = Math.floor(t / 2);
    for (let i = 0; i <= 8; i++) {
      const x = -gap / 2 + 0.12 + ((gap - 0.24) * i) / 8;
      const j = i === 0 || i === 8 ? 0 : 0.06 * Math.sin(ph * 2.3 + i * 1.7);
      out.push(new THREE.Vector3(x, j, 0.06 * Math.cos(ph * 1.3 + i)));
    }
    return out;
  }, [t, gap]);
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 6, false), [pts]);
  return (
    <group {...g}>
      {[-1, 1].map((s) => (
        <group key={s} position={[(s * gap) / 2, 0, 0]}>
          <mesh material={mat("gold", "#d9a54a")}><sphereGeometry args={[0.12, 20, 16]} /></mesh>
          <mesh position={[0, -0.45, 0]} material={mat("ceramic", "#e9e2d2")}><cylinderGeometry args={[0.04, 0.06, 0.8, 12]} /></mesh>
        </group>
      ))}
      <mesh position={[0, -0.86, 0]} material={mat("clay", "#4a3424")}><boxGeometry args={[gap + 0.6, 0.06, 0.4]} /></mesh>
      {fire > 0.02 && <mesh geometry={geo} material={glow("#cfe8ff", Math.min(1, fire))} />}
      {fire > 0.02 && <pointLight intensity={4 * fire} distance={3} color="#bfe0ff" />}
    </group>
  );
};

/** An old telephone receiver (earpiece): a black handle with a flared cup at one end, along +y. */
export const Earpiece: React.FC<Group & { lit?: number }> = ({ lit = 0, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0, 0]} material={mat("glossy", "#15161b")}><cylinderGeometry args={[0.05, 0.06, 0.55, 16]} /></mesh>
    <mesh position={[0, 0.33, 0]} material={mat("glossy", "#15161b")}><cylinderGeometry args={[0.14, 0.06, 0.12, 24]} /></mesh>
    <mesh position={[0, 0.395, 0]} material={lit > 0.02 ? glow("#ffb340", Math.min(1, 0.3 + lit)) : mat("clay", "#2a2b30")}><cylinderGeometry args={[0.12, 0.12, 0.01, 24]} /></mesh>
    <mesh position={[0, -0.3, 0]} material={mat("glossy", "#15161b")}><cylinderGeometry args={[0.07, 0.05, 0.06, 16]} /></mesh>
  </group>
);

/** A small wooden hut with a pitched roof and a lit window; origin at the floor's centre. */
export const Hut: React.FC<Group & { w?: number; d?: number; h?: number; light?: number }> = ({ w = 2, d = 1.6, h = 1.4, light = 0.6, ...g }) => (
  <group {...g}>
    <mesh position={[0, h / 2, 0]} material={mat("clay", "#6b5038")} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>
    <mesh position={[0, h + 0.3, 0]} rotation-z={Math.PI / 4} scale={[1, 1, 1]} material={mat("clay", "#3a2a20")}><boxGeometry args={[w * 0.75, w * 0.75, d + 0.1]} /></mesh>
    <mesh position={[w * 0.2, h * 0.55, d / 2 + 0.01]} material={glow("#ffd27a", light)}><boxGeometry args={[0.45, 0.35, 0.01]} /></mesh>
  </group>
);
