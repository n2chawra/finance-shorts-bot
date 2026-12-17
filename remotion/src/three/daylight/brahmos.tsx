// A two-stage ramjet missile (first made for v-20261218-71, how BrahMos breathes with no fan): a supersonic cruise
// missile in metres along +x (nose toward +x): a white body with a nose air intake around a central cone, four
// mid-body wings and four tail fins, a solid booster at the tail (`booster`; `sep` frames since it broke off: it drifts
// back, tumbles and falls) whose flame burns on `boostFlame` and whose fuel grain shows burning from the bore when the
// skin turns see-through (`ghost`); inside the body (seen through the ghosted skin): the intake cone, a widening air
// duct, a fuel ring that sprays on `fuel`, a combustion chamber that lights on `fire`, a converging-diverging nozzle
// whose own flame burns on `ram`; air beads that flow in through the intake (`air`, their speed) and pack tight in the
// duct (`pack`), turning orange past the fuel ring when burning; a dashed ghost fan in the duct (`fanGhost`) for "where
// the fan would be". Places: a grey destroyer's foredeck at sea (vertical launch cells, one hatch opening on `hatch`,
// bridge, mast, a speed board whose label and figure are props), an air-force engine hangar (test stand, a turbojet
// whose front fan spins on `spin` and slides out on `pull` under a crane hook, its flame dying on `flame`), air
// streaks rushing at a point, and a splash on the sea. Pure functions of their props; no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** a clear morning at sea: low sun from ahead-left, soft haze over the water */
export const SEA_SUN: V3 = [-14, 9, 12];
export const SEA_FOG = { near: 60, far: 420 };
export const SEA_FOG_COLOR = "#d6e2ea";
/** the hangar: a warm afternoon through the open door */
export const HANGAR_SUN: V3 = [12, 10, 14];
export const HANGAR_FOG = { near: 20, far: 90 };
export const HANGAR_FOG_COLOR = "#ddd8cf";

const matCache = new Map<string, THREE.Material>();
/** a cached standard material; `o` < 1 makes it see-through */
export function bm(key: string, color: string, rough = 0.6, metal = 0.05, o = 1, emissive?: string, glow = 0): THREE.Material {
  const oo = Math.round(clamp01(o) * 20) / 20;
  const g = q(glow, 10);
  const k = `bm${key}|${color}|${rough}|${metal}|${oo}|${emissive ?? ""}|${g}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, transparent: oo < 1, opacity: oo, depthWrite: oo >= 0.95, side: THREE.DoubleSide }));
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = g * 2.6; }
  matCache.set(k, m);
  return m;
}
function basic(color: string, opacity = 1, additive = false): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `bmb${color}|${o}|${additive}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1 || additive, opacity: o, depthWrite: o >= 1 && !additive,
    side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !additive });
  matCache.set(k, m);
  return m;
}
const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  if (texCache.size > 300) texCache.clear();
  texCache.set(key, t);
  return t;
}
const FONT = "Poppins, 'Noto Sans Devanagari', Arial, sans-serif";
function fitFont(g: CanvasRenderingContext2D, text: string, max: number, size: number, min = 24): void {
  let s = size;
  g.font = `bold ${s}px ${FONT}`;
  while (s > min && g.measureText(text).width > max) { s -= 4; g.font = `bold ${s}px ${FONT}`; }
}

export const Glow: React.FC<{ at: V3; s: number; color: string; o?: number }> = ({ at, s, color, o = 0.8 }) => {
  const glow = glowTexture();
  if (s <= 0.001 || o <= 0.01) return null;
  return (
    <sprite position={at} scale={[s, s, 1]}>
      <spriteMaterial map={glow} color={color} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
};

/** a rod between two points */
export const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; seg?: number }> = ({ a, b, r, m, seg = 10 }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = Math.max(0.001, d.length());
  const qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={mid} quaternion={qq} material={m} castShadow><cylinderGeometry args={[r, r, len, seg]} /></mesh>;
};

const frontCache = new WeakMap<THREE.Material, THREE.Material>();
/** the skin as an opaque front-face material (for the cutaway, whose inside gets its own grey) */
function skinFront(m: THREE.Material): THREE.Material {
  let f = frontCache.get(m);
  if (!f) { f = (m as THREE.MeshStandardMaterial).clone(); f.side = THREE.FrontSide; f.transparent = false; f.opacity = 1; f.depthWrite = true; frontCache.set(m, f); }
  return f;
}

// ---- the missile ------------------------------------------------------------------------------------------

/** proportions (simplified): body radius 0.34, body from x 0 (nozzle exit) to `nose`; booster from -2.1 to 0 */
export const BM = { r: 0.34, nose: 6.6, cone: 7.05, lip: 6.45, fuelX: 4.1, chamber: [0.9, 3.9] as [number, number], boost: -2.1 };

/** the inner radius of the air duct at x (the cone narrows the mouth, the duct widens behind it, the nozzle necks) */
export const ductR = (x: number) => {
  if (x > BM.lip) return 0.27;
  if (x > 4.6) return 0.2 + 0.07 * ((x - 4.6) / (BM.lip - 4.6));
  if (x > 0.9) return 0.29;
  if (x > 0.45) return 0.29 - 0.12 * ((0.9 - x) / 0.45);
  return 0.17 + 0.1 * ((0.45 - x) / 0.45);
};
/** the cone's radius at x (it fills the middle of the mouth, so air flows as a ring round it) */
const coneR = (x: number) => (x > BM.cone || x < 5.5 ? 0 : x > BM.lip ? 0.2 * (BM.cone - x) / (BM.cone - BM.lip) : 0.2 * (x - 5.5) / (BM.lip - 5.5));

