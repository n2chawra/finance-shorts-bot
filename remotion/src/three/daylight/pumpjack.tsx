// An oil well's beam pump (first made for v-20261215-72): a dusty onshore oil field at dawn (dry ground, scrub, a tin
// shed, a pipeline on sleepers, a second pump far off, a low orange sun disc), and a conventional beam pumping unit in
// blue on a concrete skid, in metres: the electric motor and its V-belts to the gearbox, two cranks with red
// counterweights, the pitman arms up to the equaliser, the walking beam on its Samson post, the curved horse head whose
// wire bridle hangs on its arc so the rod always moves straight up and down, the carrier bar, the polished rod and the
// stuffing box on the well head (`pumpKin` gives every position from the crank angle). Under the ground: the earth cut open
// down the well (rock layers, the oil sandstone at the bottom with oil seeping out of it), the tubing and the rod string
// in it, and the subsurface pump: a barrel, the hollow plunger with its travelling ball-and-seat valve, and the standing
// ball-and-seat valve at the barrel's foot; the oil in the barrel and the tubing comes from the shared flow simulator
// (flow.ts), the balls lift on its valve states. Pure functions of their props; no figure is typed here.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import type { FlowState } from "./flow";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const kick = (f: number, hit: number | undefined, len = 22) => (hit === undefined || f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI) * (1 - (f - hit) / len));

/** dawn: the sun low in the east, warm haze */
export const PJ_SUN: V3 = [26, 9, 30];
export const PJ_FOG = { near: 60, far: 420 };
export const PJ_FOG_COLOR = "#e9cfa8";

/** the unit's geometry (metres): the Samson post's bearing O, the horse head's arc radius, the rear arm, the gearbox */
export const PJ = { O: [0, 6.2, 0] as V3, a: 4.2, c: 3.4, G: [-3.4, 2.0, 0] as V3, R: 1.0, L0: 3.4, wellX: 4.2, box: 1.25 };

