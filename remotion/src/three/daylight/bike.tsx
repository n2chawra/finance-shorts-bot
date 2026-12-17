// A commuter motorcycle and its four-stroke single (first made for v-20261217-72), in metres. A village road at morning
// (tarmac with a worn edge, mustard and wheat fields, a tea stall, a milestone whose words are props); a 100 cc-class
// commuter bike heading +x (black tank with a stripe, long seat, chrome exhaust, spoked wheels that turn on `roll`, an
// air-cooled engine with fins under the tank, a rider in a helmet); and the engine opened up (`Engine4`, its own scale
// where the bore is 0.5 units): the cylinder cut toward +z with fins, the piston on its connecting rod to the crank
// (crank angle `th`, radians; `pistonY` gives the stroke), the intake and exhaust valves opening on their strokes, the
// injector spraying, the spark plug's spark, the charge drawn as beads (pale blue fuel-air coming in, packed tight when
// squeezed, an orange-white blast when it burns, grey smoke pushed out), and the heavy flywheel on the crank whose mark
// shows it turning. `strokeOf(th)` names the stroke (0 suck, 1 squeeze, 2 bang, 3 blow). Pure functions of their props;
// no figure is typed here.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const kick = (f: number, hit: number | undefined, len = 20) => (hit === undefined || f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI) * (1 - (f - hit) / len));

/** a clear morning: the sun low from the east */
export const ROAD_SUN: V3 = [16, 11, 12];
export const ROAD_FOG = { near: 30, far: 220 };
export const ROAD_FOG_COLOR = "#e4e2d6";
/** a workshop bench under a tube light */
export const SHOP_SUN: V3 = [-8, 14, 10];
export const SHOP_FOG = { near: 18, far: 70 };
export const SHOP_FOG_COLOR = "#d9d6cf";

