// Titanic (2027-01-02, for v-20270102-21, how Titanic's middle propeller ran on steam its two engines had already used):
// the Olympic-class machinery, laid out from Riviera Maritime Media's 2012 profile and the Royal Museums Greenwich fact
// sheet. Two four-cylinder triple-expansion engines (inverted vertical: cylinders on top, the crankshaft at the bottom),
// cylinders fore to aft low-pressure, high-pressure, intermediate, low-pressure (the balanced Yarrow-Schlick-Tweedy
// order), bores 97, 54, 84 and 97 inches, a 75-inch stroke; each drives a wing propeller. Their exhaust leaves the two
// low-pressure cylinders and runs aft through the watertight bulkhead into one low-pressure Parsons turbine (a bladed
// drum in a casing, the blade rings taller toward its exhaust end), which drives the centre propeller.
// Metres. Ship axis along x (+x forward), y up, +z starboard.
//   `TITANIC`          shared layout (engine, cylinder bores, turbine, stern), metres
//   `TripleEngine`     one engine: bedplate, crankshaft (`crank` angle), columns, guides, crossheads, rods, pistons,
//                      cylinders (cut open with `see`), valve chests, receivers, platforms, handrails, reversing gear
//   `tripleCyl`        where cylinder i sits (its x, top and bottom y, radius): cameras, labels, steam paths
//   `TurbineLP`        the Parsons turbine: casing (top half lifts on `open`), rotor with blade rings (`spin`), shaft
//   `TitanicStern`     the hull's stern below the waterline: counter, rudder, three propellers (`wing`, `mid` angles),
//                      bossings and shafts; `ghost` turns the hull see-through, `shaftLit` lights the shafts
//   `BoilerFace`       a row of boiler fronts with furnace doors glowing on `fire`
//   `SteamFlow`        round dots flowing along a path (pale, thin or hot), `k` how much, `f` frames
//   `RevDial3D`        a brass revolution counter, the needle on `k` (no numbers: the figure comes from params)
//   `Kettle3D`         a steel kettle on a gas ring: `lid` jumps, `steam` from the spout
//   `BladeRing3D`      one ring of turbine blades on a hub (`spin`)
//   `UnderSea`         the water round the stern: drifting motes, light shafts from above, a sea bed far below
// Pure functions of their props (`f` frames): no clocks, no Math.random. Figures never live here. Illustrations, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./core";
import { rnd } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { chrome, copper, paintedMetal, rubber, steel } from "./materials";
import { Dots3D } from "./Face3D";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 12) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const IN = 0.0254;
/** a lit part that reads on a phone without blowing out under bloom: paint with a soft emissive tint */
export const shine = (color: string, k = 1) => mat("white", color, { emissive: color, emissiveIntensity: 0.18 + 0.42 * q(k, 8), roughness: 0.5, metalness: 0.15 });
/** steam inside a cut-open cylinder: see-through, tinted */
// thin enough that the piston and the cylinder wall read through it, bright enough to glow
const steamFill = (color: string, k: number) => mat("white", color, { emissive: color, emissiveIntensity: 0.4, transparent: true, opacity: 0.12 + 0.24 * q(k, 8), roughness: 1, metalness: 0, depthWrite: false });

export const TITANIC = {
  /** the engine: crankshaft height, crank radius (half the 75-inch stroke), connecting rod, crank spacing */
  shaftY: 1.6,
  crankR: (75 * IN) / 2,
  rod: 4.3,
  pitch: 3.7,
  /** cylinders fore to aft: LP, HP, IP, LP (bores in inches), their crank phase (radians) */
  bores: [97, 54, 84, 97] as const,
  kinds: ["lp", "hp", "ip", "lp"] as const,
  phase: [0, Math.PI * 0.5, Math.PI * 1.5, Math.PI],
  /** the order the steam uses them: HP (1), IP (2), then both LPs (0 and 3) */
  order: [1, 2, 0, 3] as const,
  cylBottom: 8.2,
  cylH: 2.9,
  /** the two engines' centre lines (z), the bulkhead behind them, the turbine's centre */
  engineZ: 4.6,
  bulkheadX: -9.4,
  turbineX: -15.5,
  turbineY: 3.2,
  turbineLen: 7.0,
  turbineR0: 1.55,
  turbineR1: 2.25,
  /** the stern: propeller diameters (wing 23.5 ft, centre 16.5 ft), the wing shafts' z */
  wingD: 7.16,
  midD: 5.03,
  wingZ: 6.6,
  colors: { hot: "#ffd27a", warm: "#ffb340", pale: "#cfe6ff", spent: "#9fb0c2", lit: "#38c8ff", gold: "#ffcf5a" },
} as const;

/** cylinder i (0..3, fore to aft): centre x, bottom and top y, radius. */
export function tripleCyl(i: number): { x: number; y0: number; y1: number; r: number } {
  const x = (1.5 - i) * TITANIC.pitch;
  const r = (TITANIC.bores[i]! * IN) / 2;
  return { x, y0: TITANIC.cylBottom, y1: TITANIC.cylBottom + TITANIC.cylH, r };
}

/** the crosshead's height above the crank centre line for a crank angle (exact slider-crank). */
function crossY(a: number) {
  const r = TITANIC.crankR, L = TITANIC.rod;
  return TITANIC.shaftY + r * Math.cos(a) + Math.sqrt(L * L - (r * Math.sin(a)) ** 2);
}

/** The cylinder colours by the steam in it: hot gold for fresh steam, paler as it weakens. */
export const steamTint = (i: number) => (TITANIC.kinds[i] === "hp" ? TITANIC.colors.hot : TITANIC.kinds[i] === "ip" ? TITANIC.colors.warm : TITANIC.colors.pale);

export type TripleEngineProps = Group & {
  f?: number; hit?: number | number[];
  /** the crankshaft's angle (radians); each crank at its own phase */
  crank?: number;
  /** 0 solid, 1 the cylinders' near halves cut away so the pistons and steam show */
  see?: number;
  /** steam in each cylinder (fore to aft), 0..1 */
  steam?: [number, number, number, number];
  /** each cylinder's casing lit (fore to aft), 0..1 */
  lit?: [number, number, number, number];
  /** which side the engine sits (+1 starboard: the cutaway faces out; -1 port) */
  side?: 1 | -1;
  /** the exhaust pipe from the LP cylinders lit (0..1) */
  exhaust?: number;
  /** the shaft out of the aft end lit gold (0..1) */
  shaftLit?: number;
  /** the valve chests' steam leaks puffing (0..1) */
  puff?: number;
};

const GREY = "#4d5559";
const DARK = "#2c3235";
const BRASS = "#c9a24a";

