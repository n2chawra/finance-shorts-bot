// HomeWiring (2026-12-28, for v-20261228-21, the home circuit breaker): the house around a breaker, in world units
// (1 = 10 cm): a plaster wall on studs with a cut-away window (`PlasterWall`), the sheathed two-wire-plus-ground cable
// in it (`HouseCable`: warmth creeping along it, a surge bead, the whole cable flooding with light, smoke and small
// flames on its jacket, the jacket cut open to show the conductors), a duplex wall outlet with a plug (`WallOutlet`),
// a portable space heater with glowing elements and a fan (`SpaceHeater`), a wall clock (`WallClock`), a picture nail and
// a claw hammer (`Nail`, `Hammer`), an upright vacuum cleaner (`UprightVacuum`), an electric kettle on its base
// (`Kettle`), a ceiling light (`CeilingLamp`), a hand that points, presses or grips (`Hand3D`), an eye that blinks
// (`Eye3D`) and rising smoke (`Smoke3D`). Pure functions of their props: no clocks, no Math.random (seeded `rnd`).
// No text or figure is drawn here.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, ceramic, chrome, concrete, copper, paintedMetal, plastic, rubber, steel } from "./materials";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const TAU = Math.PI * 2;

export const HOME = { plaster: "#e8e2d6", stud: "#c9a36b", jacket: "#efe6cf", hot: "#ff6a2a", warm: "#ffb347", surge: "#fff2c8", flame: "#ff8a2a" } as const;

/** A point along a polyline at u (0..1, by length), and the direction there. */
export function pathAt(pts: V3[], u: number): { p: V3; d: V3 } {
  const seg: number[] = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1]!, b = pts[i]!; const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
  let d = c01(u) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]! || i === seg.length - 1) {
      const k = seg[i]! > 0 ? Math.min(1, d / seg[i]!) : 0, a = pts[i]!, b = pts[i + 1]!;
      const l = seg[i]! || 1;
      return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l] };
    }
    d -= seg[i]!;
  }
  return { p: pts[pts.length - 1]!, d: [0, 1, 0] };
}

/** A plaster wall in the x-y plane, its face at z = 0, `w` × `h`, centred on x, standing on y = 0, with studs behind it
 * and a rectangular cut-away window `hole` [x0, y0, x1, y1] opened by `cut` 0..1 (the plaster falls back to show the
 * cavity, studs and whatever is drawn in it at z < 0). `color` paints it; `base` adds a skirting board. */
export const PlasterWall: React.FC<Group & { w?: number; h?: number; hole?: [number, number, number, number]; cut?: number; color?: string; base?: boolean; studs?: number[] }> = ({
  w = 30, h = 26, hole, cut = 0, color = HOME.plaster, base = true, studs, ...g
}) => {
  const wall = useMemo(() => concrete(color, [3, 3]), [color]);
  const k = c01(cut);
  const pieces: [number, number, number, number][] = [];
  if (hole && k > 0.01) {
    const [x0, y0, x1, y1] = hole;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const hw = ((x1 - x0) / 2) * k, hh = ((y1 - y0) / 2) * k;
    const L = cx - hw, R = cx + hw, B = cy - hh, T = cy + hh;
    pieces.push([-w / 2, 0, L, h], [R, 0, w / 2, h], [L, 0, R, B], [L, T, R, h]);
  } else pieces.push([-w / 2, 0, w / 2, h]);
  const studXs = studs ?? Array.from({ length: Math.floor(w / 4) + 1 }, (_, i) => -w / 2 + 0.6 + i * 4.06);
  return (
    <group {...g}>
      {pieces.filter(([a, b, c, d]) => c - a > 0.01 && d - b > 0.01).map(([a, b, c, d], i) => (
        <mesh key={i} position={[(a + c) / 2, (b + d) / 2, -0.065]} material={wall} receiveShadow castShadow><boxGeometry args={[c - a, d - b, 0.13]} /></mesh>
      ))}
      {hole && k > 0.01 && (
        <group>
          {/* the cavity: the back of the far wall's board, the cut edges of the plaster, the studs */}
          <mesh position={[(hole[0] + hole[2]) / 2, (hole[1] + hole[3]) / 2, -0.95]} material={mat("clay", "#6f6658", { roughness: 1 })} receiveShadow><planeGeometry args={[hole[2] - hole[0] + 1, hole[3] - hole[1] + 1]} /></mesh>
          {studXs.filter((x) => x > hole[0] - 0.4 && x < hole[2] + 0.4).map((x) => (
            <mesh key={x} position={[x, h / 2, -0.52]} material={mat("clay", HOME.stud, { roughness: 0.9 })} {...sh}><BevelGeometry args={[0.38, h, 0.8]} radius={0.02} /></mesh>
          ))}
        </group>
      )}
      {base && <mesh position={[0, 0.45, 0.03]} material={paintedMetal("#f3f1ea")} {...sh}><BevelGeometry args={[w, 0.9, 0.12]} radius={0.03} /></mesh>}
    </group>
  );
};

