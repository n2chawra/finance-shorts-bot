// Kaise Chalta Hai, social day 2026-12-25, item 1: the new Pamban rail bridge at Rameswaram, in metres.
// The bridge runs along x (the island toward +x), the sea is y = 0, the 72.5 m lift span is centred on x = 0 and drawn
// lifted 17 m between its two 34 m towers (two upright shafts and two sloping back struts each, sheaves and a machine
// house on top, the counterweight come down as the span went up). A coast guard ship passes under it, a train waits on
// the low viaduct, the old 1914 bridge with its two-leaf Scherzer span stands behind, the road bridge far off.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { BevelGeometry } from "../../three/Bevel";
import type { V3 } from "../../three/daylight/stage";
import { Bars, canvasTex, FishingBoat, glow, Human, mat, std } from "./art-20261222-kch";

type Bar = { a: V3; b: V3; w: number };

export const PB = {
  L: 72.5, half: 36.25, lift: 17,
  rail: 7.0,        // rail level of the low viaduct
  seat: 5.6,        // the lift span's bottom chord when it is down
  truss: 4.7,       // the truss planes at z = ±truss
  shaftX: 38.4, shaftZ: 6.3, base: 5, top: 39,   // the tower: 34 m from its base
  capTo: 57,        // the tower's foundation runs back to here, the back struts stand on it
  span: 18.3,       // the plate girder spans of the viaduct
  oldZ: -46, oldRail: 4.0,
  roadZ: -330,
};
const SPAN_Y = PB.seat + PB.lift;

const STEEL = () => std("#b4babd", 0.5, 0.35);
const STEEL_D = () => std("#868e93", 0.55, 0.35);
const TOWER = () => std("#c9cecf", 0.5, 0.3);
const DARK = () => std("#33383c", 0.7, 0.3);
const CONC = () => mat("pb-conc", () => new THREE.MeshStandardMaterial({
  roughness: 0.95, color: "#ffffff",
  map: canvasTex("pb-conc", 256, 256, (g) => {
    g.fillStyle = "#b9b4a8"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { g.globalAlpha = 0.1; g.fillStyle = random(`pc${i}`) > 0.5 ? "#8f8a7e" : "#d6d1c6"; g.fillRect(random(`px${i}`) * 256, random(`py${i}`) * 256, 2 + random(`pw${i}`) * 10, 2 + random(`ph${i}`) * 5); }
    // tide stains toward the bottom
    const grd = g.createLinearGradient(0, 150, 0, 256); grd.addColorStop(0, "rgba(60,70,50,0)"); grd.addColorStop(1, "rgba(50,62,44,0.75)");
    g.globalAlpha = 1; g.fillStyle = grd; g.fillRect(0, 150, 256, 106);
  }),
}));

// ---- the sea and the sky ----------------------------------------------------------------------------------

export const Sea: React.FC = () => {
  const m = mat("pb-sea", () => new THREE.MeshStandardMaterial({
    roughness: 0.24, metalness: 0.2, color: "#ffffff",
    map: canvasTex("pb-sea", 1024, 1024, (g) => {
      g.fillStyle = "#1f8a95"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 110; i++) {
        g.globalAlpha = 0.16 + random(`sa${i}`) * 0.18;
        g.fillStyle = random(`sb${i}`) > 0.5 ? "#3fb5b3" : "#126a7c";
        g.beginPath(); g.ellipse(random(`sx${i}`) * 1024, random(`sy${i}`) * 1024, 60 + random(`sl${i}`) * 150, 8 + random(`sh${i}`) * 20, 0.08, 0, Math.PI * 2); g.fill();
      }
      for (let i = 0; i < 3600; i++) {
        g.globalAlpha = 0.14 + random(`ra${i}`) * 0.28;
        g.fillStyle = random(`rc${i}`) > 0.55 ? "#aeeae4" : "#0f5868";
        g.fillRect(random(`rx${i}`) * 1024, random(`ry${i}`) * 1024, 8 + random(`rl${i}`) * 36, 1.5 + random(`rh${i}`) * 2.5);
      }
      for (let i = 0; i < 200; i++) {
        g.globalAlpha = 0.45 + random(`wa${i}`) * 0.4; g.fillStyle = "#f4fffd";
        g.fillRect(random(`wx${i}`) * 1024, random(`wy${i}`) * 1024, 5 + random(`wl${i}`) * 12, 1.6);
      }
    }, [34, 34]),
  }));
  const shoal = mat("pb-shoal", () => new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, opacity: 0.5,
    map: (() => {
      const t = canvasTex("pb-shoal", 512, 512, (g) => {
        g.clearRect(0, 0, 512, 512);
        for (let i = 0; i < 26; i++) {
          const x = 40 + random(`hx${i}`) * 432, y = 40 + random(`hy${i}`) * 432, r = 30 + random(`hr${i}`) * 70;
          const grd = g.createRadialGradient(x, y, 0, x, y, r);
          const c = random(`hc${i}`) > 0.45 ? "110,226,206" : "12,84,110";
          grd.addColorStop(0, `rgba(${c},0.55)`); grd.addColorStop(1, `rgba(${c},0)`);
          g.fillStyle = grd; g.beginPath(); g.ellipse(x, y, r * 1.8, r * 0.7, 0, 0, Math.PI * 2); g.fill();
        }
      });
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return t;
    })(),
  }));
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={m} receiveShadow><planeGeometry args={[3400, 3400]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[120, 0.04, -40]} material={shoal}><planeGeometry args={[1300, 900]} /></mesh>
    </group>
  );
};

/** a late-afternoon sky with cumulus clouds: a painted band of a sphere just inside the stage's sky dome, from 3°
 * under the horizon (row 1905 of the picture) to 40° up; the same clouds come round four times */