/** One triple-expansion engine, crankshaft along x at y = TITANIC.shaftY, centred at the origin. */
export const TripleEngine: React.FC<TripleEngineProps> = ({
  f = 0, hit, crank = 0, see = 0, steam = [0, 0, 0, 0], lit = [0, 0, 0, 0], side = 1, exhaust = 0, shaftLit = 0, puff = 0, ...g
}) => {
  const k = 1 + 0.015 * punch(f, hit);
  const T = TITANIC;
  const len = T.pitch * 4 + 1.2;
  const body = paintedMetal(GREY), dark = paintedMetal(DARK), bright = chrome("#d9dde2"), st = steel("#9aa1a8");
  const brass = copper(BRASS);
  // cylinder shell: a lathe with flanges top and bottom and lagging bands; the near half cut away on `see`
  const cut = q(see, 8);
  const shell = useMemo(() => {
    const m: Record<string, THREE.BufferGeometry> = {};
    for (const bore of [54, 84, 97]) {
      const r = (bore * IN) / 2 + 0.18;
      const pts = [
        new THREE.Vector2(r - 0.18, 0), new THREE.Vector2(r + 0.16, 0), new THREE.Vector2(r + 0.16, 0.14), new THREE.Vector2(r, 0.18),
        new THREE.Vector2(r, T.cylH - 0.18), new THREE.Vector2(r + 0.16, T.cylH - 0.14), new THREE.Vector2(r + 0.16, T.cylH), new THREE.Vector2(r - 0.18, T.cylH),
      ];
      m[`${bore}`] = new THREE.LatheGeometry(pts, 48, 0, Math.PI * 2);
      // keep the far half (away from the side the engine faces), so the cut-away faces the viewer outboard
      m[`${bore}c`] = new THREE.LatheGeometry(pts, 48, side > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI);
    }
    return m;
  }, [side]);
  // a connecting rod: tapered, with big and small ends
  return (
    <group scale={k} {...g}>
      {/* bedplate: a long box girder on the tank top, with the main bearing housings */}
      <mesh position={[0, 0.45, 0]} material={dark} {...sh}><BevelGeometry args={[len, 0.9, 3.2]} radius={0.08} /></mesh>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={`mb${i}`} position={[(2 - i) * T.pitch, T.shaftY - 0.2, 0]} material={body} {...sh}><BevelGeometry args={[0.7, 1.0, 2.2]} radius={0.06} /></mesh>
      ))}
      {/* bearing cap bolts */}
      {Array.from({ length: 5 }, (_, i) => [-0.75, 0.75].map((z) => (
        <mesh key={`bb${i}${z}`} position={[(2 - i) * T.pitch, T.shaftY + 0.33, z]} material={st}><cylinderGeometry args={[0.06, 0.06, 0.14, 8]} /></mesh>
      )))}
      {/* the crankshaft: journals, webs and pins at each crank's phase */}
      <mesh position={[0, T.shaftY, 0]} rotation-z={Math.PI / 2} material={shaftLit > 0.03 ? shine(T.colors.gold, shaftLit) : bright}><cylinderGeometry args={[0.32, 0.32, len, 24]} /></mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = crank + T.phase[i]!;
        const cx = tripleCyl(i).x;
        const py = T.shaftY + T.crankR * Math.cos(a), pz = T.crankR * Math.sin(a);
        const yC = crossY(a);
        const rodLen = Math.hypot(yC - py, pz);
        const rodA = Math.atan2(pz, yC - py);
        const c = tripleCyl(i);
        const pistonY = yC + 2.2;
        return (
          <group key={`cr${i}`}>
            {/* two crank webs and the pin */}
            {[-0.55, 0.55].map((dx) => (
              <group key={`w${dx}`} position={[cx + dx, T.shaftY, 0]} rotation-x={-a}>
                <mesh position={[0, T.crankR / 2, 0]} material={st} {...sh}><BevelGeometry args={[0.28, T.crankR + 0.9, 1.1]} radius={0.08} /></mesh>
              </group>
            ))}
            <mesh position={[cx, py, pz]} rotation-z={Math.PI / 2} material={bright}><cylinderGeometry args={[0.3, 0.3, 1.1, 20]} /></mesh>
            {/* the connecting rod from the crank pin up to the crosshead */}
            <group position={[cx, (py + yC) / 2, pz / 2]} rotation-x={rodA}>
              <mesh material={bright} {...sh}><cylinderGeometry args={[0.14, 0.2, rodLen, 16]} /></mesh>
              <mesh position={[0, -rodLen / 2, 0]} material={st}><BevelGeometry args={[0.5, 0.55, 0.75]} radius={0.06} /></mesh>
              <mesh position={[0, rodLen / 2, 0]} material={st}><BevelGeometry args={[0.36, 0.36, 0.5]} radius={0.05} /></mesh>
            </group>
            {/* crosshead block sliding in its guides, piston rod up into the cylinder */}
            <mesh position={[cx, yC, 0]} material={bright} {...sh}><BevelGeometry args={[0.8, 0.5, 0.7]} radius={0.05} /></mesh>
            {[-1, 1].map((sd) => (
              <mesh key={`gd${sd}`} position={[cx, (T.shaftY + 3.2 + T.cylBottom) / 2 + 0.6, sd * 0.62]} material={st}><boxGeometry args={[0.22, T.cylBottom - T.shaftY - 3.0, 0.12]} /></mesh>
            ))}
            <mesh position={[cx, (yC + pistonY) / 2, 0]} material={bright}><cylinderGeometry args={[0.13, 0.13, pistonY - yC, 14]} /></mesh>
            {/* the gland where the rod enters the cylinder */}
            <mesh position={[cx, c.y0 - 0.2, 0]} material={brass}><cylinderGeometry args={[0.3, 0.36, 0.4, 16]} /></mesh>
            {/* columns: two cast A-frames either side of the crank (fore and aft), bolted to the bedplate */}
            {[-1, 1].map((sd) => [-1, 1].map((fa) => (
              <group key={`col${sd}${fa}`} position={[cx + fa * 1.2, (T.shaftY + 0.6 + c.y0) / 2, sd * 1.35]} rotation-x={sd * -0.12}>
                {/* with the engine cut open, the near columns go glass-like so the rods and crossheads behind them read */}
                <mesh material={cut > 0.5 && sd === side ? xray("#cfe6ff", 0.16) : body} {...sh}><BevelGeometry args={[0.36, c.y0 - T.shaftY - 0.6, 0.42]} radius={0.06} /></mesh>
              </group>
            )))}
            {/* the piston inside, seen when the cylinder is cut open */}
            <group position={[cx, Math.min(c.y1 - 0.3, pistonY - T.cylBottom + c.y0 - 0.3), 0]}>
              <mesh material={st}><cylinderGeometry args={[c.r - 0.02, c.r - 0.02, 0.32, 40]} /></mesh>
              {[0.09, -0.09].map((y) => (<mesh key={`rg${y}`} position={[0, y, 0]} material={brass}><cylinderGeometry args={[c.r, c.r, 0.04, 40]} /></mesh>))}
            </group>
            {/* the steam inside: fills the cylinder above the piston */}
            {steam[i]! > 0.03 && (() => {
              const top = c.y1 - 0.15, bot = Math.min(c.y1 - 0.3, pistonY - T.cylBottom + c.y0 - 0.3) + 0.16;
              const h = Math.max(0.05, top - bot);
              return <mesh position={[cx, bot + h / 2, 0]} material={steamFill(steamTint(i), steam[i]!)}><cylinderGeometry args={[c.r - 0.05, c.r - 0.05, h, 40]} /></mesh>;
            })()}
            {/* the cylinder: the full shell, or the far half only when cut open */}
            <mesh geometry={shell[`${T.bores[i]}${cut > 0.5 ? "c" : ""}`]} position={[cx, c.y0, 0]} material={lit[i]! > 0.03 ? shine(T.colors.lit, lit[i]!) : body} {...sh} />
            {cut > 0.02 && cut <= 0.5 && <mesh position={[cx, c.y0 + T.cylH / 2, 0]} material={xray("#cfe6ff", 0.6)}><cylinderGeometry args={[c.r + 0.2, c.r + 0.2, T.cylH, 40, 1, true]} /></mesh>}
            {/* lagging bands */}
            {[0.7, 1.45, 2.2].map((y) => (
              <mesh key={`lb${y}`} position={[cx, c.y0 + y, 0]} rotation-x={cut > 0.5 ? -side * Math.PI / 2 : Math.PI / 2} material={brass}><torusGeometry args={[c.r + 0.19, 0.025, 6, 48, cut > 0.5 ? Math.PI : Math.PI * 2]} /></mesh>
            ))}
            {/* the cover on top with its ring of bolts, and the relief valve */}
            <mesh position={[cx, c.y1 + 0.1, 0]} material={body} {...sh}><cylinderGeometry args={[c.r + 0.1, c.r + 0.3, 0.22, 48]} /></mesh>
            <mesh position={[cx, c.y1 + 0.35, 0]} material={body}><cylinderGeometry args={[c.r * 0.55, c.r * 0.85, 0.3, 40]} /></mesh>
            {Array.from({ length: 16 }, (_, j) => {
              const b = (j / 16) * Math.PI * 2;
              return <mesh key={`cb${j}`} position={[cx + Math.cos(b) * (c.r + 0.2), c.y1 + 0.24, Math.sin(b) * (c.r + 0.2)]} material={st}><cylinderGeometry args={[0.045, 0.045, 0.1, 6]} /></mesh>;
            })}
            <mesh position={[cx + c.r * 0.4, c.y1 + 0.65, 0]} material={brass}><cylinderGeometry args={[0.1, 0.12, 0.35, 12]} /></mesh>
            {/* the valve chest beside the cylinder (the side away from the cutaway), a steam pipe stub and its valve rod */}
            <mesh position={[cx, c.y0 + T.cylH / 2, -side * (c.r + 0.75)]} material={body} {...sh}><BevelGeometry args={[0.95, T.cylH * 0.9, 0.9]} radius={0.1} /></mesh>
            <mesh position={[cx, c.y0 - 1.6, -side * (c.r + 0.75)]} material={bright}><cylinderGeometry args={[0.06, 0.06, 3.0, 10]} /></mesh>
            {/* the reversing gear's eccentric rods (Stephenson link), from the shaft up to the valve rod */}
            {[-0.25, 0.25].map((dx) => {
              const ea = crank + T.phase[i]! + Math.PI / 2 + (dx > 0 ? 0.6 : -0.6);
              const ey = T.shaftY + 0.45 * Math.cos(ea), ez = 0.45 * Math.sin(ea);
              const top: V3 = [cx + dx, c.y0 - 3.1, -side * (c.r + 0.75) * 0.75];
              const l = Math.hypot(top[1] - ey, top[2] - ez);
              return (
                <mesh key={`ec${dx}`} position={[cx + dx, (ey + top[1]) / 2, (ez + top[2]) / 2]} rotation-x={Math.atan2(top[2] - ez, top[1] - ey)} material={st}>
                  <cylinderGeometry args={[0.05, 0.05, l, 8]} />
                </mesh>
              );
            })}
            {/* steam puffing from the valve chest's gland */}
            {puff > 0.05 && <SteamPuff at={[cx, c.y0 + T.cylH + 0.2, -side * (c.r + 0.75)]} f={f + i * 17} k={puff} seed={`pf${i}${side}`} />}
          </group>
        );
      })}
      {/* receivers: the pipes that carry the steam from cylinder to cylinder (HP to IP, IP to both LPs), over the tops */}
      {(() => {
        const a = tripleCyl(0), b = tripleCyl(1), cc = tripleCyl(2), d = tripleCyl(3);
        const y = a.y1 + 0.95;
        const pipe = (x0: number, x1: number, r: number, key: string, m: THREE.Material) => (
          <mesh key={key} position={[(x0 + x1) / 2, y, -side * 0.9]} rotation-z={Math.PI / 2} material={m}><cylinderGeometry args={[r, r, Math.abs(x1 - x0), 20]} /></mesh>
        );
        return (
          <group>
            {pipe(b.x, cc.x, 0.42, "r1", paintedMetal("#5c666b"))}
            {pipe(a.x, d.x, 0.5, "r2", paintedMetal("#56605f"))}
            {[a, b, cc, d].map((c, i) => (
              <mesh key={`rd${i}`} position={[c.x, (c.y1 + y) / 2 + 0.2, -side * 0.9]} material={paintedMetal("#5c666b")}><cylinderGeometry args={[0.38, 0.38, y - c.y1, 16]} /></mesh>
            ))}
            {/* the main steam pipe arriving from forward, to the HP */}
            <mesh position={[b.x + 3.5, y + 0.7, -side * 0.9]} rotation-z={Math.PI / 2} material={copper("#b8763e")}><cylinderGeometry args={[0.3, 0.3, 7.5, 18]} /></mesh>
            <mesh position={[b.x, y + 0.35, -side * 0.9]} material={copper("#b8763e")}><cylinderGeometry args={[0.3, 0.3, 0.8, 16]} /></mesh>
            {/* the exhaust from the aft LP, down and aft toward the turbine */}
            <mesh position={[d.x - 1.6, d.y0 + 0.6, -side * 1.9]} rotation-z={Math.PI / 2} material={exhaust > 0.03 ? shine("#5f9fd0", exhaust) : paintedMetal("#56605f")}><cylinderGeometry args={[0.62, 0.62, 3.6, 24]} /></mesh>
            {[-1.2, -2.4, -3.2].map((dx) => (
              <mesh key={`ef${dx}`} position={[d.x + dx, d.y0 + 0.6, -side * 1.9]} rotation-z={Math.PI / 2} material={st}><torusGeometry args={[0.66, 0.05, 6, 28]} /></mesh>
            ))}
          </group>
        );
      })()}
      {/* platforms with gratings and handrails: one at the cylinder bottoms, one at the tops */}
      {[TITANIC.cylBottom - 0.35, TITANIC.cylBottom + TITANIC.cylH + 0.55].map((y, n) => (
        <group key={`pl${n}`}>
          {[-1, 1].map((sd) => (
            <group key={`pg${sd}`}>
              <mesh position={[0, y, sd * 2.55]} material={paintedMetal("#3a4043")} receiveShadow><boxGeometry args={[len, 0.06, 0.9]} /></mesh>
              {Array.from({ length: 24 }, (_, j) => (
                <mesh key={`gr${j}`} position={[-len / 2 + 0.3 + j * (len - 0.6) / 23, y + 0.04, sd * 2.55]} material={st}><boxGeometry args={[0.04, 0.02, 0.86]} /></mesh>
              ))}
              <mesh position={[0, y + 1.0, sd * 2.98]} rotation-z={Math.PI / 2} material={brass}><cylinderGeometry args={[0.035, 0.035, len, 8]} /></mesh>
              <mesh position={[0, y + 0.55, sd * 2.98]} rotation-z={Math.PI / 2} material={brass}><cylinderGeometry args={[0.025, 0.025, len, 8]} /></mesh>
              {Array.from({ length: 12 }, (_, j) => (
                <mesh key={`st${j}`} position={[-len / 2 + 0.3 + j * (len - 0.6) / 11, y + 0.5, sd * 2.98]} material={st}><cylinderGeometry args={[0.03, 0.03, 1.0, 6]} /></mesh>
              ))}
            </group>
          ))}
        </group>
      ))}
      {/* the turning gear wheel at the aft end and the thrust block */}
      <group position={[-len / 2 - 0.35, T.shaftY, 0]} rotation-z={Math.PI / 2}>
        <mesh rotation-y={crank} material={st}><cylinderGeometry args={[1.0, 1.0, 0.3, 48]} /></mesh>
        {Array.from({ length: 24 }, (_, j) => {
          const b = (j / 24) * Math.PI * 2 + crank;
          return <mesh key={`tg${j}`} position={[Math.cos(b) * 1.02, 0, Math.sin(b) * 1.02]} rotation-y={-b} material={st}><boxGeometry args={[0.1, 0.3, 0.14]} /></mesh>;
        })}
      </group>
      <mesh position={[-len / 2 - 1.5, T.shaftY - 0.2, 0]} material={body} {...sh}><BevelGeometry args={[1.6, 1.2, 1.6]} radius={0.1} /></mesh>
      <mesh position={[-len / 2 - 4, T.shaftY, 0]} rotation-z={Math.PI / 2} material={shaftLit > 0.03 ? shine(T.colors.gold, shaftLit) : bright}><cylinderGeometry args={[0.32, 0.32, 5, 20]} /></mesh>
    </group>
  );
};