/** The sheathed house cable along world points: a cream jacket round two insulated conductors (black, white) and a bare
 * ground. `cut` 0..1 opens the jacket along it to show them; `warm` 0..1 is how far (by u) an orange warmth has crept,
 * `warmK` its strength; `surge` a bright bead at u (0..1, <0 none); `flood` 0..1 lights the whole cable at once;
 * `smoke` and `flame` 0..1 at the cable's u range `burnAt` (`smokeSize`), `char` 0..1 blackens the jacket over that range
 * (growing from its start); `trail` (0..1, with a `surge`) leaves a glowing wake behind the bead back to u = `trail`'s
 * start (the bead's path so far); `wiresLit` glows the two conductors; `f` the frame; `r` its radius; `hit` frames swell it.
 * The conductors lie side by side across the cable's run (in y for a mostly horizontal cable, in x for a vertical one). */
export const HouseCable: React.FC<{ pts: V3[]; r?: number; cut?: number; warm?: number; warmK?: number; surge?: number; flood?: number; smoke?: number; flame?: number; burnAt?: [number, number]; f?: number; seed?: string; hit?: number | number[]; char?: number; smokeSize?: number; trail?: number; wiresLit?: number }> = ({
  pts, r: r0 = 0.075, cut = 0, warm = 0, warmK = 1, surge = -1, flood = 0, smoke = 0, flame = 0, burnAt = [0.1, 0.5], f = 0, seed = "cable", hit,
  char = 0, smokeSize = 0.18, trail = 0, wiresLit = 0,
}) => {
  const r = Math.round(r0 * (1 + 0.25 * Math.max(0, punch(f, hit))) * 1000) / 1000;
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.1), [JSON.stringify(pts)]);
  const n = Math.max(24, pts.length * 14);
  const jacketGeo = useMemo(() => new THREE.TubeGeometry(curve, n, r, 14, false), [curve, n, r]);
  const run = [pts[pts.length - 1]![0] - pts[0]![0], pts[pts.length - 1]![1] - pts[0]![1]];
  const across: [number, number] = Math.abs(run[0]!) >= Math.abs(run[1]!) ? [0, 1] : [1, 0];
  const wireGeo = (off: number, rr: number) => {
    const pp = pts.map((p) => new THREE.Vector3(p[0] + off * across[0], p[1] + off * across[1], p[2] + 0.02));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pp, false, "catmullrom", 0.1), n, rr, 8, false);
  };
  const wires = useMemo(() => [wireGeo(-r * 0.45, r * 0.33), wireGeo(r * 0.45, r * 0.33), wireGeo(0, r * 0.18)], [JSON.stringify(pts), r]);
  const fq = q(flood, 10), wq = q(warm, 20);
  const jacket = fq > 0 ? mat("glossy", HOME.jacket, { emissive: HOME.surge, emissiveIntensity: fq * 1.6 })
    : mat("clay", HOME.jacket, { roughness: 0.6, transparent: cut > 0.02, opacity: cut > 0.02 ? q(1 - cut * 0.85) : 1, depthWrite: cut < 0.5 });
  // the warmth: a glowing sleeve over the first `warm` of the cable
  const warmGeo = useMemo(() => {
    if (wq <= 0.01) return null;
    const sub: THREE.Vector3[] = [];
    for (let i = 0; i <= 30; i++) sub.push(curve.getPointAt((i / 30) * wq));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub), 40, r * 1.08, 12, false);
  }, [curve, wq, r]);
  const s = surge >= 0 && surge <= 1 ? curve.getPointAt(c01(surge)) : null;
  const cq = q(char, 20);
  const sub = (a: number, b: number, rr: number) => {
    const ps: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) ps.push(curve.getPointAt(c01(a + ((b - a) * i) / 24)));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), 30, rr, 12, false);
  };
  const charGeo = useMemo(() => (cq > 0.01 ? sub(burnAt[0], burnAt[0] + (burnAt[1] - burnAt[0]) * cq, r * 1.05) : null), [curve, cq, r, burnAt[0], burnAt[1]]);
  const tq = q(trail, 10), sq = q(Math.max(0, surge), 40);
  const trailGeo = useMemo(() => (tq > 0 && surge >= 0 && sq > 0.01 ? sub(0, sq, r * 1.12) : null), [curve, tq > 0, sq, r]);
  const wl = q(wiresLit, 10);
  return (
    <group>
      <mesh geometry={jacketGeo} material={jacket} {...sh} />
      {charGeo && <mesh geometry={charGeo} material={mat("clay", "#1b1512", { roughness: 1 })} {...sh} />}
      {trailGeo && <mesh geometry={trailGeo} material={glow("#ffd27a", Math.max(0.1, tq * 0.6))} userData={{ noClip: true }} />}
      {(cut > 0.02 || fq > 0) && (
        <group>
          <mesh geometry={wires[0]} material={fq > 0 ? glow("#fff1c4", 0.9) : wl > 0 ? mat("glossy", "#1c1d20", { emissive: "#ffb347", emissiveIntensity: wl * 1.4 }) : plastic("#1c1d20", true)} />
          <mesh geometry={wires[1]} material={fq > 0 ? glow("#fff1c4", 0.9) : wl > 0 ? mat("glossy", "#f2f2ef", { emissive: "#ffb347", emissiveIntensity: wl * 1.4 }) : plastic("#f2f2ef", true)} />
          <mesh geometry={wires[2]} material={fq > 0 ? glow("#ffe2a0", 0.9) : copper()} />
        </group>
      )}
      {warmGeo && <mesh geometry={warmGeo} material={glow(HOME.hot, q(0.25 + 0.5 * warmK, 10))} userData={{ noClip: true }} />}
      {s && (
        <group position={[s.x, s.y, s.z]}>
          <mesh material={glow(HOME.surge, 1)} userData={{ noClip: true }}><sphereGeometry args={[r * 1.9, 16, 12]} /></mesh>
          <mesh material={glow("#ffd27a", 0.35)} userData={{ noClip: true }}><sphereGeometry args={[r * 4, 16, 12]} /></mesh>
        </group>
      )}
      {(smoke > 0.02 || flame > 0.02) && Array.from({ length: 9 }, (_, i) => {
        const u = burnAt[0] + ((burnAt[1] - burnAt[0]) * i) / 8;
        const p = curve.getPointAt(c01(u));
        const on = c01(flame * 9 - i);
        return (
          <group key={i} position={[p.x, p.y, p.z + r]}>
            {smoke > 0.02 && <Smoke3D f={f + i * 7} k={smoke} seed={`${seed}${i}`} size={smokeSize} rise={smokeSize * 8} />}
            {on > 0.05 && <Flame3D f={f + i * 5} k={on} size={0.22} />}
          </group>
        );
      })}
    </group>
  );
};