export const CloudSky: React.FC<{ r?: number; turn?: number }> = ({ r = 286, turn = 0 }) => {
  const t = canvasTex("pb-sky4", 4096, 2048, (g) => {
    const grd = g.createLinearGradient(0, 954, 0, 1905);
    grd.addColorStop(0, "#2f6db4"); grd.addColorStop(0.45, "#4f8ecb"); grd.addColorStop(0.78, "#8fbadc"); grd.addColorStop(0.94, "#cfdcd9"); grd.addColorStop(1, "#e6dcc2");
    g.fillStyle = grd; g.fillRect(0, 0, 4096, 1905);
    g.fillStyle = "#e6dcc2"; g.fillRect(0, 1905, 4096, 143);
    // the clouds are painted sharp on two layers (undersides, lit tops) and each layer is blurred once
    const layer = () => { const c = document.createElement("canvas"); c.width = 4096; c.height = 2048; return c; };
    const under = layer(), lit = layer(), gu = under.getContext("2d")!, gl = lit.getContext("2d")!;
    const blob = (q: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, col: string, a: number) => {
      for (const wrap of x < 500 ? [0, 4096] : x > 3596 ? [0, -4096] : [0]) { q.globalAlpha = a; q.fillStyle = col; q.beginPath(); q.ellipse(x + wrap, y, rx, ry, 0, 0, Math.PI * 2); q.fill(); }
    };
    for (let i = 0; i < 84; i++) {
      const base = 1020 + random(`cy${i}`) * 830, cx = random(`cx${i}`) * 4096, far = (base - 1020) / 830;
      const w = (150 + random(`cw${i}`) * 330) * (1.15 - far * 0.75), n = 7 + Math.floor(random(`cn${i}`) * 8);
      blob(gu, cx, base + 2, w * 0.56, 9 + w * 0.03, "#7f8fae", 0.6);
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) / n - 0.5, rr = w * (0.1 + random(`cr${i}-${j}`) * 0.1) * (1 - Math.abs(u) * 0.9);
        blob(gu, cx + u * w, base - rr * 0.55, rr * 1.25, rr * 0.9, "#aab5c8", 0.75);
        blob(gl, cx + u * w - rr * 0.18, base - rr * 0.78, rr * 1.15, rr * 0.74, "#fff3df", 0.9);
        blob(gl, cx + u * w - rr * 0.3, base - rr * 1.0, rr * 0.8, rr * 0.5, "#ffffff", 0.85);
      }
    }
    g.filter = "blur(6px)"; g.drawImage(under, 0, 0);
    g.filter = "blur(3px)"; g.drawImage(lit, 0, 0);
    g.filter = "none";
  }, [4, 1]);
  return (
    <mesh scale={r} rotation-y={turn} renderOrder={1} userData={{ sky: true }}>
      <sphereGeometry args={[1, 128, 32, 0, Math.PI * 2, (50 * Math.PI) / 180, (43 * Math.PI) / 180]} />
      <meshBasicMaterial map={t} side={THREE.BackSide} fog={false} toneMapped={false} />
    </mesh>
  );
};

// ---- the low viaduct --------------------------------------------------------------------------------------

/** a concrete pier of the viaduct at x: pile cap at the water, a wall pier with a wider head */
const Pier: React.FC<{ x: number; top: number; z?: number; w?: number; t?: number }> = ({ x, top, z = 0, w = 8.4, t = 2.2 }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.35, 0]} castShadow receiveShadow material={CONC()}><BevelGeometry args={[t + 2.6, 1.9, w + 2.4]} radius={0.25} /></mesh>
    <mesh position={[0, (top - 0.9) / 2 + 0.6, 0]} castShadow receiveShadow material={CONC()}><BevelGeometry args={[t, top - 1.5, w - 1.4]} radius={0.5} /></mesh>
    <mesh position={[0, top - 0.5, 0]} castShadow receiveShadow material={CONC()}><BevelGeometry args={[t + 0.5, 1.0, w]} radius={0.2} /></mesh>
    <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2} material={glow("#f1fffb", 0.4)}><ringGeometry args={[w * 0.5, w * 0.78, 28]} /></mesh>
  </group>
);

/** the track on a deck from x0 to x1 at rail level y: sleepers, two rails, walkways with railings */
const Track: React.FC<{ x0: number; x1: number; y: number; rails?: boolean; w?: number }> = ({ x0, x1, y, rails = true, w = 5.2 }) => {
  const sleepers = useMemo(() => {
    const out: Bar[] = [];
    for (let x = x0 + 0.3; x < x1; x += 0.7) out.push({ a: [x, y - 0.26, -1.4], b: [x, y - 0.26, 1.4], w: 0.24 });
    return out;
  }, [x0, x1, y]);
  const rail = useMemo(() => {
    const out: Bar[] = [];
    for (const k of [-1, 1]) {
      out.push({ a: [x0, y + 1.05, k * w / 2], b: [x1, y + 1.05, k * w / 2], w: 0.09 }, { a: [x0, y + 0.55, k * w / 2], b: [x1, y + 0.55, k * w / 2], w: 0.06 });
      for (let x = x0; x <= x1 + 0.01; x += 2.3) out.push({ a: [x, y - 0.1, k * w / 2], b: [x, y + 1.05, k * w / 2], w: 0.08 });
    }
    return out;
  }, [x0, x1, y, w]);
  return (
    <group>
      <Bars list={sleepers} material={std("#6f6a62", 0.9)} shadow={false} />
      {[-1, 1].map((k) => <mesh key={k} position={[(x0 + x1) / 2, y - 0.07, k * 0.84]} castShadow material={std("#5a4a40", 0.5, 0.6)}><boxGeometry args={[x1 - x0, 0.17, 0.08]} /></mesh>)}
      {[-1, 1].map((k) => <mesh key={k} position={[(x0 + x1) / 2, y - 0.2, k * (w / 2 - 0.55)]} castShadow receiveShadow material={STEEL_D()}><boxGeometry args={[x1 - x0, 0.08, 1.1]} /></mesh>)}
      {rails ? <Bars list={rail} material={STEEL()} /> : null}
    </group>
  );
};

/** plate girder spans from x0 toward `dir` for n spans, piers under every joint */
const Viaduct: React.FC<{ x0: number; dir: 1 | -1; n: number; detail: number }> = ({ x0, dir, n, detail }) => {
  const x1 = x0 + dir * n * PB.span, a = Math.min(x0, x1), b = Math.max(x0, x1), near = dir > 0 ? Math.min(b, a + detail) : Math.max(a, b - detail);
  const stiff = useMemo(() => {
    const out: Bar[] = [];
    const lo = dir > 0 ? a : near, hi = dir > 0 ? near : b;
    for (let x = lo; x <= hi; x += 1.83) for (const z of [-1.5, 1.5]) out.push({ a: [x, PB.rail - 2.35, z], b: [x, PB.rail - 0.5, z], w: 0.12 });
    return out;
  }, [a, b, near, dir]);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => <Pier key={i} x={x0 + dir * (i + 1) * PB.span} top={PB.rail - 2.5} />)}
      {[-1.25, 1.25].map((z) => (
        <group key={z} position={[(a + b) / 2, 0, z]}>
          <mesh position={[0, PB.rail - 1.42, 0]} castShadow receiveShadow material={STEEL_D()}><boxGeometry args={[b - a, 1.9, 0.12]} /></mesh>
          <mesh position={[0, PB.rail - 0.44, 0]} castShadow material={STEEL_D()}><boxGeometry args={[b - a, 0.1, 0.6]} /></mesh>
          <mesh position={[0, PB.rail - 2.4, 0]} castShadow material={STEEL_D()}><boxGeometry args={[b - a, 0.1, 0.6]} /></mesh>
        </group>
      ))}
      <Bars list={stiff} material={STEEL_D()} shadow={false} />
      <Track x0={dir > 0 ? a : near} x1={dir > 0 ? near : b} y={PB.rail} />
      {b - a > detail ? <mesh position={[dir > 0 ? (near + b) / 2 : (a + near) / 2, PB.rail - 0.25, 0]} material={std("#77746c", 0.9)}><boxGeometry args={[b - a - detail, 0.3, 5.2]} /></mesh> : null}
    </group>
  );
};