/** A small rising puff of steam (round dots), pure in `f`. */
export const SteamPuff: React.FC<{ at: V3; f: number; k?: number; seed?: string; n?: number; color?: string; size?: number; rise?: number }> = ({ at, f, k = 1, seed = "puff", n = 26, color = "#e8eef4", size = 0.22, rise = 1.6 }) => {
  const pts = useMemo(() => {
    const out: V3[] = [];
    for (let i = 0; i < n; i++) {
      const life = ((f * 0.02 + rnd(seed, i)) % 1);
      const sp = 0.25 + 0.5 * rnd(seed, i + 99);
      const a = rnd(seed, i + 7) * Math.PI * 2;
      out.push([at[0] + Math.cos(a) * sp * life, at[1] + rise * life, at[2] + Math.sin(a) * sp * life]);
    }
    return out;
  }, [at[0], at[1], at[2], f, n, seed, rise]);
  return <Dots3D points={pts} color={color} size={size} opacity={0.55 * c01(k)} />;
};

export type SteamFlowProps = {
  /** the path (world points); the dots move from the first toward the last */
  path: V3[];
  f: number;
  /** how much of the path is filled (0..1), and how much flows (0 none) */
  k?: number;
  n?: number;
  speed?: number;
  size?: number;
  /** spread round the path's line */
  spread?: number;
  color?: string;
  opacity?: number;
  seed?: string;
};