/** A small flame (world), base at the origin, licking up +y: `k` 0..1 its size, `f` the frame. */
export const Flame3D: React.FC<{ f: number; k: number; size?: number }> = ({ f, k, size = 0.25 }) => {
  const kq = q(k, 10);
  if (kq <= 0) return null;
  const fl = 0.85 + 0.15 * Math.sin(f * 1.3) * Math.sin(f * 0.71);
  return (
    <group scale={[size * kq, size * kq * fl * 1.6, size * kq]}>
      <mesh position={[0, 0.45, 0]} material={glow(HOME.flame, 0.85)} userData={{ noClip: true }}><coneGeometry args={[0.38, 1.1, 14]} /></mesh>
      <mesh position={[0.05 * Math.sin(f * 0.9), 0.4, 0.05]} material={glow("#ffe08a", 0.95)} userData={{ noClip: true }}><coneGeometry args={[0.2, 0.7, 12]} /></mesh>
    </group>
  );
};

/** Puffs of grey smoke rising from the origin (world): `k` 0..1 how thick, `f` the frame. */
export const Smoke3D: React.FC<{ f: number; k: number; seed?: string; size?: number; rise?: number }> = ({ f, k, seed = "smoke", size = 0.2, rise = 1.4 }) => {
  const kq = q(k, 10);
  if (kq <= 0) return null;
  return (
    <group>
      {Array.from({ length: 6 }, (_, i) => {
        const life = ((f * 0.022 + rnd(seed, i)) % 1);
        const x = (rnd(seed, i + 9) - 0.5) * 0.3 + Math.sin(f * 0.05 + i) * 0.08 * life;
        const o = Math.round(kq * 0.5 * (1 - life) * 10) / 10;
        if (o <= 0) return null;
        return (
          <mesh key={i} position={[x, life * rise, 0]} material={mat("white", "#8a8f98", { transparent: true, opacity: o, depthWrite: false, roughness: 1 })}>
            <sphereGeometry args={[size * (0.5 + life), 12, 10]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A US duplex wall outlet on a plate, face toward +z at the origin: two receptacles, a plug in the lower one with its
 * cord going down (`plug`), the screw. `lit` glows the plug's prongs. */
export const WallOutlet: React.FC<Group & { plug?: boolean; lit?: number; cord?: V3[] }> = ({ plug = true, lit = 0, cord, ...g }) => {
  const face = plastic("#f1efe8");
  const slot = mat("clay", "#2b2a28");
  const rec = (y: number) => (
    <group position={[0, y, 0.05]}>
      <mesh material={face} {...sh}><BevelGeometry args={[0.36, 0.3, 0.05]} radius={0.04} /></mesh>
      <mesh position={[-0.07, 0.03, 0.03]} material={slot}><boxGeometry args={[0.025, 0.09, 0.01]} /></mesh>
      <mesh position={[0.07, 0.03, 0.03]} material={slot}><boxGeometry args={[0.025, 0.11, 0.01]} /></mesh>
      <mesh position={[0, -0.08, 0.03]} material={slot}><cylinderGeometry args={[0.025, 0.025, 0.01, 12]} /></mesh>
    </group>
  );
  return (
    <group {...g}>
      <mesh material={face} {...sh}><BevelGeometry args={[0.7, 1.15, 0.05]} radius={0.05} /></mesh>
      {rec(0.24)}
      {rec(-0.24)}
      <mesh position={[0, 0, 0.05]} rotation-x={Math.PI / 2} material={steel()}><cylinderGeometry args={[0.03, 0.03, 0.02, 12]} /></mesh>
      {plug && (
        <group position={[0, -0.22, 0.14]}>
          <mesh material={plastic("#262729")} {...sh}><BevelGeometry args={[0.34, 0.3, 0.16]} radius={0.05} /></mesh>
          {q(lit) > 0 && <mesh position={[0, 0, -0.06]} material={glow(HOME.warm, q(lit))}><boxGeometry args={[0.2, 0.05, 0.05]} /></mesh>}
          {cord && <CordTube pts={cord} />}
        </group>
      )}
    </group>
  );
};

/** A power cord along points (world). `lit` 0..1 glows it with current. */
export const CordTube: React.FC<{ pts: V3[]; r?: number; lit?: number; color?: string }> = ({ pts, r = 0.035, lit = 0, color = "#232428" }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), Math.max(20, pts.length * 10), r, 8, false), [JSON.stringify(pts), r]);
  return <mesh geometry={geo} material={q(lit) > 0 ? mat("glossy", color, { emissive: HOME.warm, emissiveIntensity: q(lit) * 1.4 }) : rubber(color)} {...sh} />;
};

/** A portable space heater (world, ~0.6 tall), standing on y = 0, its grille toward +z: a rounded steel body on feet, a
 * chrome guard over a polished reflector with three heating rods (`on` 0..1 glows them from grey to orange), a fan
 * behind a side grille (`spin` radians), two knobs and a power light; `hit` frames (with `f`) punch it. */
export const SpaceHeater: React.FC<Group & { on?: number; spin?: number; f?: number; hit?: number | number[] }> = ({ on = 0, spin = 0, f = 0, hit, ...g }) => {
  const pk = 1 + 0.05 * punch(f, hit);
  const body = paintedMetal("#3a3f46");
  const oq = q(on, 10);
  const rod = oq > 0 ? mat("brushed", "#ff9a5a", { emissive: HOME.hot, emissiveIntensity: oq * (1.6 + 0.1 * Math.sin(f * 0.4)) }) : mat("brushed", "#8b8f95");
  return (
    <group {...g}><group scale={pk}>
      <mesh position={[0, 0.34, 0]} material={body} {...sh}><BevelGeometry args={[0.9, 0.6, 0.36]} radius={0.08} /></mesh>
      {[-0.35, 0.35].map((x) => <mesh key={x} position={[x, 0.02, 0]} material={rubber()} {...sh}><BevelGeometry args={[0.14, 0.05, 0.5]} radius={0.02} /></mesh>)}
      {/* reflector and rods */}
      <mesh position={[0, 0.36, 0.17]} material={chrome("#e9e2d6")}><boxGeometry args={[0.72, 0.42, 0.01]} /></mesh>
      {[0.24, 0.36, 0.48].map((y) => <mesh key={y} position={[0, y, 0.2]} rotation-z={Math.PI / 2} material={rod}><cylinderGeometry args={[0.022, 0.022, 0.68, 12]} /></mesh>)}
      {oq > 0 && <pointLight position={[0, 0.36, 0.6]} intensity={6 * oq} distance={5} color="#ff8a3a" />}
      {/* the guard */}
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.32 + i * 0.08, 0.36, 0.24]} material={chrome()}><cylinderGeometry args={[0.006, 0.006, 0.46, 6]} /></mesh>)}
      {/* the fan behind the side grille */}
      <group position={[0.46, 0.34, 0]} rotation-z={Math.PI / 2}>
        <mesh material={mat("clay", "#16181b")}><cylinderGeometry args={[0.2, 0.2, 0.01, 24]} /></mesh>
        <group rotation-y={spin}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} rotation-y={(i / 5) * TAU} position={[0.08 * Math.cos((i / 5) * TAU), 0.01, -0.08 * Math.sin((i / 5) * TAU)]} material={plastic("#5b6068")}><boxGeometry args={[0.15, 0.01, 0.06]} /></mesh>)}</group>
      </group>
      {[-0.15, 0.15].map((x) => <mesh key={x} position={[x * 0.6 + 0.25, 0.62, 0.1]} material={plastic("#1d1e21")} {...sh}><cylinderGeometry args={[0.045, 0.05, 0.05, 18]} /></mesh>)}
      <mesh position={[-0.3, 0.62, 0.12]} material={glow(oq > 0 ? "#ff5a3a" : "#4a2a24", oq > 0 ? 1 : 0.6)}><sphereGeometry args={[0.018, 10, 8]} /></mesh>
    </group></group>
  );
};