const matCache = new Map<string, THREE.Material>();
export function mat(key: string, color: string, rough = 0.6, metal = 0.05, opacity = 1, emissive?: string, ei = 0): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const e = Math.round(ei * 20) / 20;
  const k = `bk${key}|${color}|${rough}|${metal}|${o}|${emissive ?? ""}|${e}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide, emissive: emissive ?? "#000000", emissiveIntensity: e }));
  matCache.set(k, m);
  return m;
}
const chromeM = () => mat("chrome", "#e3e7ea", 0.12, 1);
const alloyM = (o = 1) => mat("alloy", "#b9bdc1", 0.35, 0.85, o);
const blackM = () => mat("black", "#1b1c1e", 0.45, 0.3);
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
  texCache.set(key, t);
  return t;
}
const FONT = "Poppins, 'Noto Sans Devanagari', Arial, sans-serif";
function fit(g: CanvasRenderingContext2D, text: string, max: number, start: number, min = 30): number {
  let fs = start;
  g.font = `bold ${fs}px ${FONT}`;
  while (fs > min && g.measureText(text).width > max) { fs -= 4; g.font = `bold ${fs}px ${FONT}`; }
  return fs;
}
export const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; seg?: number }> = ({ a, b, r, m, seg = 12 }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={mid} quaternion={q} material={m} castShadow><cylinderGeometry args={[r, r, len, seg]} /></mesh>;
};
const DOT = new THREE.SphereGeometry(1, 12, 10);
export const Glow: React.FC<{ at: V3; s: number; color: string; o?: number }> = ({ at, s, color, o = 0.8 }) => (
  <sprite position={at} scale={[s, s, 1]}><spriteMaterial map={glowTexture()} color={color} transparent opacity={o} depthWrite={false} toneMapped={false} /></sprite>
);

// ---- the road ---------------------------------------------------------------------------------------------------

/** a village road along x at morning: tarmac, a worn edge, fields of mustard and wheat, trees, a tea stall at x = `stallX` */
export const VillageRoad: React.FC<{ stallX?: number }> = ({ stallX = 14 }) => {
  const fieldTex = useMemo(() => canvasTex("bk-field", 512, 512, (g) => {
    g.fillStyle = "#86a548"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 64; i++) { g.fillStyle = i % 2 ? "#93b052" : "#7a9a40"; g.fillRect(0, i * 8, 512, 4); }
    for (let i = 0; i < 2600; i++) { g.fillStyle = random(`bf${i}`) < 0.5 ? "#e3c63a" : "#a3bf5a"; g.fillRect(random(`bx${i}`) * 512, random(`by${i}`) * 512, 3, 3); }
  }, [50, 50]), []);
  const fieldM = useMemo(() => new THREE.MeshStandardMaterial({ map: fieldTex, roughness: 1 }), [fieldTex]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={fieldM}><planeGeometry args={[600, 600]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.015, 0]} receiveShadow material={mat("tar", "#55565a", 0.85)}><planeGeometry args={[600, 5.5]} /></mesh>
      {[-2.9, 2.9].map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.012, z]} receiveShadow material={mat("kerb", "#b49a72", 1)}><planeGeometry args={[600, 0.9]} /></mesh>)}
      {Array.from({ length: 40 }, (_, i) => {
        const x = -150 + i * 8 + random(`rt${i}`) * 4, z = (i % 2 ? 1 : -1) * (7 + random(`rz${i}`) * 16);
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 1.5, 0]} castShadow material={mat("rbark", "#5d4a38", 0.95)}><cylinderGeometry args={[0.18, 0.26, 3, 8]} /></mesh>
            <mesh position={[0, 3.8, 0]} scale={1.5 + random(`rs${i}`)} castShadow material={mat(`rl${i % 3}`, ["#4f7a3a", "#5d8a42", "#436a32"][i % 3]!, 0.9)}><icosahedronGeometry args={[1, 1]} /></mesh>
          </group>
        );
      })}
      {/* the tea stall */}
      <group position={[stallX, 0, -5]}>
        <mesh position={[0, 1.1, 0]} castShadow material={mat("stall", "#c89a5c", 0.85)}><BevelGeometry args={[2.6, 2.2, 1.8]} /></mesh>
        <mesh position={[0, 2.35, 0.5]} rotation-x={0.25} castShadow material={mat("awn", "#2f6fb8", 0.7)}><boxGeometry args={[3.2, 0.05, 1.6]} /></mesh>
        <mesh position={[0, 0.45, 1.6]} castShadow material={mat("bench", "#6a4a30", 0.8)}><BevelGeometry args={[2.0, 0.1, 0.4]} /></mesh>
      </group>
    </group>
  );
};

/** a milestone (white with a yellow cap) whose two lines are props */
export const Milestone: React.FC<{ at: V3; top: string; text: string; yaw?: number; hit?: number }> = ({ at, top, text, yaw = 0, hit = 0 }) => {
  const tex = canvasTex(`bk-ms-${top}-${text}`, 512, 600, (g) => {
    g.fillStyle = "#f4f1e8"; g.fillRect(0, 0, 512, 600);
    g.fillStyle = "#f0b400"; g.fillRect(0, 0, 512, 210);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#1b1c1e"; fit(g, top, 460, 110); g.fillText(top, 256, 110);
    fit(g, text, 460, 170); g.fillText(text, 256, 400);
  });
  const s = 1 + 0.08 * Math.sin(clamp01(hit) * Math.PI);
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      <mesh position={[0, 0.5, 0]} castShadow material={mat("msbody", "#f4f1e8", 0.8)}><BevelGeometry args={[0.6, 1.0, 0.25]} /></mesh>
      <mesh position={[0, 1.0, 0]} rotation-z={Math.PI / 2} castShadow material={mat("mscap", "#f0b400", 0.7)}><cylinderGeometry args={[0.3, 0.3, 0.25, 24, 1, false, 0, Math.PI]} /></mesh>
      <mesh position={[0, 0.7, 0.128]}><planeGeometry args={[0.56, 0.66]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};

// ---- the motorcycle ------------------------------------------------------------------------------------------------

const WHEEL_R = 0.32;
/** a spoked wheel standing in the xy plane, turned by `roll` metres travelled */
const Wheel: React.FC<{ at: V3; roll: number }> = ({ at, roll }) => (
  <group position={at} rotation-z={-roll / WHEEL_R}>
    <mesh material={mat("tyre", "#1a1a1b", 0.9)}><torusGeometry args={[WHEEL_R - 0.04, 0.045, 12, 40]} /></mesh>
    <mesh material={chromeM()}><torusGeometry args={[WHEEL_R - 0.085, 0.012, 8, 40]} /></mesh>
    {Array.from({ length: 18 }, (_, i) => <mesh key={i} rotation-z={(i * TAU) / 18} position={[0, 0, (i % 2 ? 0.02 : -0.02)]} material={chromeM()}><boxGeometry args={[0.004, (WHEEL_R - 0.09) * 2, 0.004]} /></mesh>)}
    <mesh rotation-x={Math.PI / 2} material={alloyM()}><cylinderGeometry args={[0.05, 0.05, 0.12, 16]} /></mesh>
  </group>
);

/** the commuter motorcycle facing +x: wheels at x = ±0.64; `roll` turns the wheels; `ghost` 0..1 fades the bodywork to show
 * the engine; `glow` 0..1 lights the engine; `rider` seats a rider; `throttle` 0..1 shakes it a little and puffs the exhaust */
export const Motorcycle: React.FC<{ at: V3; f: number; roll: number; ghost?: number; glow?: number; rider?: boolean; yaw?: number; throttle?: number; label?: string }> = ({ at, f, roll, ghost = 0, glow = 0, rider = true, yaw = 0, throttle = 0, label = "" }) => {
  const o = 1 - 0.8 * clamp01(ghost);
  const body = mat("tank", "#1a1d24", 0.25, 0.5, o);
  const stripe = mat("stripe", "#c8312b", 0.35, 0.3, o);
  const shake = 0.004 * Math.sin(f * 2.3) * (0.4 + throttle);
  const tex = label ? canvasTex(`bk-tank-${label}`, 512, 128, (g) => { g.clearRect(0, 0, 512, 128); g.fillStyle = "#e9edf1"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, label, 480, 80); g.fillText(label, 256, 64); }) : null;
  return (
    <group position={at} rotation-y={yaw}>
      <Wheel at={[0.64, WHEEL_R, 0]} roll={roll} />
      <Wheel at={[-0.64, WHEEL_R, 0]} roll={roll} />
      <group position={[0, shake, 0]}>
        {/* frame, forks, swing arm */}
        <Rod a={[0.64, WHEEL_R, 0]} b={[0.5, 0.95, 0]} r={0.022} m={chromeM()} />
        <Rod a={[0.5, 0.95, 0]} b={[0.45, 1.08, 0]} r={0.03} m={blackM()} />
        <Rod a={[-0.64, WHEEL_R, 0.08]} b={[-0.05, 0.38, 0.08]} r={0.02} m={blackM()} />
        <Rod a={[-0.64, WHEEL_R, -0.08]} b={[-0.05, 0.38, -0.08]} r={0.02} m={blackM()} />
        <Rod a={[-0.55, 0.38, 0.1]} b={[-0.45, 0.78, 0.1]} r={0.02} m={chromeM()} />
        <Rod a={[0.45, 0.88, 0]} b={[-0.1, 0.42, 0]} r={0.025} m={blackM()} />
        {/* handlebar and headlamp */}
        <Rod a={[0.45, 1.1, -0.32]} b={[0.45, 1.1, 0.32]} r={0.012} m={chromeM()} />
        <mesh position={[0.58, 0.98, 0]} rotation-z={-Math.PI / 2} castShadow material={chromeM()}><cylinderGeometry args={[0.08, 0.06, 0.08, 20]} /></mesh>
        <mesh position={[0.62, 0.98, 0]} rotation-z={-Math.PI / 2} material={mat("lamp", "#fff7dc", 0.1, 0, 1, "#fff0c0", 0.6)}><circleGeometry args={[0.07, 20]} /></mesh>
        {/* fenders */}
        <mesh position={[0.64, WHEEL_R, 0]} rotation-x={Math.PI / 2} material={body}><cylinderGeometry args={[WHEEL_R + 0.03, WHEEL_R + 0.03, 0.1, 20, 1, true, -0.2, 1.5]} /></mesh>
        <mesh position={[-0.64, WHEEL_R, 0]} rotation-x={Math.PI / 2} material={body}><cylinderGeometry args={[WHEEL_R + 0.03, WHEEL_R + 0.03, 0.12, 20, 1, true, Math.PI - 1.4, 1.8]} /></mesh>
        {/* the tank, its stripe and label */}
        <mesh position={[0.22, 0.88, 0]} scale={[0.3, 0.12, 0.15]} castShadow material={body}><sphereGeometry args={[1, 24, 16]} /></mesh>
        <mesh position={[0.22, 0.88, 0]} scale={[0.302, 0.03, 0.152]} material={stripe}><sphereGeometry args={[1, 24, 8]} /></mesh>
        {tex && <mesh position={[0.22, 0.9, 0.154]}><planeGeometry args={[0.36, 0.09]} /><meshBasicMaterial map={tex} transparent toneMapped={false} opacity={o} /></mesh>}
        {/* the long seat and the side panel */}
        <mesh position={[-0.3, 0.86, 0]} castShadow material={mat("seat", "#141414", 0.75, 0, o)}><BevelGeometry args={[0.62, 0.08, 0.24]} /></mesh>
        <mesh position={[-0.2, 0.7, 0]} castShadow material={body}><BevelGeometry args={[0.3, 0.18, 0.2]} /></mesh>
        <mesh position={[-0.68, 0.78, 0]} material={mat("tail", "#c8312b", 0.3, 0, o, "#c8312b", 0.3)}><boxGeometry args={[0.06, 0.05, 0.1]} /></mesh>
        {/* the engine: crankcase and finned cylinder leaning forward */}
        <group position={[0.08, 0.44, 0]}>
          <mesh castShadow material={alloyM()}><BevelGeometry args={[0.36, 0.24, 0.24]} /></mesh>
          <group position={[0.1, 0.16, 0]} rotation-z={-1.2}>
            {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, 0.02 + i * 0.03, 0]} castShadow material={mat("fin", "#a9adb2", 0.4, 0.8, 1, "#ff7a2a", 0.6 * clamp01(glow))}><BevelGeometry args={[0.2, 0.012, 0.2]} /></mesh>)}
          </group>
          <mesh position={[-0.02, -0.02, 0.13]} rotation-x={Math.PI / 2} material={alloyM()}><cylinderGeometry args={[0.1, 0.1, 0.03, 24]} /></mesh>
        </group>
        {/* the exhaust */}
        <Rod a={[0.3, 0.5, 0.06]} b={[0.05, 0.25, 0.14]} r={0.025} m={chromeM()} />
        <Rod a={[0.05, 0.25, 0.14]} b={[-0.75, 0.34, 0.16]} r={0.045} m={chromeM()} />
      </group>
      {rider && <Rider f={f} />}
    </group>
  );
};

/** a rider in a shirt and helmet, hands on the bar, feet on the pegs (bike coordinates) */
const Rider: React.FC<{ f: number }> = ({ f }) => {
  const shirt = mat("rshirt", "#2f5f8f", 0.8);
  const pants = mat("rpants", "#3a3a40", 0.85);
  const skin = mat("rskin", "#b07a52", 0.7);
  const helmet = mat("helmet", "#d8d8d8", 0.25, 0.1);
  const bob = 0.006 * Math.sin(f * 0.4);
  return (
    <group position={[0, bob, 0]}>
      {[-1, 1].map((s) => <group key={s}>
        <Rod a={[-0.3, 0.92, s * 0.1]} b={[0.02, 0.86, s * 0.17]} r={0.055} m={pants} />
        <Rod a={[0.02, 0.86, s * 0.17]} b={[-0.05, 0.42, s * 0.2]} r={0.048} m={pants} />
        <Rod a={[-0.12, 1.36, s * 0.16]} b={[0.18, 1.18, s * 0.24]} r={0.04} m={shirt} />
        <Rod a={[0.18, 1.18, s * 0.24]} b={[0.43, 1.11, s * 0.3]} r={0.035} m={skin} />
      </group>)}
      <mesh position={[-0.18, 1.18, 0]} rotation-z={-0.25} castShadow material={shirt}><capsuleGeometry args={[0.16, 0.34, 6, 16]} /></mesh>
      <mesh position={[-0.08, 1.55, 0]} castShadow material={helmet}><sphereGeometry args={[0.14, 24, 16]} /></mesh>
      <mesh position={[0.03, 1.54, 0]} rotation-y={Math.PI / 2} material={mat("visor", "#1c2630", 0.1, 0.4)}><sphereGeometry args={[0.135, 16, 12, -0.9, 1.8, 0.9, 0.9]} /></mesh>
    </group>
  );
};

/** exhaust puffs behind a point, rising and fading; `on` 0..1 */
export const Puffs: React.FC<{ at: V3; f: number; on: number; dir?: number }> = ({ at, f, on, dir = -1 }) => {
  if (on <= 0.01) return null;
  return (
    <group>
      {Array.from({ length: 8 }, (_, i) => {
        const l = (f * 0.05 + i / 8) % 1;
        return <mesh key={i} position={[at[0] + dir * l * 1.2, at[1] + l * 0.35, at[2] + 0.1 * Math.sin(i)]} scale={0.05 + l * 0.18} geometry={DOT} material={mat(`puff${Math.round(l * 5)}`, "#c9c7c2", 1, 0, (1 - l) * 0.45 * clamp01(on))} />;
      })}
    </group>
  );
};

// ---- the engine opened up ---------------------------------------------------------------------------------------

/** engine geometry in its own units: crank radius, rod length, the cylinder's bore; the crank centre at the origin */
export const ENG = { r: 0.25, l: 0.8, bore: 0.5, deck: 1.28, head: 1.42 };
/** the piston crown's height for crank angle `th` (0 = top dead centre) */
export const pistonY = (th: number) => ENG.r * Math.cos(th) + Math.sqrt(ENG.l * ENG.l - Math.pow(ENG.r * Math.sin(th), 2));
/** the stroke for crank angle `th`: 0 suck (intake), 1 squeeze, 2 bang (power), 3 blow (exhaust) */
export const strokeOf = (th: number) => Math.floor((((th % (2 * TAU)) + 2 * TAU) % (2 * TAU)) / Math.PI) as 0 | 1 | 2 | 3;
/** 0..1 through the current stroke */
export const strokeK = (th: number) => ((((th % Math.PI) + Math.PI) % Math.PI) / Math.PI);

/** the engine cut open toward +z at crank angle `th`. `cut` 0..1 opens the cylinder wall; `spark` 0..1 fires the plug;
 * `show` picks which charge to draw (by default the stroke's); `flyK` 0..1 brings in the flywheel (on the crank, behind),
 * `flyGlow` lights its rim; `labels` none here (the beat's TermPin names parts) */
export const Engine4: React.FC<{ f: number; th: number; cut?: number; spark?: number; flyK?: number; flyGlow?: number; heat?: number; injector?: number; hit?: number }> = ({ f, th, cut = 1, spark, flyK = 0, flyGlow = 0, heat = 0, injector, hit }) => {
  const bump = kick(f, hit, 16);
  const st = strokeOf(th), k = strokeK(th);
  const py = pistonY(th);
  const cx = ENG.r * Math.sin(th), cy = ENG.r * Math.cos(th);
  const ow = 1 - 0.8 * clamp01(cut);
  const wallM = mat("cyl", "#aeb3b8", 0.4, 0.8, ow);
  const crownY = py + 0.06;
  const chamberTop = ENG.head;
  // valves: intake (left, -x) opens in the suck stroke, exhaust (right) in the blow stroke
  const inOpen = st === 0 ? Math.sin(k * Math.PI) : 0;
  const exOpen = st === 3 ? Math.sin(k * Math.PI) : 0;
  const sparkK = spark ?? (st === 2 ? Math.max(0, 1 - k * 6) : 0);
  const inj = injector ?? (st === 0 ? Math.sin(k * Math.PI) : 0);
  // the charge: beads filling the space between the crown and the head
  const n = 46;
  const h = Math.max(0.02, chamberTop - crownY);
  const beads: { p: V3; c: string }[] = [];
  for (let i = 0; i < n; i++) {
    const rx = random(`ch${i}`) * 2 - 1, ry = random(`cy${i}`), rz = random(`cz${i}`) * 2 - 1;
    const jig = 0.015 * Math.sin(f * 0.5 + i);
    let show = true, c = "#9fd0ff";
    if (st === 0) { show = i < n * (0.2 + 0.8 * k); c = "#9fd0ff"; }
    if (st === 1) { c = k > 0.7 ? "#c9e6ff" : "#9fd0ff"; }
    if (st === 2) { c = k < 0.35 ? "#fff1b0" : k < 0.7 ? "#ff9a3a" : "#c8c2b8"; }
    if (st === 3) { show = i < n * (1 - k); c = "#a9a39a"; }
    if (show) beads.push({ p: [rx * (ENG.bore / 2 - 0.04) + jig, crownY + 0.03 + ry * (h - 0.06), rz * 0.12], c });
  }
  const blast = st === 2 ? Math.max(0, 1 - k * 2.2) : 0;
  return (
    <group scale={1 + 0.035 * bump}>
      {/* the crankcase */}
      <mesh position={[0, -0.05, -0.1]} castShadow material={mat("case", "#9a9ea3", 0.45, 0.7, 0.35 + 0.65 * ow)}><BevelGeometry args={[0.95, 0.75, 0.5]} /></mesh>
      {/* the cylinder: back half always, front half fading; fins outside */}
      <group position={[0, (ENG.deck + 0.45) / 2 + 0.08, 0]}>
        <mesh material={wallM}><cylinderGeometry args={[ENG.bore / 2 + 0.05, ENG.bore / 2 + 0.05, ENG.deck - 0.25, 40, 1, true, Math.PI / 2, Math.PI]} /></mesh>
        <mesh material={mat("cylback", "#8f949a", 0.4, 0.8)}><cylinderGeometry args={[ENG.bore / 2 + 0.05, ENG.bore / 2 + 0.05, ENG.deck - 0.25, 40, 1, true, -Math.PI / 2, Math.PI]} /></mesh>
        {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, -0.4 + i * 0.13, 0]} material={mat("finsk", "#b4b8bd", 0.4, 0.8, 1, "#ff7a2a", 0.6 * clamp01(heat))}><cylinderGeometry args={[ENG.bore / 2 + 0.2, ENG.bore / 2 + 0.2, 0.025, 40, 1, false, -Math.PI / 2, Math.PI]} /></mesh>)}
      </group>
      {/* the head with its two ports, plug and injector */}
      <mesh position={[0, ENG.head + 0.1, -0.08]} castShadow material={mat("head", "#a3a8ad", 0.4, 0.8, 0.5 + 0.5 * ow)}><BevelGeometry args={[0.75, 0.22, 0.45]} /></mesh>
      <Rod a={[-0.16, ENG.head + 0.12, 0]} b={[-0.55, ENG.head + 0.35, 0]} r={0.06} m={mat("inport", "#5a86b8", 0.4, 0.5, 0.7)} />
      <Rod a={[0.16, ENG.head + 0.12, 0]} b={[0.6, ENG.head + 0.3, 0]} r={0.06} m={mat("export", "#8a5a44", 0.4, 0.5, 0.7)} />
      {/* valves: stems and heads */}
      {[{ x: -0.13, o: inOpen, c: "#5a86b8" }, { x: 0.13, o: exOpen, c: "#a8654a" }].map((v, i) => (
        <group key={i} position={[v.x, ENG.head - 0.02 - 0.07 * v.o, 0.02]}>
          <mesh material={mat(`vh${i}`, "#d6dade", 0.3, 0.9, 1, v.c, 0.6 * v.o)}><cylinderGeometry args={[0.07, 0.05, 0.02, 24]} /></mesh>
          <Rod a={[0, 0, 0]} b={[0, 0.3, 0]} r={0.012} m={chromeM()} />
        </group>
      ))}
      <group position={[0, ENG.head + 0.04, 0.04]}>
        <Rod a={[0, 0, 0]} b={[0, 0.35, 0]} r={0.02} m={mat("plug", "#f1efe8", 0.3)} />
        {sparkK > 0.02 && <Glow at={[0, -0.03, 0.02]} s={0.25 * sparkK + 0.05} color="#bfe0ff" o={sparkK} />}
      </group>
      <group position={[-0.42, ENG.head + 0.3, 0.02]} rotation-z={0.5}>
        <Rod a={[0, 0, 0]} b={[0, 0.2, 0]} r={0.025} m={blackM()} />
        {inj > 0.05 && Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0.03 * i, -0.02 - 0.03 * i, 0]} scale={0.012} geometry={DOT} material={mat("spray", "#e8d26a", 0.3, 0, inj, "#e8d26a", 0.6)} />)}
      </group>
      {/* the charge */}
      {beads.map((b, i) => <mesh key={i} position={b.p} scale={st === 1 ? 0.022 + 0.008 * k : 0.024} geometry={DOT} material={mat(`ch${b.c}`, b.c, 0.3, 0, 0.95, b.c, st === 2 ? 1.2 : 0.4)} />)}
      {blast > 0.02 && <Glow at={[0, crownY + h * 0.5, 0.05]} s={0.6 + 0.6 * blast} color="#ffb04a" o={blast} />}
      {/* the piston with rings, the gudgeon pin, the connecting rod, the crank web and pin */}
      <group position={[0, py, 0]}>
        <mesh castShadow material={mat("piston", "#cfd3d7", 0.3, 0.85)}><cylinderGeometry args={[ENG.bore / 2 - 0.01, ENG.bore / 2 - 0.01, 0.2, 40]} /></mesh>
        {[0.06, 0.03].map((y) => <mesh key={y} position={[0, y, 0]} material={blackM()}><cylinderGeometry args={[ENG.bore / 2 - 0.005, ENG.bore / 2 - 0.005, 0.012, 40]} /></mesh>)}
      </group>
      <Rod a={[0, py, 0.05]} b={[cx, cy, 0.05]} r={0.035} m={mat("conrod", "#9aa0a6", 0.3, 0.9)} />
      <group rotation-z={-th}>
        <mesh position={[0, 0.05, 0.0]} castShadow material={mat("web", "#7f858b", 0.35, 0.9)}><BevelGeometry args={[0.2, 0.45, 0.06]} /></mesh>
        <mesh position={[0, -0.12, 0.0]} castShadow material={mat("cw", "#6f757b", 0.35, 0.9)}><cylinderGeometry args={[0.2, 0.2, 0.06, 30, 1, false, Math.PI * 0.75, Math.PI * 0.5]} /></mesh>
      </group>
      <mesh position={[cx, cy, 0.05]} rotation-x={Math.PI / 2} material={chromeM()}><cylinderGeometry args={[0.04, 0.04, 0.12, 16]} /></mesh>
      {/* the flywheel on the crank, behind, with a white mark */}
      {flyK > 0.01 && (
        <group position={[0, 0, -0.42]} scale={sm(flyK)} rotation-z={-th}>
          <mesh rotation-x={Math.PI / 2} castShadow material={mat("fly", "#5d6268", 0.35, 0.9, 1, "#ffb04a", 0.6 * clamp01(flyGlow))}><cylinderGeometry args={[0.62, 0.62, 0.12, 48]} /></mesh>
          <mesh position={[0, 0.5, 0.065]} material={mat("flymark", "#ffffff", 0.4)}><boxGeometry args={[0.06, 0.2, 0.005]} /></mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[Math.cos(i * TAU / 6) * 0.35, Math.sin(i * TAU / 6) * 0.35, 0.065]} material={mat("flyhole", "#2f3338", 0.5)}><circleGeometry args={[0.07, 16]} /></mesh>)}
        </group>
      )}
    </group>
  );
};

/** a workshop bench (wood top on steel legs), a pegboard with tools, an oil can: where the engine sits opened up */
export const Workshop: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("shopfloor", "#8c8a84", 0.8)}><planeGeometry args={[40, 40]} /></mesh>
    <mesh position={[0, 2.5, -2.4]} receiveShadow material={mat("shopwall", "#d9d3c4", 0.9)}><boxGeometry args={[16, 5, 0.1]} /></mesh>
    <mesh position={[0, 2.4, -2.33]} material={mat("peg", "#b88a52", 0.8)}><boxGeometry args={[3.6, 1.4, 0.03]} /></mesh>
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-1.4 + i * 0.56, 2.4 + (i % 2) * 0.2, -2.29]} rotation-z={0.3 * (i % 3)} material={mat("tool", i % 2 ? "#c8312b" : "#3a3d42", 0.5, 0.5)}><boxGeometry args={[0.05, 0.5, 0.03]} /></mesh>)}
    <mesh position={[0, 0.85, -0.6]} castShadow receiveShadow material={mat("bench", "#8a6440", 0.8)}><BevelGeometry args={[4.4, 0.1, 1.6]} /></mesh>
    {[[-2, -1.3], [2, -1.3], [-2, 0.1], [2, 0.1]].map(([x, z], i) => <mesh key={i} position={[x!, 0.4, z!]} castShadow material={mat("leg", "#3a3d42", 0.5, 0.6)}><boxGeometry args={[0.08, 0.8, 0.08]} /></mesh>)}
    <mesh position={[1.7, 1.05, -0.9]} castShadow material={mat("oil", "#c8312b", 0.4, 0.4)}><cylinderGeometry args={[0.12, 0.12, 0.3, 20]} /></mesh>
    <mesh position={[0, 4.6, -1.0]} material={mat("tube", "#ffffff", 0.2, 0, 1, "#ffffff", 1.4)}><boxGeometry args={[1.6, 0.05, 0.05]} /></mesh>
  </group>
);

/** a ring of the four strokes' names around a point (words are props), the current one lit */
export default {};