/** Steam (round dots) streaming along a path: `k` fills it from its start, `f` moves the dots. */
export const SteamFlow: React.FC<SteamFlowProps> = ({ path, f, k = 1, n = 120, speed = 0.012, size = 0.16, spread = 0.25, color = TITANIC.colors.pale, opacity = 0.85, seed = "flow" }) => {
  const lens = useMemo(() => {
    const l = [0];
    for (let i = 1; i < path.length; i++) l.push(l[i - 1]! + Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1], path[i]![2] - path[i - 1]![2]));
    return l;
  }, [path]);
  const total = lens[lens.length - 1] || 1;
  const pts = useMemo(() => {
    const out: V3[] = [];
    const reach = c01(k);
    for (let i = 0; i < n; i++) {
      const u = (rnd(seed, i) + f * speed) % 1;
      if (u > reach) continue;
      const s = u * total;
      let j = 1;
      while (j < lens.length - 1 && lens[j]! < s) j++;
      const a = path[j - 1]!, b = path[j]!;
      const t = (s - lens[j - 1]!) / Math.max(1e-6, lens[j]! - lens[j - 1]!);
      const jx = (rnd(seed, i + 300) - 0.5) * 2 * spread, jy = (rnd(seed, i + 600) - 0.5) * 2 * spread, jz = (rnd(seed, i + 900) - 0.5) * 2 * spread;
      out.push([a[0] + (b[0] - a[0]) * t + jx, a[1] + (b[1] - a[1]) * t + jy, a[2] + (b[2] - a[2]) * t + jz]);
    }
    return out;
  }, [path, f, k, n, speed, spread, seed, total, lens]);
  if (k <= 0.01) return null;
  return <Dots3D points={pts} color={color} size={size} opacity={opacity} />;
};

export type TurbineLPProps = Group & {
  f?: number; hit?: number | number[];
  /** the rotor's angle (radians) */
  spin?: number;
  /** the casing's top half lifted away (0 closed, 1 fully up and clear) */
  open?: number;
  /** the rotor's blade rings lit ring by ring along the drum (0..1), the casing lit (0..1) */
  rings?: number;
  lit?: number;
  /** motion blur of fast blades (0..1) */
  blur?: number;
  /** the output shaft lit gold */
  shaftLit?: number;
};

const dsCache = new WeakMap<THREE.Material, THREE.Material>();
/** the same material drawn from both sides (an open casing half is seen from inside and out) */
const twoSided = (m: THREE.Material): THREE.Material => {
  let d = dsCache.get(m);
  if (!d) { d = m.clone(); d.side = THREE.DoubleSide; dsCache.set(m, d); }
  return d;
};