/** A round wall clock facing +z (world, radius `r`): rim, face, twelve tick marks (no numerals), hour and minute hands at
 * `hour`/`minute` radians (0 = twelve o'clock, clockwise), a red second hand at `second`. */
export const WallClock: React.FC<Group & { r?: number; minute?: number; hour?: number; second?: number; lit?: number }> = ({ r = 0.55, minute = 0, hour = 0, second, lit = 0, ...g }) => {
  const hand = (a: number, len: number, w: number, m: THREE.Material, z: number) => (
    <group rotation-z={-a} position={[0, 0, z]}><mesh position={[0, len / 2 - 0.04, 0]} material={m}><boxGeometry args={[w, len, 0.01]} /></mesh></group>
  );
  return (
    <group {...g}>
      <mesh rotation-x={Math.PI / 2} material={paintedMetal("#2a2d33")} {...sh}><cylinderGeometry args={[r * 1.08, r * 1.08, 0.08, 48]} /></mesh>
      <mesh position={[0, 0, 0.042]} material={q(lit) > 0 ? mat("clay", "#fbf7ee", { emissive: "#ffe9c0", emissiveIntensity: q(lit) * 0.5 }) : ceramic("#f6f2e8")}><circleGeometry args={[r, 48]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i} rotation-z={-(i / 12) * TAU} position={[0, 0, 0.046]}>
          <mesh position={[0, r * 0.86, 0]} material={mat("clay", "#2a2d33")}><boxGeometry args={[i % 3 === 0 ? 0.04 : 0.02, i % 3 === 0 ? 0.11 : 0.07, 0.005]} /></mesh>
        </group>
      ))}
      {hand(hour, r * 0.55, 0.04, mat("clay", "#1d1f23"), 0.05)}
      {hand(minute, r * 0.82, 0.028, mat("clay", "#1d1f23"), 0.056)}
      {second !== undefined && hand(second, r * 0.88, 0.01, mat("clay", "#d33a2c"), 0.062)}
      <mesh position={[0, 0, 0.066]} rotation-x={Math.PI / 2} material={chrome()}><cylinderGeometry args={[0.03, 0.03, 0.01, 12]} /></mesh>
    </group>
  );
};

