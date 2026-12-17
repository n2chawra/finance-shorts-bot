// A milk cooperative's chain from the village to the sealed pouch (first made for v-20261217-71), in metres. The village
// milk society at dawn (a tin-roofed counter with a steel collection tank and grille, a name board whose words are props,
// buffaloes and cows tied under a neem tree, farmers with steel cans), steel milk cans that turn to glass to show their
// cream band, the counter's milk-testing machine (a sample cup, a nozzle that sips, a screen whose words are props and a
// bar that fills), a passbook and the cashier's tray of notes; the society's bulk milk cooler cut open (milk swirling
// round a stirrer, a cold jacket, germ dots that multiply in warm milk and stop when it is cold); a highway with fields
// and an insulated milk tanker whose wheels turn, and the dairy's gate; the dairy's process hall; the centrifugal cream
// separator (a bowl that turns to glass to show its stack of discs, skim beads flying out to the wall and cream beads
// gathering at the middle, two outlets into two tanks) and a lattu top; the standardising line (a cream tank, a valve
// wheel, a glass joint where cream threads into the skim, a meter whose needle meets a mark, a big pouch on the wall);
// the plate pasteuriser (plates opened like a book, hot plates glowing red and cold plates blue, milk beads running
// between them, germ dots that pop in the heat); the pouch filling machine (a film roll, the forming tube, sealing jaws
// that clamp, pouches that drop into a crate) and the milk pouch itself. Pure functions of their props; figures and
// words on boards and screens are props, none is typed here.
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
/** a springy 0..1..0 bump `len` frames after `hit` */
export const kick = (f: number, hit: number | undefined, len = 20) => (hit === undefined || f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI) * (1 - (f - hit) / len));

/** dawn over Gujarat: a low warm sun from the east, milky haze */
export const DAIRY_SUN: V3 = [18, 9, 14];
export const DAIRY_FOG = { near: 30, far: 180 };
export const DAIRY_FOG_COLOR = "#ead9bd";
/** the dairy's process hall: high light through the windows */
export const HALL_SUN: V3 = [-10, 16, 8];
export const HALL_FOG = { near: 25, far: 90 };
export const HALL_FOG_COLOR = "#e0d6c4";