/** The low-pressure Parsons turbine: axis along x, steam in at +x (its front), out at -x, centred at the origin. */
export const TurbineLP: React.FC<TurbineLPProps> = ({ f = 0, hit, spin = 0, open = 0, rings = 0, lit = 0, blur = 0, shaftLit = 0, ...g }) => {
  const T = TITANIC;
  const k = 1 + 0.02 * punch(f, hit);
  const L = T.turbineLen;
  const rAt = (u: number) => T.turbineR0 + (T.turbineR1 - T.turbineR0) * u;
  const casing = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(new THREE.Vector2(rAt(u) + 0.35, (0.5 - u) * L)); }
    return pts;
  }, []);
  const lower = useMemo(() => new THREE.LatheGeometry(casing, 40, Math.PI / 2, Math.PI), [casing]);
  const upper = useMemo(() => new THREE.LatheGeometry(casing, 40, -Math.PI / 2, Math.PI), [casing]);
  const NR = 14;
  const body = paintedMetal("#4a5357"), st = steel("#a9b0b6"), bright = chrome("#dfe3e8");
  const lift = 3.2 * Math.sin(Math.PI * 0.5 * c01(open)), aside = 6.5 * c01(open) ** 2;
  const drumR = 1.0;
  const blade = useMemo(() => new THREE.BoxGeometry(0.04, 1, 0.16), []);
  return (
    <group scale={k} {...g}>
      {/* the lower casing half, its flange and feet */}
      <mesh geometry={lower} rotation-z={Math.PI / 2} material={twoSided(body)} {...sh} />
      <mesh position={[0, 0, 0]} material={st}><boxGeometry args={[L, 0.12, (T.turbineR1 + 0.6) * 2]} /></mesh>
      {[-1, 1].map((sd) => [-0.35, 0.35].map((u) => (
        <mesh key={`ft${sd}${u}`} position={[u * L, -rAt(0.5 - u) - 0.5, sd * 1.2]} material={paintedMetal("#33393c")} {...sh}><BevelGeometry args={[0.9, 1.2, 0.6]} radius={0.06} /></mesh>
      )))}
      {/* flange bolts along the split line */}
      {[-1, 1].map((sd) => Array.from({ length: 12 }, (_, j) => (
        <mesh key={`fb${sd}${j}`} position={[-L / 2 + 0.3 + j * (L - 0.6) / 11, 0.1, sd * (rAt(j / 11) + 0.5)]} material={st}><cylinderGeometry args={[0.05, 0.05, 0.12, 6]} /></mesh>
      )))}
      {/* the upper casing half: lifts straight up on `open` */}
      {open < 0.9 && <group position={[0, lift, -aside]} rotation-x={-0.5 * c01(open)}>
        <mesh geometry={upper} rotation-z={Math.PI / 2} material={twoSided(lit > 0.03 ? shine(T.colors.lit, lit) : body)} {...sh} />
        <mesh position={[0, 0.02, 0]} material={st}><boxGeometry args={[L, 0.1, (T.turbineR1 + 0.6) * 2]} /></mesh>
        {/* the steam inlet on its front top */}
        <mesh position={[L * 0.38, rAt(0.12) + 0.75, 0]} material={body}><cylinderGeometry args={[0.6, 0.7, 0.9, 24]} /></mesh>
      </group>}
      {/* with the lid away, the steam inlet stands on its own stub at the front */}
      {open >= 0.9 && <mesh position={[L * 0.38, rAt(0.12) + 0.75, 0]} material={body}><cylinderGeometry args={[0.6, 0.7, 0.9, 24]} /></mesh>}
      {/* the rotor: a drum with rings of blades, taller toward the exhaust end */}
      <group rotation-x={spin}>
        <mesh rotation-z={Math.PI / 2} material={st} {...sh}><cylinderGeometry args={[drumR, drumR * 1.05, L * 0.86, 36]} /></mesh>
        {Array.from({ length: NR }, (_, r) => {
          const u = r / (NR - 1);
          const x = (0.43 - u * 0.86) * L;
          const h = rAt(u) - drumR - 0.05;
          const n = 40 + r * 3;
          const on = rings >= (r + 0.5) / NR;
          const m = on ? shine(T.colors.gold, 0.5 + 0.5 * rings) : bright;
          return (
            <group key={`ring${r}`} position={[x, 0, 0]}>
              <mesh rotation-z={Math.PI / 2} material={st}><cylinderGeometry args={[drumR + 0.04, drumR + 0.04, 0.12, 36]} /></mesh>
              <Blades n={n} r0={drumR} h={h} geo={blade} material={m} />
              {blur > 0.05 && <mesh rotation-z={Math.PI / 2} material={xray(on ? T.colors.gold : "#dfe3e8", 0.35 * q(blur))}><cylinderGeometry args={[drumR + h, drumR + h, 0.16, 36, 1, true]} /></mesh>}
            </group>
          );
        })}
      </group>
      {/* the shaft out of the exhaust end, with its coupling */}
      <mesh position={[-L / 2 - 2.2, 0, 0]} rotation-z={Math.PI / 2} material={shaftLit > 0.03 ? shine(T.colors.gold, shaftLit) : bright}><cylinderGeometry args={[0.36, 0.36, 4.4, 24]} /></mesh>
      <mesh position={[-L / 2 - 0.6, 0, 0]} rotation-z={Math.PI / 2} rotation-y={spin} material={st}><cylinderGeometry args={[0.7, 0.7, 0.3, 24]} /></mesh>
      <mesh position={[L / 2 + 0.6, 0, 0]} rotation-z={Math.PI / 2} material={st}><cylinderGeometry args={[0.3, 0.3, 1.2, 18]} /></mesh>
    </group>
  );
};

/** n blades round a hub of radius r0, each h long, instanced (the blade geometry is 1 unit tall). */
const Blades: React.FC<{ n: number; r0: number; h: number; geo: THREE.BufferGeometry; material: THREE.Material; twist?: number }> = ({ n, r0, h, geo, material, twist = 0.5 }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      o.position.set(0, Math.cos(a) * (r0 + h / 2), Math.sin(a) * (r0 + h / 2));
      o.rotation.set(a, twist, 0);
      o.scale.set(1, h, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [n, r0, h, twist, geo]);
  // the material is a prop, not a constructor arg: changing it (a ring lighting up) must not rebuild the mesh and lose its matrices
  return <instancedMesh ref={ref} args={[geo, undefined, n]} material={material} castShadow />;
};