/** A picture nail along +z (world): its head at z = `out`, its point `len` behind it; `hit` frames (with `f`) punch it. */
export const Nail: React.FC<Group & { len?: number; out?: number; lit?: number; f?: number; hit?: number | number[] }> = ({ len = 0.6, out = 0.3, lit = 0, f = 0, hit, ...g }) => {
  const pk = 1 + 0.12 * punch(f, hit);
  const m = q(lit) > 0 ? mat("brushed", "#d9dde2", { emissive: HOME.surge, emissiveIntensity: q(lit) * 1.4 }) : steel("#b9bfc7");
  return (
    <group {...g} scale={pk}>
      <mesh position={[0, 0, out - len / 2]} rotation-x={Math.PI / 2} material={m} {...sh}><cylinderGeometry args={[0.018, 0.018, len, 10]} /></mesh>
      <mesh position={[0, 0, out - len - 0.03]} rotation-x={-Math.PI / 2} material={m}><coneGeometry args={[0.018, 0.06, 10]} /></mesh>
      <mesh position={[0, 0, out]} rotation-x={Math.PI / 2} material={m} {...sh}><cylinderGeometry args={[0.05, 0.05, 0.015, 16]} /></mesh>
    </group>
  );
};

/** A claw hammer (world, ~1 long): its face at the origin striking toward -z, the handle going down and toward +z;
 * `swing` 0..1 lifts it back (0 = the face on the nail); `children` ride at the handle's grip (a Hand3D). */
export const Hammer: React.FC<Group & { swing?: number; children?: React.ReactNode }> = ({ swing = 0, children, ...g }) => (
  <group {...g}>
    <group position={[0, -0.85, 0.35]} rotation-x={-0.9 * c01(swing)}>
      <group position={[0, 0.85, -0.35]}>
        <mesh position={[0, 0, 0.1]} rotation-x={Math.PI / 2} material={steel("#6f7781")} {...sh}><cylinderGeometry args={[0.07, 0.08, 0.2, 18]} /></mesh>
        <mesh position={[0, 0, 0.3]} material={steel("#6f7781")} {...sh}><BevelGeometry args={[0.1, 0.12, 0.24]} radius={0.02} /></mesh>
        {[-0.03, 0.03].map((x) => <mesh key={x} position={[x, 0.04, 0.5]} rotation-x={0.6} material={steel("#6f7781")} {...sh}><boxGeometry args={[0.035, 0.05, 0.26]} /></mesh>)}
        <mesh position={[0, -0.42, 0.33]} rotation-x={-0.35} material={rubber("#c23a2a")} {...sh}><BevelGeometry args={[0.08, 0.85, 0.06]} radius={0.025} /></mesh>
        {/* the grip: a hand put here holds the handle's end */}
        <group position={[0, -0.7, 0.43]} rotation-x={-0.35}>{children}</group>
      </group>
    </group>
  </group>
);