// ---- the lift span ----------------------------------------------------------------------------------------

const PANELS = 8;
const TOP_H = [8.2, 10.4, 11.8, 12.6, 12.9, 12.6, 11.8, 10.4, 8.2];
const nodeX = (i: number) => -PB.half + (i * PB.L) / PANELS;

const SPAN_BARS: { chord: Bar[]; web: Bar[]; brace: Bar[]; floor: Bar[] } = (() => {
  const chord: Bar[] = [], web: Bar[] = [], brace: Bar[] = [], floor: Bar[] = [];
  for (const z of [-PB.truss, PB.truss]) {
    chord.push({ a: [-PB.half, 0, z], b: [PB.half, 0, z], w: 0.85 });
    for (let i = 0; i < PANELS; i++) {
      chord.push({ a: [nodeX(i), TOP_H[i]!, z], b: [nodeX(i + 1), TOP_H[i + 1]!, z], w: 0.75 });
      const left = i < PANELS / 2;
      web.push(left ? { a: [nodeX(i), TOP_H[i]!, z], b: [nodeX(i + 1), 0, z], w: 0.5 } : { a: [nodeX(i), 0, z], b: [nodeX(i + 1), TOP_H[i + 1]!, z], w: 0.5 });
    }
    for (let i = 0; i <= PANELS; i++) web.push({ a: [nodeX(i), 0, z], b: [nodeX(i), TOP_H[i]!, z], w: i === 0 || i === PANELS ? 0.8 : 0.42 });
  }
  for (let i = 0; i <= PANELS; i++) {
    brace.push({ a: [nodeX(i), TOP_H[i]!, -PB.truss], b: [nodeX(i), TOP_H[i]!, PB.truss], w: 0.4 });
    if (i < PANELS) brace.push({ a: [nodeX(i), TOP_H[i]!, i % 2 ? -PB.truss : PB.truss], b: [nodeX(i + 1), TOP_H[i + 1]!, i % 2 ? PB.truss : -PB.truss], w: 0.26 });
  }
  // the end portals' knee braces
  for (const i of [0, PANELS]) for (const k of [-1, 1]) brace.push({ a: [nodeX(i), TOP_H[i]! - 1.8, k * PB.truss], b: [nodeX(i), TOP_H[i]!, k * (PB.truss - 1.9)], w: 0.3 });
  for (let x = -PB.half; x <= PB.half + 0.01; x += PB.L / 16) floor.push({ a: [x, 0.25, -PB.truss], b: [x, 0.25, PB.truss], w: 0.5 });
  for (const z of [-1.1, 1.1]) floor.push({ a: [-PB.half, 0.55, z], b: [PB.half, 0.55, z], w: 0.36 });
  return { chord, web, brace, floor };
})();

/** the 72.5 m span, its bottom chord at local y = 0, rail level at 1.4 */
const LiftSpan: React.FC = () => (
  <group>
    <Bars list={SPAN_BARS.chord} material={STEEL()} />
    <Bars list={SPAN_BARS.web} material={STEEL()} />
    <Bars list={SPAN_BARS.brace} material={STEEL()} />
    <Bars list={SPAN_BARS.floor} material={STEEL_D()} />
    <Track x0={-PB.half} x1={PB.half} y={1.4} rails={false} />
    {/* gusset plates at the nodes */}
    {[-PB.truss, PB.truss].flatMap((z) => Array.from({ length: PANELS + 1 }, (_, i) => (
      <group key={`${z}-${i}`}>
        <mesh position={[nodeX(i), 0.1, z]} castShadow material={STEEL()}><boxGeometry args={[2.2, 1.5, 0.95]} /></mesh>
        <mesh position={[nodeX(i), TOP_H[i]! - 0.1, z]} castShadow material={STEEL()}><boxGeometry args={[1.9, 1.3, 0.85]} /></mesh>
      </group>
    )))}
    {/* red end marks and navigation lights under the span */}
    {[-1, 1].map((k) => <mesh key={k} position={[0, -0.5, k * PB.truss]} material={glow(k > 0 ? "#38e07a" : "#38e07a")}><sphereGeometry args={[0.32, 12, 8]} /></mesh>)}
  </group>
);

// ---- a lift tower (drawn for the +x side; the other is mirrored) ---------------------------------------------

const TOWER_BARS: { main: Bar[]; small: Bar[]; rope: Bar[] } = (() => {
  const main: Bar[] = [], small: Bar[] = [], rope: Bar[] = [];
  const { shaftX: X, shaftZ: Z, base, top, capTo } = PB;
  for (const k of [-1, 1]) {
    main.push({ a: [X, base, k * Z], b: [X, top, k * Z], w: 2.0 });
    // the sloping back strut and its ties to the shaft
    main.push({ a: [X + 0.4, top - 2.2, k * Z], b: [capTo - 2.2, base, k * Z], w: 1.5 });
    for (const y of [14, 23, 31]) {
      const u = (top - 2.2 - y) / (top - 2.2 - base), sx = X + 0.4 + u * (capTo - 2.2 - X - 0.4);
      small.push({ a: [X, y, k * Z], b: [sx, y, k * Z], w: 0.55 });
      if (y < 31) { const y2 = y === 14 ? 23 : 31, u2 = (top - 2.2 - y2) / (top - 2.2 - base); small.push({ a: [X, y2, k * Z], b: [sx, y, k * Z], w: 0.4 }); void u2; }
    }
    // counterweight guide and a ladder on each shaft
    small.push({ a: [X + 1.25, base + 9, k * (Z - 1.1)], b: [X + 1.25, top, k * (Z - 1.1)], w: 0.22 });
    for (let y = base + 1; y < top; y += 0.9) small.push({ a: [X - 0.4, y, k * (Z + 1.08)], b: [X + 0.4, y, k * (Z + 1.08)], w: 0.07 });
    for (const dx of [-0.4, 0.4]) small.push({ a: [X + dx, base, k * (Z + 1.08)], b: [X + dx, top, k * (Z + 1.08)], w: 0.09 });
  }
  // portal beams between the shafts (over the train) and between the struts
  for (const y of [15.2, top - 1.2]) main.push({ a: [X, y, -Z], b: [X, y, Z], w: 1.3 });
  small.push({ a: [X + 9.2, 21.5, -Z], b: [X + 9.2, 21.5, Z], w: 0.7 });
  small.push({ a: [X + 9.2, 21.5, -Z], b: [X + 3.4, 31, Z], w: 0.34 }, { a: [X + 9.2, 21.5, Z], b: [X + 3.4, 31, -Z], w: 0.34 });
  small.push({ a: [X + 3.4, 31, -Z], b: [X + 3.4, 31, Z], w: 0.6 });
  // the top deck's railing
  for (const k of [-1, 1]) {
    small.push({ a: [X - 3.4, top + 1.5, k * (Z + 1.6)], b: [X + 3.6, top + 1.5, k * (Z + 1.6)], w: 0.1 });
    for (let x = X - 3.4; x <= X + 3.61; x += 1.4) small.push({ a: [x, top + 0.4, k * (Z + 1.6)], b: [x, top + 1.5, k * (Z + 1.6)], w: 0.09 });
  }
  for (const x of [X - 3.4, X + 3.6]) small.push({ a: [x, top + 1.5, -Z - 1.6], b: [x, top + 1.5, Z + 1.6], w: 0.1 });
  return { main, small, rope };
})();