/** One ring of turbine blades on a hub (the kettle beat's small model); axis along x. */
export const BladeRing3D: React.FC<Group & { spin?: number; r0?: number; h?: number; n?: number; lit?: number }> = ({ spin = 0, r0 = 0.25, h = 0.35, n = 28, lit = 0, ...g }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(0.015, 1, 0.07), []);
  return (
    <group {...g}>
      <group rotation-x={spin}>
        <mesh rotation-z={Math.PI / 2} material={steel("#a9b0b6")}><cylinderGeometry args={[r0, r0, 0.1, 32]} /></mesh>
        <Blades n={n} r0={r0} h={h} geo={geo} material={lit > 0.03 ? shine(TITANIC.colors.gold, lit) : chrome("#dfe3e8")} />
      </group>
      <mesh position={[-0.2, 0, 0]} rotation-z={Math.PI / 2} material={chrome("#cfd4da")}><cylinderGeometry args={[0.03, 0.03, 0.5, 10]} /></mesh>
      <mesh position={[-0.35, -0.35, 0]} material={paintedMetal("#2c3235")}><BevelGeometry args={[0.12, 0.7, 0.2]} radius={0.02} /></mesh>
      <mesh position={[-0.35, -0.72, 0]} material={paintedMetal("#2c3235")}><BevelGeometry args={[0.5, 0.06, 0.4]} radius={0.02} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- the stern

function bladeShape(len: number, chord: number) {
  const s = new THREE.Shape();
  s.moveTo(0, -chord * 0.3);
  s.bezierCurveTo(len * 0.3, -chord * 0.7, len * 0.8, -chord * 0.75, len, -chord * 0.1);
  s.bezierCurveTo(len * 0.95, chord * 0.35, len * 0.45, chord * 0.5, 0, chord * 0.25);
  s.closePath();
  return s;
}

/** A bronze propeller: `blades` on a boss, axis along x, `d` diameter, turned by `angle`. */
export const Propeller3D: React.FC<Group & { d: number; blades?: number; angle?: number; lit?: number; blur?: number; hand?: 1 | -1 }> = ({ d, blades = 3, angle = 0, lit = 0, blur = 0, hand = 1, ...g }) => {
  const len = d / 2 - d * 0.1;
  const geo = useMemo(() => new THREE.ExtrudeGeometry(bladeShape(len, d * 0.27), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }), [len, d]);
  const bronze = lit > 0.03 ? copper(lit > 0.5 ? "#e6b25c" : "#d09a4e") : copper("#b98a45");
  return (
    <group {...g}>
      <group rotation-x={angle * hand}>
        <mesh rotation-z={Math.PI / 2} material={copper("#a9773a")} {...sh}><cylinderGeometry args={[d * 0.1, d * 0.12, d * 0.24, 28]} /></mesh>
        <mesh position={[-d * 0.16, 0, 0]} rotation-z={-Math.PI / 2} material={copper("#a9773a")}><coneGeometry args={[d * 0.1, d * 0.14, 28]} /></mesh>
        {Array.from({ length: blades }, (_, i) => (
          <group key={`b${i}`} rotation-x={(i / blades) * Math.PI * 2}>
            <mesh geometry={geo} position={[0, d * 0.08, 0]} rotation-z={Math.PI / 2} rotation-x={0.55 * hand} material={bronze} {...sh} />
          </group>
        ))}
        {blur > 0.05 && <mesh rotation-z={Math.PI / 2} material={xray(lit > 0.03 ? TITANIC.colors.gold : "#e0b070", 0.4 * q(blur))}><cylinderGeometry args={[d / 2, d / 2, 0.3, 40, 1, true]} /></mesh>}
      </group>
    </group>
  );
};