/** A classic bagged upright vacuum cleaner (its own units, ~3.4 tall), standing on y = 0, facing +z: the floor head with
 * a red hood, a clear window over the brush roll (`spin`), a headlight (`on`), a grey bumper and two rear wheels; the
 * motor housing on the head's pivot; the tall cloth bag with its zip and red top cap, the fill tube behind it; the chrome
 * handle with a D-grip, the power switch (lit when `on`), two cord hooks and the cord leaving the handle (`cord`, points
 * in its own units). `on` also makes it hum (a small shake, needs `f`). */
export const UprightVacuum: React.FC<Group & { on?: number; spin?: number; f?: number; cord?: V3[] }> = ({ on = 0, spin = 0, f = 0, cord, ...g }) => {
  const red = plastic("#c8322b", true);
  const grey = plastic("#2d3036");
  const bag = mat("clay", "#41454d", { roughness: 0.95 });
  const oq = q(on, 10);
  const buzz = oq > 0 ? 0.006 * Math.sin(f * 2.7) : 0;
  const lean = -0.28;
  return (
    <group {...g}>
      <group position={[buzz, 0, 0]}>
        {/* the floor head: bumper, hood, window over the brush roll, headlight, rear wheels */}
        <mesh position={[0, 0.09, 0.12]} material={grey} {...sh}><BevelGeometry args={[1.28, 0.16, 0.95]} radius={0.06} /></mesh>
        <mesh position={[0, 0.24, 0.05]} material={red} {...sh}><BevelGeometry args={[1.18, 0.2, 0.78]} radius={0.09} /></mesh>
        <mesh position={[0, 0.3, 0.42]} rotation-x={-0.35} material={mat("glass", "#cfe3f2", { transparent: true, opacity: 0.4 })}><boxGeometry args={[0.9, 0.02, 0.22]} /></mesh>
        <group position={[0, 0.13, 0.43]} rotation-x={spin}>
          <mesh rotation-z={Math.PI / 2} material={plastic("#1a1b1e")}><cylinderGeometry args={[0.07, 0.07, 1.1, 16]} /></mesh>
          {[0, 1, 2, 3].map((i) => <mesh key={i} rotation-x={(i / 4) * Math.PI} material={plastic("#d8b84a")}><boxGeometry args={[1.06, 0.17, 0.012]} /></mesh>)}
        </group>
        <mesh position={[0, 0.22, 0.6]} material={glow(oq > 0 ? "#e8f6ff" : "#3a4652", oq > 0 ? 1 : 0.5)}><boxGeometry args={[0.46, 0.06, 0.02]} /></mesh>
        {oq > 0 && <spotLight position={[0, 0.22, 0.65]} angle={0.6} penumbra={0.8} intensity={4 * oq} distance={6} color="#e8f6ff" />}
        {[-0.62, 0.62].map((x) => <mesh key={x} position={[x, 0.12, -0.3]} rotation-z={Math.PI / 2} material={rubber()} {...sh}><cylinderGeometry args={[0.12, 0.12, 0.08, 20]} /></mesh>)}
        {/* the motor housing on the pivot */}
        <mesh position={[0, 0.3, -0.26]} rotation-z={Math.PI / 2} material={red} {...sh}><cylinderGeometry args={[0.24, 0.24, 0.6, 28]} /></mesh>
        <mesh position={[0.31, 0.3, -0.26]} rotation-z={Math.PI / 2} material={grey}><cylinderGeometry args={[0.16, 0.16, 0.04, 20]} /></mesh>
        <group position={[0, 0.3, -0.26]} rotation-x={lean}>
          {/* the cloth bag, its zip, its top cap; the fill tube behind */}
          <mesh position={[0, 1.15, 0]} material={bag} {...sh}><cylinderGeometry args={[0.3, 0.24, 1.75, 28]} /></mesh>
          <mesh position={[0, 1.15, 0.29]} material={mat("clay", "#22252a")}><boxGeometry args={[0.03, 1.6, 0.02]} /></mesh>
          <mesh position={[0, 0.25, 0]} material={red} {...sh}><cylinderGeometry args={[0.26, 0.28, 0.18, 24]} /></mesh>
          <mesh position={[0, 2.06, 0]} material={red} {...sh}><cylinderGeometry args={[0.22, 0.3, 0.16, 24]} /></mesh>
          <mesh position={[0, 1.1, -0.32]} material={plastic("#2d3036")} {...sh}><cylinderGeometry args={[0.06, 0.06, 1.7, 12]} /></mesh>
          {/* the handle, the D-grip, the switch, the cord hooks */}
          <mesh position={[0, 2.55, 0]} material={chrome()} {...sh}><cylinderGeometry args={[0.045, 0.045, 0.85, 12]} /></mesh>
          <mesh position={[0, 3.1, 0]} rotation-y={Math.PI / 2} material={grey} {...sh}><torusGeometry args={[0.18, 0.045, 10, 24, Math.PI]} /></mesh>
          <mesh position={[0, 2.98, 0]} material={grey} {...sh}><BevelGeometry args={[0.12, 0.12, 0.12]} radius={0.03} /></mesh>
          <mesh position={[0, 3.0, 0.07]} material={glow(oq > 0 ? "#ff5a3a" : "#4a2a24", oq > 0 ? 1 : 0.6)}><boxGeometry args={[0.05, 0.05, 0.02]} /></mesh>
          {[1.5, 2.6].map((y) => <mesh key={y} position={[0, y, -0.34]} rotation-x={0.6} material={grey}><boxGeometry args={[0.1, 0.03, 0.12]} /></mesh>)}
        </group>
      </group>
      {cord && <CordTube pts={cord} lit={0} r={0.04} />}
    </group>
  );
};