const matCache = new Map<string, THREE.Material>();
export function mat(key: string, color: string, rough = 0.6, metal = 0.05, opacity = 1, emissive?: string, ei = 0): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const e = Math.round(ei * 20) / 20;
  const k = `dy${key}|${color}|${rough}|${metal}|${o}|${emissive ?? ""}|${e}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide, emissive: emissive ?? "#000000", emissiveIntensity: e }));
  matCache.set(k, m);
  return m;
}
const steelM = (o = 1) => mat("steel", "#d4d8dc", 0.22, 0.92, o);
const glassM = (o = 0.25) => mat("glass", "#e4f1f6", 0.08, 0.1, o);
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
const FONT = "Poppins, 'Noto Sans Devanagari', 'Mukta', Arial, sans-serif";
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
/** round glowing beads (milk, cream, germs) */
export const Beads: React.FC<{ pts: V3[]; r: number; color: string; glow?: number; o?: number }> = ({ pts, r, color, glow = 0.4, o = 1 }) => {
  const m = mat(`bead${color}`, color, 0.25, 0, o, color, glow);
  return <group>{pts.map((p, i) => <mesh key={i} position={p} scale={r} geometry={DOT} material={m} />)}</group>;
};

// ---- the village society --------------------------------------------------------------------------------------

function dirtTex() {
  return canvasTex("dy-dirt", 512, 512, (g) => {
    g.fillStyle = "#b8956a"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i++) { const x = random(`da${i}`) * 512, y = random(`db${i}`) * 512, r = 20 + random(`dc${i}`) * 60; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, random(`dd${i}`) > 0.5 ? "rgba(120,92,60,0.45)" : "rgba(216,190,148,0.45)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 5000; i++) { g.fillStyle = random(`de${i}`) < 0.5 ? "#9a7a55" : "#d2b48a"; g.fillRect(random(`df${i}`) * 512, random(`dg${i}`) * 512, 2, 2); }
  }, [30, 30]);
}
function boardTex(label: string, text: string) {
  return canvasTex(`dy-board-${label}-${text}`, 1024, 420, (g) => {
    g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 1024, 420);
    g.fillStyle = "#1f5aa8"; g.fillRect(0, 0, 1024, 150);
    g.fillStyle = "#c8312b"; g.fillRect(0, 150, 1024, 14);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#ffffff"; fit(g, label, 940, 96); g.fillText(label, 512, 78);
    g.fillStyle = "#1c2b44"; fit(g, text, 940, 190); g.fillText(text, 512, 300);
  });
}

/** the society's name board: a blue band with `label`, a big `text` (props) under it; `k` lights it, `hit` swings it */
export const SocietyBoard: React.FC<{ at: V3; label: string; text: string; k?: number; w?: number; hit?: number; f?: number }> = ({ at, label, text, k = 1, w = 3.2, hit = 0, f = 0 }) => {
  const h = w * (420 / 1024);
  const tex = boardTex(label, text);
  return (
    <group position={at} rotation-x={0.03 * Math.sin(clamp01(hit) * Math.PI) + 0.004 * Math.sin(f * 0.05)}>
      <mesh position={[0, 0, -0.03]} castShadow material={mat("bframe", "#4a3a2a", 0.7)}><BevelGeometry args={[w + 0.12, h + 0.12, 0.05]} /></mesh>
      <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.55 + 0.45 * clamp01(k))} /></mesh>
    </group>
  );
};

/** a tied Indian buffalo (black, swept-back curved horns) or a Gujarat cow (a red Gir or a grey-white Kankrej, with a
 * hump, a dewlap, long ears and curved horns); muzzle, eyes, ears, udder, hooves and a swinging tail; `t` frames breathe,
 * nod, flick the ears and swish the tail */
export const Bovine: React.FC<{ at: V3; yaw?: number; kind: "buffalo" | "cow"; t: number; seed?: number }> = ({ at, yaw = 0, kind, t, seed = 0 }) => {
  const buf = kind === "buffalo";
  const gir = !buf && seed % 2 === 1;
  const coat = buf ? "#2a2624" : gir ? "#a4542c" : "#e4ded2";
  const body = mat(`bov${kind}${gir ? "g" : ""}`, coat, buf ? 0.55 : 0.8);
  const shade = mat(`bovsh${kind}${gir ? "g" : ""}`, buf ? "#1d1a19" : gir ? "#7c3a1c" : "#b9b1a4", 0.8);
  const dark = mat("bovdark", "#141211", 0.6);
  const muz = mat(`bovmuz${kind}`, buf ? "#3a3532" : "#d8a89a", 0.55);
  const horn = mat(`horn${kind}`, buf ? "#3b342e" : "#d8c9a8", 0.45);
  const udder = mat("bovudder", buf ? "#4a3e3a" : "#e2a99a", 0.6);
  const eyeW = mat("boveye", "#f2efe6", 0.3);
  const breath = 1 + 0.02 * Math.sin(t * 0.09 + seed);
  const nod = 0.12 * Math.sin(t * 0.05 + seed * 2) + 0.05;
  const ear = 0.25 * Math.max(0, Math.sin(t * 0.13 + seed * 3)) ** 8;
  const swish = 0.35 * Math.sin(t * 0.08 + seed);
  const L = buf ? 1.0 : 0.9;
  const R = buf ? 0.4 : 0.34;
  return (
    <group position={at} rotation-y={yaw}>
      {/* barrel, shoulders and hips */}
      <mesh position={[0, 1.05, 0]} rotation-z={Math.PI / 2} scale={[1, 1, 0.86 * breath]} castShadow material={body}><capsuleGeometry args={[R, L, 8, 18]} /></mesh>
      <mesh position={[0.5, 1.1, 0]} scale={[0.38, buf ? 0.42 : 0.38, 0.33]} castShadow material={body}><sphereGeometry args={[1, 18, 14]} /></mesh>
      <mesh position={[-0.55, 1.12, 0]} scale={[0.4, 0.4, 0.34]} castShadow material={body}><sphereGeometry args={[1, 18, 14]} /></mesh>
      <mesh position={[0.05, 0.82, 0]} scale={[0.6, 0.2, 0.3]} material={shade}><sphereGeometry args={[1, 16, 10]} /></mesh>
      {!buf && <mesh position={[0.52, 1.5, 0]} scale={[0.2, 0.2, 0.15]} castShadow material={gir ? shade : body}><sphereGeometry args={[1, 16, 12]} /></mesh>}
      {!buf && <mesh position={[0.92, 0.88, 0]} scale={[0.2, 0.24, 0.05]} material={body}><sphereGeometry args={[1, 14, 10]} /></mesh>}
      {/* the udder and teats */}
      <mesh position={[-0.42, 0.7, 0]} scale={[0.17, 0.12, 0.15]} castShadow material={udder}><sphereGeometry args={[1, 14, 10]} /></mesh>
      {[[-0.48, 0.06], [-0.48, -0.06], [-0.36, 0.06], [-0.36, -0.06]].map(([x, z], i) => <mesh key={`t${i}`} position={[x!, 0.58, z!]} material={udder}><cylinderGeometry args={[0.018, 0.014, 0.07, 8]} /></mesh>)}
      {/* legs: thigh, shank and a dark hoof */}
      {[[0.55, 0.18], [0.55, -0.18], [-0.58, 0.18], [-0.58, -0.18]].map(([x, z], i) => (
        <group key={i} position={[x!, 0, z!]}>
          <mesh position={[0, 0.74, 0]} castShadow material={body}><cylinderGeometry args={[0.11, 0.075, 0.42, 12]} /></mesh>
          <mesh position={[0, 0.32, 0]} castShadow material={i < 2 ? body : shade}><cylinderGeometry args={[0.06, 0.05, 0.48, 10]} /></mesh>
          <mesh position={[0.01, 0.04, 0]} castShadow material={dark}><cylinderGeometry args={[0.055, 0.065, 0.08, 10]} /></mesh>
        </group>
      ))}
      {/* the neck into the head */}
      <Rod a={[0.6, 1.2, 0]} b={[0.98, 1.16, 0]} r={buf ? 0.2 : 0.17} m={body} />
      <group position={[1.0, 1.18, 0]} rotation-z={-0.55 - nod}>
        <mesh position={[0.14, 0, 0]} scale={[0.22, 0.15, 0.14]} castShadow material={body}><sphereGeometry args={[1, 18, 14]} /></mesh>
        <mesh position={[0.34, -0.03, 0]} scale={[0.12, 0.1, 0.11]} castShadow material={muz}><sphereGeometry args={[1, 16, 12]} /></mesh>
        {[-1, 1].map((s) => <mesh key={`n${s}`} position={[0.44, -0.02, s * 0.045]} material={dark}><sphereGeometry args={[0.018, 8, 6]} /></mesh>)}
        {[-1, 1].map((s) => (
          <group key={`e${s}`} position={[0.16, 0.06, s * 0.125]}>
            <mesh scale={[0.03, 0.026, 0.02]} material={eyeW}><sphereGeometry args={[1, 10, 8]} /></mesh>
            <mesh position={[0.012, 0, s * 0.012]} material={dark}><sphereGeometry args={[0.017, 10, 8]} /></mesh>
          </group>
        ))}
        {[-1, 1].map((s) => (
          <group key={`ear${s}`} position={[0.02, 0.04, s * 0.15]} rotation-x={s * (buf ? 1.2 : 1.45) + s * ear}>
            <mesh position={[0, buf ? 0.08 : 0.11, 0]} scale={[0.07, buf ? 0.1 : 0.14, 0.025]} material={body}><sphereGeometry args={[1, 10, 8]} /></mesh>
          </group>
        ))}
        {[-1, 1].map((s) => buf ? (
          <group key={`h${s}`} position={[0.0, 0.1, s * 0.11]} rotation-x={s * 0.25} rotation-y={s * 1.3}>
            <mesh position={[-0.18, 0, 0]} rotation-z={0.2} material={horn}><torusGeometry args={[0.18, 0.04, 8, 18, 2.6]} /></mesh>
          </group>
        ) : (
          <group key={`h${s}`} position={[0.02, 0.13, s * 0.09]} rotation-x={s * 0.6} rotation-z={-0.2}>
            <mesh position={[0, 0.08, 0]} material={horn}><coneGeometry args={[0.035, 0.18, 10]} /></mesh>
          </group>
        ))}
      </group>
      {/* the tail, swishing, with a dark tuft */}
      <Rod a={[-0.95, 1.28, 0]} b={[-1.06, 0.5, 0.22 * swish]} r={0.022} m={body} />
      <mesh position={[-1.07, 0.44, 0.24 * swish]} scale={[0.05, 0.1, 0.05]} material={dark}><sphereGeometry args={[1, 10, 8]} /></mesh>
    </group>
  );
};

/** a steel milk can: `see` 0..1 turns it to glass to show the milk (`milk` 0..1 full) with its cream band on top
 * (`cream` 0..1 of the can's height); `tip` radians tips it about its foot; `s` scales it */
export const MilkCan: React.FC<{ at: V3; s?: number; see?: number; milk?: number; cream?: number; tip?: number; yaw?: number; hit?: number }> = ({ at, s = 1, see = 0, milk = 0.8, cream = 0.05, tip = 0, yaw = 0, hit = 0 }) => {
  const g = useMemo(() => {
    const pts = [[0, 0], [0.16, 0], [0.17, 0.02], [0.17, 0.42], [0.14, 0.5], [0.08, 0.55], [0.08, 0.62], [0.095, 0.63]].map(([x, y]) => new THREE.Vector2(x!, y!));
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  const o = 1 - 0.78 * clamp01(see);
  const H = 0.42 * clamp01(milk), C = Math.min(H, 0.42 * clamp01(cream));
  const b = 1 + 0.08 * Math.sin(clamp01(hit) * Math.PI);
  return (
    <group position={at} rotation-y={yaw} rotation-z={tip} scale={s * b}>
      <mesh geometry={g} castShadow receiveShadow material={see > 0.02 ? glassM(o) : steelM()} />
      <mesh position={[0, 0.645, 0]} castShadow material={steelM()}><cylinderGeometry args={[0.1, 0.1, 0.03, 24]} /></mesh>
      {[-1, 1].map((x) => <mesh key={x} position={[x * 0.17, 0.4, 0]} rotation-x={Math.PI / 2} material={steelM()}><torusGeometry args={[0.035, 0.01, 8, 16]} /></mesh>)}
      {see > 0.02 && (
        <group>
          <mesh position={[0, 0.02 + (H - C) / 2, 0]} material={mat("milkb", "#f7f6f0", 0.35, 0, 0.97)}><cylinderGeometry args={[0.158, 0.158, Math.max(0.001, H - C), 32]} /></mesh>
          <mesh position={[0, 0.02 + H - C / 2, 0]} material={mat("creamb", "#f6c63c", 0.3, 0, 0.98, "#e0a020", 0.45)}><cylinderGeometry args={[0.158, 0.158, Math.max(0.001, C), 32]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** the dawn village society in metres: the counter's front faces +z at z = 0 and runs along x; the collection tank (its
 * grille at `SOC.grille`) and the testing machine stand on it; the shed's tin roof over it; a neem tree and the tied herd on
 * the left; the board's words are props */
export const SOC = { counterY: 1.05, grille: [-1.3, 1.25, -0.1] as V3, tester: [0.9, 1.05, -0.15] as V3, pouches: [0.05, 1.05, 0.1] as V3, board: [0, 2.75, -0.62] as V3 };
export const VillageSociety: React.FC<{ f: number; label: string; text: string; boardK?: number; boardHit?: number; herd?: boolean; boardAt?: V3; boardW?: number }> = ({ f, label, text, boardK = 1, boardHit = 0, herd = true, boardAt = SOC.board, boardW = 3.2 }) => {
  const dirt = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtTex(), roughness: 1 }), []);
  const wall = mat("wall", "#e6dcc6", 0.95);
  const blueWall = mat("bwall", "#6c93b8", 0.9);
  const tin = mat("tin", "#9ea4a8", 0.45, 0.7);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={dirt}><planeGeometry args={[300, 300]} /></mesh>
      {/* the society's room: back wall, side walls, a door */}
      <mesh position={[0, 1.6, -1.0]} receiveShadow material={wall}><BevelGeometry args={[6.4, 3.2, 0.2]} /></mesh>
      <mesh position={[0, 0.55, -0.92]} receiveShadow material={blueWall}><boxGeometry args={[6.4, 1.1, 0.06]} /></mesh>
      {[-3.2, 3.2].map((x) => <mesh key={x} position={[x, 1.6, -0.2]} castShadow receiveShadow material={wall}><BevelGeometry args={[0.2, 3.2, 1.8]} /></mesh>)}
      <mesh position={[2.3, 1.1, -0.88]} material={mat("door", "#5b7a4a", 0.7)}><boxGeometry args={[0.9, 2.0, 0.04]} /></mesh>
      {/* the counter */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow material={mat("counter", "#cfc6b4", 0.8)}><BevelGeometry args={[5.2, 1.0, 0.8]} /></mesh>
      <mesh position={[0, 1.02, 0]} castShadow receiveShadow material={mat("ctop", "#8d8a84", 0.4, 0.1)}><BevelGeometry args={[5.4, 0.06, 0.9]} /></mesh>
      {/* the collection tank behind the grille */}
      <group position={[SOC.grille[0], 1.05, -0.35]}>
        <mesh position={[0, 0.35, 0]} castShadow material={steelM()}><BevelGeometry args={[1.1, 0.7, 0.7]} /></mesh>
        <mesh position={[0, 0.71, 0.25]} material={mat("grille", "#7d8287", 0.3, 0.9)}><boxGeometry args={[0.6, 0.02, 0.3]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-0.26 + i * 0.075, 0.725, 0.25]} material={steelM()}><boxGeometry args={[0.02, 0.02, 0.3]} /></mesh>)}
        <Rod a={[0.55, 0.15, 0]} b={[1.4, 0.15, -0.2]} r={0.05} m={steelM()} />
      </group>
      {/* the tin roof on posts */}
      <mesh position={[0, 3.35, 0.4]} rotation-x={0.12} castShadow receiveShadow material={tin}><boxGeometry args={[7.2, 0.04, 3.4]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-3.5 + i * 0.54, 3.38, 0.4]} rotation-x={0.12} material={mat("rib", "#b8bec2", 0.4, 0.7)}><boxGeometry args={[0.05, 0.05, 3.4]} /></mesh>)}
      {[-3.3, 3.3].map((x) => <mesh key={x} position={[x, 1.55, 1.9]} castShadow material={mat("post", "#6a5440", 0.8)}><cylinderGeometry args={[0.06, 0.07, 3.1, 10]} /></mesh>)}
      <SocietyBoard at={boardAt} label={label} text={text} k={boardK} hit={boardHit} f={f} w={boardW} />
      {/* the neem tree and the herd tied under it */}
      <group position={[-7.5, 0, 2.5]}>
        <mesh position={[0, 1.6, 0]} castShadow material={mat("bark", "#5a4a3a", 0.95)}><cylinderGeometry args={[0.22, 0.34, 3.2, 12]} /></mesh>
        {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.7) * 1.4 * random(`nx${i}`), 3.6 + random(`ny${i}`) * 1.1, Math.sin(i * 0.7) * 1.4 * random(`nz${i}`)]} scale={1.2 + random(`ns${i}`) * 0.8} castShadow material={mat(`leaf${i % 3}`, ["#4f7a3a", "#5d8a42", "#436a32"][i % 3]!, 0.9)}><icosahedronGeometry args={[1, 1]} /></mesh>)}
      </group>
      {herd && (
        <group>
          <Bovine at={[-6.0, 0, 3.6]} yaw={0.3} kind="buffalo" t={f} seed={1} />
          <Bovine at={[-8.6, 0, 4.4]} yaw={-0.2} kind="cow" t={f} seed={2} />
          <Bovine at={[-5.2, 0, 5.6]} yaw={0.1} kind="buffalo" t={f} seed={3} />
          <Bovine at={[-9.4, 0, 1.6]} yaw={0.5} kind="cow" t={f} seed={4} />
          <Bovine at={[-10.8, 0, 3.8]} yaw={0.2} kind="buffalo" t={f} seed={5} />
        </group>
      )}
      {/* far fields and huts */}
      {Array.from({ length: 10 }, (_, i) => <mesh key={`hut${i}`} position={[-40 + i * 9, 1.2, -22 - random(`hz${i}`) * 10]} castShadow material={mat(`hut${i % 3}`, ["#d9c7a6", "#c9b48f", "#e2d3b6"][i % 3]!, 0.95)}><BevelGeometry args={[4, 2.4, 3.5]} /></mesh>)}
    </group>
  );
};

/** the counter's milk testing machine: a grey box with a screen (words are props, `bar` 0..1 fills its reading bar), a
 * sample cup under a nozzle that sips on `sip` 0..1; the screen lights on `k` */
export const MilkTester: React.FC<{ at: V3; title: string; word: string; k: number; bar: number; sip: number; hit?: number; yaw?: number; barH?: number }> = ({ at, title, word, k, bar, sip, hit = 0, yaw = 0, barH = 0.018 }) => {
  const tex = canvasTex(`dy-scr-${title}-${word}`, 512, 300, (g) => {
    g.fillStyle = "#0e2a1e"; g.fillRect(0, 0, 512, 300);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#9cf2b8"; fit(g, title, 470, 64); g.fillText(title, 256, 60);
    g.fillStyle = "#e9fff1"; fit(g, word, 470, 120); g.fillText(word, 256, 165);
  });
  const s = 1 + 0.06 * Math.sin(clamp01(hit) * Math.PI);
  return (
    <group position={at} scale={s} rotation-y={yaw}>
      <mesh position={[0, 0.2, 0]} castShadow material={mat("tester", "#d9dcdf", 0.45, 0.1)}><BevelGeometry args={[0.55, 0.4, 0.38]} /></mesh>
      <group position={[0, 0.27, 0.193]} rotation-x={-0.25}>
        <mesh><planeGeometry args={[0.42, 0.25]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.3 + 0.7 * clamp01(k))} /></mesh>
        <mesh position={[-0.19 + 0.19 * clamp01(bar), -0.105 + (barH - 0.018) / 2 - (barH > 0.018 ? 0.01 : 0), 0.002]} material={mat("bar", bar > 0.6 ? "#ffcf3a" : "#43d17a", 0.4, 0, 1, bar > 0.6 ? "#ffcf3a" : "#43d17a", 0.8)}><boxGeometry args={[0.38 * clamp01(bar) + 0.001, barH, 0.002]} /></mesh>
      </group>
      {/* the nozzle and the cup */}
      <mesh position={[0.36, 0.32, 0]} material={mat("arm", "#8d9297", 0.4, 0.6)}><boxGeometry args={[0.2, 0.04, 0.05]} /></mesh>
      <Rod a={[0.44, 0.32, 0]} b={[0.44, 0.12 - 0.05 * sm(sip * 3), 0]} r={0.008} m={steelM()} />
      <group position={[0.44, 0, 0]}>
        <mesh position={[0, 0.06, 0]} material={glassM(0.35)}><cylinderGeometry args={[0.04, 0.035, 0.12, 20, 1, true]} /></mesh>
        <mesh position={[0, 0.02 + 0.04 * (1 - clamp01(sip)), 0]} material={mat("cupmilk", "#f8f7f1", 0.35)}><cylinderGeometry args={[0.036, 0.034, 0.08 * (1 - clamp01(sip)) + 0.001, 20]} /></mesh>
      </group>
    </group>
  );
};

/** a farmer's passbook lying open, a line printing on `line` 0..1; and the cashier's tray whose notes slide out on `pay` */
export const Passbook: React.FC<{ at: V3; line: number; yaw?: number }> = ({ at, line, yaw = 0 }) => (
  <group position={at} rotation-y={yaw}>
    <mesh castShadow material={mat("pbc", "#2f6b46", 0.7)}><boxGeometry args={[0.36, 0.012, 0.24]} /></mesh>
    <mesh position={[0, 0.008, 0]} material={mat("pbp", "#f6f0dc", 0.9)}><boxGeometry args={[0.34, 0.006, 0.22]} /></mesh>
    {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[-0.15 + 0.15 * (i < 4 ? 1 : clamp01(line)), 0.012, -0.08 + i * 0.04]} material={mat("pbl", "#2a3a6a", 0.8)}><boxGeometry args={[0.3 * (i < 4 ? 1 : clamp01(line)) + 0.001, 0.002, 0.008]} /></mesh>)}
  </group>
);
export const NoteTray: React.FC<{ at: V3; pay: number }> = ({ at, pay }) => (
  <group position={at}>
    <mesh castShadow material={mat("tray", "#6d4b34", 0.7)}><BevelGeometry args={[0.4, 0.06, 0.28]} /></mesh>
    {[0, 1, 2].map((i) => {
      const k = sm(pay * 1.6 - i * 0.3);
      return <mesh key={i} position={[0.02 * i, 0.04 + 0.004 * i, 0.4 * k]} rotation-y={0.1 * i - 0.1} castShadow material={mat(`note${i}`, ["#b69adf", "#9fd0a8", "#f2b36b"][i]!, 0.8)}><boxGeometry args={[0.3, 0.004, 0.14]} /></mesh>;
    })}
  </group>
);

/** the milk pouch: a pillow of printed film (`word` printed on it, a prop), standing on its end; `s` scales, `hit` hops */
export const Pouch: React.FC<{ at: V3; word: string; s?: number; tilt?: number; yaw?: number; hit?: number; o?: number }> = ({ at, word, s = 1, tilt = 0, yaw = 0, hit = 0, o = 1 }) => {
  const tex = canvasTex(`dy-pouch-${word}`, 256, 512, (g) => {
    g.fillStyle = "#f7f8fa"; g.fillRect(0, 0, 256, 512);
    g.fillStyle = "#2a64b8"; g.fillRect(0, 120, 256, 230);
    g.fillStyle = "#e23b2e"; g.fillRect(0, 350, 256, 26);
  });
  const label = canvasTex(`dy-pouchlabel-${word}`, 256, 200, (g) => {
    g.clearRect(0, 0, 256, 200);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, word, 220, 120); g.fillText(word, 128, 100);
  });
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 32, 24);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); const sq = 1 - Math.pow(Math.abs(y), 6); p.setX(i, p.getX(i) * (0.55 + 0.45 * sq)); p.setZ(i, p.getZ(i) * 0.38 * sq + p.getZ(i) * 0.04); }
    g.computeVertexNormals();
    return g;
  }, []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0, transparent: true }), [tex]);
  m.opacity = o;
  const hop = 0.03 * Math.sin(clamp01(hit) * Math.PI);
  return (
    <group position={[at[0], at[1] + 0.13 * s + hop, at[2]]} rotation-y={yaw} rotation-z={tilt} scale={s}>
      <mesh geometry={geo} scale={[0.09, 0.13, 0.09]} castShadow material={m} />
      <mesh position={[0, 0.0, 0.0385]}><planeGeometry args={[0.13, 0.1]} /><meshBasicMaterial map={label} transparent toneMapped={false} opacity={o} /></mesh>
      {[-1, 1].map((y) => <mesh key={y} position={[0, y * 0.128, 0]} material={mat("seal", "#e9ecef", 0.5)}><boxGeometry args={[0.1, 0.008, 0.012]} /></mesh>)}
    </group>
  );
};

// ---- chilling and carrying -------------------------------------------------------------------------------------

/** germ dots in a volume: `grow` 0..1 multiplies them (warm milk), `cold` 0..1 stills and dims them, `kill` 0..1 pops them */
export function germPts(n: number, box: [V3, V3], f: number, grow: number, cold: number, seed: string): V3[] {
  const k = Math.round(n * (0.25 + 0.75 * clamp01(grow)));
  const speed = 1 - 0.95 * clamp01(cold);
  return Array.from({ length: k }, (_, i) => {
    const r = (j: number) => random(`${seed}${i}-${j}`);
    const w = f * 0.04 * speed;
    return [
      box[0][0] + (box[1][0] - box[0][0]) * (r(0) + 0.06 * Math.sin(w + r(3) * TAU)),
      box[0][1] + (box[1][1] - box[0][1]) * (r(1) + 0.06 * Math.cos(w * 1.3 + r(4) * TAU)),
      box[0][2] + (box[1][2] - box[0][2]) * r(2),
    ] as V3;
  });
}

/** the society's bulk milk cooler, a horizontal steel tank on legs (axis along x, length `BMC.len`): `cut` 0..1 opens its
 * front half to show the milk (`level` 0..1) swirling round the stirrer (`stir` radians), the cold jacket glowing blue on
 * `cold` 0..1 with frost on the pipes, and germ dots (`germs`, `cold`) */
export const BMC = { len: 3.2, r: 0.85, y: 1.45 };
export const BulkCooler: React.FC<{ f: number; cut: number; level: number; stir: number; cold: number; germs: number; pour?: number; hit?: number }> = ({ f, cut, level, stir, cold, germs, pour = 0, hit }) => {
  const bump = kick(f, hit, 18);
  const front = 1 - 0.85 * clamp01(cut);
  const R = BMC.r, L = BMC.len;
  const shell = useMemo(() => new THREE.CylinderGeometry(R, R, L, 48, 1, true, Math.PI / 2, Math.PI), [R, L]);
  const shellF = useMemo(() => new THREE.CylinderGeometry(R, R, L, 48, 1, true, -Math.PI / 2, Math.PI), [R, L]);
  const lv = -R + 2 * R * clamp01(level) * 0.85;
  const milkW = 2 * Math.sqrt(Math.max(0, R * R - lv * lv)) * 0.96;
  const coldM = mat("jacket", "#7fc4ff", 0.3, 0.2, 0.9, "#4aa8ff", Math.min(1.4, 0.9 * clamp01(cold) + 0.8 * bump));
  const pts = germPts(36, [[-L / 2 + 0.3, BMC.y - R * 0.7, -0.4], [L / 2 - 0.3, BMC.y + lv - 0.05, 0.3]], f, germs, cold, "bmcg");
  return (
    <group>
      {/* legs and saddle */}
      {[-1, 1].map((s) => <group key={s}>
        <mesh position={[s * L * 0.32, 0.3, 0]} castShadow material={steelM()}><BevelGeometry args={[0.12, 0.6, R * 1.6]} /></mesh>
      </group>)}
      <group position={[0, BMC.y, 0]} rotation-z={Math.PI / 2}>
        {/* the back half (always) and the front half that fades on `cut` */}
        <mesh geometry={shell} castShadow receiveShadow material={mat("bmcshell", "#8f989f", 0.3, 0.85)} />
        {cut < 0.6 && <mesh geometry={shellF} castShadow material={cut > 0.02 ? steelM(front) : steelM()} />}
        {/* the cold jacket: an inner skin that glows */}
        <mesh material={coldM}><cylinderGeometry args={[R * 0.96, R * 0.96, L * 0.98, 48, 1, true, Math.PI / 2, Math.PI]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[0, s * L / 2, 0]} rotation-x={s > 0 ? -Math.PI / 2 : Math.PI / 2} material={steelM()}><circleGeometry args={[R, 48]} /></mesh>)}
      </group>
      {/* the milk: a body up to the level with a swirling surface */}
      {cut > 0.02 && (
        <group>
          <mesh position={[0, BMC.y + (lv - R * 0.9) / 2, -0.02]} material={mat("bmcmilk", "#f1e6c8", 0.3, 0, 0.95)}><boxGeometry args={[L * 0.96, Math.max(0.01, lv + R * 0.9), Math.max(0.01, milkW * 0.5)]} /></mesh>
          {Array.from({ length: 10 }, (_, i) => {
            const a = stir + i * 0.63;
            return <mesh key={i} position={[-L / 2 + 0.3 + (i / 9) * (L - 0.6), BMC.y + lv + 0.005, 0.25 * Math.sin(a)]} rotation-x={-Math.PI / 2} material={mat("swirl", "#ffffff", 0.2, 0, 0.6)}><ringGeometry args={[0.08, 0.1 + 0.02 * Math.sin(a), 20, 1, a, 4]} /></mesh>;
          })}
          <Beads pts={pts} r={0.035} color="#5fd35a" glow={0.8 * (1 - 0.6 * clamp01(cold))} />
        </group>
      )}
      {/* the stirrer: motor on top, a shaft down and a paddle that turns */}
      <mesh position={[0, BMC.y + R + 0.25, 0]} castShadow material={mat("motor", "#3a6aa0", 0.5, 0.3)}><cylinderGeometry args={[0.16, 0.16, 0.4, 20]} /></mesh>
      <Rod a={[0, BMC.y + R + 0.05, 0]} b={[0, BMC.y - R * 0.5, 0]} r={0.025} m={steelM()} />
      <group position={[0, BMC.y - R * 0.5, 0]} rotation-y={stir}>
        <mesh material={steelM()}><boxGeometry args={[0.7, 0.04, 0.1]} /></mesh>
      </group>
      {/* the inlet from the collection tank, the refrigeration unit and frosted pipes */}
      <Rod a={[-L / 2 - 1.2, BMC.y + R + 0.2, 0]} b={[-L / 2 + 0.4, BMC.y + R + 0.2, 0]} r={0.05} m={steelM()} />
      <Rod a={[-L / 2 + 0.4, BMC.y + R + 0.2, 0]} b={[-L / 2 + 0.4, BMC.y + R - 0.1, 0]} r={0.05} m={steelM()} />
      {pour > 0.02 && <mesh position={[-L / 2 + 0.4, BMC.y + (R + lv) / 2 - 0.05, 0]} material={mat("pourm", "#f8f7f2", 0.3, 0, 0.95)}><cylinderGeometry args={[0.03, 0.035, Math.max(0.05, R - lv - 0.1), 12]} /></mesh>}
      <group position={[L / 2 + 1.1, 0, -0.2]}>
        <mesh position={[0, 0.55, 0]} castShadow material={mat("cu", "#bfc6cc", 0.5, 0.4)}><BevelGeometry args={[0.9, 1.1, 0.8]} /></mesh>
        {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, 0.3 + i * 0.13, 0.41]} material={mat("grill", "#59606a", 0.6, 0.5)}><boxGeometry args={[0.75, 0.03, 0.01]} /></mesh>)}
        <Rod a={[-0.45, 0.9, 0]} b={[-1.0, BMC.y - 0.3, 0]} r={0.035} m={mat("frost", "#eaf4fb", 0.6, 0.1, 1, "#bfe3ff", 0.4 * clamp01(cold))} />
      </group>
    </group>
  );
};

/** a chilling room round the cooler: tiled floor, white walls, a window of morning light */
export const ChillRoom: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("tile", "#7f9599", 0.5)}><planeGeometry args={[40, 40]} /></mesh>
    <mesh position={[0, 2.5, -2.2]} receiveShadow material={mat("cwall", "#b9cbd2", 0.9)}><boxGeometry args={[14, 5, 0.1]} /></mesh>
    <mesh position={[0, 0.6, -2.14]} material={mat("cdado", "#2f5f7f", 0.8)}><boxGeometry args={[14, 1.2, 0.02]} /></mesh>
    <mesh position={[-3.5, 3.2, -2.13]} material={mat("cwin", "#fff3d6", 0.2, 0, 1, "#ffe3a8", 1.2)}><boxGeometry args={[1.6, 1.1, 0.02]} /></mesh>
    <mesh position={[-7, 2.5, 0]} receiveShadow material={mat("cwall", "#b9cbd2", 0.9)}><boxGeometry args={[0.1, 5, 14]} /></mesh>
  </group>
);

/** an insulated milk tanker heading +x: a cab, a polished insulated tank, six wheels turning on `roll` (metres travelled);
 * `label` is painted on the tank (a prop) */
export const MilkTanker: React.FC<{ at: V3; roll: number; label: string; text?: string; yaw?: number }> = ({ at, roll, label, text = "", yaw = 0 }) => {
  const tex = canvasTex(`dy-tank-${label}-${text}`, 1024, 256, (g) => {
    g.clearRect(0, 0, 1024, 256);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#1f5aa8"; fit(g, label, 960, 110); g.fillText(label, 512, text ? 80 : 128);
    if (text) { g.fillStyle = "#c8312b"; fit(g, text, 960, 120); g.fillText(text, 512, 190); }
  });
  const wheelR = 0.5;
  return (
    <group position={at} rotation-y={yaw}>
      {/* chassis */}
      <mesh position={[0, 0.75, 0]} castShadow material={mat("chassis", "#2b2d30", 0.6, 0.4)}><BevelGeometry args={[8.2, 0.3, 1.9]} /></mesh>
      {/* cab */}
      <group position={[3.4, 1.9, 0]}>
        <mesh castShadow material={mat("cab", "#e9edf1", 0.35, 0.2)}><BevelGeometry args={[1.7, 2.1, 2.3]} /></mesh>
        <mesh position={[0.86, 0.4, 0]} material={mat("wind", "#2c3a46", 0.1, 0.4)}><boxGeometry args={[0.02, 0.8, 2.0]} /></mesh>
        <mesh position={[0.2, -0.55, 0]} material={mat("cabstripe", "#1f5aa8", 0.5)}><boxGeometry args={[1.72, 0.25, 2.32]} /></mesh>
      </group>
      {/* the insulated tank */}
      <group position={[-1.0, 2.05, 0]} rotation-z={Math.PI / 2}>
        <mesh castShadow receiveShadow material={mat("tankc", "#e7ebee", 0.16, 0.9)}><capsuleGeometry args={[1.05, 4.6, 12, 40]} /></mesh>
        {[-1.6, 0, 1.6].map((y) => <mesh key={y} position={[0, y, 0]} material={mat("band", "#aeb4b9", 0.3, 0.9)}><torusGeometry args={[1.06, 0.03, 8, 40]} /></mesh>)}
      </group>
      <mesh position={[-1.0, 2.05, 1.075]}><planeGeometry args={[4.2, 1.05]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>
      {/* wheels */}
      {[3.4, -1.6, -2.9].flatMap((x) => [-1, 1].map((s) => (
        <group key={`${x}${s}`} position={[x, wheelR, s * 0.95]} rotation-x={Math.PI / 2}>
          <mesh rotation-y={-roll / wheelR} castShadow material={mat("tyre", "#1b1b1c", 0.9)}><cylinderGeometry args={[wheelR, wheelR, 0.35, 24]} /></mesh>
          <mesh position={[0, s * 0.18, 0]} rotation-y={-roll / wheelR} material={mat("hub", "#c2c6ca", 0.3, 0.8)}><cylinderGeometry args={[0.24, 0.24, 0.02, 6]} /></mesh>
        </group>
      )))}
    </group>
  );
};

/** a two-lane highway along x through green fields with trees, at sunrise */
export const Highway: React.FC<{ f: number }> = () => {
  const field = useMemo(() => canvasTex("dy-field", 512, 512, (g) => {
    g.fillStyle = "#6f9a46"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 64; i++) { g.fillStyle = i % 2 ? "#7ca84f" : "#628c3c"; g.fillRect(0, i * 8, 512, 4); }
    for (let i = 0; i < 3000; i++) { g.fillStyle = random(`fl${i}`) < 0.5 ? "#557d34" : "#8db45c"; g.fillRect(random(`fx${i}`) * 512, random(`fy${i}`) * 512, 2, 3); }
  }, [40, 40]), []);
  const fieldM = useMemo(() => new THREE.MeshStandardMaterial({ map: field, roughness: 1 }), [field]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={fieldM}><planeGeometry args={[600, 600]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} receiveShadow material={mat("asphalt", "#4c4d50", 0.85)}><planeGeometry args={[600, 7.5]} /></mesh>
      {[-3.6, 3.6].map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.03, z]} material={mat("edge", "#e8e4d8", 0.6)}><planeGeometry args={[600, 0.15]} /></mesh>)}
      {Array.from({ length: 60 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[-150 + i * 5, 0.03, 0]} material={mat("dash", "#f2efe4", 0.6)}><planeGeometry args={[2.4, 0.14]} /></mesh>)}
      {Array.from({ length: 30 }, (_, i) => {
        const x = -120 + i * 8 + random(`tx${i}`) * 4, z = (i % 2 ? 1 : -1) * (9 + random(`tz${i}`) * 14);
        return (
          <group key={`t${i}`} position={[x, 0, z]}>
            <mesh position={[0, 1.4, 0]} castShadow material={mat("tbark", "#5d4a38", 0.95)}><cylinderGeometry args={[0.18, 0.26, 2.8, 8]} /></mesh>
            <mesh position={[0, 3.6, 0]} scale={1.6 + random(`ts${i}`)} castShadow material={mat(`tl${i % 3}`, ["#4f7a3a", "#5d8a42", "#436a32"][i % 3]!, 0.9)}><icosahedronGeometry args={[1, 1]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** the district dairy's gate: two pillars, an arch with the dairy's name (a prop) and two gate leaves that swing on `open` */
export const DairyGate: React.FC<{ at: V3; label: string; open: number; yaw?: number }> = ({ at, label, open, yaw = 0 }) => {
  const tex = canvasTex(`dy-gate-${label}`, 1024, 200, (g) => {
    g.fillStyle = "#1f5aa8"; g.fillRect(0, 0, 1024, 200);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, label, 960, 120); g.fillText(label, 512, 100);
  });
  return (
    <group position={at} rotation-y={yaw}>
      {[-4.6, 4.6].map((z) => <mesh key={z} position={[0, 2.2, z]} castShadow material={mat("pillar", "#d9cdb5", 0.85)}><BevelGeometry args={[0.8, 4.4, 0.8]} /></mesh>)}
      <mesh position={[0, 4.7, 0]} castShadow material={mat("arch", "#d9cdb5", 0.85)}><BevelGeometry args={[0.7, 0.9, 10]} /></mesh>
      <mesh position={[0.36, 4.7, 0]} rotation-y={Math.PI / 2}><planeGeometry args={[8.6, 1.68]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0, s * 4.2]} rotation-y={s * open * 1.4}>
          <group position={[0, 0, -s * 2.05]}>
            {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, 0.95, -1.9 + i * 0.47]} castShadow material={mat("gbar", "#3b4652", 0.5, 0.6)}><boxGeometry args={[0.06, 1.7, 0.06]} /></mesh>)}
            {[0.2, 1.75].map((y) => <mesh key={y} position={[0, y, 0]} material={mat("gbar", "#3b4652", 0.5, 0.6)}><boxGeometry args={[0.06, 0.08, 4.1]} /></mesh>)}
          </group>
        </group>
      ))}
    </group>
  );
};

// ---- the dairy -------------------------------------------------------------------------------------------------

/** the process hall: an epoxy floor, white walls with windows of daylight, pipes along the ceiling */
export const ProcessHall: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("epoxy", "#4f6f68", 0.35, 0.05)}><planeGeometry args={[60, 60]} /></mesh>
    <mesh position={[0, 4, -4]} receiveShadow material={mat("hwall", "#e3d3b4", 0.9)}><boxGeometry args={[40, 8, 0.2]} /></mesh>
    {[-8, -3, 2, 7].map((x) => <mesh key={x} position={[x, 5, -3.88]} material={mat("hwin", "#fff6e2", 0.2, 0, 1, "#fff0cc", 1.1)}><boxGeometry args={[3, 1.6, 0.02]} /></mesh>)}
    <mesh position={[0, 0.5, -3.88]} material={mat("hdado", "#245a72", 0.8)}><boxGeometry args={[40, 1.8, 0.02]} /></mesh>
    {[5.6, 6.0, 6.4].map((y, i) => <Rod key={y} a={[-20, y, -3.4 + i * 0.4]} b={[20, y, -3.4 + i * 0.4]} r={0.08} m={steelM()} />)}
    <mesh position={[-14, 4, 4]} rotation-y={Math.PI / 2} receiveShadow material={mat("hwall", "#e3d3b4", 0.9)}><boxGeometry args={[20, 8, 0.2]} /></mesh>
  </group>
);

/** a worker in white (dairy coat and cap) — `Person` from models is the body; this is just the white cap */
export const Cap: React.FC<{ at: V3 }> = ({ at }) => <mesh position={at} material={mat("cap", "#f4f6f7", 0.8)}><sphereGeometry args={[0.13, 16, 10, 0, TAU, 0, Math.PI / 2]} /></mesh>;

/** the separator's geometry in metres (its spin axis vertical at the origin) */
export const SEP = { bowlY: 1.55, bowlR: 0.5, bowlH: 0.75, discs: 14 };
/** the separator: a cone base and a steel bowl; `see` 0..1 turns the bowl to glass to show the stack of conical discs
 * (`spin` radians), `split` 0..1 runs skim beads (bluish white) out to the wall and up to the skim outlet and cream beads
 * (yellow) in to the middle column and up to the cream outlet; `feed` 0..1 shows milk coming down the inlet */
export const Separator: React.FC<{ f: number; spin: number; see: number; split: number; feed: number; outlets?: number; hit?: number }> = ({ f, spin, see, split, feed, outlets = 1, hit }) => {
  const bump = kick(f, hit, 16);
  const o = 1 - 0.8 * clamp01(see);
  const disc = useMemo(() => new THREE.ConeGeometry(SEP.bowlR * 0.86, 0.16, 40, 1, true), []);
  const bowl = useMemo(() => {
    const pts = [[0.05, -0.38], [0.3, -0.38], [SEP.bowlR, -0.15], [SEP.bowlR, 0.15], [0.28, 0.38], [0.12, 0.42]].map(([x, y]) => new THREE.Vector2(x!, y!));
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const skim: V3[] = [], cream: V3[] = [];
  if (split > 0.01) {
    for (let i = 0; i < 70; i++) {
      const r0 = random(`sk${i}`), a0 = random(`ska${i}`) * TAU, life = ((f * 0.02 + r0) % 1);
      const isCream = i % 3 === 0;
      const a = a0 + spin * 0.35;
      const y = SEP.bowlY - 0.3 + 0.6 * random(`sky${i}`);
      if (isCream) {
        const r = SEP.bowlR * 0.75 * (1 - sm(split) * life) + 0.03;
        cream.push([Math.cos(a) * r, y + 0.15 * sm(split) * life, Math.sin(a) * r]);
      } else {
        const r = SEP.bowlR * (0.2 + 0.72 * sm(split) * life + (1 - sm(split)) * 0.4 * r0);
        skim.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
    }
  }
  return (
    <group>
      {/* the base: a cone housing with the motor */}
      <mesh position={[0, 0.5, 0]} castShadow material={steelM()}><cylinderGeometry args={[0.36, 0.6, 1.0, 40]} /></mesh>
      <mesh position={[0, 1.04, 0]} castShadow material={steelM()}><cylinderGeometry args={[0.62, 0.62, 0.08, 40]} /></mesh>
      <mesh position={[-0.75, 0.42, 0]} rotation-z={Math.PI / 2} castShadow material={mat("sepmotor", "#3a6aa0", 0.5, 0.3)}><cylinderGeometry args={[0.24, 0.24, 0.5, 24]} /></mesh>
      {/* the bowl and its hood */}
      <group position={[0, SEP.bowlY + 0.03 * bump, 0]} scale={1 + 0.05 * bump}>
        <mesh geometry={bowl} rotation-y={spin} castShadow material={see > 0.02 ? glassM(o * 0.7 + 0.05) : steelM()} />
        {see > 0.02 && Array.from({ length: SEP.discs }, (_, i) => (
          <mesh key={i} geometry={disc} position={[0, -0.28 + i * 0.045, 0]} rotation-y={spin + i * 0.2} material={mat("disc", "#c9ced3", 0.25, 0.9, 0.55 + 0.4 * (i % 2))} />
        ))}
        {/* index marks on the bowl so its spin reads */}
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos(spin + i * TAU / 4) * (SEP.bowlR + 0.005), 0, Math.sin(spin + i * TAU / 4) * (SEP.bowlR + 0.005)]} rotation-y={-(spin + i * TAU / 4)} material={mat("mark", "#2a64b8", 0.4)}><boxGeometry args={[0.01, 0.26, 0.05]} /></mesh>)}
        {see > 0.02 && split > 0.01 && <mesh material={mat("ccol", "#f2cf5e", 0.3, 0, 0.85 * sm(split), "#d9a830", 0.5)}><cylinderGeometry args={[0.06 + 0.04 * sm(split), 0.06 + 0.04 * sm(split), 0.62, 20]} /></mesh>}
      </group>
      <group position={[0, 0, 0]}>
        <Beads pts={skim} r={0.026} color="#dfeaf6" glow={0.5} />
        <Beads pts={cream} r={0.03} color="#f6c945" glow={0.7} />
      </group>
      {/* the inlet from above, milk running down it */}
      <Rod a={[0, SEP.bowlY + 0.42, 0]} b={[0, 3.6, 0]} r={0.05} m={steelM(feed > 0.02 ? 0.35 : 1)} />
      {feed > 0.02 && Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[0, 3.5 - ((f * 0.03 + i / 10) % 1) * (3.5 - SEP.bowlY - 0.4), 0]} scale={0.032} geometry={DOT} material={mat("inmilk", "#fbfaf4", 0.3, 0, 1, "#ffffff", 0.3)} />)}
      {/* two outlets: skim (right) and cream (left) */}
      {outlets > 0 && (
        <group>
          <Rod a={[0.1, SEP.bowlY + 0.3, 0]} b={[1.3, SEP.bowlY + 0.3, 0]} r={0.045} m={steelM()} />
          <Rod a={[-0.1, SEP.bowlY + 0.36, 0]} b={[-1.3, SEP.bowlY + 0.36, 0]} r={0.035} m={mat("cpipe", "#e8d8a8", 0.25, 0.7)} />
        </group>
      )}
    </group>
  );
};

/** a holding tank with a word painted on it (a prop), filling to `level` 0..1 of `color` behind a sight glass */
export const SmallTank: React.FC<{ at: V3; word: string; level: number; color: string; r?: number; h?: number; hit?: number }> = ({ at, word, level, color, r = 0.6, h = 1.8, hit = 0 }) => {
  const tex = canvasTex(`dy-st-${word}`, 512, 160, (g) => { g.clearRect(0, 0, 512, 160); g.fillStyle = "#1f3a5f"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, word, 480, 110); g.fillText(word, 256, 80); });
  const s = 1 + 0.05 * Math.sin(clamp01(hit) * Math.PI);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, h / 2 + 0.3, 0]} castShadow receiveShadow material={steelM()}><cylinderGeometry args={[r, r, h, 40]} /></mesh>
      <mesh position={[0, h + 0.35, 0]} castShadow material={steelM()}><sphereGeometry args={[r, 32, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
      {[-0.4, 0.4].map((x) => <mesh key={x} position={[x * r, 0.15, 0]} material={steelM()}><cylinderGeometry args={[0.04, 0.04, 0.3, 8]} /></mesh>)}
      {/* sight glass */}
      <mesh position={[0, 0.3 + h / 2, r + 0.005]} material={glassM(0.3)}><planeGeometry args={[0.14, h * 0.8]} /></mesh>
      <mesh position={[0, 0.3 + h * 0.1 + (h * 0.8 * clamp01(level)) / 2, r + 0.008]} material={mat(`stl${color}`, color, 0.3, 0, 1, color, 0.3)}><planeGeometry args={[0.12, h * 0.8 * clamp01(level) + 0.001]} /></mesh>
      <mesh position={[0, 0.3 + h * 0.75, r + 0.01]}><planeGeometry args={[r * 1.7, r * 0.53]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>
    </group>
  );
};

/** a wooden lattu top spinning on its point (`spin` radians), wobbling a little; `k` 0..1 brings it in (falls onto its tip) */
export const Lattu: React.FC<{ at: V3; spin: number; k: number; s?: number }> = ({ at, spin, k, s = 1 }) => {
  const geo = useMemo(() => {
    const pts = [[0, 0], [0.015, 0.02], [0.09, 0.12], [0.11, 0.16], [0.1, 0.2], [0.05, 0.23], [0.02, 0.27], [0, 0.28]].map(([x, y]) => new THREE.Vector2(x!, y!));
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  const y = (1 - sm(k)) * 0.6;
  return (
    <group position={[at[0], at[1] + y, at[2]]} rotation-x={0.08 * Math.sin(spin * 0.2)} rotation-z={0.08 * Math.cos(spin * 0.2)} scale={s}>
      <group rotation-y={spin}>
        <mesh geometry={geo} castShadow material={mat("lattu", "#c0582a", 0.5)} />
        {[0.13, 0.16, 0.19].map((h, i) => <mesh key={h} position={[0, h, 0]} rotation-x={Math.PI / 2} material={mat(`lstripe${i}`, ["#f2c230", "#2a64b8", "#2f8a4a"][i]!, 0.5)}><torusGeometry args={[0.105 - i * 0.012, 0.006, 6, 30]} /></mesh>)}
        <mesh position={[0.07, 0.2, 0]} material={mat("lmark", "#ffffff", 0.5)}><boxGeometry args={[0.03, 0.02, 0.02]} /></mesh>
      </group>
    </group>
  );
};

/** the standardising joint: the cream pipe comes down into the skim line through a glass tee; `open` 0..1 turns the
 * valve wheel and runs cream beads down and into the skim (`mix` 0..1 whitens the line after the tee), a round meter whose
 * needle swings to `needle` 0..1 and turns green at `mark`; `shut` snaps the valve closed */
export const CreamDose: React.FC<{ f: number; open: number; mix: number; needle: number; mark: number; hit?: number; meterAt?: V3; flow?: boolean }> = ({ f, open, mix, needle, mark, hit = 0, meterAt = [3.4, 1.75, 0], flow = false }) => {
  const skimM = mat("skimline", flow ? "#a9c6ea" : "#dfe9f3", 0.3, 0, 0.95, flow ? "#7fa8de" : undefined, flow ? 0.25 : 0);
  const milkM = mat("mixline", flow ? "#fff1c4" : "#fbf6e6", 0.3, 0, 0.95, flow ? "#f0d27a" : undefined, flow ? 0.3 : 0);
  // with `flow`: beads riding the skim line through the glass, bluish before the tee, cream-yellow mixed in after it
  const flowPts = (n: number, a: number, b: number, off: number): V3[] => Array.from({ length: n }, (_, i) => [a + ((f * 0.025 + i / n + off) % 1) * (b - a), 1.15 + 0.035 * Math.sin(i * 2.1), 0.03 * Math.cos(i * 1.7)] as V3);
  const creamPts: V3[] = open > 0.02 ? Array.from({ length: 14 }, (_, i) => {
    const life = (f * 0.03 + i / 14) % 1;
    return life < 0.6 ? [0, 2.6 - life / 0.6 * 1.45, 0.0] as V3 : [(life - 0.6) / 0.4 * 2.2, 1.15, 0.02 * Math.sin(i)] as V3;
  }) : [];
  const ok = needle >= mark - 0.02;
  return (
    <group>
      {/* the skim line along x, glass between -0.5 and 2.5 */}
      <Rod a={[-4, 1.15, 0]} b={[-0.5, 1.15, 0]} r={0.09} m={steelM()} />
      <Rod a={[2.5, 1.15, 0]} b={[5, 1.15, 0]} r={0.09} m={steelM()} />
      <Rod a={[-0.5, 1.15, 0]} b={[2.5, 1.15, 0]} r={0.095} m={glassM(0.22)} />
      <Rod a={[-0.5, 1.15, 0]} b={[0, 1.15, 0]} r={0.08} m={skimM} />
      <Rod a={[0, 1.15, 0]} b={[2.5, 1.15, 0]} r={0.08} m={mix > 0.02 ? milkM : skimM} />
      {/* the cream line from the cream tank above, glass at its foot */}
      <Rod a={[0, 1.25, 0]} b={[0, 1.9, 0]} r={0.06} m={glassM(0.25)} />
      <Rod a={[0, 1.9, 0]} b={[0, 3.2, 0]} r={0.06} m={mat("cpipe", "#e8d8a8", 0.25, 0.7)} />
      <Beads pts={creamPts} r={flow ? 0.05 : 0.04} color="#f6c945" glow={0.7} />
      {flow && <Beads pts={flowPts(6, -0.5, 0, 0)} r={0.03} color="#cfe0f6" glow={0.4} />}
      {flow && <Beads pts={flowPts(14, 0, 2.5, 0.3).map((q, i) => (i % 2 && mix > 0.02 ? q : [q[0], q[1], q[2]]) as V3)} r={0.03} color={mix > 0.02 ? "#f6c945" : "#cfe0f6"} glow={0.5} />}
      {/* the valve and its wheel */}
      <group position={[0, 2.3, 0]}>
        <mesh castShadow material={steelM()}><BevelGeometry args={[0.24, 0.3, 0.24]} /></mesh>
        <group position={[0, 0, 0.3]} rotation-z={open * Math.PI * 1.5 + 0.4 * kick(f, hit, 12)}>
          <mesh material={mat("vwheel", "#c8312b", 0.5, 0.3)}><torusGeometry args={[0.18, 0.025, 8, 28]} /></mesh>
          {[0, 1, 2].map((i) => <mesh key={i} rotation-z={(i * Math.PI) / 3} material={mat("vwheel", "#c8312b", 0.5, 0.3)}><boxGeometry args={[0.36, 0.025, 0.025]} /></mesh>)}
        </group>
        <Rod a={[0, 0, 0.1]} b={[0, 0, 0.3]} r={0.02} m={steelM()} />
      </group>
      {/* the meter on the skim line after the tee */}
      <group position={meterAt}>
        <Rod a={[0, 1.15 - meterAt[1], 0]} b={[0, -0.2, 0]} r={0.04} m={steelM()} />
        <mesh rotation-x={Math.PI / 2} castShadow material={steelM()}><cylinderGeometry args={[0.32, 0.32, 0.12, 40]} /></mesh>
        <mesh position={[0, 0, 0.062]} material={mat("dial", "#f7f5ee", 0.6)}><circleGeometry args={[0.28, 40]} /></mesh>
        {/* the mark: a red band, then the target tick that turns green when the needle meets it */}
        <mesh position={[0, 0, 0.064]} rotation-z={Math.PI * 1.25 - mark * Math.PI * 1.5} material={mat("tick", ok ? "#2fb35a" : "#c8312b", 0.5, 0, 1, ok ? "#2fb35a" : "#c8312b", 0.6)}><ringGeometry args={[0.18, 0.27, 2, 1, -0.06, 0.12]} /></mesh>
        <group position={[0, 0, 0.07]} rotation-z={Math.PI * 1.25 - clamp01(needle) * Math.PI * 1.5 - Math.PI / 2}>
          <mesh position={[0, 0.11, 0]} material={mat("needle", "#1b1b1c", 0.5)}><boxGeometry args={[0.018, 0.22, 0.005]} /></mesh>
        </group>
        <mesh position={[0, 0, 0.075]} material={mat("pivot", "#1b1b1c", 0.5)}><circleGeometry args={[0.025, 16]} /></mesh>
      </group>
    </group>
  );
};

/** a big printed pouch on the wall (a poster): `word` on it (a prop), `k` lights it */
export const PouchPoster: React.FC<{ at: V3; word: string; k: number; w?: number }> = ({ at, word, k, w = 1.4 }) => {
  const tex = canvasTex(`dy-poster-${word}`, 512, 768, (g) => {
    g.fillStyle = "#f7f8fa"; g.fillRect(0, 0, 512, 768);
    g.fillStyle = "#2a64b8"; g.beginPath(); g.ellipse(256, 384, 230, 330, 0, 0, TAU); g.fill();
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, word, 380, 150); g.fillText(word, 256, 360);
    g.fillStyle = "#e23b2e"; g.fillRect(90, 500, 332, 22);
  });
  return (
    <group position={at}>
      <mesh position={[0, 0, -0.02]} material={mat("pframe", "#33404c", 0.5)}><boxGeometry args={[w * 1.06, w * 1.56, 0.03]} /></mesh>
      <mesh><planeGeometry args={[w, w * 1.5]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.5 + 0.5 * clamp01(k))} /></mesh>
    </group>
  );
};

/** the plate pasteuriser: `n` thin plates in a frame along x, spread apart on `open` 0..1; the first half are hot plates
 * (glow red on `hot`), the second half cold plates (blue on `cold`); milk beads zigzag between them to `run` 0..1 of the
 * path, warm orange in the hot half and cool white after; germ dots ride the milk and pop on `kill` 0..1 */
export const PlatePack: React.FC<{ f: number; open: number; hot: number; cold: number; run: number; kill: number; n?: number; hit?: number }> = ({ f, open, hot, cold, run, kill, n = 16, hit }) => {
  const gap = 0.07 + 0.22 * sm(open) - 0.04 * kick(f, hit, 14);
  const W = 0.9, H = 1.7, x0 = -((n - 1) * gap) / 2;
  const half = n / 2;
  const plates = Array.from({ length: n }, (_, i) => {
    const isHot = i < half;
    const k = isHot ? clamp01(hot) : clamp01(cold);
    const c = isHot ? "#ff5a3c" : "#4aa8ff";
    return <mesh key={i} position={[x0 + i * gap, 1.25, -W / 2]} rotation-y={Math.PI / 2} castShadow material={mat(`plate${isHot ? "h" : "c"}${Math.round(k * 10)}`, isHot ? "#d8c9c4" : "#c4d2dc", 0.25, 0.85, 1, c, 1.3 * k)}><BevelGeometry args={[W, H, 0.05]} /></mesh>;
  });
  // the milk's path: down between one pair, up the next, along all the gaps
  const path: V3[] = [];
  for (let i = 0; i < n - 1; i++) {
    const x = x0 + (i + 0.5) * gap;
    const down = i % 2 === 0;
    for (let j = 0; j <= 6; j++) path.push([x, 1.25 + (down ? 1 : -1) * (H * 0.4) * (1 - (2 * j) / 6), 0.04]);
  }
  const nRun = Math.floor(path.length * clamp01(run));
  const warm: V3[] = [], cool: V3[] = [];
  for (let i = 0; i < nRun; i += 2) {
    const p = path[(i + Math.floor(f * 0.4)) % Math.max(1, nRun)]!;
    (p[0] < x0 + half * gap ? warm : cool).push(p);
  }
  const germs: V3[] = kill < 0.98 ? Array.from({ length: 10 }, (_, i) => {
    const p = path[Math.floor((i / 10) * Math.min(path.length - 1, nRun * 0.5 + 1))] ?? path[0]!;
    return [p[0], p[1] + 0.05, 0.12] as V3;
  }) : [];
  return (
    <group>
      {/* the frame: a top bar and a bottom bar, two end plates */}
      <Rod a={[x0 - 0.5, 2.2, 0]} b={[-x0 + 0.5, 2.2, 0]} r={0.05} m={steelM()} />
      <Rod a={[x0 - 0.5, 0.3, 0]} b={[-x0 + 0.5, 0.3, 0]} r={0.05} m={steelM()} />
      {[x0 - 0.45, -x0 + 0.45].map((x) => <mesh key={x} position={[x, 1.25, 0]} castShadow material={mat("endp", "#3a6aa0", 0.5, 0.3)}><BevelGeometry args={[0.12, 2.2, 1.1]} /></mesh>)}
      {[x0 - 0.45, -x0 + 0.45].map((x) => <mesh key={`l${x}`} position={[x, 0.1, 0]} material={steelM()}><boxGeometry args={[0.1, 0.2, 0.9]} /></mesh>)}
      {plates}
      <Beads pts={warm} r={0.055} color="#ff9a3a" glow={1.1} />
      <Beads pts={cool} r={0.055} color="#e9f6ff" glow={0.7} />
      {germs.map((p, i) => {
        const pop = sm((kill - i * 0.06) * 3);
        return pop < 0.98 && <mesh key={i} position={p} scale={0.075 * (1 + 1.6 * pop)} geometry={DOT} material={mat(`germ${Math.round(pop * 5)}`, "#5fd35a", 0.3, 0, 1 - pop, "#5fd35a", 0.8)} />;
      })}
      {/* the hot water and cold water ports */}
      <Rod a={[x0 - 0.5, 1.9, 0.3]} b={[x0 - 1.4, 1.9, 0.3]} r={0.06} m={mat("hotp", "#b8433a", 0.4, 0.5)} />
      <Rod a={[-x0 + 0.5, 1.9, 0.3]} b={[-x0 + 1.4, 1.9, 0.3]} r={0.06} m={mat("coldp", "#3a72b8", 0.4, 0.5)} />
    </group>
  );
};

/** the vertical form-fill-seal pouch machine: a film roll turning on `roll`, the film wrapped round the forming tube, milk
 * running down on `fill` 0..1, sealing jaws that close on `clamp` 0..1 (hot glow), and `drops` pouches (frames since
 * each was cut, oldest first) falling into a crate on the conveyor; `word` is printed on the film (a prop) */
export const PouchFiller: React.FC<{ f: number; roll: number; fill: number; clamp: number; drops: number[]; word: string; crate: number; hit?: number }> = ({ f, roll, fill, clamp, drops, word, crate, hit }) => {
  const bump = kick(f, hit, 14);
  const TOP = 3.0, JAW = 1.25;
  return (
    <group>
      {/* the machine's frame */}
      {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 1.8, -0.4]} castShadow material={steelM()}><BevelGeometry args={[0.1, 3.6, 0.1]} /></mesh>)}
      <mesh position={[0, 3.55, -0.4]} castShadow material={steelM()}><BevelGeometry args={[1.6, 0.12, 0.6]} /></mesh>
      <mesh position={[0, 0.55, -0.6]} castShadow material={mat("cab", "#e1e5e8", 0.4, 0.3)}><BevelGeometry args={[1.5, 1.1, 0.6]} /></mesh>
      {/* the film roll at the back, turning */}
      <group position={[0, 3.2, -0.9]} rotation-z={Math.PI / 2}>
        <mesh rotation-y={roll} castShadow material={mat("film", "#e9eef4", 0.35)}><cylinderGeometry args={[0.32, 0.32, 0.7, 32]} /></mesh>
        <mesh material={mat("core", "#6a5a48", 0.6)}><cylinderGeometry args={[0.07, 0.07, 0.75, 16]} /></mesh>
      </group>
      {/* the film running to the forming collar and down round the tube */}
      <mesh position={[0, 3.25, -0.5]} rotation-x={0.6} material={mat("filmrun", "#eef3f8", 0.3, 0, 0.85)}><planeGeometry args={[0.6, 0.8]} /></mesh>
      <mesh position={[0, 3.0, 0]} castShadow material={steelM()}><cylinderGeometry args={[0.24, 0.1, 0.3, 32, 1, true]} /></mesh>
      <mesh position={[0, (TOP + JAW) / 2, 0]} material={mat("filmtube", "#e8f0fa", 0.3, 0, 0.6)}><cylinderGeometry args={[0.1, 0.1, TOP - JAW, 24, 1, true]} /></mesh>
      {/* the milk inside, down to the jaws */}
      {fill > 0.02 && <mesh position={[0, JAW + (TOP - JAW) * (1 - clamp01(fill)) / 2 + 0.05, 0]} material={mat("fillmilk", "#fbfaf4", 0.3, 0, 0.9)}><cylinderGeometry args={[0.085, 0.085, (TOP - JAW) * clamp01(fill) * 0.5 + 0.001, 20]} /></mesh>}
      {/* the film below the jaws: the pouch being made */}
      <Pouch at={[0, JAW - 0.4, 0]} word={word} s={1.3 * (0.6 + 0.4 * clamp01(fill)) * (1 + 0.08 * bump)} o={0.95} />
      {/* the sealing jaws */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, JAW, s * (0.32 - 0.21 * sm(clamp))]} castShadow material={mat(`jaw${Math.round(clamp * 4)}`, "#9aa0a6", 0.3, 0.8, 1, "#ff6a3a", 0.8 * sm(clamp))}><BevelGeometry args={[0.5, 0.1, 0.1]} /></mesh>
      ))}
      {/* the conveyor and the crate */}
      <mesh position={[0, 0.3, 0.9]} castShadow receiveShadow material={mat("belt", "#2b2d30", 0.8)}><BevelGeometry args={[4, 0.12, 0.8]} /></mesh>
      {[-1.8, -0.9, 0, 0.9, 1.8].map((x) => <mesh key={x} position={[x, 0.2, 0.9]} rotation-x={Math.PI / 2} material={steelM()}><cylinderGeometry args={[0.06, 0.06, 0.82, 12]} /></mesh>)}
      <group position={[crate, 0.37, 0.9]}>
        <mesh position={[0, 0.2, 0]} castShadow material={mat("crate", "#2f6fb8", 0.6)}><BevelGeometry args={[0.9, 0.4, 0.7]} /></mesh>
        <mesh position={[0, 0.41, 0]} material={mat("crateIn", "#24578f", 0.7)}><boxGeometry args={[0.82, 0.01, 0.62]} /></mesh>
      </group>
      {drops.map((d, i) => {
        const fall = clamp01(d / 14);
        const y = (JAW - 0.4) - fall * fall * (JAW - 0.4 - 0.8) ;
        const slot = i % 6;
        const x = crate + (fall >= 1 ? -0.3 + (slot % 3) * 0.3 : 0);
        const z = 0.9 * fall + (fall >= 1 ? -0.15 + Math.floor(slot / 3) * 0.3 : 0);
        return d >= 0 && <Pouch key={i} at={[x, fall >= 1 ? 0.78 : y, z]} word={word} s={1.3} tilt={fall >= 1 ? 1.45 : 0.2 * fall} yaw={0.3 * i} />;
      })}
    </group>
  );
};

/** a steel butter churn: a drum on a frame turning on `turn` radians; `see` 0..1 turns the drum to glass to show the
 * cream (`fill`) clumping into yellow butter grains on `butter` 0..1 */
export const Churn: React.FC<{ at: V3; f: number; turn: number; see: number; fill: number; butter: number; hit?: number }> = ({ at, f, turn, see, fill, butter, hit }) => {
  const bump = kick(f, hit, 16);
  const o = 1 - 0.8 * clamp01(see);
  const grains: V3[] = butter > 0.02 ? Array.from({ length: Math.round(40 * clamp01(butter)) }, (_, i) => {
    const a = random(`cg${i}`) * TAU + turn * 0.6, r = 0.15 + random(`cr${i}`) * 0.45;
    return [-0.6 + random(`cx${i}`) * 1.2, Math.sin(a) * r * 0.6 - 0.25, Math.cos(a) * r * 0.6] as V3;
  }) : [];
  return (
    <group position={at}>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 1.0, 0.7, 0]} castShadow material={mat("churnleg", "#3a6aa0", 0.45, 0.3)}><BevelGeometry args={[0.12, 1.4, 0.5]} /></mesh>)}
      <group position={[0, 1.35, 0]} scale={1 + 0.05 * bump}>
        <group rotation-x={turn}>
          <mesh rotation-z={Math.PI / 2} castShadow material={see > 0.02 ? glassM(o * 0.8 + 0.1) : steelM()}><cylinderGeometry args={[0.7, 0.7, 1.6, 40, 1, see > 0.02]} /></mesh>
          {see < 0.3 && [0, 1].map((i) => <mesh key={i} position={[0, 0, 0]} rotation-x={(i * Math.PI) / 2} material={mat("baffle", "#b9bfc5", 0.3, 0.8, see > 0.02 ? 0.5 : 1)}><boxGeometry args={[1.5, 1.36, 0.02]} /></mesh>)}
        </group>
        {see > 0.02 && <mesh position={[0, -0.7 + 0.7 * clamp01(fill) * 0.6, 0]} rotation-z={Math.PI / 2} material={mat("churncream", butter > 0.5 ? "#f3e7b8" : "#f6dc86", 0.35, 0, 0.75)}><cylinderGeometry args={[0.62 * Math.sqrt(clamp01(fill)), 0.62 * Math.sqrt(clamp01(fill)), 1.5, 30]} /></mesh>}
        <Beads pts={grains} r={0.06} color="#f2c430" glow={0.5} />
      </group>
      <mesh position={[1.2, 1.35, 0]} rotation-z={Math.PI / 2} castShadow material={mat("cmotor", "#3a6aa0", 0.5, 0.3)}><cylinderGeometry args={[0.2, 0.2, 0.3, 20]} /></mesh>
    </group>
  );
};

/** a steel ghee kettle: butter (`melt` 0..1 shrinks the yellow block) melting into golden ghee (`ghee` 0..1 level) with
 * a soft heat glow under it; a tap pours ghee into a tin on `pour` 0..1 */
export const GheeKettle: React.FC<{ at: V3; f: number; melt: number; ghee: number; pour: number }> = ({ at, f, melt, ghee, pour }) => (
  <group position={at}>
    <mesh position={[0, 0.7, 0]} castShadow material={steelM()}><cylinderGeometry args={[0.6, 0.5, 0.9, 40, 1, true]} /></mesh>
    <mesh position={[0, 0.26, 0]} material={steelM()}><cylinderGeometry args={[0.5, 0.5, 0.02, 40]} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.1) * 0.45, 0.13, Math.sin(i * 2.1) * 0.45]} material={steelM()}><cylinderGeometry args={[0.03, 0.03, 0.26, 8]} /></mesh>)}
    <mesh position={[0, 0.28 + 0.35 * clamp01(ghee), 0]} material={mat("ghee", "#e7b23a", 0.2, 0, 0.95, "#c98a1a", 0.4)}><cylinderGeometry args={[0.49 + 0.08 * clamp01(ghee), 0.49, 0.7 * clamp01(ghee) + 0.01, 40]} /></mesh>
    {melt < 0.98 && <mesh position={[0.05, 0.3 + 0.7 * clamp01(ghee) + 0.12 * (1 - melt), 0]} rotation-y={0.4} material={mat("butter", "#f6dc6a", 0.5)}><BevelGeometry args={[0.42 * (1 - 0.7 * melt), 0.25 * (1 - melt) + 0.02, 0.3 * (1 - 0.7 * melt)]} /></mesh>}
    <Glow at={[0, 0.12, 0.2]} s={0.9 + 0.08 * Math.sin(f * 0.3)} color="#ff8a3a" o={0.6} />
    <Rod a={[0.55, 0.4, 0]} b={[0.85, 0.4, 0]} r={0.035} m={steelM()} />
    {pour > 0.02 && <mesh position={[0.86, 0.25, 0]} material={mat("gheepour", "#e7b23a", 0.2, 0, 0.9, "#c98a1a", 0.4)}><cylinderGeometry args={[0.015, 0.02, 0.3, 8]} /></mesh>}
    <group position={[0.86, 0, 0]}>
      <mesh position={[0, 0.06, 0]} castShadow material={mat("tin", "#d9b44a", 0.3, 0.8)}><cylinderGeometry args={[0.12, 0.12, 0.12 + 0.0, 24]} /></mesh>
    </group>
  </group>
);

/** a home pan of milk on a gas flame boiling over on `boil` 0..1 (foam rising over the rim) */
export const HomePan: React.FC<{ at: V3; f: number; boil: number; s?: number }> = ({ at, f, boil, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.05, 0]} castShadow material={mat("stove", "#2a2c2f", 0.5, 0.5)}><BevelGeometry args={[0.6, 0.1, 0.45]} /></mesh>
    <Glow at={[0, 0.14, 0]} s={0.35 + 0.04 * Math.sin(f * 0.7)} color="#4a8cff" o={0.9} />
    <mesh position={[0, 0.28, 0]} castShadow material={mat("pan", "#b8bcc0", 0.3, 0.9)}><cylinderGeometry args={[0.2, 0.17, 0.22, 32, 1, true]} /></mesh>
    <mesh position={[0, 0.28 + 0.06 + 0.1 * sm(boil), 0]} scale={[1 + 0.22 * sm(boil), 0.4 + 0.75 * sm(boil), 1 + 0.22 * sm(boil)]} material={mat("foam", "#fbfaf4", 0.6)}><sphereGeometry args={[0.2, 24, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
    <Rod a={[0.2, 0.32, 0]} b={[0.5, 0.36, 0]} r={0.015} m={mat("handle", "#2a2c2f", 0.5)} />
  </group>
);

/** a soft glow at a point (a lamp, a window, a hot spot) */
export const Glow: React.FC<{ at: V3; s: number; color: string; o?: number }> = ({ at, s, color, o = 0.8 }) => (
  <sprite position={at} scale={[s, s, 1]}><spriteMaterial map={glowTexture()} color={color} transparent opacity={o} depthWrite={false} toneMapped={false} /></sprite>
);

export default {};