/** the hull's half-breadth (z) at station x (metres from the stern post, +x forward) and height y above the keel */
function hullZ(x: number, y: number) {
  const sm = (e0: number, e1: number, v: number) => { const t = c01((v - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const low = 13.5 * Math.pow(sm(0, 30, x), 0.75), up = 13.5 * (0.5 + 0.5 * sm(-2, 24, x)), w = sm(3, 12, y);
  return Math.max(0.15, ((1 - w) * low + w * up) * (0.55 + 0.45 * Math.sqrt(c01(y / 2.2))));
}

export type TitanicSternProps = Group & {
  f?: number; hit?: number | number[];
  /** the wing propellers' and the middle propeller's angles */
  wing?: number; mid?: number;
  /** lit 0..1 */
  wingLit?: number; midLit?: number;
  /** motion blur */
  wingBlur?: number; midBlur?: number;
  /** 0 solid hull, 1 see-through */
  ghost?: number;
  /** the shafts lit gold inside the hull (wing, middle) */
  wingShaft?: number; midShaft?: number;
  /** a glowing "?" where the middle propeller's engine should be (0..1) */
  ask?: number;
  /** where the "?" stands on the hull, stern-local [x, y] (default [10, 5.8]); it sits on the starboard plating there */
  askAt?: [number, number];
};

/** Titanic's stern from the stern post (x = 0) forward to x = 40, keel on y = 0, the waterline at y = 10.5. */
export const TitanicStern: React.FC<TitanicSternProps> = ({ f = 0, hit, wing = 0, mid = 0, wingLit = 0, midLit = 0, wingBlur = 0, midBlur = 0, ghost = 0, wingShaft = 0, midShaft = 0, ask = 0, askAt = [10, 5.8], ...g }) => {
  const T = TITANIC;
  const k = 1 + 0.01 * punch(f, hit);
  // the hull: one lofted surface from the flat keel up to the counter, red below the waterline, black above
  const hull = useMemo(() => {
    const NX = 48, NY = 22, H = 17, WL = 10.5;
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const red = new THREE.Color("#8a2e24"), black = new THREE.Color("#16191d"), boot = new THREE.Color("#e8e4da");
    for (let i = 0; i <= NX; i++) {
      const x = (i / NX) * 42;
      for (let j = 0; j <= NY; j++) {
        const y = j === 0 ? 0 : H * ((j - 1) / (NY - 1));
        const sm = (e0: number, e1: number, v: number) => { const t = c01((v - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
        const low = 13.5 * Math.pow(sm(0, 30, x), 0.75);
        const up = 13.5 * (0.5 + 0.5 * sm(-2, 24, x));
        const w = sm(3, 12, y);
        const bilge = 0.55 + 0.45 * Math.sqrt(c01(y / 2.2));
        const over = y > 11 ? (y - 11) * 0.85 : 0;
        const zz = j === 0 ? 0 : Math.max(0.15, ((1 - w) * low + w * up) * bilge);
        pos.push(x - over, y, zz);
        const c = Math.abs(y - WL) < 0.35 ? boot : y < WL ? red : black;
        col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
      const a = i * (NY + 1) + j, b = a + NY + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }, []);
  const hullM = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide }), []);
  const red = ghost > 0.05 ? xray("#ff8a6a", 0.35 + 0.5 * (1 - q(ghost))) : paintedMetal("#7a2a22");
    const wingR = T.wingD / 2;
  const shaftY = 4.6;
  return (
    <group scale={k} {...g}>
      {/* the two halves of the hull (red below the waterline, black above) */}
      {[1, -1].map((sd) => (
        <group key={`h${sd}`} scale={[1, 1, sd]}>
          <mesh geometry={hull} material={ghost > 0.05 ? red : hullM} {...sh} />
        </group>
      ))}
      {/* the boot-topping line, and rivet seams along the hull's strakes */}
      {ghost < 0.5 && [1, -1].map((sd) => [2.5, 5, 7.5].map((y) => (
        <mesh key={`sk${sd}${y}`} position={[22, y, sd * (hullZ(22, y) + 0.02)]} material={paintedMetal("#5d1f19")}><boxGeometry args={[36, 0.06, 0.04]} /></mesh>
      )))}
      {/* the rudder on its stock behind the middle propeller */}
      <group position={[-2.6, 0, 0]}>
        <mesh position={[-1.8, 7.2, 0]} material={ghost > 0.05 ? xray("#ff8a6a", 0.5) : paintedMetal("#6a241d")} {...sh}><BevelGeometry args={[4.6, 13.5, 0.55]} radius={0.2} /></mesh>
        <mesh position={[0.3, 8.5, 0]} material={steel("#8a9096")}><cylinderGeometry args={[0.3, 0.3, 17, 14]} /></mesh>
        {[2, 5, 8, 11].map((y) => (<mesh key={`pn${y}`} position={[0.3, y, 0]} material={steel("#6c737a")}><boxGeometry args={[0.9, 0.35, 0.9]} /></mesh>))}
      </group>
      {/* the middle propeller in its aperture ahead of the rudder, on its short shaft from the turbine room */}
      <Propeller3D d={T.midD} blades={4} angle={mid} lit={midLit} blur={midBlur} position={[-1.2, shaftY, 0]} />
      <mesh position={[6, shaftY, 0]} rotation-z={Math.PI / 2} material={midShaft > 0.03 ? shine(T.colors.gold, midShaft) : chrome("#cfd4da")}><cylinderGeometry args={[0.35, 0.35, 14, 18]} /></mesh>
      {/* the wing propellers on long shafts out of the bossings either side */}
      {[1, -1].map((sd) => (
        <group key={`w${sd}`}>
          <Propeller3D d={T.wingD} blades={3} angle={wing} hand={sd > 0 ? 1 : -1} lit={wingLit} blur={wingBlur} position={[9.5, shaftY + 0.4, sd * T.wingZ]} />
          {/* the bossing: a long faired sleeve round the shaft where it leaves the hull */}
          <mesh position={[15.5, shaftY + 0.4, sd * (T.wingZ - 0.5)]} rotation-z={Math.PI / 2} rotation-x={sd * 0.1} material={red} {...sh}><cylinderGeometry args={[0.95, 0.7, 10, 24]} /></mesh>
          <mesh position={[20, shaftY + 0.4, sd * T.wingZ]} rotation-z={Math.PI / 2} material={wingShaft > 0.03 ? shine(T.colors.gold, wingShaft) : chrome("#cfd4da")}><cylinderGeometry args={[0.32, 0.32, 20, 18]} /></mesh>
          {/* the A-bracket that holds the shaft's end */}
          <mesh position={[10.8, shaftY - 1.2, sd * (T.wingZ - 1.6)]} rotation-x={sd * 0.9} material={red}><BevelGeometry args={[0.7, 4.2, 0.35]} radius={0.1} /></mesh>
        </group>
      ))}
      {/* the "?" on the hull plate where the middle propeller's engine should be */}
      {ask > 0.03 && (
        <group position={[askAt[0], askAt[1], hullZ(askAt[0], askAt[1]) + 0.15]}>
          <mesh rotation-z={-0.3 * Math.PI} material={glow(TITANIC.colors.warm, 0.8 * q(ask))}><torusGeometry args={[0.9, 0.2, 10, 28, Math.PI * 1.3]} /></mesh>
          <mesh position={[0.08, -1.3, 0]} material={glow(TITANIC.colors.warm, 0.8 * q(ask))}><cylinderGeometry args={[0.2, 0.2, 0.8, 10]} /></mesh>
          <mesh position={[0.08, -2.15, 0]} material={glow(TITANIC.colors.warm, 0.8 * q(ask))}><sphereGeometry args={[0.24, 12, 10]} /></mesh>
        </group>
      )}
      {/* a wake of churned water behind each turning propeller */}
      <SteamFlow path={[[-2.4, shaftY, 0], [-12, shaftY + 1, 0]]} f={f} k={Math.min(1, 0.4 + midBlur)} n={60} speed={0.03} size={0.35} spread={1.2 + midBlur} color="#d8f0ff" opacity={0.35} seed="wakeM" />
      {[1, -1].map((sd) => (
        <SteamFlow key={`wk${sd}`} path={[[8.2, shaftY + 0.4, sd * T.wingZ], [-6, shaftY + 1.4, sd * (T.wingZ + 1)]]} f={f} k={0.5} n={40} speed={0.014} size={0.35} spread={1.6} color="#d8f0ff" opacity={0.3} seed={`wk${sd}`} />
      ))}
      {wingR > 0 && null}
    </group>
  );
};

/** The water round the stern: drifting motes, light shafts from above, a sand bed far below. */
export const UnderSea: React.FC<{ f: number; n?: number; r?: number; seed?: string }> = ({ f, n = 220, r = 40, seed = "sea" }) => {
  const motes = useMemo(() => {
    const out: V3[] = [];
    for (let i = 0; i < n; i++) {
      const y = ((rnd(seed, i) * 30 + f * 0.01 * (0.5 + rnd(seed, i + 5))) % 30) - 6;
      out.push([(rnd(seed, i + 1) - 0.5) * r * 2, y, (rnd(seed, i + 2) - 0.5) * r * 2]);
    }
    return out;
  }, [f, n, r, seed]);
  return (
    <group>
      <Dots3D points={motes} color="#cfeaff" size={0.12} opacity={0.5} />
      {Array.from({ length: 0 }, (_, i) => (
        <mesh key={`ray${i}`} position={[(rnd(seed, i + 40) - 0.5) * 50, 14, (rnd(seed, i + 50) - 0.5) * 30]} rotation-z={0.25 + 0.05 * Math.sin(f / 60 + i)} material={xray("#a8e6ff", 0.22)}>
          <cylinderGeometry args={[0.6, 2.6, 34, 12, 1, true]} />
        </mesh>
      ))}
      <mesh position={[0, -8, 0]} rotation-x={-Math.PI / 2} material={paintedMetal("#2b3a34")} receiveShadow><planeGeometry args={[220, 220]} /></mesh>
    </group>
  );
};

/** A row of Scotch boiler fronts, each with its furnace doors (3 or 4) glowing on `fire`; faces +x, centred on z. */
export const BoilerFace: React.FC<Group & { n?: number; fire?: number; f?: number }> = ({ n = 4, fire = 0, f = 0, ...g }) => {
  const R = 2.4, gap = 5.3;
  const glowK = q(fire) * (0.85 + 0.15 * Math.sin(f / 5));
  return (
    <group {...g}>
      {Array.from({ length: n }, (_, i) => {
        const z = (i - (n - 1) / 2) * gap;
        return (
          <group key={`b${i}`} position={[0, R + 0.3, z]}>
            <mesh rotation-z={Math.PI / 2} material={paintedMetal("#3c4246")} {...sh}><cylinderGeometry args={[R, R, 3, 48]} /></mesh>
            <mesh position={[1.52, 0, 0]} rotation-z={Math.PI / 2} material={paintedMetal("#2f3538")}><cylinderGeometry args={[R + 0.08, R + 0.08, 0.08, 48]} /></mesh>
            {Array.from({ length: 24 }, (_, j) => {
              const a = (j / 24) * Math.PI * 2;
              return <mesh key={`rv${j}`} position={[1.58, Math.cos(a) * (R - 0.12), Math.sin(a) * (R - 0.12)]} material={steel("#80878e")}><sphereGeometry args={[0.05, 6, 4]} /></mesh>;
            })}
            {[-1.2, 0, 1.2].map((dz) => (
              <group key={`d${dz}`} position={[1.6, -0.9, dz]}>
                <mesh material={glowK > 0.03 ? glow("#ff7a2a", 0.4 + 0.6 * glowK) : paintedMetal("#161a1c")}><cylinderGeometry args={[0.45, 0.45, 0.06, 24]} /></mesh>
                <mesh position={[0.05, 0, 0]} rotation-z={Math.PI / 2} material={steel("#6d737a")}><torusGeometry args={[0.47, 0.05, 6, 24]} /></mesh>
                <mesh position={[0.1, 0.2, 0.3]} material={steel("#8b9299")}><boxGeometry args={[0.06, 0.06, 0.35]} /></mesh>
              </group>
            ))}
            {/* gauge glasses and the brass steam valve on top */}
            <mesh position={[1.62, 1.2, 0.9]} material={copper(BRASS)}><cylinderGeometry args={[0.06, 0.06, 0.8, 8]} /></mesh>
            <mesh position={[0, R + 0.3, 0]} material={copper(BRASS)}><cylinderGeometry args={[0.25, 0.3, 0.6, 14]} /></mesh>
          </group>
        );
      })}
      {/* the stokehold floor plates */}
      <mesh position={[3.5, 0.02, 0]} material={steel("#4b5157")} receiveShadow><boxGeometry args={[5, 0.04, gap * n]} /></mesh>
    </group>
  );
};

/** A brass revolution counter on a pedestal, facing +z: the needle sweeps on `k` (0..1). No numbers. */
export const RevDial3D: React.FC<Group & { k?: number; lit?: number; r?: number }> = ({ k = 0, lit = 0, r = 0.55, ...g }) => {
  const a = Math.PI * 0.75 - Math.PI * 1.5 * c01(k);
  return (
    <group {...g}>
      <mesh rotation-x={Math.PI / 2} material={copper(BRASS)} {...sh}><cylinderGeometry args={[r + 0.08, r + 0.08, 0.16, 40]} /></mesh>
      <mesh position={[0, 0, 0.085]} rotation-x={Math.PI / 2} material={paintedMetal(lit > 0.5 ? "#f6efdc" : "#e6dfcc")}><cylinderGeometry args={[r, r, 0.01, 40]} /></mesh>
      {Array.from({ length: 11 }, (_, i) => {
        const b = Math.PI * 0.75 - (Math.PI * 1.5 * i) / 10;
        return <mesh key={`t${i}`} position={[Math.cos(b) * r * 0.85, Math.sin(b) * r * 0.85, 0.095]} rotation-z={b} material={paintedMetal("#1c1c1c")}><boxGeometry args={[r * 0.14, 0.02, 0.01]} /></mesh>;
      })}
      <mesh position={[Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, 0.11]} rotation-z={a} material={paintedMetal("#b0201a")}><boxGeometry args={[r * 0.75, 0.035, 0.012]} /></mesh>
      <mesh position={[0, 0, 0.12]} rotation-x={Math.PI / 2} material={copper(BRASS)}><cylinderGeometry args={[0.05, 0.05, 0.04, 12]} /></mesh>
      <mesh position={[0, -r - 0.9, -0.05]} material={paintedMetal("#2c3235")}><BevelGeometry args={[0.3, 1.8, 0.3]} radius={0.04} /></mesh>
    </group>
  );
};

/** A steel kettle on a gas ring, spout toward +x: `lid` 0..1 lifts and tilts it, `flame` lights the ring. */
export const Kettle3D: React.FC<Group & { lid?: number; flame?: number; f?: number }> = ({ lid = 0, flame = 1, f = 0, ...g }) => {
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const r = 0.05 + 0.55 * Math.sin(Math.PI * (0.08 + 0.84 * u)) * (1 - 0.35 * u);
      pts.push(new THREE.Vector2(Math.max(0.02, u > 0.96 ? 0.2 : r), u * 0.9));
    }
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const spout = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.45, 0.25, 0), new THREE.Vector3(0.72, 0.42, 0), new THREE.Vector3(0.9, 0.72, 0)]), 20, 0.065, 12), []);
  const handle = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.2, 0.86, 0), new THREE.Vector3(-0.05, 1.22, 0), new THREE.Vector3(0.2, 1.22, 0), new THREE.Vector3(0.3, 0.84, 0)]), 24, 0.04, 10), []);
  const flick = 0.85 + 0.15 * Math.sin(f / 3);
  return (
    <group {...g}>
      {/* the gas ring: a cast grate and a ring of blue flames */}
      <mesh position={[0, 0.04, 0]} material={paintedMetal("#1d2023")}><cylinderGeometry args={[0.5, 0.55, 0.08, 32]} /></mesh>
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={`gr${i}`} position={[0, 0.1, 0]} rotation-y={(i * Math.PI) / 4} material={steel("#3a3f44")}><boxGeometry args={[1.2, 0.04, 0.05]} /></mesh>
      ))}
      {flame > 0.03 && Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <mesh key={`fl${i}`} position={[Math.cos(a) * 0.3, 0.14, Math.sin(a) * 0.3]} material={glow("#4aa8ff", 0.6 * q(flame) * flick)}><coneGeometry args={[0.04, 0.14 * (0.8 + 0.3 * rnd("fl", i + Math.floor(f / 4))), 6]} /></mesh>;
      })}
      <group position={[0, 0.14, 0]}>
        <mesh geometry={body} material={chrome("#d4d8dd")} {...sh} />
        <mesh geometry={spout} material={chrome("#cfd3d8")} />
        <mesh geometry={handle} material={rubber("#1f2226")} />
        {/* the lid with its knob, lifted and tipped by the steam */}
        <group position={[0, 0.9 + 0.12 * c01(lid), 0]} rotation-z={0.25 * c01(lid)}>
          <mesh material={chrome("#dce0e5")}><cylinderGeometry args={[0.2, 0.22, 0.05, 32]} /></mesh>
          <mesh position={[0, 0.06, 0]} material={rubber("#1f2226")}><sphereGeometry args={[0.05, 12, 8]} /></mesh>
        </group>
      </group>
    </group>
  );
};

/** A pipe along straight runs between `points`, radius `r`, with a flange at each bend. */
export const PipeRun: React.FC<{ points: V3[]; r?: number; material: THREE.Material; flange?: boolean }> = ({ points, r = 0.5, material, flange = true }) => (
  <group>
    {points.slice(1).map((b, i) => {
      const a = points[i]!;
      const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const l = d.length() || 1;
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      return (
        <group key={`s${i}`}>
          <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={quat} material={material} castShadow><cylinderGeometry args={[r, r, l, 20]} /></mesh>
          {flange && <mesh position={b} material={material}><sphereGeometry args={[r * 1.06, 16, 12]} /></mesh>}
        </group>
      );
    })}
  </group>
);

export default TripleEngine;