/** An electric kettle on its base (world, ~0.9 tall), on y = 0, spout toward +x: `on` lights the switch and the water
 * gauge, `steam` 0..1 puffs from the spout and lid, `f` the frame. */
export const Kettle: React.FC<Group & { on?: number; steam?: number; f?: number }> = ({ on = 0, steam = 0, f = 0, ...g }) => {
  const oq = q(on, 10);
  return (
    <group {...g}>
      <mesh position={[0, 0.04, 0]} material={plastic("#1f2023")} {...sh}><cylinderGeometry args={[0.36, 0.38, 0.08, 32]} /></mesh>
      <mesh position={[0, 0.42, 0]} material={steel("#c9ced5")} {...sh}><cylinderGeometry args={[0.27, 0.33, 0.68, 32]} /></mesh>
      <mesh position={[0, 0.78, 0]} material={plastic("#1f2023")} {...sh}><cylinderGeometry args={[0.2, 0.27, 0.06, 28]} /></mesh>
      <mesh position={[0, 0.83, 0]} material={plastic("#1f2023")} {...sh}><BevelGeometry args={[0.12, 0.05, 0.06]} radius={0.02} /></mesh>
      {/* the spout and handle */}
      <mesh position={[0.36, 0.62, 0]} rotation-z={-0.9} material={steel("#c9ced5")} {...sh}><cylinderGeometry args={[0.04, 0.08, 0.24, 16]} /></mesh>
      <mesh position={[-0.36, 0.45, 0]} material={plastic("#1f2023")} {...sh}><BevelGeometry args={[0.08, 0.6, 0.1]} radius={0.03} /></mesh>
      <mesh position={[-0.3, 0.13, 0]} material={glow(oq > 0 ? "#4aa8ff" : "#253041", oq > 0 ? 1 : 0.5)}><boxGeometry args={[0.07, 0.05, 0.08]} /></mesh>
      {/* the water gauge window, glowing blue when on */}
      <mesh position={[0.05, 0.42, 0.31]} rotation-x={-0.08} material={oq > 0 ? glow("#7cc8ff", 0.8) : mat("glass", "#9fb8cc", { transparent: true, opacity: 0.6 })}><boxGeometry args={[0.07, 0.42, 0.01]} /></mesh>
      {steam > 0.02 && <group position={[0.46, 0.75, 0]}><Smoke3D f={f} k={steam} seed="kettle" size={0.09} rise={0.9} /></group>}
    </group>
  );
};

/** A ceiling or wall lamp (world): a fabric drum shade with a bulb; `on` 0..1 lights it and its room light. */
export const CeilingLamp: React.FC<Group & { on?: number; power?: number; color?: string }> = ({ on = 1, power = 18, color = "#ffd7a0", ...g }) => {
  const oq = q(on, 10);
  return (
    <group {...g}>
      <mesh position={[0, 0.4, 0]} material={chrome()}><cylinderGeometry args={[0.02, 0.02, 0.8, 8]} /></mesh>
      <mesh material={oq > 0 ? mat("clay", "#f4e7cf", { emissive: color, emissiveIntensity: oq * 0.8, side: THREE.DoubleSide }) : mat("clay", "#9a9384", { side: THREE.DoubleSide })}><cylinderGeometry args={[0.5, 0.6, 0.45, 32, 1, true]} /></mesh>
      <mesh position={[0, -0.05, 0]} material={oq > 0 ? glow("#fff1d6", 1) : mat("glass", "#d8d4cc")}><sphereGeometry args={[0.13, 16, 12]} /></mesh>
      {oq > 0 && <pointLight position={[0, -0.3, 0]} intensity={power * oq} distance={14} color={color} castShadow />}
    </group>
  );
};

/** A right hand (world, a palm ~0.9 across): the back of the hand toward +z, fingers along +y; `point` 0..1 straightens
 * the index finger (the others curled), `grip` 0..1 curls all four round a handle, `skin` its colour, a sleeve down -y. */