/** the skin: white paint with panel lines, the name and a tricolour roundel */
const skinTex = () => canvasTex("bm-skin", 1024, 256, (g) => {
  g.fillStyle = "#eceeec"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 180; i++) {
    g.globalAlpha = 0.05 + random(`bk${i}`) * 0.05;
    g.fillStyle = random(`bkc${i}`) > 0.5 ? "#c6cacd" : "#ffffff";
    g.fillRect(random(`bkx${i}`) * 1024, random(`bky${i}`) * 256, 30 + random(`bkw${i}`) * 80, 3 + random(`bkh${i}`) * 8);
  }
  g.globalAlpha = 0.55; g.strokeStyle = "#8e9499"; g.lineWidth = 2;
  for (const x of [140, 330, 610, 820]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.globalAlpha = 1;
  // the roundel (saffron, white, green rings) and the name, along the body
  const cx = 470, cy = 128;
  for (const [r, c] of [[46, "#ff9933"], [31, "#ffffff"], [16, "#138808"]] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); }
  g.fillStyle = "#1d2f6b"; g.font = `bold 64px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle";
  g.fillText("BRAHMOS", 540, 128);
});

/** a dashed ring texture for the ghost fan */
const fanTex = () => canvasTex("bm-fan", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "#ff5a4a"; g.lineWidth = 6; g.setLineDash([16, 12]);
  g.beginPath(); g.arc(128, 128, 118, 0, TAU); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    g.beginPath(); g.moveTo(128 + Math.cos(a) * 24, 128 + Math.sin(a) * 24); g.quadraticCurveTo(128 + Math.cos(a + 0.4) * 80, 128 + Math.sin(a + 0.4) * 80, 128 + Math.cos(a + 0.25) * 116, 128 + Math.sin(a + 0.25) * 116); g.stroke();
  }
  g.setLineDash([]); g.fillStyle = "#ff5a4a"; g.beginPath(); g.arc(128, 128, 20, 0, TAU); g.fill();
});

/** a flame pointing toward -x from its exit at the origin: white core, orange sheath, flickering */
export const JetFlame: React.FC<{ f: number; k: number; r: number; len: number; seed: string; blue?: boolean }> = ({ f, k, r, len, seed, blue = false }) => {
  if (k <= 0.01) return null;
  const fl = 1 + 0.08 * Math.sin(f * 1.9 + random(seed) * 9) + 0.05 * Math.sin(f * 3.3 + random(`${seed}b`) * 9);
  const L = len * k * fl;
  const core = blue ? "#d8e8ff" : "#fff4d0", mid = blue ? "#6b98ff" : "#ffb043", out = blue ? "#2a46c0" : "#ff6418";
  return (
    <group rotation-z={Math.PI / 2}>
      <mesh position={[0, L * 0.18, 0]} material={basic(core, 0.95 * k, true)}><coneGeometry args={[r * 0.7, L * 0.36, 20, 1, true]} /></mesh>
      <mesh position={[0, L * 0.42, 0]} material={basic(mid, 0.55 * k, true)}><coneGeometry args={[r * 1.0, L * 0.84, 20, 1, true]} /></mesh>
      <mesh position={[0, L * 0.55, 0]} material={basic(out, 0.3 * k, true)}><coneGeometry args={[r * 1.35, L * 1.1, 20, 1, true]} /></mesh>
      <Glow at={[0, 0, 0]} s={r * 6 * k} color={blue ? "#8fb4ff" : "#ffb060"} o={0.9 * k} />
      <pointLight position={[0, r * 2, 0]} intensity={25 * k} distance={r * 40} color={blue ? "#9db8ff" : "#ffb060"} />
    </group>
  );
};

// air beads through the duct: each bead's position along the body for a phase u in [0,1); slow where the air packs
const AIR_IN = 8.6, AIR_OUT = -1.6;
const airSpeed = (x: number, pack: number) => (x > BM.lip ? 1 : x > BM.fuelX ? 1 - 0.62 * pack : x > 0.45 ? 1 - 0.55 * pack : 1 + 0.9 * pack);
function airTable(pack: number): number[] {
  // time to reach each of 200 stations from the inlet, then normalised
  const n = 200, xs: number[] = [], ts: number[] = [];
  let t = 0;
  for (let i = 0; i <= n; i++) {
    const x = AIR_IN + (AIR_OUT - AIR_IN) * (i / n);
    xs.push(x); ts.push(t);
    t += 1 / airSpeed(x, pack);
  }
  return ts.map((v) => v / t).concat(xs);
}
const tableCache = new Map<number, number[]>();
function airX(u: number, pack: number): number {
  const pk = Math.round(clamp01(pack) * 10) / 10;
  let tab = tableCache.get(pk);
  if (!tab) { tab = airTable(pk); tableCache.set(pk, tab); }
  const n = 201;
  let i = 0;
  while (i < n - 2 && tab[i + 1]! < u) i++;
  const a = tab[i]!, b = tab[i + 1]!;
  const k = b > a ? (u - a) / (b - a) : 0;
  return tab[n + i]! + (tab[n + i + 1]! - tab[n + i]!) * k;
}

/** the air (and burning gas) flowing through the missile, in missile coordinates; `t` a frame clock, `air` the flow
 * rate, `pack` how much the beads bunch in the duct, `fire` turns beads past the fuel ring orange, `still` freezes
 * them at the mouth (a missile standing still: a few beads hang at the intake and don't go in) */
export const AirBeads: React.FC<{ t: number; air: number; pack?: number; fire?: number; n?: number; still?: number; o?: number; size?: number; vivid?: boolean }> = ({ t, air, pack = 0, fire = 0, n = 150, still = 0, o = 1, size = 1, vivid = false }) => {
  if (o <= 0.02) return null;
  // `vivid`: saturated air colours that read on a white body and a pale sky (cyan air, deep blue packed air, orange fire)
  const white = basic(vivid ? "#2fb4ff" : "#f4fbff", 0.95 * o), blue = basic(vivid ? "#1546d8" : "#bfe2ff", 0.95 * o), hot = basic(vivid ? "#ff7a12" : "#ffb347", 0.95 * o), hotter = basic(vivid ? "#ffd23a" : "#fff0b0", 0.95 * o);
  return (
    <group userData={{ noClip: true }}>
      {Array.from({ length: n }, (_, i) => {
        const ph = random(`ab${i}`);
        const a = random(`aa${i}`) * TAU;
        let u = (ph + t * 0.006 * air) % 1;
        let x = airX(u, pack);
        if (still > 0) { x = BM.cone + 0.4 + random(`as${i}`) * 1.4 + Math.sin(t * 0.05 + i) * 0.03; u = 0; }
        const inner = coneR(x), outer = x > BM.cone + 0.05 ? 0.5 + (x - BM.cone) * 0.35 : ductR(x) * 0.92;
        const rr = inner + (outer - inner) * (0.2 + 0.75 * random(`ar${i}`));
        const burnt = fire > 0.05 && x < BM.fuelX && x > -1.2;
        const m = burnt ? (x < 0.5 ? hotter : hot) : x < BM.lip && pack > 0.3 ? blue : white;
        const squash = x < BM.lip && x > BM.fuelX ? 1 - 0.35 * pack : 1;
        const s = 0.028 * size * (burnt ? 1.35 : 1) * (still > 0 ? 1.2 : 1);
        if (burnt && fire < random(`af${i}`)) return null;
        return <mesh key={i} position={[x, Math.cos(a) * rr, Math.sin(a) * rr]} scale={[s * 1.6 * squash, s, s]} material={m}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

/** the missile, nose toward +x. `ghost` 0..1 turns the skin see-through over the inside; `sep` frames since the booster
 * broke off (-1: still on); `boostFlame`, `boostBurn` the booster's flame and how far its grain has burnt; `ram`, `fire`,
 * `fuel` the ramjet's flame, its chamber and the fuel spray; `air`/`pack` the beads; `fanGhost` the dashed fan; `t` the
 * clock for flicker and flow */
export const BrahMos: React.FC<{
  t: number; ghost?: number; booster?: boolean; sep?: number; boostFlame?: number; boostBurn?: number; ram?: number; fire?: number; fuel?: number;
  air?: number; pack?: number; fanGhost?: number; still?: number; beads?: number; hit?: number;
  /** 0..1: a cutaway: the near half (+z) of the skin peels away round the body, showing the inside against the far half */
  open?: number; beadSize?: number; /** the booster's own cutaway (defaults to `open`) */ boostOpen?: number;
}> = ({ t, ghost = 0, booster = true, sep = -1, boostFlame = 0, boostBurn = 0, ram = 0, fire = 0, fuel = 0, air = 0, pack = 0, fanGhost = 0, still = 0, beads, hit, open = 0, beadSize = 1, boostOpen }) => {
  const op = q(open, 20);
  // the kept arc of the skin, centred on the far side (phi = pi in the lathe frame faces -z)
  const keep = TAU - Math.PI * op;
  const cutGeo = useMemo(() => {
    const pts = [new THREE.Vector2(0.3, 0), new THREE.Vector2(BM.r, 0.35), new THREE.Vector2(BM.r, BM.lip - 0.4), new THREE.Vector2(0.31, BM.lip)];
    return new THREE.LatheGeometry(pts, 48, Math.PI - keep / 2, keep);
  }, [keep]);
  const cutDuct = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) { const x = (BM.lip * i) / 40; pts.push(new THREE.Vector2(ductR(x), x)); }
    return new THREE.LatheGeometry(pts, 40, Math.PI - keep / 2, keep);
  }, [keep]);
  const innerM = bm("bminner", "#59626b", 0.55, 0.5);
  const sectM = bm("bmsect", "#d8402c", 0.5, 0.2);
  const skin = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: skinTex(), roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide })), []);
  const g = clamp01(ghost);
  (skin as THREE.MeshStandardMaterial).transparent = g > 0.01;
  (skin as THREE.MeshStandardMaterial).opacity = 1 - 0.9 * g;
  (skin as THREE.MeshStandardMaterial).depthWrite = g < 0.4;
  const showIn = g > 0.05;
  const bump = hit !== undefined && t >= hit && t < hit + 16 ? Math.sin(((t - hit) / 16) * Math.PI) * 0.06 : 0;
  // lathe profile of the outer skin from the nozzle (x 0) to the intake lip
  const bodyGeo = useMemo(() => {
    const pts = [new THREE.Vector2(0.3, 0), new THREE.Vector2(BM.r, 0.35), new THREE.Vector2(BM.r, BM.lip - 0.4), new THREE.Vector2(0.31, BM.lip)];
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const ductGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) { const x = (BM.lip * i) / 40; pts.push(new THREE.Vector2(ductR(x), x)); }
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  const coneGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) { const x = 5.5 + ((BM.cone - 5.5) * i) / 24; pts.push(new THREE.Vector2(Math.max(0.001, coneR(x)), x)); }
    return new THREE.LatheGeometry(pts, 32);
  }, []);
  const dark = bm("bmdark", "#2b2e31", 0.5, 0.6);
  const steelM = bm("bmsteel", "#9aa0a6", 0.35, 0.9, showIn ? 0.95 : 1);
  const ductM = bm("bmduct", "#6f7a84", 0.4, 0.7, 0.5 + 0.3 * (1 - g));
  const chamberM = bm("bmch", "#8d6c55", 0.5, 0.6, 0.45, "#ff7a2a", fire * (0.6 + 0.2 * Math.sin(t * 0.9)));
  const sepK = sep < 0 ? 0 : sep;
  const bX = -sepK * sepK * 0.006 - sepK * 0.05, bY = -sepK * sepK * 0.004, bRot = sepK * 0.035;
  return (
    <group scale={1 + bump}>
      {/* skin (rotated so the lathe's y runs along +x) */}
      <group rotation-z={-Math.PI / 2}>
        {op > 0.01 ? (
          <group>
            <mesh geometry={cutGeo} material={skinFront(skin)} castShadow />
            <mesh geometry={cutGeo} material={innerM} scale={0.985} />
            {/* the cut edges, painted red like a technical section, top and bottom */}
            {[Math.PI - keep / 2, Math.PI + keep / 2].map((ph) => (
              <mesh key={ph} position={[Math.sin(ph) * (BM.r - 0.01), (BM.lip - 0.05) / 2, Math.cos(ph) * (BM.r - 0.01)]} rotation-y={ph} material={sectM}>
                <boxGeometry args={[0.012, BM.lip - 0.5, 0.05]} />
              </mesh>
            ))}
            <mesh geometry={cutDuct} material={bm("bmductc", "#3c444c", 0.45, 0.6)} />
          </group>
        ) : <mesh geometry={bodyGeo} material={skin} castShadow={g < 0.5} />}
        {/* intake lip, a dark ring */}
        <mesh position={[0, BM.lip, 0]} material={dark}><torusGeometry args={[0.3, 0.025, 10, 40]} /></mesh>
        {/* the central cone, always seen in the mouth */}
        <mesh geometry={coneGeo} material={steelM} />
        {showIn && op <= 0.01 && <mesh geometry={ductGeo} material={ductM} />}
        {(showIn || op > 0.01) && (
          <mesh position={[0, (BM.chamber[0] + BM.chamber[1]) / 2, 0]} material={op > 0.01 ? bm("bmchc", "#5a4232", 0.5, 0.6, 1, "#ff6a1a", fire * (0.8 + 0.2 * Math.sin(t * 0.9))) : chamberM}>
            <cylinderGeometry args={[0.285, 0.285, BM.chamber[1] - BM.chamber[0], 32, 1, true, op > 0.01 ? Math.PI - keep / 2 : 0, op > 0.01 ? keep : TAU]} />
          </mesh>
        )}
        {/* the fuel ring and its injectors */}
        {(showIn || op > 0.01) && <mesh position={[0, BM.fuelX, 0]} rotation-x={Math.PI / 2} material={bm("bmfuel", "#c7a046", 0.35, 0.9)}><torusGeometry args={[0.2, 0.022, 10, 32]} /></mesh>}
        {/* flame holders: three thin V-rings behind the fuel ring */}
        {(showIn || op > 0.01) && [3.75, 3.6].map((y) => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={dark}><torusGeometry args={[0.13, 0.012, 8, 28]} /></mesh>)}
        {/* nozzle throat ring */}
        <mesh position={[0, 0.45, 0]} rotation-x={Math.PI / 2} material={dark}><torusGeometry args={[0.18, 0.03, 10, 32]} /></mesh>
        {/* four wings mid-body and four tail fins */}
        {[0, 1, 2, 3].map((i) => (
          <group key={i} rotation-y={(i * TAU) / 4 + TAU / 8}>
            {!(op > 0.5 && (i === 0 || i === 3)) && <mesh position={[0, 3.3, BM.r + 0.2]} material={bm("bmwing", "#e3e5e3", 0.5, 0.15, 1 - 0.7 * g)} castShadow={g < 0.5}><BevelGeometry args={[0.04, 0.9, 0.42]} /></mesh>}
            {!(op > 0.5 && (i === 0 || i === 3)) && <mesh position={[0, 0.55, BM.r + 0.26]} material={bm("bmfin", "#d9dbd9", 0.5, 0.15, 1 - 0.7 * g)} castShadow={g < 0.5}><BevelGeometry args={[0.04, 0.7, 0.55]} /></mesh>}
          </group>
        ))}
      </group>
      {/* the ramjet's fuel spray and chamber glow */}
      {(showIn || op > 0.01) && fuel > 0.02 && Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * TAU, d = ((t * 0.12 + random(`fs${i}`)) % 1) * 0.5 * fuel;
        return <mesh key={`f${i}`} position={[BM.fuelX - d, Math.cos(a) * (0.2 - d * 0.25), Math.sin(a) * (0.2 - d * 0.25)]} material={basic("#ffe07a", 0.9 * fuel)}><sphereGeometry args={[0.014, 6, 5]} /></mesh>;
      })}
      {(showIn || op > 0.01) && fire > 0.02 && <Glow at={[2.4, 0, 0]} s={1.6 * fire} color="#ff8a2a" o={0.75 * fire} />}
      {(showIn || op > 0.01) && fire > 0.02 && <Glow at={[3.3, 0, 0]} s={1.0 * fire} color="#ffd27a" o={0.6 * fire} />}
      {/* the ghost fan, where a jet engine's fan would sit */}
      {fanGhost > 0.02 && (
        <mesh position={[5.3, 0, 0]} rotation-y={Math.PI / 2}>
          <planeGeometry args={[0.6, 0.6]} />
          <meshBasicMaterial map={fanTex()} transparent opacity={fanGhost} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* the air */}
      {(air > 0 || still > 0) && <AirBeads t={t} air={air} pack={pack} fire={fire} still={still} o={beads ?? (showIn || op > 0.01 ? 1 : 0.7)} size={beadSize} vivid={op > 0.01} />}
      {/* the ramjet's flame out of the nozzle */}
      <JetFlame f={t} k={ram} r={0.2} len={3.4} seed="ram" />
      {/* the booster */}
      {booster && (
        <group position={[bX, bY, 0]} rotation-z={bRot}>
          <BoosterStage t={t} ghost={g} open={boostOpen ?? op} flame={sep < 0 ? boostFlame : Math.max(0, boostFlame * (1 - sepK / 8))} burn={boostBurn} />
          {sep >= 0 && sep < 12 && <Glow at={[0, 0, 0]} s={1.6 * (1 - sep / 12)} color="#fff2c0" o={1 - sep / 12} />}
        </group>
      )}
    </group>
  );
};

/** the solid booster from x 0 back to BM.boost, its nozzle at the end; `burn` 0..1 how far the bore has eaten the grain */
export const BoosterStage: React.FC<{ t: number; ghost: number; flame: number; burn: number; open?: number }> = ({ t, ghost, flame, burn, open = 0 }) => {
  const L = -BM.boost;
  const g = clamp01(ghost);
  const op = q(open, 20);
  if (op > 0.01) {
    // the cutaway booster: far half of the case, the propellant's cut face, the bore burning from inside
    const keep = TAU - Math.PI * op, th0 = Math.PI - keep / 2;
    const grainR = 0.08 + 0.2 * clamp01(burn);
    return (
      <group>
        <group rotation-z={Math.PI / 2} position={[-L / 2, 0, 0]}>
          <mesh material={bm("bmbshell", "#e2e4e2", 0.5, 0.15)} castShadow><cylinderGeometry args={[BM.r, BM.r, L, 40, 1, true, th0, keep]} /></mesh>
          <mesh material={bm("bmgrainc", "#8a6f52", 0.95, 0)}><cylinderGeometry args={[BM.r - 0.03, BM.r - 0.03, L - 0.2, 32, 1, true, th0, keep]} /></mesh>
          <mesh material={bm("bmborec", "#ff7a2a", 0.6, 0, 1, "#ff5a10", 0.7 + 0.3 * flame + 0.1 * Math.sin(t * 1.3))}><cylinderGeometry args={[grainR, grainR, L - 0.25, 32, 1, true, th0, keep]} /></mesh>
        </group>
        <mesh position={[-L - 0.12, 0, 0]} rotation-z={-Math.PI / 2} material={bm("bmnoz", "#3a3d40", 0.45, 0.8)}><cylinderGeometry args={[0.16, 0.26, 0.26, 32, 1, true]} /></mesh>
        <group position={[-L - 0.25, 0, 0]}><JetFlame f={t} k={flame} r={0.3} len={5.5} seed="bst" /></group>
      </group>
    );
  }
  const shell = bm("bmbshell", "#e2e4e2", 0.5, 0.15, 1 - 0.8 * g);
  const grainR = 0.08 + 0.2 * clamp01(burn);
  return (
    <group>
      <mesh position={[-L / 2, 0, 0]} rotation-z={Math.PI / 2} material={shell} castShadow={g < 0.5}><cylinderGeometry args={[BM.r, BM.r, L, 40, 1, true]} /></mesh>
      <mesh position={[-L / 2, 0, 0]} rotation-z={Math.PI / 2} material={bm("bmband", "#2b2e31", 0.5, 0.5, 1 - 0.6 * g)}><cylinderGeometry args={[BM.r + 0.004, BM.r + 0.004, 0.12, 40, 1, true]} /></mesh>
      {g > 0.05 && (
        <group>
          {/* the propellant: a thick tube whose bore widens as it burns, lit from inside */}
          <mesh position={[-L / 2, 0, 0]} rotation-z={Math.PI / 2} material={bm("bmgrain", "#7a6a58", 0.9, 0, 0.85)}><cylinderGeometry args={[BM.r - 0.03, BM.r - 0.03, L - 0.2, 32, 1, true]} /></mesh>
          <mesh position={[-L / 2, 0, 0]} rotation-z={Math.PI / 2} material={bm("bmbore", "#ff8a3a", 0.6, 0, 0.9, "#ff6a1a", 0.5 + 0.4 * flame + 0.1 * Math.sin(t * 1.3))}><cylinderGeometry args={[grainR, grainR, L - 0.25, 32, 1, true]} /></mesh>
        </group>
      )}
      {/* the nozzle */}
      <mesh position={[-L - 0.12, 0, 0]} rotation-z={-Math.PI / 2} material={bm("bmnoz", "#3a3d40", 0.45, 0.8)}><cylinderGeometry args={[0.16, 0.26, 0.26, 32, 1, true]} /></mesh>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation-x={(i * TAU) / 4}>
          <mesh position={[-L + 0.35, 0, BM.r + 0.18]} material={bm("bmbfin", "#d0d2d0", 0.5, 0.2, 1 - 0.7 * g)}><BevelGeometry args={[0.5, 0.04, 0.38]} /></mesh>
        </group>
      ))}
      <group position={[-L - 0.25, 0, 0]}><JetFlame f={t} k={flame} r={0.3} len={5.5} seed="bst" /></group>
    </group>
  );
};

/** white streaks of air rushing toward a point along -x (missile coordinates: they meet the nose) */
export const AirStreaks: React.FC<{ t: number; k: number; at?: V3; spread?: number; len?: number; n?: number }> = ({ t, k, at = [BM.cone, 0, 0], spread = 1.1, len = 9, n = 60 }) => {
  if (k <= 0.02) return null;
  return (
    <group position={at} userData={{ noClip: true }}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`st${i}`) * TAU, r = 0.1 + random(`sr${i}`) * spread;
        const d = ((t * 0.35 + random(`sd${i}`) * len) % len);
        const x = len - d;
        const pull = clamp01(1 - x / len);
        const rr = r * (1 - 0.55 * pull);
        const l = 0.5 + 0.9 * random(`sl${i}`);
        return <mesh key={i} position={[x + l / 2, Math.cos(a) * rr, Math.sin(a) * rr]} rotation-z={Math.PI / 2} material={basic("#ffffff", 0.55 * k * (0.4 + 0.6 * pull))}><cylinderGeometry args={[0.012, 0.012, l, 4]} /></mesh>;
      })}
    </group>
  );
};

/** a white cone of pressed air whose apex sits at the nose (missile coordinates); `k` 0..1 */
export const MachCone: React.FC<{ k: number; t: number; len?: number }> = ({ k, t, len = 5 }) => {
  if (k <= 0.02) return null;
  const r = Math.tan(0.36) * len;
  return (
    <group position={[BM.cone, 0, 0]} userData={{ noClip: true }}>
      <mesh position={[-len / 2, 0, 0]} rotation-z={Math.PI / 2} material={basic("#ffffff", 0.16 * k)}><coneGeometry args={[r, len, 48, 1, true]} /></mesh>
      {Array.from({ length: 4 }, (_, i) => {
        const u = ((t * 0.05 + i / 4) % 1);
        return <mesh key={i} position={[-len * u, 0, 0]} rotation-y={Math.PI / 2} material={basic("#ffffff", 0.35 * k * (1 - u))}><torusGeometry args={[r * u, 0.012, 6, 48]} /></mesh>;
      })}
    </group>
  );
};

/** a splash on the sea at a point: `k` frames since the hit */
export const Splash: React.FC<{ at: V3; k: number; s?: number }> = ({ at, k, s = 1 }) => {
  if (k < 0 || k > 45) return null;
  const u = k / 45;
  return (
    <group position={at}>
      <mesh position={[0, s * 2.2 * Math.sin(u * Math.PI), 0]} material={basic("#ffffff", 0.75 * (1 - u))}><cylinderGeometry args={[0.2 * s, 0.9 * s * (0.5 + u), 4.4 * s * Math.sin(u * Math.PI), 18, 1, true]} /></mesh>
      <mesh position={[0, 0.05, 0]} rotation-x={-Math.PI / 2} material={basic("#e8f4f8", 0.6 * (1 - u))}><ringGeometry args={[s * 2.5 * u, s * (2.5 * u + 0.5), 40]} /></mesh>
    </group>
  );
};

// ---- the ship -----------------------------------------------------------------------------------------------

const deckTex = () => canvasTex("bm-deck", 512, 512, (g) => {
  g.fillStyle = "#7d858b"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.globalAlpha = 0.06 + random(`dk${i}`) * 0.08;
    g.fillStyle = random(`dkc${i}`) > 0.5 ? "#5d646a" : "#9aa2a8";
    g.fillRect(random(`dkx${i}`) * 512, random(`dky${i}`) * 512, 4 + random(`dkw${i}`) * 26, 2 + random(`dkh${i}`) * 6);
  }
  g.globalAlpha = 0.5; g.strokeStyle = "#50575c"; g.lineWidth = 2;
  for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
}, [6, 2]);

/** grey warship paint with plate seams, weld lines and rust streaks */
const hullTex = () => canvasTex("bm-hull", 512, 512, (g) => {
  g.fillStyle = "#8b939a"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(60,66,72,0.7)"; g.lineWidth = 2;
  for (let x = 0; x < 512; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let i = 0; i < 70; i++) {
    const x = random(`rs${i}`) * 512, y = random(`ry${i}`) * 512, l = 20 + random(`rl${i}`) * 90;
    const grd = g.createLinearGradient(x, y, x, y + l);
    grd.addColorStop(0, "rgba(120,80,50,0.45)"); grd.addColorStop(1, "rgba(120,80,50,0)");
    g.fillStyle = grd; g.fillRect(x, y, 2 + random(`rw${i}`) * 3, l);
  }
  for (let i = 0; i < 600; i++) { g.globalAlpha = 0.08; g.fillStyle = random(`hc${i}`) > 0.5 ? "#5e666d" : "#b4bbc1"; g.fillRect(random(`hx${i}`) * 512, random(`hy${i}`) * 512, 10, 4); }
}, [4, 2]);

/** a sea surface that rolls: big plane with drifting swell stripes; `t` frames */
export const OpenSea: React.FC<{ t: number; y?: number; size?: number; wake?: boolean }> = ({ t, y = 0, size = 1600, wake = false }) => {
  const m = useMemo(() => {
    const tex = canvasTex("bm-sea", 1024, 1024, (g) => {
      g.fillStyle = "#2c6a8a"; g.fillRect(0, 0, 1024, 1024);
      // broad swells (dark and light bands) so the sea reads at a distance, then ripples and whitecaps
      for (let i = 0; i < 90; i++) {
        g.globalAlpha = 0.18 + random(`bw${i}`) * 0.2;
        g.fillStyle = random(`bc${i}`) > 0.5 ? "#4f93b3" : "#0f3f58";
        g.beginPath(); g.ellipse(random(`bx${i}`) * 1024, random(`by${i}`) * 1024, 60 + random(`bl${i}`) * 140, 10 + random(`bh${i}`) * 22, 0.1, 0, Math.PI * 2); g.fill();
      }
      for (let i = 0; i < 3200; i++) {
        g.globalAlpha = 0.15 + random(`sw${i}`) * 0.3;
        g.fillStyle = random(`sc${i}`) > 0.6 ? "#b9e2ee" : "#123f58";
        g.fillRect(random(`sx${i}`) * 1024, random(`sy${i}`) * 1024, 8 + random(`sl${i}`) * 40, 2 + random(`sh${i}`) * 3);
      }
      for (let i = 0; i < 260; i++) {
        g.globalAlpha = 0.5 + random(`wc${i}`) * 0.4;
        g.fillStyle = "#f4fbff";
        g.fillRect(random(`wx${i}`) * 1024, random(`wy${i}`) * 1024, 6 + random(`wl${i}`) * 14, 2);
      }
    }, [14, 14]);
    return finish(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, metalness: 0.25, color: "#ffffff" }));
  }, []);
  (m as THREE.MeshStandardMaterial).map!.offset.set((t * 0.0006) % 1, (t * 0.0011) % 1);
  return (
    <group position={[0, y, 0]}>
      <mesh rotation-x={-Math.PI / 2} material={m} receiveShadow><planeGeometry args={[size, size]} /></mesh>
      {wake && Array.from({ length: 24 }, (_, i) => (
        <mesh key={i} position={[-26 - i * 4.2, 0.03, Math.sin(i * 0.7 + t * 0.04) * 0.4]} rotation-x={-Math.PI / 2} material={basic("#f2f8fa", 0.55 * (1 - i / 24))}>
          <planeGeometry args={[4.4, 3 + i * 0.45]} />
        </mesh>
      ))}
    </group>
  );
};

/** the destroyer, bow toward +x, waterline at y 0, deck at y 3.4; launch cells at x 8..12 with the hero cell (hatch
 * opening on `hatch` 0..1) at `DESTROYER.cell` */
export const DESTROYER = { deck: 3.4, cell: [10.2, 3.4, 0.9] as V3, board: [-3.2, 9.4, 3.3] as V3 };
export const Destroyer: React.FC<{ t: number; hatch?: number; children?: React.ReactNode }> = ({ t, hatch = 0, children }) => {
  const hullGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-26, -4.2); s.lineTo(12, -4.2); s.quadraticCurveTo(24, -3.4, 30, 0); s.quadraticCurveTo(24, 3.4, 12, 4.2); s.lineTo(-26, 4.2); s.lineTo(-26, -4.2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 3.4 + 1.2, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2 });
    g.rotateX(-Math.PI / 2); g.translate(0, -1.2, 0);
    return g;
  }, []);
  const deckGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-25.8, -4.0); s.lineTo(12, -4.0); s.quadraticCurveTo(23.7, -3.2, 29.6, 0); s.quadraticCurveTo(23.7, 3.2, 12, 4.0); s.lineTo(-25.8, 4.0);
    return new THREE.ShapeGeometry(s);
  }, []);
  const deckM = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: deckTex(), roughness: 0.75, metalness: 0.2 })), []);
  const hullM = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: hullTex(), roughness: 0.6, metalness: 0.3 })), []);
  const grey = hullM, grey2 = bm("dsup", "#9aa2a8", 0.5, 0.3), dark = bm("ddark", "#33393e", 0.5, 0.5), win = bm("dwin", "#1d2a33", 0.15, 0.6);
  const bob = Math.sin(t * 0.03) * 0.06, roll = Math.sin(t * 0.025) * 0.008;
  const [cx, , cz] = DESTROYER.cell;
  return (
    <group position={[0, bob, 0]} rotation-x={roll}>
      <mesh geometry={hullGeo} material={grey} castShadow receiveShadow />
      <mesh geometry={deckGeo} position={[0, DESTROYER.deck + 0.02, 0]} rotation-x={-Math.PI / 2} material={deckM} receiveShadow />
      {/* bow edge stripe, safety rails */}
      {Array.from({ length: 22 }, (_, i) => {
        const x = -24 + i * 2.2;
        const half = x > 12 ? 4.0 - ((x - 12) / 17.6) * 3.9 : 4.0;
        return [1, -1].map((sd) => <mesh key={`${i}${sd}`} position={[x, DESTROYER.deck + 0.5, sd * (half - 0.12)]} material={dark}><cylinderGeometry args={[0.025, 0.025, 1, 6]} /></mesh>);
      })}
      {[1, -1].map((sd) => <mesh key={sd} position={[0, DESTROYER.deck + 1.0, sd * 3.88]} rotation-z={Math.PI / 2} material={dark}><cylinderGeometry args={[0.025, 0.025, 48, 6]} /></mesh>)}
      {/* the launch cells: a raised block with 2 x 4 hatches */}
      <mesh position={[cx, DESTROYER.deck + 0.12, 0]} material={grey2} castShadow receiveShadow><BevelGeometry args={[4.6, 0.24, 2.6]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const x = cx - 1.65 + (i % 4) * 1.1, z = i < 4 ? cz : -cz;
        const hero = i === 2;
        const open = hero ? clamp01(hatch) : 0;
        return (
          <group key={i} position={[x, DESTROYER.deck + 0.25, z]}>
            {hero && open > 0.02 && <mesh position={[0, 0.005, 0]} rotation-x={-Math.PI / 2} material={basic("#0b0d0f")}><planeGeometry args={[0.86, 0.86]} /></mesh>}
            <group position={[-0.45, 0, 0]} rotation-z={open * 1.9}>
              <mesh position={[0.45, 0.04, 0]} material={bm("dhatch", "#7c848a", 0.5, 0.4)} castShadow><BevelGeometry args={[0.92, 0.08, 0.92]} /></mesh>
            </group>
          </group>
        );
      })}
      {/* the gun at the bow */}
      <group position={[19, DESTROYER.deck, 0]}>
        <mesh position={[0, 0.7, 0]} material={grey2} castShadow><sphereGeometry args={[1.1, 24, 16, 0, TAU, 0, Math.PI / 2]} /></mesh>
        <Rod a={[0.6, 1.1, 0]} b={[4.0, 1.4, 0]} r={0.09} m={dark} />
      </group>
      {/* the superstructure and bridge */}
      <mesh position={[-4, DESTROYER.deck + 2.2, 0]} material={grey2} castShadow receiveShadow><BevelGeometry args={[9, 4.4, 6.4]} /></mesh>
      <mesh position={[-3.2, DESTROYER.deck + 5.2, 0]} material={grey2} castShadow><BevelGeometry args={[5.4, 1.8, 5.6]} /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-0.5, DESTROYER.deck + 5.4, -2.1 + i * 0.7]} rotation-y={Math.PI / 2} material={win}><planeGeometry args={[0.55, 0.7]} /></mesh>)}
      <mesh position={[-9, DESTROYER.deck + 1.6, 0]} material={grey} castShadow><BevelGeometry args={[6, 3.2, 5.6]} /></mesh>
      {/* the mast with a turning radar */}
      <Rod a={[-4, DESTROYER.deck + 6, 0]} b={[-4, DESTROYER.deck + 12.5, 0]} r={0.22} m={grey2} />
      <Rod a={[-4, DESTROYER.deck + 9.5, -1.6]} b={[-4, DESTROYER.deck + 9.5, 1.6]} r={0.07} m={dark} />
      <group position={[-4, DESTROYER.deck + 12.8, 0]} rotation-y={t * 0.06}>
        <mesh material={dark}><BevelGeometry args={[2.6, 0.5, 0.2]} /></mesh>
      </group>
      {/* the funnel */}
      <mesh position={[-11, DESTROYER.deck + 4.3, 0]} material={grey2} castShadow><BevelGeometry args={[2.4, 2.4, 1.8]} /></mesh>
      <mesh position={[-11, DESTROYER.deck + 5.6, 0]} material={dark}><BevelGeometry args={[2.0, 0.2, 1.4]} /></mesh>
      {/* the ensign at the stern */}
      <group position={[-24.5, DESTROYER.deck, 0]}>
        <Rod a={[0, 0, 0]} b={[0, 4, 0]} r={0.05} m={dark} />
        <mesh position={[0.65, 3.55, 0]} rotation-y={Math.sin(t * 0.12) * 0.15}><planeGeometry args={[1.3, 0.85]} /><meshStandardMaterial map={ensignTex()} side={THREE.DoubleSide} roughness={0.8} /></mesh>
      </group>
      {children}
    </group>
  );
};

/** the naval ensign (white with a red cross, the tricolour in the canton) */
const ensignTex = () => canvasTex("bm-ensign", 192, 128, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 192, 128);
  g.fillStyle = "#c8202b"; g.fillRect(84, 0, 20, 128); g.fillRect(0, 54, 192, 20);
  g.fillStyle = "#ff9933"; g.fillRect(0, 0, 84, 18); g.fillStyle = "#ffffff"; g.fillRect(0, 18, 84, 18); g.fillStyle = "#138808"; g.fillRect(0, 36, 84, 18);
});

/** a board on the mast: its label and figure are props, `k` 0..1 paints the figure on */
export const SpeedBoard: React.FC<{ at: V3; label: string; text: string; k: number; yaw?: number; s?: number }> = ({ at, label, text, k, yaw = 0, s = 1 }) => {
  const kk = Math.round(clamp01(k) * 10) / 10;
  const tex = canvasTex(`bm-board|${label}|${text}|${kk}`, 768, 384, (g) => {
    g.fillStyle = "#16324f"; g.fillRect(0, 0, 768, 384);
    g.strokeStyle = "#f2c230"; g.lineWidth = 10; g.strokeRect(12, 12, 744, 360);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    fitFont(g, label, 680, 72, 30); g.fillText(label, 384, 92);
    if (kk > 0) { g.globalAlpha = kk; g.fillStyle = "#f2c230"; fitFont(g, text, 560, 160, 60); g.fillText(text, 384, 250); }
  });
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      <mesh position={[0, 0, -0.06]} material={bm("sbframe", "#2b2f33", 0.5, 0.4)} castShadow><BevelGeometry args={[3.3, 1.7, 0.1]} /></mesh>
      <mesh position={[0, 0, 0.005]}><planeGeometry args={[3.2, 1.6]} /><meshStandardMaterial map={tex} roughness={0.6} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.35 + 0.4 * kk} /></mesh>
    </group>
  );
};

// ---- the hangar and the jet engine ------------------------------------------------------------------------

/** polished concrete: slab joints every 2 m, oil stains, tyre marks */
const floorTex = () => canvasTex("bm-floor", 1024, 1024, (g) => {
  g.fillStyle = "#a19e97"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1400; i++) {
    g.globalAlpha = 0.04 + random(`fl${i}`) * 0.06;
    g.fillStyle = random(`flc${i}`) > 0.5 ? "#7f7c76" : "#bdbab3";
    const r = 4 + random(`flr${i}`) * 26;
    g.beginPath(); g.arc(random(`flx${i}`) * 1024, random(`fly${i}`) * 1024, r, 0, TAU); g.fill();
  }
  for (let i = 0; i < 14; i++) {
    g.globalAlpha = 0.18 + random(`fo${i}`) * 0.15; g.fillStyle = "#4a4742";
    g.beginPath(); g.ellipse(random(`fox${i}`) * 1024, random(`foy${i}`) * 1024, 14 + random(`fow${i}`) * 50, 8 + random(`foh${i}`) * 30, random(`fot${i}`) * 3, 0, TAU); g.fill();
  }
  g.globalAlpha = 0.5; g.strokeStyle = "#6e6b65"; g.lineWidth = 3;
  for (let x = 0; x <= 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(1024, x); g.stroke(); }
  g.globalAlpha = 1;
}, [8, 8]);

/** an air-force engine hangar: concrete floor with yellow lines, corrugated walls, roof trusses with lamps, a big door
 * open onto a sunny runway behind the engine (toward -z), two tool trolleys */
export const Hangar: React.FC = () => {
  const floor = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.78, metalness: 0.05 })), []);
  const wall = bm("hwall", "#6f7a80", 0.6, 0.4), yellow = bm("hyel", "#e9b520", 0.6, 0.1), dark = bm("hdark", "#2e3236", 0.5, 0.5);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={floor} receiveShadow><planeGeometry args={[60, 60]} /></mesh>
      {[-3.2, 3.2].map((x) => <mesh key={x} position={[x, 0.011, 0]} rotation-x={-Math.PI / 2} material={yellow}><planeGeometry args={[0.12, 14]} /></mesh>)}
      {/* back wall with the open door showing the runway and sky */}
      <mesh position={[-11, 5, -9]} material={wall} receiveShadow><boxGeometry args={[10, 10, 0.2]} /></mesh>
      <mesh position={[11, 5, -9]} material={wall} receiveShadow><boxGeometry args={[10, 10, 0.2]} /></mesh>
      <mesh position={[0, 8.6, -9]} material={wall}><boxGeometry args={[12, 2.8, 0.2]} /></mesh>
      <mesh position={[0, 3.6, -30]} material={basic("#8fb4d4")}><planeGeometry args={[60, 30]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={`hl${i}`} position={[-25 + i * 10, 0, -29]} scale={[7, 2.2 + random(`hl${i}`) * 2, 2]} material={bm("hill", "#7d8f6a", 1, 0)}><sphereGeometry args={[1, 16, 8, 0, TAU, 0, Math.PI / 2]} /></mesh>)}
      <mesh position={[-12, 5, 1]} material={bm("hpanel", "#58636a", 0.6, 0.4)}><boxGeometry args={[0.1, 4, 6]} /></mesh>
      <mesh position={[0, 0.02, -20]} rotation-x={-Math.PI / 2} material={bm("hrun", "#5d5e5f", 0.85, 0.05)}><planeGeometry args={[60, 22]} /></mesh>
      {[-6, 0, 6].map((x) => <mesh key={x} position={[x, 0.03, -20]} rotation-x={-Math.PI / 2} material={basic("#f2f2ee")}><planeGeometry args={[3, 0.3]} /></mesh>)}
      {/* side walls and roof trusses with lamps */}
      {[-16, 16].map((x) => <mesh key={x} position={[x, 5, 0]} material={wall}><boxGeometry args={[0.2, 10, 20]} /></mesh>)}
      {[-6, -1, 4].map((z) => (
        <group key={z} position={[0, 9.6, z]}>
          <mesh material={dark}><boxGeometry args={[32, 0.25, 0.25]} /></mesh>
          {[-6, 0, 6].map((x) => <group key={x} position={[x, -0.6, 0]}><mesh material={dark}><cylinderGeometry args={[0.35, 0.5, 0.4, 16, 1, true]} /></mesh><mesh position={[0, -0.15, 0]} material={basic("#fff4d6")}><sphereGeometry args={[0.22, 12, 8]} /></mesh></group>)}
        </group>
      ))}
      <pointLight position={[0, 8, 0]} intensity={60} distance={30} color="#fff1d6" />
      {/* tool trolleys */}
      {[[-5.5, -3], [5.2, -4.2]].map(([x, z], i) => (
        <group key={i} position={[x!, 0, z!]}>
          <mesh position={[0, 0.9, 0]} material={bm("htr", "#b8322b", 0.5, 0.3)} castShadow><BevelGeometry args={[1.4, 1.0, 0.7]} /></mesh>
          {[0, 1, 2].map((j) => <mesh key={j} position={[0, 0.65 + j * 0.3, 0.36]} material={dark}><boxGeometry args={[1.2, 0.03, 0.02]} /></mesh>)}
          {[[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].map(([a, b], j) => <mesh key={j} position={[a!, 0.1, b!]} material={dark}><sphereGeometry args={[0.1, 10, 8]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

/** a yellow test stand along x, its cradle top at y 1.5 */
export const TestStand: React.FC<{ len?: number }> = ({ len = 4.4 }) => {
  const y = bm("tsy", "#e2ab1c", 0.5, 0.3), dark = bm("tsd", "#2e3236", 0.5, 0.5);
  return (
    <group>
      {[-len / 2 + 0.3, len / 2 - 0.3].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-0.7, 0.7].map((z) => <Rod key={z} a={[0, 0, z]} b={[0, 1.2, z * 0.45]} r={0.07} m={y} />)}
          <mesh position={[0, 1.2, 0]} material={y} castShadow><BevelGeometry args={[0.2, 0.16, 1.0]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.25, 0]} material={y} castShadow><BevelGeometry args={[len, 0.16, 0.16]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[0, 0.05, sd * 0.8]} material={dark}><BevelGeometry args={[len + 0.4, 0.1, 0.18]} /></mesh>)}
    </group>
  );
};

/** a turbojet along x, its front (inlet) at +x (`hit` bumps it on a word): nacelle, a front fan of blades that turns by `spin` (radians) and slides
 * forward and up out of the casing on `pull` 0..1 (to a crane hook), core rings behind it, an exhaust flame on `flame`;
 * `cut` turns the near half of the casing see-through so the fan and stages show */
export const TurboJet: React.FC<{ t: number; spin: number; pull?: number; flame?: number; cut?: number; hit?: number }> = ({ t, spin, pull = 0, flame = 0, cut = 0, hit }) => {
  const bump = hit !== undefined && t >= hit && t < hit + 14 ? Math.sin(((t - hit) / 14) * Math.PI) * 0.04 : 0;
  const shell = bm("tjs", "#a9b0b6", 0.32, 0.85, 1 - 0.6 * clamp01(cut));
  const dark = bm("tjd", "#26292c", 0.45, 0.6), ti = bm("tjti", "#c9ccc8", 0.28, 0.95), hot = bm("tjhot", "#6c5a4c", 0.5, 0.7, 1, "#ff7a2a", flame * 0.4);
  const nacGeo = useMemo(() => {
    const pts = [new THREE.Vector2(0.62, 1.6), new THREE.Vector2(0.66, 1.4), new THREE.Vector2(0.62, 0), new THREE.Vector2(0.5, -1.4), new THREE.Vector2(0.38, -1.7)];
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const fx = 1.35 + pull * 1.6, fy = pull * 1.5;
  return (
    <group scale={1 + bump}>
      <group rotation-z={-Math.PI / 2}>
        <mesh geometry={nacGeo} material={shell} castShadow />
        <mesh position={[0, 1.6, 0]} rotation-x={Math.PI / 2} material={dark}><torusGeometry args={[0.62, 0.04, 12, 48]} /></mesh>
        {/* compressor and turbine rings inside */}
        {[0.9, 0.6, 0.3, 0.0, -0.4, -0.8].map((y, i) => <mesh key={y} position={[0, y, 0]} rotation-y={spin * (i % 2 ? -1 : 1)} material={i > 3 ? hot : ti}><cylinderGeometry args={[0.48 - i * 0.02, 0.48 - i * 0.02, 0.08, 24]} /></mesh>)}
        <mesh position={[0, -1.75, 0]} material={dark}><coneGeometry args={[0.18, 0.4, 20]} /></mesh>
      </group>
      {/* the front fan */}
      <group position={[fx, fy, 0]} rotation-x={spin}>
        <mesh rotation-z={-Math.PI / 2} material={dark}><coneGeometry args={[0.16, 0.36, 24]} /></mesh>
        {Array.from({ length: 18 }, (_, i) => (
          <group key={i} rotation-x={(i / 18) * TAU}>
            <mesh position={[-0.05, 0.34, 0]} rotation-y={0.5} material={ti}><BevelGeometry args={[0.04, 0.44, 0.16]} /></mesh>
          </group>
        ))}
        {pull > 0.05 && <mesh position={[0, 0.05, 0]} rotation-z={Math.PI / 2} material={dark}><cylinderGeometry args={[0.05, 0.05, 0.3, 10]} /></mesh>}
      </group>
      {/* the crane cable from above to the fan's hub */}
      {pull > 0.01 && <Rod a={[fx, fy + 6, 0]} b={[fx, fy + 0.22, 0]} r={0.015} m={dark} />}
      {pull > 0.01 && <mesh position={[fx, fy + 0.3, 0]} material={bm("tjhook", "#d8a820", 0.4, 0.6)}><torusGeometry args={[0.1, 0.025, 8, 20, Math.PI * 1.4]} /></mesh>}
      <group position={[-1.9, 0, 0]}><JetFlame f={t} k={flame} r={0.32} len={3.2} seed="tj" blue /></group>
    </group>
  );
};

/** smoke puffs drifting from a point (`k` frames since) */
export const Wisp: React.FC<{ at: V3; k: number; dir?: V3; color?: string; s?: number }> = ({ at, k, dir = [-0.02, 0.012, 0], color = "#bdbab4", s = 1 }) => {
  if (k < 0 || k > 70) return null;
  const u = k / 70;
  return (
    <group>
      {Array.from({ length: 8 }, (_, i) => {
        const d = k - i * 3;
        if (d < 0) return null;
        return <mesh key={i} position={[at[0] + dir[0] * d + (random(`w${i}`) - 0.5) * 0.2, at[1] + dir[1] * d, at[2] + dir[2] * d]} material={bm("wisp", color, 1, 0, 0.45 * (1 - u))}><sphereGeometry args={[0.12 * s * (1 + d / 20), 10, 8]} /></mesh>;
      })}
    </group>
  );
};

/** a soft billow texture: a lumpy disc, lit from above, its edge fading */
const puffTex = () => canvasTex("bm-puff", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 14; i++) {
    const a = random(`pf${i}`) * TAU, d = 30 + random(`pfd${i}`) * 40, r = 40 + random(`pfr${i}`) * 34;
    const x = 128 + Math.cos(a) * d * 0.8, y = 128 + Math.sin(a) * d * 0.8;
    const gr = g.createRadialGradient(x, y - r * 0.3, 0, x, y, r);
    gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.55, "rgba(236,236,234,0.75)"); gr.addColorStop(1, "rgba(190,192,196,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
});

/** exhaust smoke: soft billows laid down along a moving source and left behind, swelling, drifting and thinning.
 * `emit(frame)` is where the source was at that frame (null: not burning then); `k` 0..1 the whole plume's strength;
 * `drift` metres a frame the billows move after they are laid down; puffs are born every `life / n` frames */
export const Plume: React.FC<{ f: number; k: number; emit: (frame: number) => V3 | null; n?: number; life?: number; r0?: number; grow?: number; drift?: V3; color?: string; seed?: string; o?: number }> = ({ f, k, emit, n = 40, life = 80, r0 = 0.5, grow = 0.05, drift = [0, 0.01, 0], color = "#f3f1ec", seed = "pl", o = 0.85 }) => {
  if (k <= 0.01) return null;
  const tex = puffTex();
  const step = life / n;
  const base = Math.floor(f / step) * step;
  return (
    <group userData={{ noClip: true }}>
      {Array.from({ length: n }, (_, i) => {
        const born = base - i * step;
        const age = f - born;
        if (born < -life) return null;
        const at = emit(born);
        if (!at) return null;
        const u = age / life;
        const j = (c: string) => (random(`${seed}${c}${Math.round(born)}`) - 0.5);
        const sz = r0 + grow * age * (0.8 + 0.4 * (j("s") + 0.5));
        const pos: V3 = [at[0] + drift[0] * age + j("x") * sz * 0.6, at[1] + drift[1] * age + j("y") * sz * 0.4, at[2] + drift[2] * age + j("z") * sz * 0.6];
        const op = o * k * Math.min(1, age / 3) * (1 - u) ** 1.4;
        if (op < 0.02) return null;
        return (
          <sprite key={i} position={pos} scale={[sz * 2, sz * 2, 1]}>
            <spriteMaterial map={tex} color={color} transparent opacity={op} depthWrite={false} rotation={j("r") * 6} />
          </sprite>
        );
      })}
    </group>
  );
};

/** a deck of soft clouds far below (sprites of the billow texture, lit white on top, grey beneath), drifting by `shift`
 * metres along -x; deterministic, wraps within `spread` */
export const SoftClouds: React.FC<{ y: number; shift: number; n?: number; spread?: number; seed?: string }> = ({ y, shift, n = 90, spread = 220, seed = "sc" }) => {
  const tex = puffTex();
  return (
    <group position={[0, y, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = (random(`${seed}x${i}`) - 0.5) * spread * 2;
        const x = ((((x0 - shift) % (spread * 2)) + spread * 3) % (spread * 2)) - spread;
        const z = (random(`${seed}z${i}`) - 0.5) * spread * 2;
        const s = 14 + random(`${seed}s${i}`) * 26;
        return (
          <group key={i} position={[x, (random(`${seed}y${i}`) - 0.5) * 5, z]}>
            <sprite position={[0, -s * 0.06, 0]} scale={[s * 1.15, s * 0.7, 1]}><spriteMaterial map={tex} color="#b9c3cc" transparent opacity={0.7} depthWrite={false} /></sprite>
            <sprite scale={[s, s * 0.62, 1]}><spriteMaterial map={tex} color="#ffffff" transparent opacity={0.9} depthWrite={false} rotation={random(`${seed}r${i}`) * 3} /></sprite>
          </group>
        );
      })}
    </group>
  );
};

export default {};