const Tower: React.FC<{ side: 1 | -1 }> = ({ side }) => {
  const { shaftX: X, shaftZ: Z, base, top } = PB;
  const sheaveY = top + 2.35, R = 1.75;
  const cwY = top - 5.2 - PB.lift;       // the counterweight's middle: it came down as the span went up
  const spanTop = SPAN_Y + TOP_H[0]!;
  const ropes = useMemo(() => {
    const out: Bar[] = [];
    for (const k of [-1, 1]) for (const d of [-0.22, 0.22]) {
      const z = k * PB.truss + d;
      out.push({ a: [X - R, spanTop, z], b: [X - R, sheaveY, z], w: 0.11 });
      out.push({ a: [X + R, cwY + 2.4, z], b: [X + R, sheaveY, z], w: 0.11 });
    }
    return out;
  }, [X, R, spanTop, sheaveY, cwY]);
  return (
    <group scale={[side, 1, 1]}>
      <Bars list={TOWER_BARS.main} material={TOWER()} />
      <Bars list={TOWER_BARS.small} material={TOWER()} />
      <Bars list={ropes} material={DARK()} shadow={false} />
      {/* base shoes */}
      {[-1, 1].map((k) => (
        <group key={k}>
          <mesh position={[X, base + 0.3, k * Z]} castShadow material={STEEL_D()}><BevelGeometry args={[3.2, 0.6, 3.2]} radius={0.1} /></mesh>
          <mesh position={[PB.capTo - 2.2, base + 0.3, k * Z]} castShadow material={STEEL_D()}><BevelGeometry args={[3.4, 0.6, 2.6]} radius={0.1} /></mesh>
        </group>
      ))}
      {/* the top deck, the sheaves in their bearings, the machine house */}
      <mesh position={[X + 0.1, top + 0.15, 0]} castShadow receiveShadow material={STEEL_D()}><BevelGeometry args={[7.4, 0.5, 2 * Z + 3.6]} radius={0.1} /></mesh>
      {[-1, 1].map((k) => (
        <group key={k} position={[X, sheaveY, k * PB.truss]}>
          <mesh rotation-x={Math.PI / 2} castShadow material={std("#e0a21c", 0.45, 0.4)}><cylinderGeometry args={[R, R, 0.7, 40]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={DARK()}><cylinderGeometry args={[R + 0.06, R + 0.06, 0.5, 40]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={std("#e0a21c", 0.45, 0.4)}><cylinderGeometry args={[R - 0.28, R - 0.28, 0.74, 40]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={DARK()}><cylinderGeometry args={[0.36, 0.36, 1.5, 16]} /></mesh>
          {[-1, 1].map((j) => <mesh key={j} position={[0, -1.0, j * 0.62]} castShadow material={STEEL_D()}><BevelGeometry args={[1.5, 2.2, 0.3]} radius={0.08} /></mesh>)}
        </group>
      ))}
      <group position={[X + 0.3, top + 0.4, 0]}>
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow material={std("#eef0ee", 0.6)}><BevelGeometry args={[4.2, 3.0, 5.6]} radius={0.12} /></mesh>
        <mesh position={[0, 3.12, 0]} castShadow material={std("#3f6f9c", 0.5, 0.2)}><BevelGeometry args={[4.8, 0.24, 6.2]} radius={0.08} /></mesh>
        {[-1, 1].map((k) => <mesh key={k} position={[k * 2.11, 1.8, 0]} material={std("#1c2c38", 0.15, 0.6)}><boxGeometry args={[0.04, 1.1, 3.8]} /></mesh>)}
        <mesh position={[0, 1.8, 2.81]} material={std("#1c2c38", 0.15, 0.6)}><boxGeometry args={[2.6, 1.1, 0.04]} /></mesh>
        <mesh position={[1.2, 4.6, -1.6]} material={glow("#ff3b30")}><sphereGeometry args={[0.28, 12, 8]} /></mesh>
        <mesh position={[1.2, 3.9, -1.6]} material={DARK()}><cylinderGeometry args={[0.05, 0.05, 1.4, 6]} /></mesh>
      </group>
      {/* the counterweight between the shafts */}
      <group position={[X + R, cwY, 0]}>
        <mesh castShadow receiveShadow material={std("#8d8f8c", 0.85, 0.1)}><BevelGeometry args={[1.9, 4.6, 2 * Z - 2.6]} radius={0.12} /></mesh>
        {[-1.45, 1.45].map((y) => <mesh key={y} position={[0, y, 0]} material={std("#e0a21c", 0.6, 0.2)}><boxGeometry args={[1.96, 0.5, 2 * Z - 2.55]} /></mesh>)}
        <mesh position={[0, 2.5, 0]} castShadow material={STEEL_D()}><boxGeometry args={[0.8, 0.5, 2 * PB.truss + 1.4]} /></mesh>
      </group>
      {/* the bridge operator on the top deck */}
      <Human at={[X - 2.6, top + 0.4, Z + 0.6]} yaw={side > 0 ? Math.PI : Math.PI} shirt="#f4f1e8" pants="#2e3440" cap="#f0b429" vest />
    </group>
  );
};

/** the tower's foundation and the short girder that carries the track over it (the +x side; mirrored for the other) */
const TowerBase: React.FC<{ side: 1 | -1 }> = ({ side }) => {
  const x0 = PB.half - 3.4, x1 = PB.capTo + 1.2;
  return (
    <group scale={[side, 1, 1]}>
      <mesh position={[(x0 + x1) / 2, 0.4, 0]} castShadow receiveShadow material={CONC()}><BevelGeometry args={[x1 - x0 + 3, 2.2, 2 * PB.shaftZ + 8]} radius={0.3} /></mesh>
      <mesh position={[(x0 + x1) / 2, 0.03, 0]} rotation-x={-Math.PI / 2} material={glow("#f1fffb", 0.35)}><ringGeometry args={[15, 19, 40]} /></mesh>
      {[-1, 1].map((k) => (
        <group key={k}>
          <mesh position={[PB.shaftX, 3.2, k * PB.shaftZ]} castShadow receiveShadow material={CONC()}><BevelGeometry args={[4.6, 3.6, 4.6]} radius={0.3} /></mesh>
          <mesh position={[PB.capTo - 2.2, 3.2, k * PB.shaftZ]} castShadow receiveShadow material={CONC()}><BevelGeometry args={[5, 3.6, 4]} radius={0.3} /></mesh>
        </group>
      ))}
      {/* the span's seat and the track over the foundation */}
      <mesh position={[PB.half + 0.2, 3.3, 0]} castShadow receiveShadow material={CONC()}><BevelGeometry args={[2.4, 4.2, 2 * PB.truss + 1.6]} radius={0.2} /></mesh>
      {[46, PB.capTo].map((x) => <mesh key={x} position={[x, 2.9, 0]} castShadow material={CONC()}><BevelGeometry args={[1.8, 3.4, 5]} radius={0.3} /></mesh>)}
      {[-1.25, 1.25].map((z) => <mesh key={z} position={[(PB.half + PB.capTo) / 2 + 0.2, PB.rail - 1.42, z]} castShadow material={STEEL_D()}><boxGeometry args={[PB.capTo - PB.half - 0.4, 1.9, 0.5]} /></mesh>)}
      <Track x0={PB.half + 0.3} x1={PB.capTo} y={PB.rail} />
      {/* the stop: a red buffer board across the open end of the track */}
      <mesh position={[PB.half + 1.0, PB.rail + 0.9, 0]} castShadow material={std("#d4281f", 0.6)}><boxGeometry args={[0.16, 1.1, 2.6]} /></mesh>
      <mesh position={[PB.half + 0.9, PB.rail + 0.9, 0]} material={std("#f5f2ea", 0.6)}><boxGeometry args={[0.16, 0.34, 2.62]} /></mesh>
    </group>
  );
};

// ---- the train --------------------------------------------------------------------------------------------

const Bogies: React.FC<{ len: number }> = ({ len }) => (
  <>
    {[-1, 1].map((k) => (
      <group key={k} position={[k * (len / 2 - 3.6), 0.55, 0]}>
        <mesh castShadow material={DARK()}><BevelGeometry args={[3.6, 0.7, 2.5]} radius={0.1} /></mesh>
        {[-1, 1].flatMap((a) => [-1, 1].map((z) => (
          <mesh key={`${a}${z}`} position={[a * 1.15, -0.08, z * 0.84]} rotation-x={Math.PI / 2} material={std("#4a4d50", 0.4, 0.7)}><cylinderGeometry args={[0.46, 0.46, 0.14, 20]} /></mesh>
        )))}
      </group>
    ))}
  </>
);

/** a red-and-grey LHB coach, 23.5 m, its middle at x = 0, standing on rail level y = 0 */
const Coach: React.FC<{ seed: number }> = ({ seed }) => (
  <group>
    <Bogies len={23.5} />
    <mesh position={[0, 1.2, 0]} material={DARK()}><boxGeometry args={[22.6, 0.5, 2.9]} /></mesh>
    <mesh position={[0, 2.72, 0]} castShadow receiveShadow material={std("#b3262b", 0.42, 0.25)}><BevelGeometry args={[23.2, 2.7, 3.24]} radius={0.22} /></mesh>
    <mesh position={[0, 1.78, 0]} material={std("#c9ccd0", 0.45, 0.3)}><boxGeometry args={[23.22, 0.74, 3.27]} /></mesh>
    <mesh position={[0, 4.18, 0]} castShadow material={std("#b9bdc0", 0.5, 0.4)} scale={[1, 0.34, 1]}><BevelGeometry args={[23.1, 1.4, 3.0]} radius={0.6} /></mesh>
    {Array.from({ length: 10 }, (_, i) => (
      <mesh key={i} position={[-9.2 + i * 2.05, 3.0, 0]} material={std(random(`win${seed}-${i}`) > 0.6 ? "#30424e" : "#1b2730", 0.15, 0.5)}><boxGeometry args={[1.35, 0.82, 3.29]} /></mesh>
    ))}
    {[-1, 1].map((k) => <mesh key={k} position={[k * 10.85, 2.5, 0]} material={std("#8c1d22", 0.5)}><boxGeometry args={[0.85, 2.05, 3.28]} /></mesh>)}
  </group>
);

/** a white-and-red six-axle passenger engine, 20 m, cabs at both ends, standing on rail level y = 0 */
const Engine: React.FC = () => {
  const nose = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-10, 1.0); s.lineTo(10, 1.0); s.lineTo(10.15, 2.3); s.lineTo(9.55, 4.05); s.lineTo(-9.55, 4.05); s.lineTo(-10.15, 2.3); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 2.9, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.14, bevelSegments: 3 });
    g.translate(0, 0, -1.45);
    return g;
  }, []);
  return (
    <group>
      <Bogies len={18} />
      <mesh position={[0, 0.5, 0]} material={DARK()}><BevelGeometry args={[6, 0.8, 2.4]} radius={0.1} /></mesh>
      <mesh geometry={nose} castShadow receiveShadow material={std("#f0efe9", 0.4, 0.25)} />
      <mesh position={[0, 1.55, 0]} material={std("#c2262b", 0.45, 0.2)}><boxGeometry args={[20.36, 0.6, 3.22]} /></mesh>
      <mesh position={[0, 3.2, 0]} material={std("#c2262b", 0.45, 0.2)}><boxGeometry args={[18.9, 0.2, 3.22]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-5.5 + i * 2.2, 2.55, 0]} material={std("#8f969a", 0.6, 0.4)}><boxGeometry args={[1.5, 0.8, 3.23]} /></mesh>)}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 9.92, 0, 0]}>
          <mesh position={[k * -0.02, 3.2, 0]} rotation-z={k * 0.33} material={std("#16222b", 0.12, 0.6)}><boxGeometry args={[0.12, 1.25, 2.5]} /></mesh>
          <mesh position={[k * 0.2, 1.9, 0]} material={glow("#fff3c4")}><sphereGeometry args={[0.2, 10, 8]} /></mesh>
          {[-1, 1].map((z) => <mesh key={z} position={[k * 0.24, 1.35, z * 0.95]} material={glow("#ffd98a")}><sphereGeometry args={[0.13, 10, 8]} /></mesh>)}
          <mesh position={[k * -1.2, 2.9, 0]} material={std("#16222b", 0.12, 0.6)}><boxGeometry args={[1.0, 0.85, 3.23]} /></mesh>
          <mesh position={[k * 0.42, 0.85, 0]} material={DARK()}><BevelGeometry args={[0.5, 0.5, 2.7]} radius={0.08} /></mesh>
        </group>
      ))}
      <mesh position={[0, 4.2, 0]} castShadow material={std("#9aa1a5", 0.6, 0.4)}><BevelGeometry args={[14, 0.3, 2.4]} radius={0.1} /></mesh>
    </group>
  );
};