export const Hand3D: React.FC<Group & { point?: number; grip?: number; skin?: string; sleeve?: string }> = ({ point = 1, grip = 0, skin = "#d7a989", sleeve = "#2f3d5a", ...g }) => {
  const sk = mat("clay", skin, { roughness: 0.55 });
  const nail = mat("glossy", "#f1d6c6");
  const finger = (x: number, len: number, r: number, curl: number, i: number) => (
    <group key={i} position={[x, 0.42, 0]}>
      <mesh material={sk} castShadow><sphereGeometry args={[r * 1.12, 14, 10]} /></mesh>
      <group rotation-x={-1.3 * curl}>
        <mesh position={[0, len * 0.22, 0]} material={sk} castShadow><capsuleGeometry args={[r, len * 0.44, 5, 12]} /></mesh>
        <group position={[0, len * 0.44, 0]} rotation-x={-1.4 * curl}>
          <mesh position={[0, len * 0.17, 0]} material={sk} castShadow><capsuleGeometry args={[r * 0.95, len * 0.34, 5, 12]} /></mesh>
          <group position={[0, len * 0.34, 0]} rotation-x={-1.1 * curl}>
            <mesh position={[0, len * 0.12, 0]} material={sk} castShadow><capsuleGeometry args={[r * 0.9, len * 0.22, 5, 12]} /></mesh>
            <mesh position={[0, len * 0.18, r * 0.75]} scale={[0.8, 1.2, 0.3]} material={nail}><sphereGeometry args={[r, 12, 8]} /></mesh>
          </group>
        </group>
      </group>
    </group>
  );
  const ic = Math.max(grip, 1 - c01(point)) ;
  const oc = Math.max(grip, c01(point) * 0.85);
  return (
    <group {...g}>
      <mesh scale={[0.46, 0.5, 0.17]} material={sk} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
      {finger(-0.27, 0.8, 0.085, ic * 0.95, 0)}
      {finger(-0.09, 0.86, 0.088, oc, 1)}
      {finger(0.09, 0.8, 0.083, oc, 2)}
      {finger(0.25, 0.64, 0.072, oc, 3)}
      {/* the thumb */}
      <group position={[-0.42, -0.05, 0.05]} rotation-z={0.7 + 0.4 * grip} rotation-x={-0.4}>
        <mesh position={[0, 0.2, 0]} material={sk} castShadow><capsuleGeometry args={[0.1, 0.3, 5, 12]} /></mesh>
        <mesh position={[0, 0.44, 0]} material={sk} castShadow><capsuleGeometry args={[0.09, 0.16, 5, 12]} /></mesh>
      </group>
      {/* wrist and sleeve */}
      <mesh position={[0, -0.55, 0]} scale={[1.2, 1, 0.75]} material={sk} castShadow><capsuleGeometry args={[0.28, 0.3, 6, 16]} /></mesh>
      <mesh position={[0, -1.25, 0]} scale={[1.15, 1, 0.85]} material={mat("clay", sleeve, { roughness: 0.9 })} castShadow><cylinderGeometry args={[0.36, 0.4, 1.1, 22]} /></mesh>
    </group>
  );
};

/** An eye (world, radius `r`) looking toward +z: white, iris, pupil, glint, and two lids that close on `blink` 0..1. */
export const Eye3D: React.FC<Group & { r?: number; blink?: number; iris?: string; skin?: string }> = ({ r = 0.5, blink = 0, iris = "#4a7fb5", skin = "#d7a989", ...g }) => {
  const b = c01(blink);
  const lid = mat("clay", skin, { roughness: 0.6, side: THREE.DoubleSide });
  return (
    <group {...g}>
      <mesh material={ceramic("#f7f4ee")}><sphereGeometry args={[r, 32, 24]} /></mesh>
      <mesh position={[0, 0, r * 0.93]} material={mat("glossy", iris)}><circleGeometry args={[r * 0.42, 32]} /></mesh>
      <mesh position={[0, 0, r * 0.95]} material={mat("glossy", "#0b0c10")}><circleGeometry args={[r * 0.18, 24]} /></mesh>
      <mesh position={[r * 0.14, r * 0.14, r * 0.97]} material={glow("#ffffff", 0.9)}><circleGeometry args={[r * 0.06, 12]} /></mesh>
      {/* the lids: half shells that swing shut over the ball. Open, the upper one rests up and back and the lower one
          down and back (the iris clear); shut, they meet across the front (upper axis up-front, lower down-front). */}
      <group rotation-x={-1.34 + 2.125 * b}>
        <mesh material={lid} castShadow><sphereGeometry args={[r * 1.06, 32, 16, 0, TAU, 0, Math.PI / 2]} /></mesh>
      </group>
      <group rotation-x={-2.09 - 1.83 * b}>
        <mesh material={lid} castShadow><sphereGeometry args={[r * 1.05, 32, 16, 0, TAU, 0, Math.PI / 2]} /></mesh>
      </group>
    </group>
  );
};

export default PlasterWall;