/** every moving position of the unit from the crank angle `th` (radians) */
export function pumpKin(th: number) {
  const P: V3 = [PJ.G[0] + PJ.R * Math.cos(th), PJ.G[1] + PJ.R * Math.sin(th), 0];
  const phi = Math.asin(Math.max(-1, Math.min(1, -Math.sin(th) / PJ.c * PJ.R)));
  const B: V3 = [PJ.O[0] - PJ.c * Math.cos(phi), PJ.O[1] - PJ.c * Math.sin(phi), 0];
  const carrierY = PJ.O[1] - (PJ.L0 - PJ.a * phi);
  return { P, B, phi, carrierY, stroke: (phi / 0.3) * 0.5 + 0.5 };
}

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.6, metal = 0.05, opacity = 1): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `pj${key}|${color}|${rough}|${metal}|${o}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide }));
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
  texCache.set(key, t);
  return t;
}

const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={mid} quaternion={q} material={m} castShadow><cylinderGeometry args={[r, r, len, 10]} /></mesh>;
};

// ---- the field ----------------------------------------------------------------------------------------------

export const OilField: React.FC<{ f: number; sunAt?: V3 }> = ({ f, sunAt = [260, 22, 300] }) => {
  const dirt = useMemo(() => canvasTex("pj-dirt", 512, 512, (g) => {
    g.fillStyle = "#b99a72"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 70; i++) { const x = random(`pa${i}`) * 512, y = random(`pb${i}`) * 512, r = 20 + random(`pc${i}`) * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, random(`pd${i}`) > 0.5 ? "rgba(140,112,78,0.5)" : "rgba(214,190,150,0.5)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 6000; i++) { const v = random(`pe${i}`); g.fillStyle = v < 0.5 ? "#9c7f5c" : "#d4b88c"; g.fillRect(random(`pf${i}`) * 512, random(`pg${i}`) * 512, 2, 2); }
  }, [40, 40]), []);
  const dirtM = useMemo(() => new THREE.MeshStandardMaterial({ map: dirt, roughness: 1 }), [dirt]);
  const scrub = useMemo(() => Array.from({ length: 120 }, (_, i) => ({ p: [-140 + random(`sx${i}`) * 280, 0.2, -150 + random(`sz${i}`) * 190] as V3, s: 0.4 + random(`ss${i}`) * 1.1 })), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={dirtM}><planeGeometry args={[900, 900]} /></mesh>
      {/* the pad round the well */}
      <mesh rotation-x={-Math.PI / 2} position={[0.5, 0.01, 0]} receiveShadow material={mat("gravel", "#a8a094", 0.95)}><planeGeometry args={[20, 10]} /></mesh>
      {scrub.map((b, i) => Math.abs(b.p[0]) < 12 && Math.abs(b.p[2]) < 7 ? null : <mesh key={i} position={b.p} scale={[b.s, b.s * 0.6, b.s]} castShadow material={mat(`scrub${i % 3}`, ["#7a7440", "#68663a", "#857a48"][i % 3]!, 0.95)}><icosahedronGeometry args={[0.7, 1]} /></mesh>)}
      {/* the pipeline on sleepers from the well head away to the left */}
      <Rod a={[PJ.wellX, 0.5, -1.5]} b={[PJ.wellX, 0.5, -40]} r={0.12} m={mat("pipe", "#6c6f72", 0.45, 0.7)} />
      {Array.from({ length: 10 }, (_, i) => <mesh key={`sl${i}`} position={[PJ.wellX, 0.2, -4 - i * 4]} castShadow material={mat("sleeper", "#5a4632", 0.9)}><boxGeometry args={[0.8, 0.4, 0.3]} /></mesh>)}
      {/* a tin shed */}
      <group position={[-16, 0, -16]} rotation-y={0.4}>
        <mesh position={[0, 1.4, 0]} castShadow receiveShadow material={mat("shed", "#8d9096", 0.6, 0.5)}><BevelGeometry args={[5, 2.8, 3.6]} /></mesh>
        <mesh position={[0, 2.95, 0]} rotation-z={0.08} castShadow material={mat("roof", "#7a5a44", 0.6, 0.4)}><boxGeometry args={[5.6, 0.1, 4.2]} /></mesh>
      </group>
      {/* a second pump far off, nodding out of step */}
      <group position={[-70, 0, -90]} scale={0.9}>
        <PumpJack th={f * 0.05 + 2} f={f} far />
      </group>
      <group position={[60, 0, -140]} scale={0.9} rotation-y={0.6}>
        <PumpJack th={f * 0.05 + 4.1} f={f} far />
      </group>
      {/* the low sun */}
      <sprite position={sunAt} scale={[60, 60, 1]}><spriteMaterial map={glowTexture()} color="#ffb56a" transparent opacity={0.9} depthWrite={false} fog={false} toneMapped={false} /></sprite>
      <mesh position={sunAt}><sphereGeometry args={[7, 24, 16]} /><meshBasicMaterial color="#ffd9a0" fog={false} toneMapped={false} /></mesh>
    </group>
  );
};

/** bright spokes on both faces of a pulley (a cylinder on its own y axis), so its spin reads */
const Spokes: React.FC<{ r: number; h: number; m: THREE.Material }> = ({ r, h, m }) => (
  <>
    {[0, 1, 2].flatMap((i) => [-1, 1].map((s) => (
      <mesh key={`${i}${s}`} position={[0, s * (h / 2 + 0.004), 0]} rotation-y={(i * Math.PI) / 3} material={m}><boxGeometry args={[r * 1.8, 0.008, r * 0.16]} /></mesh>
    )))}
  </>
);

// ---- the unit --------------------------------------------------------------------------------------------------

const BLUE = "#2f5f8f";

function headGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const a0 = -0.62, a1 = 0.5, ro = PJ.a, ri = PJ.a - 1.15;
  s.absarc(0, 0, ro, a0, a1, false);
  s.lineTo(ri * Math.cos(a1), ri * Math.sin(a1));
  s.absarc(0, 0, ri, a1, a0, true);
  s.lineTo(ro * Math.cos(a0), ro * Math.sin(a0));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 40 });
  g.translate(0, 0, -0.35);
  return g;
}

/** the beam pump at crank angle `th`; `far` drops the small parts; `ghost` 0..1 fades the unit (to see the well);
 * `hit` gives the horse head a springy dip on a word */
export const PumpJack: React.FC<{ th: number; f: number; far?: boolean; ghost?: number; hit?: number }> = ({ th, f, far = false, ghost = 0, hit }) => {
  const k = pumpKin(th);
  const o = 1 - 0.85 * clamp01(ghost);
  const blue = mat("blue", BLUE, 0.45, 0.4, o);
  const dark = mat("dark", "#2a2d31", 0.5, 0.6, o);
  const red = mat("cw", "#b83224", 0.5, 0.35, o);
  const steelM = mat("steel", "#c9cdd2", 0.18, 0.95, o);
  const head = useMemo(() => headGeo(), []);
  const bump = kick(f, hit, 20);
  const phi = k.phi - 0.04 * bump;
  const carrierY = PJ.O[1] - (PJ.L0 - PJ.a * phi);
  const O = PJ.O, G = PJ.G;
  return (
    <group>
      {/* the skid and the plinth */}
      <mesh position={[-1, 0.25, 0]} castShadow receiveShadow material={mat("skid", "#a19d95", 0.9, 0, o)}><BevelGeometry args={[11, 0.5, 2.8]} /></mesh>
      {/* the Samson post: four legs to the saddle bearing */}
      {[[-1.4, -1.1], [1.2, -1.1], [-1.4, 1.1], [1.2, 1.1]].map(([x, z], i) => <Rod key={i} a={[x!, 0.5, z!]} b={[O[0], O[1] - 0.25, z! * 0.25]} r={0.11} m={blue} />)}
      <mesh position={[O[0], O[1] - 0.2, 0]} castShadow material={dark}><boxGeometry args={[0.6, 0.4, 0.9]} /></mesh>
      {/* the walking beam and the horse head, tipping about the saddle */}
      <group position={O} rotation-z={phi}>
        <mesh position={[(PJ.a - 1 - PJ.c) / 2, 0.15, 0]} castShadow material={blue}><BevelGeometry args={[PJ.a + PJ.c - 0.6, 0.55, 0.45]} /></mesh>
        <mesh geometry={head} castShadow material={blue} />
        {/* the equaliser at the beam's back end */}
        <mesh position={[-PJ.c, -0.15, 0]} castShadow material={dark}><boxGeometry args={[0.4, 0.3, 1.8]} /></mesh>
      </group>
      {/* the bridle: two wire ropes from the head's arc straight down to the carrier bar */}
      {!far && [-0.22, 0.22].map((z) => <Rod key={z} a={[PJ.wellX + 0.02, O[1], z]} b={[PJ.wellX + 0.02, carrierY, z]} r={0.025} m={dark} />)}
      <mesh position={[PJ.wellX, carrierY, 0]} castShadow material={dark}><boxGeometry args={[0.3, 0.16, 0.75]} /></mesh>
      {/* the polished rod through the stuffing box */}
      <Rod a={[PJ.wellX, carrierY + 0.25, 0]} b={[PJ.wellX, Math.min(carrierY - 0.1, PJ.box - 0.2), 0]} r={0.045} m={steelM} />
      {/* the well head: casing flange, tee, stuffing box */}
      <group position={[PJ.wellX, 0, 0]}>
        <mesh position={[0, 0.35, 0]} castShadow material={mat("casing", "#6d6a66", 0.5, 0.6, o)}><cylinderGeometry args={[0.28, 0.3, 0.7, 20]} /></mesh>
        <mesh position={[0, 0.75, 0]} castShadow material={mat("tee", "#8a2f25", 0.5, 0.5, o)}><cylinderGeometry args={[0.18, 0.18, 0.5, 16]} /></mesh>
        <mesh position={[0, 0.7, -0.4]} rotation-x={Math.PI / 2} castShadow material={mat("tee", "#8a2f25", 0.5, 0.5, o)}><cylinderGeometry args={[0.12, 0.12, 0.8, 12]} /></mesh>
        <mesh position={[0, PJ.box - 0.15, 0]} castShadow material={mat("box", "#3c4046", 0.4, 0.7, o)}><cylinderGeometry args={[0.12, 0.16, 0.35, 16]} /></mesh>
      </group>
      {/* the gearbox, cranks and counterweights */}
      <mesh position={[G[0], G[1] - 0.75, 0]} castShadow material={blue}><BevelGeometry args={[1.6, 1.5, 1.1]} /></mesh>
      {[-0.85, 0.85].map((z) => (
        <group key={z} position={[G[0], G[1], z]} rotation-z={th}>
          <mesh position={[0.4, 0, 0]} castShadow material={dark}><boxGeometry args={[1.7, 0.32, 0.18]} /></mesh>
          {/* the counterweight on the crank's far end */}
          <mesh position={[-0.75, 0, 0]} castShadow material={red}><BevelGeometry args={[0.9, 1.3, 0.3]} /></mesh>
          <mesh position={[PJ.R, 0, z > 0 ? 0.12 : -0.12]} material={steelM}><cylinderGeometry args={[0.08, 0.08, 0.3, 10]} /></mesh>
        </group>
      ))}
      {/* the pitman arms */}
      {[-0.95, 0.95].map((z) => <Rod key={`pm${z}`} a={[k.P[0], k.P[1], z]} b={[O[0] - PJ.c * Math.cos(phi), O[1] - PJ.c * Math.sin(phi) - 0.2, z * 0.95]} r={0.08} m={blue} />)}
      {/* the motor, its pulley and the V-belts to the gearbox sheave */}
      {!far && (
        <group>
          <mesh position={[-6.1, 1.0, -0.55]} rotation-x={Math.PI / 2} castShadow material={mat("motor", "#3f6d4b", 0.5, 0.4, o)}><cylinderGeometry args={[0.45, 0.45, 1.1, 20]} /></mesh>
          <mesh position={[-6.1, 1.0, -1.2]} rotation-x={Math.PI / 2} rotation-y={f * 0.4} castShadow material={dark}><cylinderGeometry args={[0.22, 0.22, 0.14, 16]} /><Spokes r={0.22} h={0.14} m={steelM} /></mesh>
          <mesh position={[G[0], G[1], -1.2]} rotation-x={Math.PI / 2} rotation-y={th * 6} castShadow material={dark}><cylinderGeometry args={[0.75, 0.75, 0.14, 28]} /><Spokes r={0.75} h={0.14} m={steelM} /></mesh>
          <Rod a={[-6.1, 1.22, -1.2]} b={[G[0], G[1] + 0.75, -1.2]} r={0.03} m={mat("belt", "#151515", 0.8, 0, o)} />
          <Rod a={[-6.1, 0.78, -1.2]} b={[G[0], G[1] - 0.75, -1.2]} r={0.03} m={mat("belt", "#151515", 0.8, 0, o)} />
        </group>
      )}
    </group>
  );
};

// ---- under the ground -------------------------------------------------------------------------------------------

/** the cut-open well's vertical scale (metres in the scene): the pump sits in the oil sand at the bottom */
export const WELL = { bottom: -15, sandTop: -12.4, barrelBot: -14.2, barrelTop: -11.6, barrelR: 0.34, tubeR: 0.17 };

const LAYERS: { to: number; c: string; name: string }[] = [
  { to: -1.2, c: "#8b6a4a", name: "soil" },
  { to: -4.2, c: "#a88a62", name: "clay" },
  { to: -7.4, c: "#6e6a62", name: "shale" },
  { to: -10.0, c: "#b7a78a", name: "limestone" },
  { to: -12.4, c: "#5c5850", name: "cap" },
  { to: -20, c: "#3a2a1c", name: "oil sand" },
];

function strataTex(): THREE.CanvasTexture {
  return canvasTex("pj-strata", 512, 1024, (g) => {
    const H = 1024, top = 0, bot = -20;
    const Y = (y: number) => ((top - y) / (top - bot)) * H;
    let prev = 0;
    for (const l of LAYERS) {
      g.fillStyle = l.c; g.fillRect(0, Y(prev), 512, Y(l.to) - Y(prev));
      for (let i = 0; i < 900; i++) { const y = Y(prev) + random(`${l.name}y${i}`) * (Y(l.to) - Y(prev)); g.fillStyle = `rgba(${random(`${l.name}a${i}`) > 0.5 ? "255,255,255" : "0,0,0"},0.12)`; g.fillRect(random(`${l.name}x${i}`) * 512, y, 2 + random(`${l.name}w${i}`) * 10, 2); }
      if (l.name === "oil sand") for (let i = 0; i < 500; i++) { g.fillStyle = "rgba(20,12,6,0.6)"; g.beginPath(); g.arc(random(`os${i}`) * 512, Y(prev) + random(`ot${i}`) * (Y(l.to) - Y(prev)), 1 + random(`ou${i}`) * 3, 0, TAU); g.fill(); }
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, Y(l.to) - 2, 512, 3);
      prev = l.to;
    }
  });
}

const OIL = [
  new THREE.MeshPhysicalMaterial({ color: "#6a3a0c", emissive: "#4a2306", emissiveIntensity: 0.7, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.96, depthWrite: false, side: THREE.DoubleSide }),
  new THREE.MeshPhysicalMaterial({ color: "#a8661a", emissive: "#6a3a0a", emissiveIntensity: 0.7, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.96, depthWrite: false, side: THREE.DoubleSide }),
];
const HALF = new THREE.CylinderGeometry(1, 1, 1, 32, 1, false, Math.PI / 2, Math.PI);
const DOT = new THREE.SphereGeometry(1, 10, 8);
const SHINE = new THREE.MeshStandardMaterial({ color: "#ffe7b8", emissive: "#d08a2a", emissiveIntensity: 0.7, roughness: 0.2 });

/** a pipe sliced toward the viewer (+z), with red cut faces */
const Half: React.FC<{ y0: number; y1: number; r: number; t: number; m: THREE.Material; o?: number }> = ({ y0, y1, r, t, m }) => (
  <group position={[0, (y0 + y1) / 2, 0]}>
    <mesh castShadow receiveShadow material={m}><cylinderGeometry args={[r, r, y1 - y0, 40, 1, true, Math.PI / 2, Math.PI]} /></mesh>
    <mesh material={mat("inner", "#55585c", 0.6, 0.5)}><cylinderGeometry args={[r - t, r - t, y1 - y0, 40, 1, true, Math.PI / 2, Math.PI]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * (r - t / 2), 0, 0.001]} material={mat("cutred", "#c94a32", 0.55)}><boxGeometry args={[t, y1 - y0, 0.004]} /></mesh>)}
  </group>
);

/** a ball-and-seat valve: a ring seat and a steel ball lifted `lift` 0..1 off it, in a cage; `glow` lights the ball */
const BallValve: React.FC<{ y: number; r: number; lift: number; glow?: number }> = ({ y, r, lift, glow = 0 }) => (
  <group position={[0, y, 0]}>
    <mesh rotation-x={Math.PI / 2} material={mat("seat", "#d9b45a", 0.25, 0.9)}><torusGeometry args={[r * 0.62, r * 0.12, 12, 32]} /></mesh>
    <mesh position={[0, r * 0.55 + lift * r * 0.75, 0]} castShadow><sphereGeometry args={[r * 0.55, 32, 24]} /><meshStandardMaterial color="#e8ecf0" metalness={1} roughness={0.08} emissive="#5fa8ff" emissiveIntensity={0.9 * clamp01(glow)} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * r * 0.8, r * 0.9, -0.02]} material={mat("cage", "#7b7f85", 0.35, 0.8)}><boxGeometry args={[0.03, r * 1.8, 0.05]} /></mesh>)}
  </group>
);

/** the earth cut open down the well: rock layers with the oil sand at the bottom, the tubing and rod string, the pump.
 * `plungerY` is the plunger's bottom (scene y); `flow` the simulated oil (flow.ts, its geo the barrel's); `seep` 0..1
 * runs oil droplets out of the sand into the well; `ghost` 0..1 fades the barrel to see the plunger; `level` the oil top
 * when no simulation is given */
export const WellSection: React.FC<{ f: number; plungerY: number; flow?: FlowState; seep?: number; level?: number; ghost?: number; glowT?: number; glowS?: number }> = ({
  f, plungerY, flow, seep = 0, level, ghost = 0, glowT = 0, glowS = 0,
}) => {
  const tex = useMemo(() => strataTex(), []);
  const face = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }), [tex]);
  const steelM = mat("tube", "#8f949a", 0.3, 0.9);
  const barrelM = mat("barrel", "#9aa0a6", 0.25, 0.9, 1 - 0.7 * clamp01(ghost));
  const W = WELL;
  const top = flow ? flow.level : level ?? W.barrelTop + 0.5;
  // the oil bands from the simulation, else one body
  const edges = flow ? [W.barrelBot, ...flow.bounds, top] : [W.barrelBot, top];
  const rOf = (y: number) => (y < W.barrelTop ? W.barrelR - 0.04 : W.tubeR - 0.03);
  const pieces: { a: number; b: number; r: number; k: number }[] = [];
  for (let i = 0; i < edges.length - 1; i++) {
    let a = edges[i]!;
    const b = edges[i + 1]!;
    const k = (edges.length - 2 - i) % 2;
    if (a < W.barrelTop && b > W.barrelTop) { pieces.push({ a, b: W.barrelTop, r: rOf(a), k }); a = W.barrelTop; }
    if (b > a) pieces.push({ a, b, r: rOf(a + 1e-4), k });
  }
  // inside the hollow plunger the oil is narrower, so its steel walls show on both sides instead of being covered
  const pa = plungerY, pb = plungerY + 0.9, rIn = W.barrelR - 0.12;
  for (let i = pieces.length - 1; i >= 0; i--) {
    const q = pieces[i]!;
    if (q.b <= pa || q.a >= pb || q.a >= W.barrelTop) continue;
    const parts = [{ a: q.a, b: Math.min(q.b, pa), r: q.r }, { a: Math.max(q.a, pa), b: Math.min(q.b, pb), r: rIn }, { a: Math.max(q.a, pb), b: q.b, r: q.r }]
      .filter((x) => x.b - x.a > 1e-4).map((x) => ({ ...x, k: q.k }));
    pieces.splice(i, 1, ...parts);
  }
  const pv = flow?.pv ?? 0, foot = flow?.foot ?? 0;
  return (
    <group>
      {/* the cut face behind, and the ground's surface edge */}
      <mesh position={[0, -10, -1.2]} receiveShadow material={face}><planeGeometry args={[14, 20]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 7, -10, 1]} rotation-y={-s * Math.PI / 2} material={face}><planeGeometry args={[4.4, 20]} /></mesh>)}
      {/* the casing's hole through the rock */}
      <mesh position={[0, -7.5, -1.19]} material={mat("hole", "#2a2622", 0.95)}><planeGeometry args={[0.9, 15]} /></mesh>
      {/* perforations in the oil sand, with oil seeping in */}
      {Array.from({ length: 18 }, (_, i) => {
        const side = i % 2 ? 1 : -1, y = W.sandTop - 0.4 - (i >> 1) * 0.28;
        const life = ((f * 0.02 + random(`sp${i}`)) % 1);
        const x = side * (2.6 - life * 2.2);
        return seep > 0.02 && <mesh key={i} position={[x, y - life * 0.2, -0.6]} scale={0.07 + 0.05 * random(`sq${i}`)} geometry={DOT} material={OIL[i % 2]} />;
      })}
      {/* the tubing up to the surface, cut open */}
      <Half y0={W.barrelTop} y1={0} r={W.tubeR} t={0.025} m={steelM} />
      {/* the intake below the pump: a perforated tail pipe in the oil sand, full of oil, that the standing valve draws from */}
      <Half y0={W.barrelBot - 2.4} y1={W.barrelBot} r={W.tubeR} t={0.022} m={steelM} />
      <mesh position={[0, W.barrelBot - 1.2, -0.01]} scale={[W.tubeR - 0.03, 2.4, W.tubeR - 0.03]} geometry={HALF} material={OIL[0]} />
      <mesh position={[0, W.barrelBot - 1.2, 0.004]} material={OIL[0]}><planeGeometry args={[2 * (W.tubeR - 0.03), 2.4]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => [-1, 1].map((sd) => <mesh key={`hole${i}${sd}`} position={[sd * W.tubeR, W.barrelBot - 0.3 - i * 0.27, 0.01]} material={mat("perf", "#1c120a", 0.9)}><circleGeometry args={[0.035, 10]} /></mesh>))}
      {/* the barrel */}
      <Half y0={W.barrelBot} y1={W.barrelTop} r={W.barrelR} t={0.035} m={barrelM} />
      {/* the oil */}
      {pieces.map((p, i) => <mesh key={`o${i}`} position={[0, (p.a + p.b) / 2, -0.01]} scale={[p.r, p.b - p.a, p.r]} geometry={HALF} material={OIL[p.k]} />)}
      {/* the oil's cut face toward the viewer, so the column reads as solid oil */}
      {pieces.map((p, i) => <mesh key={`of${i}`} position={[0, (p.a + p.b) / 2, 0.004]} material={OIL[p.k]}><planeGeometry args={[2 * p.r, p.b - p.a]} /></mesh>)}
      {flow && flow.parts.map((y, i) => <mesh key={`t${i}`} position={[(random(`px${i}`) * 2 - 1) * rOf(y) * 0.7, y, -random(`pz${i}`) * 0.1 - 0.02]} scale={y > W.barrelTop ? 0.014 : 0.02} geometry={DOT} material={SHINE} />)}
      {/* the rod string and the plunger with its travelling valve */}
      <Rod a={[0, plungerY + 0.9, 0.02]} b={[0, 0.4, 0.02]} r={0.035} m={mat("rodstr", "#5d5f62", 0.4, 0.8)} />
      <group position={[0, plungerY, 0]}>
        <mesh position={[0, 0.45, 0]} scale={[W.barrelR - 0.045, 0.9, W.barrelR - 0.045]} geometry={HALF} castShadow material={mat("plunger", "#d5dae0", 0.35, 0.55)} />
        <BallValve y={0.02} r={0.2} lift={pv} glow={glowT} />
      </group>
      {/* the standing valve at the barrel's foot */}
      <BallValve y={W.barrelBot + 0.02} r={0.22} lift={foot} glow={glowS} />
    </group>
  );
};

export default {};