/** the waiting train: the engine's front at x = `front`, facing +x, the coaches behind it toward -x */
export const Train: React.FC<{ front: number; coaches?: number }> = ({ front, coaches = 7 }) => (
  <group position={[0, PB.rail, 0]}>
    <group position={[front - 10.2, 0, 0]}><Engine /></group>
    {Array.from({ length: coaches }, (_, i) => <group key={i} position={[front - 20.9 - 11.9 - i * 23.9, 0, 0]}><Coach seed={i} /></group>)}
  </group>
);

// ---- the ship ---------------------------------------------------------------------------------------------

/** a coast guard patrol vessel, 50 m, bow toward +x, waterline at y = 0, its mast top about 16 m up */
export const PatrolShip: React.FC<{ at: V3; yaw: number }> = ({ at, yaw }) => {
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-25, -3.6); s.lineTo(8, -4.0); s.quadraticCurveTo(19, -3.4, 25.5, 0); s.quadraticCurveTo(19, 3.4, 8, 4.0); s.lineTo(-25, 3.6); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 4.6, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 2, curveSegments: 24 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -1.2, 0);
    // flare: narrower at the waterline than at the deck, and a bow that rises
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), u = Math.min(1, Math.max(0, (y + 1.2) / 4.6));
      const bow = Math.max(0, (x - 6) / 19.5);
      p.setZ(i, p.getZ(i) * (0.72 + 0.28 * u));
      if (u > 0.5) p.setY(i, y + bow * bow * 1.6);
      p.setX(i, x + (u - 0.5) * bow * 2.4);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const wake = mat("pb-wake", () => new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, toneMapped: false, opacity: 0.85,
    map: (() => {
      const t = canvasTex("pb-wake", 512, 256, (g) => {
        g.clearRect(0, 0, 512, 256);
        for (let i = 0; i < 1500; i++) {
          const u = random(`wu${i}`), x = 512 - u * 512, half = 14 + u * 104, y = 128 + (random(`wv${i}`) * 2 - 1) * half;
          const edge = Math.abs(y - 128) / half;
          g.fillStyle = `rgba(244,255,252,${(0.2 + 0.5 * edge) * (1 - u * 0.85) * (0.4 + random(`wo${i}`) * 0.6)})`;
          g.beginPath(); g.ellipse(x, y, 5 + random(`ww${i}`) * 14, 1.4 + random(`wh${i}`) * 2.4, 0, 0, Math.PI * 2); g.fill();
        }
      });
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return t;
    })(),
  }));
  const white = std("#f2f3f0", 0.45, 0.15), grey = std("#aab2b8", 0.5, 0.3), glass = std("#15242e", 0.12, 0.6);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh geometry={hull} castShadow receiveShadow material={white} />
      <mesh position={[-1, 0.05, 0]} scale={[1.0, 1, 0.76]} material={std("#20262b", 0.7)}><boxGeometry args={[46, 0.5, 9.9]} /></mesh>
      {/* the service's slanted bow stripes on both sides */}
      {[-1, 1].flatMap((k) => [[9.5, 1.5, "#1f4fa3"], [11.4, 0.5, "#e8762c"]].map(([x, w, c]) => (
        <mesh key={`${k}${x}`} position={[x as number, 1.9, k * 3.86]} rotation-z={-0.5} rotation-x={k * -0.1} material={std(c as string, 0.5)}><boxGeometry args={[w as number, 3.3, 0.1]} /></mesh>
      )))}
      <mesh position={[-2, 3.5, 0]} receiveShadow material={std("#6e7a80", 0.8)}><boxGeometry args={[44, 0.1, 7.0]} /></mesh>
      {/* gun, superstructure, bridge, funnel, mast, boat */}
      <group position={[14.5, 3.6, 0]}>
        <mesh position={[0, 0.5, 0]} castShadow material={grey}><cylinderGeometry args={[1.0, 1.2, 1.0, 16]} /></mesh>
        <mesh position={[0, 1.3, 0]} castShadow material={grey}><sphereGeometry args={[0.95, 16, 10]} /></mesh>
        <mesh position={[1.7, 1.55, 0]} rotation-z={Math.PI / 2 - 0.2} material={DARK()}><cylinderGeometry args={[0.09, 0.11, 2.6, 8]} /></mesh>
      </group>
      <mesh position={[0, 4.9, 0]} castShadow receiveShadow material={white}><BevelGeometry args={[20, 2.7, 6.4]} radius={0.25} /></mesh>
      <mesh position={[4.6, 7.5, 0]} castShadow receiveShadow material={white}><BevelGeometry args={[7.6, 2.6, 6.0]} radius={0.3} /></mesh>
      <mesh position={[8.36, 7.8, 0]} rotation-z={-0.16} material={glass}><boxGeometry args={[0.1, 1.0, 5.2]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[5.2, 7.85, k * 3.01]} material={glass}><boxGeometry args={[5.2, 0.9, 0.06]} /></mesh>)}
      {[-1, 1].map((k) => Array.from({ length: 6 }, (_, i) => <mesh key={`${k}${i}`} position={[-7.5 + i * 2.6, 5.1, k * 3.21]} rotation-x={Math.PI / 2} material={glass}><cylinderGeometry args={[0.3, 0.3, 0.06, 12]} /></mesh>))}
      <mesh position={[4.0, 9.0, 0]} castShadow material={grey}><BevelGeometry args={[6.4, 0.3, 6.6]} radius={0.1} /></mesh>
      <mesh position={[-5.2, 8.0, 0]} castShadow material={white}><BevelGeometry args={[3.4, 3.6, 3.2]} radius={0.5} /></mesh>
      <mesh position={[-5.2, 9.6, 0]} material={std("#1f4fa3", 0.5)}><boxGeometry args={[3.44, 0.6, 3.24]} /></mesh>
      <mesh position={[-5.2, 9.95, 0]} material={DARK()}><BevelGeometry args={[3.0, 0.3, 2.8]} radius={0.1} /></mesh>
      <mesh position={[2.6, 12.2, 0]} castShadow material={grey}><cylinderGeometry args={[0.16, 0.3, 6.4, 10]} /></mesh>
      <mesh position={[2.6, 13.2, 0]} material={grey}><boxGeometry args={[0.14, 0.14, 5.0]} /></mesh>
      <mesh position={[2.6, 11.4, 0]} castShadow material={grey}><BevelGeometry args={[1.4, 0.2, 2.2]} radius={0.05} /></mesh>
      <mesh position={[3.1, 11.75, 0]} rotation-y={0.5} material={white}><boxGeometry args={[0.16, 0.36, 2.6]} /></mesh>
      <mesh position={[2.6, 15.5, 0]} material={glow("#ffffff")}><sphereGeometry args={[0.16, 8, 6]} /></mesh>
      <mesh position={[-11.5, 4.6, 1.2]} castShadow material={std("#e8762c", 0.5)} scale={[1, 0.6, 0.5]}><capsuleGeometry args={[1.1, 3.2, 6, 12]} /></mesh>
      <mesh position={[-11.5, 4.6, 1.2]} rotation-z={Math.PI / 2} scale={[0.62, 1, 0.52]} castShadow material={std("#e8762c", 0.5)}><capsuleGeometry args={[1.1, 3.2, 6, 12]} /></mesh>
      {/* the tricolour at the stern, the railings, the crew */}
      <mesh position={[-23.6, 5.6, 0]} material={grey}><cylinderGeometry args={[0.05, 0.05, 4.2, 6]} /></mesh>
      {["#ff9933", "#ffffff", "#138808"].map((c, i) => <mesh key={c} position={[-24.7, 7.4 - i * 0.42, 0]} material={mat(`flag${c}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, side: THREE.DoubleSide }))}><planeGeometry args={[2.0, 0.42]} /></mesh>)}
      <Bars material={grey} shadow={false} list={[-1, 1].flatMap((k) => [
        { a: [-24, 4.55, k * 3.45] as V3, b: [13, 4.55, k * 3.75] as V3, w: 0.07 },
        ...Array.from({ length: 19 }, (_, i) => ({ a: [-24 + i * 2.05, 3.5, k * (3.45 + i * 0.016)] as V3, b: [-24 + i * 2.05, 4.55, k * (3.45 + i * 0.016)] as V3, w: 0.06 })),
      ])} />
      <Human at={[18.5, 4.3, 0.8]} yaw={0} shirt="#f4f4f0" pants="#f4f4f0" cap="#f4f4f0" />
      <Human at={[11, 3.55, -2.6]} yaw={0.6} shirt="#f4f4f0" pants="#1d2a44" cap="#f4f4f0" />
      <Human at={[-17, 3.55, 2.2]} yaw={-0.5} shirt="#e8762c" pants="#1d2a44" />
      <Human at={[-19, 3.55, -1.4]} yaw={0.3} shirt="#f4f4f0" pants="#1d2a44" cap="#f4f4f0" />
      {/* the wake behind and the bow wave */}
      <mesh position={[-63, 0.07, 0]} rotation-x={-Math.PI / 2} material={wake}><planeGeometry args={[80, 40]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[12, 0.08, k * 5.6]} rotation-x={-Math.PI / 2} rotation-z={k * -0.22} material={glow("#f4fffc", 0.55)} scale={[1, 0.13, 1]}><circleGeometry args={[13, 24]} /></mesh>)}
    </group>
  );
};

// ---- the old bridge, the road bridge, the island --------------------------------------------------------------

const OLD_BARS: Bar[] = (() => {
  const out: Bar[] = [];
  // each leaf of the Scherzer span: tall at its heel, low where the two meet in the middle
  for (const s of [-1, 1]) for (const z of [-3, 3]) {
    const n = 5, len = 32.5;
    const X = (i: number) => s * (len - (i * len) / n), H = (i: number) => 3.2 + ((n - i) / n) ** 1.5 * 8.5;
    out.push({ a: [s * len, 0, z], b: [0, 0, z], w: 0.6 });
    for (let i = 0; i < n; i++) {
      out.push({ a: [X(i), H(i), z], b: [X(i + 1), H(i + 1), z], w: 0.55 });
      out.push({ a: [X(i), H(i), z], b: [X(i + 1), 0, z], w: 0.4 });
    }
    for (let i = 0; i <= n; i++) out.push({ a: [X(i), 0, z], b: [X(i), H(i), z], w: 0.4 });
    // the heel: the rolling quadrant's frame and the tail that carries the counterweight
    out.push({ a: [s * len, 11.7, z], b: [s * (len + 7), 9, z], w: 0.6 }, { a: [s * (len + 7), 9, z], b: [s * (len + 7), 1, z], w: 0.5 }, { a: [s * len, 0, z], b: [s * (len + 7), 1, z], w: 0.6 }, { a: [s * len, 11.7, z], b: [s * (len + 7), 1, z], w: 0.4 });
  }
  for (const s of [-1, 1]) for (const i of [0, 1, 2]) {
    const x = s * (32.5 - i * 6.5), h = 3.2 + ((5 - i) / 5) ** 1.5 * 8.5;
    out.push({ a: [x, h, -3], b: [x, h, 3], w: 0.35 });
  }
  return out;
})();

export const OldBridge: React.FC = () => {
  const steel = std("#565a58", 0.8, 0.2), z = PB.oldZ, y = PB.oldRail, sp = 12.2;
  const piers = useMemo(() => {
    const out: number[] = [];
    for (let x = 40; x < 1150; x += sp) out.push(x);
    for (let x = -40; x > -420; x -= sp) out.push(x);
    return out;
  }, []);
  return (
    <group position={[0, 0, z]}>
      <group position={[0, y - 1.2, 0]}>
        <Bars list={OLD_BARS} material={steel} />
        {[-1, 1].map((s) => <mesh key={s} position={[s * 38.5, 6.2, 0]} castShadow material={std("#4a4d4b", 0.9)}><BevelGeometry args={[3.2, 5.6, 6.6]} radius={0.2} /></mesh>)}
      </group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 37, y / 2 - 0.8, 0]} castShadow material={CONC()}><BevelGeometry args={[11, y + 0.6, 9]} radius={0.3} /></mesh>
          <mesh position={[s * (40 + 600), y - 0.8, 0]} castShadow material={steel}><boxGeometry args={[1200, 1.3, 2.6]} /></mesh>
          <mesh position={[s * (40 + 600), y - 0.1, 0]} material={std("#6a6457", 0.9)}><boxGeometry args={[1200, 0.14, 3.4]} /></mesh>
        </group>
      ))}
      {piers.map((x) => <mesh key={x} position={[x, (y - 1.4) / 2 - 0.3, 0]} castShadow material={CONC()}><BevelGeometry args={[1.6, y - 0.8, 5.2]} radius={0.3} /></mesh>)}
    </group>
  );
};

export const RoadBridge: React.FC = () => {
  const c = std("#cfcabd", 0.9);
  return (
    <group position={[0, 0, PB.roadZ]}>
      <mesh position={[300, 21, 0]} material={c}><boxGeometry args={[2600, 2.4, 10]} /></mesh>
      <mesh position={[300, 22.6, 0]} material={c}><boxGeometry args={[2600, 0.9, 10.6]} /></mesh>
      {Array.from({ length: 44 }, (_, i) => {
        const x = -620 + i * 44 + (i > 14 ? 60 : 0);
        return <mesh key={i} position={[x, 10, 0]} material={c}><BevelGeometry args={[3.4, 20, 7]} radius={0.6} /></mesh>;
      })}
      {/* the deeper haunches of the navigation span */}
      {[-1, 1].map((s) => <mesh key={s} position={[26 + s * 30, 18.6, 0]} rotation-z={s * 0.07} material={c}><boxGeometry args={[52, 3.4, 9.6]} /></mesh>)}
    </group>
  );
};

/** Pamban island at the far end: a sand rim, green scrub, palms, low houses, a lighthouse */
export const Island: React.FC = () => {
  const palms = useMemo(() => {
    const trunks: Bar[] = [], crowns: [number, number, number, number][] = [];
    for (let i = 0; i < 260; i++) {
      const x = 640 + random(`ipx${i}`) * 700, z = -640 + random(`ipz${i}`) * 900, h = 9 + random(`iph${i}`) * 8;
      trunks.push({ a: [x, 1, z], b: [x + (random(`ipl${i}`) - 0.5) * 3, h, z], w: 0.5 });
      crowns.push([x, h + 0.6, z, 3.6 + random(`ipc${i}`) * 2.4]);
    }
    return { trunks, crowns };
  }, []);
  const cols = ["#e9e1cf", "#d9c7a8", "#c9d6dc", "#e6b8a0", "#f2efe6", "#b9c7b0"];
  return (
    <group>
      <mesh position={[1150, 0.5, -200]} material={std("#e3d2a4", 1)} scale={[1, 0.012, 1]}><cylinderGeometry args={[560, 580, 100, 64]} /></mesh>
      <mesh position={[1170, 1.6, -200]} material={std("#56753f", 1)} scale={[1, 0.022, 1]}><cylinderGeometry args={[520, 540, 100, 64]} /></mesh>
      <Bars list={palms.trunks} material={std("#6b5a44", 0.9)} shadow={false} />
      {palms.crowns.map(([x, y, z, s], i) => <mesh key={i} position={[x, y, z]} scale={[s, s * 0.42, s]} material={std(i % 3 ? "#3f6a34" : "#4f7a3a", 0.95)}><sphereGeometry args={[1, 9, 6]} /></mesh>)}
      {Array.from({ length: 70 }, (_, i) => {
        const w = 7 + random(`ibw${i}`) * 10, h = 4 + random(`ibh${i}`) * 7;
        return <mesh key={i} position={[650 + random(`ibx${i}`) * 500, h / 2 + 1.4, -560 + random(`ibz${i}`) * 760]} material={std(cols[i % cols.length]!, 0.9)}><BevelGeometry args={[w, h, w * 0.8]} radius={0.2} /></mesh>;
      })}
      <group position={[700, 0, 120]}>
        <mesh position={[0, 15, 0]} material={std("#f3f1ea", 0.8)}><cylinderGeometry args={[1.8, 2.8, 28, 16]} /></mesh>
        <mesh position={[0, 30, 0]} material={std("#b3262b", 0.6)}><cylinderGeometry args={[1.4, 2.2, 3, 12]} /></mesh>
      </group>
    </group>
  );
};

// ---- the whole place --------------------------------------------------------------------------------------

export const Pamban: React.FC = () => (
  <group>
    <Sea />
    <group position={[-130, 0, 0]}><Island /></group>
    <RoadBridge />
    <OldBridge />
    {/* the new bridge */}
    <Viaduct x0={PB.capTo} dir={1} n={58} detail={330} />
    <Viaduct x0={-PB.capTo} dir={-1} n={16} detail={300} />
    {([1, -1] as const).map((s) => <React.Fragment key={s}><TowerBase side={s} /><Tower side={s} /></React.Fragment>)}
    <group position={[0, SPAN_Y, 0]}><LiftSpan /></group>
    <Train front={-PB.capTo - 3} />
    {/* two gangmen on the walkway by the engine, for size */}
    <Human at={[-PB.capTo + 4, PB.rail - 0.14, 2.05]} yaw={0.3} shirt="#3a6fb0" pants="#2e3440" vest cap="#f0b429" />
    <Human at={[-PB.capTo + 6.2, PB.rail - 0.14, 2.1]} yaw={2.8} shirt="#e8e2d0" pants="#4a3a2a" vest cap="#f4f4f0" arm={0.8} />
    <PatrolShip at={[3, 0, 6]} yaw={-Math.PI / 2 + 0.08} />
    <FishingBoat at={[-30, 0, 62]} yaw={-1.1} s={0.85} />
    <FishingBoat at={[66, 0, 30]} yaw={-1.9} s={0.8} hull="#2f7d6b" band="#f0b429" flag="#d8452e" />
    <FishingBoat at={[130, 0, -18]} yaw={0.4} s={0.8} hull="#a3342a" band="#f4f1e8" flag="#2c5d8f" />
  </group>
);

/** the lifted span's corner points for the words: the seat it left and its bottom chord, on the camera's side */
export const MARK = {
  seat: [-PB.half, PB.seat, PB.truss] as V3,
  up: [-PB.half, SPAN_Y, PB.truss] as V3,
  spanMid: [0, SPAN_Y + 6, PB.truss] as V3,
  spanTop: [0, SPAN_Y + 12.9, PB.truss] as V3,
  ship: [3.5, 2.5, 24] as V3,
};
