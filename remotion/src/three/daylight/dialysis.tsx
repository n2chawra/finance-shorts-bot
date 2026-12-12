// A hospital dialysis station and the inside of its filter (first made for v-20261210-71, how a dialysis machine
// cleans blood): a bright ward by a window with a blue dialysis recliner, a reclining patient whose body can turn
// see-through to show the two kidneys (clean or stalled with waste), a white dialysis machine with a screen (a
// gauge that fills), a round roller blood pump whose two rollers squeeze the tube, and the dialyzer clipped on its
// front, whose casing turns to glass to show the bundle of hollow fibres filling red; clear tubes with blood beads
// (dark out, bright back) and a yellowish drain line; a wall calendar, clock and session board whose figures are
// props; and the magnified inside of the dialyzer: big hollow fibres, one sliced open, red cells streaming one
// way inside, pale-blue cleaning liquid the other way outside, tiny pores in the wall and yellow waste specks
// slipping out through them. Units: metres (the macro set: arbitrary units, fibre radius 0.9). y up, the camera
// side +z. Pure functions of their props; no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** a bright late-morning sun through the ward window, from the left and behind */
export const WARD_SUN: V3 = [-12, 14, 9];
export const WARD_FOG = { near: 14, far: 60 };
export const WARD_FOG_COLOR = "#e7edf0";

// ---- materials -----------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.5, metal = 0.05, see = 0): THREE.Material {
  const s = q(see);
  const k = `dl${key}|${color}|${s}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  if (s > 0) { m.transparent = true; m.opacity = 1 - 0.85 * s; m.depthWrite = s < 0.5; }
  matCache.set(k, m);
  return m;
}
function basic(color: string, opacity = 1): THREE.Material {
  const o = Math.round(opacity * 20) / 20;
  const key = `dlb${color}${o}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
  matCache.set(key, m);
  return m;
}
function glow(base: string, color: string, k: number): THREE.Material {
  const s = q(k, 8);
  const key = `dlg${base}${color}${s}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color: base, roughness: 0.4, metalness: 0.05, emissive: color, emissiveIntensity: s * 1.8 });
  matCache.set(key, m);
  return m;
}
function glass(color: string, opacity: number): THREE.Material {
  const o = Math.round(opacity * 20) / 20;
  const key = `dlgl${color}${o}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.08, metalness: 0, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1 });
  matCache.set(key, m);
  return m;
}
const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

const UP = new THREE.Vector3(0, 1, 0);
/** a round rod (capsule) from a to b */
export const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; cast?: boolean }> = ({ a, b, r, m, cast = true }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = Math.max(1e-4, d.length());
  const quat = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={quat} castShadow={cast} receiveShadow material={m}>
      <capsuleGeometry args={[r, len, 6, 16]} />
    </mesh>
  );
};

// ---- the ward ------------------------------------------------------------------------------------------

/** a bright dialysis ward: vinyl floor, pale walls, a big window to the left, a second station further along, a
 * curtain rail and a drip stand. The chair stands at the origin, the patient's feet toward +x. */
export const Ward: React.FC = () => {
  const floorTex = useMemo(() => canvasTex("dl-floor", 512, 512, (g) => {
    g.fillStyle = "#d9dcd6"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${120 + random(`f${i}`) * 60},${120 + random(`g${i}`) * 60},${110 + random(`h${i}`) * 50},0.18)`; g.fillRect(random(`x${i}`) * 512, random(`y${i}`) * 512, 3, 3); }
    g.strokeStyle = "rgba(90,95,90,0.25)"; g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  }), []);
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(8, 8);
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.35, metalness: 0 }), [floorTex]);
  const wall = mat("wall", "#e5ece6", 0.9);
  const trim = mat("trim", "#7fb3b0", 0.6);
  const frame = mat("wframe", "#f4f4f2", 0.4);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={floorMat}><planeGeometry args={[24, 24]} /></mesh>
      {/* back wall with a teal dado line */}
      <mesh position={[2, 2, -1.9]} receiveShadow material={wall}><BevelGeometry args={[14, 4, 0.1]} /></mesh>
      <mesh position={[2, 0.9, -1.84]} material={trim}><BevelGeometry args={[14, 0.08, 0.02]} /></mesh>
      <mesh position={[2, 0.07, -1.84]} material={trim}><BevelGeometry args={[14, 0.14, 0.03]} /></mesh>
      {/* left wall with the window */}
      <group position={[-3.2, 0, 0]}>
        <mesh position={[0, 0.45, 0]} receiveShadow material={wall}><BevelGeometry args={[0.1, 0.9, 8]} /></mesh>
        <mesh position={[0, 3.35, 0]} receiveShadow material={wall}><BevelGeometry args={[0.1, 1.3, 8]} /></mesh>
        <mesh position={[0, 1.8, -2.9]} receiveShadow material={wall}><BevelGeometry args={[0.1, 1.9, 2.2]} /></mesh>
        <mesh position={[0, 1.8, 2.9]} receiveShadow material={wall}><BevelGeometry args={[0.1, 1.9, 2.2]} /></mesh>
        <mesh position={[0, 1.8, 0]} material={basic("#f6fbff", 1)}><BevelGeometry args={[0.02, 1.9, 3.6]} /></mesh>
        {[-1.8, 0, 1.8].map((z) => <mesh key={z} position={[0.04, 1.8, z]} material={frame}><BevelGeometry args={[0.06, 1.95, 0.06]} /></mesh>)}
        {[0.85, 2.75].map((y) => <mesh key={y} position={[0.04, y, 0]} material={frame}><BevelGeometry args={[0.06, 0.06, 3.7]} /></mesh>)}
      </group>
      {/* ceiling-rail curtain, gathered behind the chair */}
      <mesh position={[1.9, 2.6, 0]} material={mat("rail", "#c9ccd0", 0.3, 0.7)}><BevelGeometry args={[0.03, 0.03, 3.6]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[1.9 + (i % 2) * 0.04, 1.5, -1.6 + i * 0.09]} castShadow material={mat("curtain", "#8cc7c2", 0.9)}><cylinderGeometry args={[0.05, 0.06, 2.2, 10]} /></mesh>
      ))}
      {/* the next station further along: an empty chair and a machine */}
      <group position={[4.2, 0, -0.5]}>
        <DialysisChair />
        <group position={[-1.0, 0, 0.1]}><MachineBody /></group>
      </group>
      {/* a drip stand */}
      <group position={[1.4, 0, -1.2]}>
        <Rod a={[0, 0.05, 0]} b={[0, 1.85, 0]} r={0.012} m={mat("steel", "#c8ccd0", 0.3, 0.8)} />
        {[0, 1, 2, 3, 4].map((i) => <Rod key={i} a={[0, 0.05, 0]} b={[Math.cos(i * 1.26) * 0.28, 0.02, Math.sin(i * 1.26) * 0.28]} r={0.01} m={mat("steel", "#c8ccd0", 0.3, 0.8)} />)}
      </group>
    </group>
  );
};

// ---- the chair and the patient -------------------------------------------------------------------------

/** a blue vinyl dialysis recliner at the origin: the back leans toward -x, the leg rest out toward +x */
export const DialysisChair: React.FC = () => {
  const vinyl = mat("vinyl", "#2f6fa8", 0.45);
  const steel = mat("csteel", "#b9bec4", 0.3, 0.7);
  return (
    <group>
      <mesh position={[0, 0.2, 0]} castShadow material={steel}><BevelGeometry args={[0.5, 0.35, 0.45]} /></mesh>
      <mesh position={[0, 0.02, 0]} receiveShadow material={mat("cbase", "#3b3f44", 0.6, 0.3)}><BevelGeometry args={[0.9, 0.04, 0.6]} /></mesh>
      <RoundedBox args={[0.6, 0.14, 0.62]} radius={0.05} position={[0.02, 0.5, 0]} castShadow receiveShadow material={vinyl} />
      <group position={[-0.28, 0.55, 0]} rotation-z={0.95}>
        <RoundedBox args={[0.14, 0.8, 0.62]} radius={0.05} position={[-0.04, 0.4, 0]} castShadow receiveShadow material={vinyl} />
        <RoundedBox args={[0.16, 0.22, 0.4]} radius={0.06} position={[0.02, 0.86, 0]} castShadow material={vinyl} />
      </group>
      <group position={[0.32, 0.5, 0]} rotation-z={-0.22}>
        <RoundedBox args={[0.7, 0.12, 0.56]} radius={0.05} position={[0.35, 0, 0]} castShadow receiveShadow material={vinyl} />
      </group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <RoundedBox args={[0.62, 0.08, 0.13]} radius={0.03} position={[0.05, 0.7, s * 0.37]} castShadow material={vinyl} />
          <mesh position={[0.05, 0.6, s * 0.37]} material={steel}><BevelGeometry args={[0.04, 0.16, 0.04]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** where the near (left) forearm's access site is: both blood lines connect here */
export const ARM_SITE: V3 = [0.17, 0.79, 0.37];
/** the kidneys, at the small of the back */
export const KIDNEYS: V3[] = [[-0.16, 0.86, 0.1], [-0.16, 0.86, -0.1]];

/** the patient reclining in the chair: a light-blue gown, a blanket over the legs, both arms on the armrests.
 * `see` 0..1 turns the body see-through; `kidney` 0..1 lights the two kidneys (1 working, glowing pink; 0 grey,
 * stalled) when the body is seen through. */
export const Patient: React.FC<{ see?: number; kidney?: number; f?: number }> = ({ see = 0, kidney = 1, f = 0 }) => {
  const skin = mat("skin", "#b07a55", 0.6, 0, see);
  const gown = mat("gown", "#a9cfe0", 0.8, 0, see);
  const blanket = mat("blanket", "#e9e2d0", 0.9, 0, see);
  const hair = mat("hair", "#1d1714", 0.7, 0, see);
  const breathe = 1 + 0.015 * Math.sin(f * 0.12);
  const hip: V3 = [-0.12, 0.66, 0];
  const chest: V3 = [-0.42, 0.95, 0];
  const neck: V3 = [-0.55, 1.08, 0];
  const head: V3 = [-0.62, 1.18, 0.0];
  return (
    <group>
      {/* torso */}
      <group position={[(hip[0] + chest[0]) / 2, (hip[1] + chest[1]) / 2, 0]} rotation-z={0.82} scale={[breathe, 1, breathe]}>
        <mesh castShadow material={gown} scale={[0.72, 1, 1]}><capsuleGeometry args={[0.19, 0.32, 8, 20]} /></mesh>
      </group>
      <Rod a={chest} b={neck} r={0.055} m={skin} />
      <group position={head} rotation-z={0.55}>
        <mesh castShadow material={skin} scale={[1, 1.12, 0.92]}><sphereGeometry args={[0.105, 24, 18]} /></mesh>
        <mesh position={[-0.015, 0.03, 0]} castShadow material={hair} scale={[1.05, 1.03, 0.97]}><sphereGeometry args={[0.108, 24, 14, 0, TAU, 0, Math.PI * 0.45]} /></mesh>
        {/* nose, eyes (white, iris), brows, mouth, moustache, ears */}
        <mesh position={[0.105, -0.01, 0]} rotation-z={-0.2} scale={[1, 1.4, 0.8]} material={skin}><sphereGeometry args={[0.022, 12, 10]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[0.088, 0.028, s * 0.04]} scale={[0.6, 0.75, 1]} material={mat("eyew", "#f4f1ea", 0.3, 0, see)}><sphereGeometry args={[0.019, 14, 10]} /></mesh>
            <mesh position={[0.1, 0.028, s * 0.04]} material={mat("iris", "#2a1a12", 0.2, 0, see)}><sphereGeometry args={[0.009, 10, 8]} /></mesh>
            <mesh position={[0.098, 0.055, s * 0.042]} rotation-x={s * 0.15} material={mat("brow", "#1d1714", 0.7, 0, see)}><BevelGeometry args={[0.008, 0.008, 0.034]} /></mesh>
            <mesh position={[-0.005, 0.0, s * 0.102]} scale={[0.7, 1, 0.5]} material={skin}><sphereGeometry args={[0.028, 10, 8]} /></mesh>
          </group>
        ))}
        <mesh position={[0.098, -0.045, 0]} material={mat("lip", "#6e3a2c", 0.5, 0, see)}><BevelGeometry args={[0.01, 0.008, 0.04]} /></mesh>
        <mesh position={[0.106, -0.03, 0]} material={mat("must", "#1d1714", 0.7, 0, see)}><BevelGeometry args={[0.012, 0.01, 0.05]} /></mesh>
      </group>
      {/* legs under a blanket on the leg rest */}
      <Rod a={[hip[0] + 0.05, 0.64, 0.1]} b={[0.42, 0.68, 0.1]} r={0.085} m={blanket} />
      <Rod a={[hip[0] + 0.05, 0.64, -0.1]} b={[0.42, 0.68, -0.1]} r={0.085} m={blanket} />
      <Rod a={[0.42, 0.68, 0.1]} b={[0.95, 0.55, 0.09]} r={0.07} m={blanket} />
      <Rod a={[0.42, 0.68, -0.1]} b={[0.95, 0.55, -0.09]} r={0.07} m={blanket} />
      <RoundedBox args={[0.9, 0.06, 0.46]} radius={0.03} position={[0.42, 0.72, 0]} rotation-z={-0.12} castShadow material={blanket} />
      {/* arms: upper arm down from the shoulder, forearm along the armrest */}
      {[-1, 1].map((s) => {
        const sh: V3 = [-0.38, 0.97, s * 0.24];
        const el: V3 = [-0.12, 0.79, s * 0.36];
        const wr: V3 = [0.24, 0.78, s * 0.37];
        return (
          <group key={s}>
            <Rod a={sh} b={el} r={0.05} m={gown} />
            <Rod a={el} b={wr} r={0.038} m={skin} />
            <mesh position={[wr[0] + 0.05, wr[1], wr[2]]} castShadow material={skin} scale={[1.3, 0.55, 0.9]}><sphereGeometry args={[0.045, 14, 10]} /></mesh>
          </group>
        );
      })}
      {/* the access site on the near forearm: a white dressing */}
      <mesh position={[ARM_SITE[0], ARM_SITE[1] + 0.03, ARM_SITE[2]]} material={mat("tape", "#f4f4f0", 0.7)}><BevelGeometry args={[0.13, 0.012, 0.06]} /></mesh>
      {/* the kidneys, seen through the body */}
      {see > 0.05 && KIDNEYS.map((k, i) => (
        <group key={i} position={k} rotation-y={i ? 0.3 : -0.3}>
          <mesh scale={[0.045, 0.075, 0.035]} material={glow(kidney > 0.5 ? "#c44a5a" : "#7d7470", kidney > 0.5 ? "#ff6f7f" : "#000000", see * kidney)}><sphereGeometry args={[1, 20, 14]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---- the machine ---------------------------------------------------------------------------------------

/** the machine's place and parts (its front faces +z, toward the camera side) */
export const MACH = {
  x: -1.0, z: 0.12, w: 0.5, d: 0.45, h: 1.25,
  /** the roller pump's centre and radius */
  pump: [-1.07, 0.98, 0.35 + 0.012] as V3, pumpR: 0.085,
  /** the dialyzer: centre x, z and its top and bottom */
  dx: -0.8, dz: 0.43, dTop: 1.15, dBot: 0.78, dR: 0.034,
  /** the drain opening at the back of the machine */
  drain: [-0.95, 0.1, -0.12] as V3,
};

/** the machine's white body, wheels, screen arm, hooks and side shelf (no pump or filter: those are props) */
export const MachineBody: React.FC<{ screen?: React.ReactNode }> = ({ screen }) => {
  const white = mat("mwhite", "#eef0ee", 0.35);
  const grey = mat("mgrey", "#9aa3a9", 0.4, 0.3);
  return (
    <group position={[0, 0, 0]}>
      <RoundedBox args={[MACH.w, MACH.h - 0.12, MACH.d]} radius={0.04} position={[0, 0.12 + (MACH.h - 0.12) / 2, 0]} castShadow receiveShadow material={white} />
      <mesh position={[0, 0.06, 0]} material={grey}><BevelGeometry args={[MACH.w + 0.06, 0.05, MACH.d + 0.06]} /></mesh>
      {[-1, 1].flatMap((a) => [-1, 1].map((b) => (
        <mesh key={`${a}${b}`} position={[a * 0.22, 0.035, b * 0.19]} rotation-x={Math.PI / 2} material={mat("wheel", "#2a2d30", 0.6)}><cylinderGeometry args={[0.035, 0.035, 0.03, 14]} /></mesh>
      )))}
      {/* a teal front panel stripe and buttons */}
      <mesh position={[0, 0.55, MACH.d / 2 + 0.002]} material={mat("panel", "#4fa39e", 0.5)}><BevelGeometry args={[MACH.w - 0.06, 0.05, 0.004]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[-0.12 + i * 0.06, 1.22, MACH.d / 2 + 0.004]} material={mat(`btn${i}`, ["#e9c24a", "#4fa39e", "#d4574e"][i]!, 0.4)}><cylinderGeometry args={[0.012, 0.012, 0.008, 12]} /></mesh>)}
      {/* screen on an arm above the body, tilted toward the chair */}
      <group position={[0.05, MACH.h + 0.2, 0.08]} rotation-y={0.5} rotation-x={-0.12}>
        <Rod a={[0, -0.2, -0.06]} b={[0, 0, -0.06]} r={0.02} m={grey} />
        <RoundedBox args={[0.36, 0.26, 0.04]} radius={0.015} castShadow material={mat("scase", "#d9dcda", 0.4)} />
        {screen}
      </group>
      {/* the concentrate jugs on the lower shelf */}
      {[-0.1, 0.1].map((x) => <RoundedBox key={x} args={[0.12, 0.2, 0.1]} radius={0.02} position={[x, 0.22, MACH.d / 2 + 0.06]} castShadow material={mat("jug", x < 0 ? "#f2f2e8" : "#cfe4f5", 0.3)} />)}
    </group>
  );
};

/** the screen face: a pump-running dot and a gauge bar that fills to `gauge` 0..1 */
export const MachineScreen: React.FC<{ gauge?: number; on?: number; f?: number; label?: string }> = ({ gauge = 0, on = 1, f = 0, label = "CLEANING" }) => {
  const g = q(gauge, 40);
  on = q(on, 4);   // draw exactly what the cache key names (a parallel render reuses it)
  const tex = useMemo(() => canvasTex(`dl-screen-${g}-${label}-${q(on, 4)}`, 512, 360, (c) => {
    c.fillStyle = on > 0.3 ? "#0f2f3a" : "#1a1d20"; c.fillRect(0, 0, 512, 360);
    if (on <= 0.3) return;
    c.fillStyle = "#7fe0d6"; c.font = "bold 54px Poppins, Arial, sans-serif"; c.textAlign = "left"; c.textBaseline = "middle";
    c.fillText(label, 36, 70);
    c.strokeStyle = "#7fe0d6"; c.lineWidth = 6; c.strokeRect(36, 160, 440, 90);
    c.fillStyle = "#3fd08a"; c.fillRect(44, 168, 424 * g, 74);
    // the heart-rate style trace of the blood pump
    c.strokeStyle = "#e9c24a"; c.lineWidth = 5; c.beginPath();
    for (let x = 36; x < 476; x += 4) { const y = 310 + 20 * Math.sin(x * 0.08); x === 36 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke();
  }), [g, label, on]);
  const blink = 0.6 + 0.4 * Math.sin(f * 0.3);
  return (
    <group position={[0, 0, 0.021]}>
      <mesh><planeGeometry args={[0.32, 0.225]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      {on > 0.3 && <mesh position={[0.13, 0.085, 0.002]} material={basic("#3fd08a", blink)}><circleGeometry args={[0.01, 16]} /></mesh>}
    </group>
  );
};

/** the round roller blood pump on the machine's front: a clear lid ring, the tube bent round the track, and a
 * rotor with two rollers turned to `rot` (radians) */
export const RollerPump: React.FC<{ rot: number; glowK?: number }> = ({ rot, glowK = 0 }) => {
  const R = MACH.pumpR;
  return (
    <group position={MACH.pump}>
      <mesh rotation-x={Math.PI / 2} position={[0, 0, -0.005]} material={mat("ptrack", "#c9cfd3", 0.3, 0.5)}><cylinderGeometry args={[R + 0.02, R + 0.02, 0.02, 40]} /></mesh>
      {/* the tube round the track (upper half), filled with blood */}
      <mesh position={[0, 0, 0.012]} material={glow("#7a0f18", "#ff2030", glowK * 0.6)}><torusGeometry args={[R - 0.006, 0.008, 10, 40, Math.PI]} /></mesh>
      <group rotation-z={rot} position={[0, 0, 0.016]}>
        <mesh material={mat("rotor", "#e7ebee", 0.3, 0.6)}><BevelGeometry args={[2 * R - 0.02, 0.026, 0.012]} /></mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (R - 0.02), 0, 0.004]} rotation-x={Math.PI / 2} material={mat("roller", "#f3f5f6", 0.25, 0.4)}><cylinderGeometry args={[0.016, 0.016, 0.022, 18]} /></mesh>
        ))}
        <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.008]} material={mat("hub", "#4fa39e", 0.4)}><cylinderGeometry args={[0.014, 0.014, 0.02, 16]} /></mesh>
      </group>
      <mesh position={[0, 0, 0.03]} material={glass("#e8f4ff", 0.18)}><circleGeometry args={[R + 0.022, 40]} /></mesh>
    </group>
  );
};

/** the dialyzer clipped on the machine's front: a clear tube with red blood caps, two blue side ports for the
 * cleaning liquid; `see` 0..1 turns its white casing to glass and shows the fibre bundle; `fill` 0..1 fills the
 * fibres red from the top; `used` tints the liquid around them yellow */
export const Dialyzer: React.FC<{ see?: number; fill?: number; f?: number }> = ({ see = 0, fill = 0, f = 0 }) => {
  const L = MACH.dTop - MACH.dBot;
  const r = MACH.dR;
  const fibres = useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const a = random(`fa${i}`) * TAU, d = Math.sqrt(random(`fd${i}`)) * (r - 0.006);
    return [Math.cos(a) * d, Math.sin(a) * d] as [number, number];
  }), [r]);
  const cy = (MACH.dTop + MACH.dBot) / 2;
  const filled = clamp01(fill) * L;
  return (
    <group position={[MACH.dx, cy, MACH.dz]}>
      {/* clip arm into the machine */}
      <mesh position={[0, 0, -0.05]} material={mat("clip", "#9aa3a9", 0.4, 0.3)}><BevelGeometry args={[0.03, 0.05, 0.07]} /></mesh>
      {/* casing: white plastic that turns to glass */}
      <mesh material={see < 0.05 ? mat("dcase", "#f2f4f3", 0.35) : glass("#eaf6fb", 0.9 - 0.75 * see)} castShadow={see < 0.5}><cylinderGeometry args={[r, r, L - 0.04, 32, 1, see > 0.05]} /></mesh>
      {/* the red blood caps (blood in at the top, out at the bottom) */}
      {[1, -1].map((s) => (
        <group key={s} position={[0, s * (L / 2 - 0.01), 0]}>
          <mesh material={mat("dcap", "#c8303a", 0.4)}><cylinderGeometry args={[r + 0.006, r + 0.006, 0.03, 28]} /></mesh>
          <mesh position={[0, s * 0.03, 0]} material={mat("dnip", "#c8303a", 0.4)}><cylinderGeometry args={[0.008, 0.012, 0.03, 12]} /></mesh>
        </group>
      ))}
      {/* the blue liquid ports on the side */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[r + 0.01, s * (L / 2 - 0.06), 0]} rotation-z={Math.PI / 2} material={mat("dport", "#2f6fc0", 0.4)}><cylinderGeometry args={[0.009, 0.009, 0.03, 12]} /></mesh>
      ))}
      {/* the fibre bundle */}
      {see > 0.05 && fibres.map(([x, z], i) => {
        const h = L - 0.07;
        const red = Math.min(h, filled);
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, red / 2, 0]} material={mat("fib", "#f6f3ea", 0.6)} scale={[1, Math.max(0.001, h - red) / h, 1]}><cylinderGeometry args={[0.0018, 0.0018, h, 6]} /></mesh>
            {red > 0.002 && <mesh position={[0, h / 2 - red / 2, 0]} material={glow("#b0141f", "#ff2a2a", 0.25 + 0.1 * Math.sin(f * 0.2 + i))}><cylinderGeometry args={[0.0021, 0.0021, red, 6]} /></mesh>}
          </group>
        );
      })}
      {see > 0.05 && <mesh material={glass("#bfe3f5", 0.25 * see)}><cylinderGeometry args={[r - 0.002, r - 0.002, L - 0.07, 24]} /></mesh>}
    </group>
  );
};

/** a clear tube along a smooth path with beads of `color` flowing along it (`speed` of the path a frame,
 * negative flows backwards); `fill` 0..1 how much of the path carries beads (from the start) */
export const Line: React.FC<{ pts: V3[]; t: number; color: string; tint?: string; r?: number; n?: number; speed?: number; fill?: number; bead?: number; seed?: string }> = ({
  pts, t, color, tint = "#f0e8e8", r = 0.007, n = 30, speed = 0.01, fill = 1, bead = 1, seed = "ln",
}) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), [pts]);
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 120, r, 10, false), [curve, r]);
  const core = useMemo(() => new THREE.TubeGeometry(curve, 120, r * 0.72, 8, false), [curve, r]);
  const filled = clamp01(fill);
  core.setDrawRange(0, Math.floor(filled * 120) * 8 * 6);
  return (
    <group>
      <mesh geometry={geo} material={glass(tint, 0.3)} />
      {filled > 0.01 && <mesh geometry={core} material={mat("core", color, 0.35)} />}
      {filled > 0.01 && Array.from({ length: n }, (_, i) => {
        const u = (((i / n + random(`${seed}${i}`) * 0.02 + t * speed) % 1) + 1) % 1;
        if (u > filled) return null;
        const p = curve.getPointAt(u);
        return <mesh key={i} position={p} scale={r * 1.05 * bead} material={basic(color === "#6e0d14" ? "#a3121f" : color === "#e3252f" ? "#ff5a63" : color, 1)}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

/** the blood out from the arm to the pump, round it and up to the dialyzer's top */
export const ART_PATH: V3[] = [
  [ARM_SITE[0] - 0.03, ARM_SITE[1] + 0.035, ARM_SITE[2] + 0.02], [0.05, 0.86, 0.5], [-0.35, 0.82, 0.62], [-0.75, 0.84, 0.52],
  [MACH.pump[0] - MACH.pumpR, MACH.pump[1] - 0.01, MACH.pump[2] + 0.012], [MACH.pump[0], MACH.pump[1] + MACH.pumpR - 0.006, MACH.pump[2] + 0.012],
  [MACH.pump[0] + MACH.pumpR, MACH.pump[1] - 0.01, MACH.pump[2] + 0.012], [-0.93, 1.2, 0.47], [MACH.dx, MACH.dTop + 0.04, MACH.dz],
];
/** the cleaned blood back from the dialyzer's bottom to the arm */
export const VEN_PATH: V3[] = [
  [MACH.dx, MACH.dBot - 0.04, MACH.dz], [-0.75, 0.66, 0.55], [-0.35, 0.7, 0.66], [0.05, 0.8, 0.55], [ARM_SITE[0] + 0.04, ARM_SITE[1] + 0.035, ARM_SITE[2] + 0.02],
];
/** the used liquid from the dialyzer's lower port down into the drain */
export const DRAIN_PATH: V3[] = [
  [MACH.dx + MACH.dR + 0.025, MACH.dBot + 0.06, MACH.dz], [-0.7, 0.7, 0.45], [-0.7, 0.35, 0.42], [-0.76, 0.12, 0.38], [-0.76, 0.05, 0.1],
];
/** the fresh liquid from the machine into the dialyzer's upper port */
export const FRESH_PATH: V3[] = [
  [-0.76, 1.1, 0.3], [-0.72, 1.14, 0.43], [MACH.dx + MACH.dR + 0.025, MACH.dTop - 0.06, MACH.dz],
];

/** dark used liquid filling a floor drain grate behind the machine (`k` 0..1 the splash) */
export const Drain: React.FC<{ at: V3; k: number; f: number }> = ({ at, k, f }) => (
  <group position={at}>
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]} material={mat("grate", "#6c7174", 0.4, 0.6)}><circleGeometry args={[0.08, 24]} /></mesh>
    {k > 0.02 && Array.from({ length: 6 }, (_, i) => (
      <mesh key={i} position={[Math.cos(i + f * 0.2) * 0.03 * k, 0.01 + 0.02 * Math.abs(Math.sin(f * 0.3 + i)), Math.sin(i + f * 0.2) * 0.03 * k]} scale={0.006} material={basic("#e2c96a", 0.8)}><sphereGeometry args={[1, 8, 6]} /></mesh>
    ))}
  </group>
);

// ---- the wall: calendar, clock and session board -------------------------------------------------------

/** a wall calendar of one week: `ticks` (0..3, may be fractional) days get a green tick, Monday, Wednesday,
 * Friday in turn */
export const WeekCalendar: React.FC<{ at: V3; ticks: number; w?: number }> = ({ at, ticks, w = 0.62 }) => {
  const n = Math.round(ticks * 4) / 4;
  const tex = useMemo(() => canvasTex(`dl-cal-${n}`, 1024, 560, (g) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1024, 560);
    g.fillStyle = "#c8303a"; g.fillRect(0, 0, 1024, 140);
    g.fillStyle = "#ffffff"; g.font = "bold 84px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("THIS WEEK", 512, 74);
    const days = ["M", "T", "W", "T", "F", "S", "S"];
    days.forEach((d, i) => {
      const x = 20 + i * 140;
      g.strokeStyle = "#c9ced2"; g.lineWidth = 4; g.strokeRect(x, 170, 128, 360);
      g.fillStyle = "#3b4046"; g.font = "bold 76px Poppins, Arial, sans-serif"; g.fillText(d, x + 64, 230);
    });
    [0, 2, 4].forEach((di, j) => {
      const k = clamp01(n - j);
      if (k <= 0) return;
      const x = 20 + di * 140 + 64;
      g.strokeStyle = "#1f9e57"; g.lineWidth = 26; g.lineCap = "round";
      g.beginPath(); g.moveTo(x - 40, 400); g.lineTo(x - 8, 440);
      if (k > 0.5) g.lineTo(x - 8 + (k - 0.5) * 2 * 56, 440 - (k - 0.5) * 2 * 110);
      g.stroke();
    });
  }), [n]);
  const h = w * (560 / 1024);
  return (
    <group position={at}>
      <mesh position={[0, 0, -0.006]} castShadow material={mat("calb", "#d0d4d6", 0.6)}><BevelGeometry args={[w * 1.03, h * 1.04, 0.008]} /></mesh>
      <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.92)} /></mesh>
    </group>
  );
};

/** a round wall clock whose hands turn by `hours` (0..12, the hour hand; the minute hand twelve times faster) */
export const WallClock: React.FC<{ at: V3; hours: number; r?: number; glowK?: number }> = ({ at, hours, r = 0.17, glowK = 0 }) => {
  const face = useMemo(() => canvasTex("dl-clock", 512, 512, (g) => {
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(256, 256, 250, 0, TAU); g.fill();
    g.fillStyle = "#2b3036";
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.save(); g.translate(256 + Math.sin(a) * 210, 256 - Math.cos(a) * 210); g.rotate(a); g.fillRect(-7, -26, 14, 52); g.restore(); }
  }), []);
  const ha = -(hours / 12) * TAU, ma = -hours * TAU;
  // the session's sweep painted green on the face from the start to the hour hand
  const sweep = clamp01(hours / 12) * TAU;
  return (
    <group position={at}>
      <mesh position={[0, 0, -0.012]} rotation-x={Math.PI / 2} castShadow material={mat("clockrim", "#3b4046", 0.4, 0.3)}><cylinderGeometry args={[r * 1.08, r * 1.08, 0.025, 40]} /></mesh>
      <mesh><circleGeometry args={[r, 48]} /><meshBasicMaterial map={face} toneMapped={false} color={new THREE.Color().setScalar(0.94)} /></mesh>
      {sweep > 0.01 && <mesh position={[0, 0, 0.002]} rotation-z={Math.PI / 2 - sweep} material={basic("#3fd08a", 0.35 + 0.3 * glowK)}><circleGeometry args={[r * 0.86, 48, 0, sweep]} /></mesh>}
      <mesh position={[0, 0, 0.006]} rotation-z={ha}><mesh position={[0, r * 0.28, 0]} material={basic("#22262b")}><planeGeometry args={[r * 0.07, r * 0.56]} /></mesh></mesh>
      <mesh position={[0, 0, 0.008]} rotation-z={ma}><mesh position={[0, r * 0.38, 0]} material={basic("#22262b")}><planeGeometry args={[r * 0.045, r * 0.78]} /></mesh></mesh>
      <mesh position={[0, 0, 0.01]} material={basic("#c8303a")}><circleGeometry args={[r * 0.06, 16]} /></mesh>
    </group>
  );
};

/** a small wall board: a coloured header (`label`) over a big figure line (`text`, from props); `k` lights it */
export const WallBoard: React.FC<{ at: V3; label: string; text: string; k: number; w?: number; color?: string }> = ({ at, label, text, k, w = 0.6, color = "#1d6f9c" }) => {
  const tex = useMemo(() => canvasTex(`dl-board-${label}-${text}-${color}`, 1024, 560, (g) => {
    g.fillStyle = "#f8f9f7"; g.fillRect(0, 0, 1024, 560);
    g.fillStyle = color; g.fillRect(0, 0, 1024, 170);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    let lf = 84;
    g.font = `bold ${lf}px Poppins, Arial, sans-serif`;
    while (lf > 40 && g.measureText(label).width > 960) { lf -= 4; g.font = `bold ${lf}px Poppins, Arial, sans-serif`; }
    g.fillText(label, 512, 88);
    g.fillStyle = "#1b2228";
    g.font = "bold 250px Poppins, Arial, sans-serif";
    const tw = g.measureText(text).width;
    const fs = Math.min(250, Math.floor((250 * 940) / Math.max(1, tw)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(text, 512, 370);
  }), [label, text, color]);
  const h = w * (560 / 1024);
  return (
    <group position={at}>
      <mesh position={[0, 0, -0.008]} castShadow material={mat("wbb", "#2a2d31", 0.5)}><BevelGeometry args={[w * 1.04, h * 1.06, 0.012]} /></mesh>
      <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.3 + 0.7 * clamp01(k))} /></mesh>
    </group>
  );
};

// ---- the magnified inside of the dialyzer ----------------------------------------------------------------

/** the macro set's fibres: the hero at the origin along x (sliced open toward +z by `open`), others around it */
export const FIBRE_R = 0.9;
const OTHERS: [number, number][] = [[2.2, -1.2], [-2.1, -1.0], [0.1, -2.6], [2.4, -3.8], [-2.5, -3.6], [4.4, -2.2], [-4.3, -2.0], [0.0, 2.3], [-2.4, 2.2], [2.3, 2.4]];

/** pale tinted background and the fibres; `open` 0..1 slices the hero fibre open lengthwise (its near half
 * lifts and fades); `wall` how see-through the hero's back wall is; `liquid` 0..1 floods the space round the
 * fibres with the pale-blue cleaning liquid */
export const FibreBundle: React.FC<{ open: number; liquid?: number; f: number; pores?: number }> = ({ open, liquid = 0, f, pores = 0 }) => {
  const wallMat = glass("#f3d29a", 0.55);
  const near = 1 - clamp01(open);
  return (
    <group>
      <mesh material={new THREE.MeshBasicMaterial({ color: new THREE.Color("#dceff5").lerp(new THREE.Color("#6fb9de"), clamp01(liquid)), side: THREE.BackSide, toneMapped: false })}><sphereGeometry args={[60, 32, 16]} /></mesh>
      {/* the hero: the back half always, the near half while closed */}
      <group rotation-z={-Math.PI / 2}>
        <mesh material={glass("#fff0d0", 0.3)}><cylinderGeometry args={[FIBRE_R, FIBRE_R, 40, 48, 1, true, Math.PI / 2, Math.PI]} /></mesh>
        
        {[-1, 1].map((s) => <mesh key={s} position={[s * (FIBRE_R - 0.04), 0, 0.001]} material={mat("fcut", "#c9473a", 0.6)}><BevelGeometry args={[0.08, 40, 0.01]} /></mesh>)}
        {near > 0.02 && (
          <group position={[0, 0, (1 - near) * 1.6]}>
            <mesh material={near > 0.98 ? wallMat : glass("#f1e2c2", 0.9 * near)}><cylinderGeometry args={[FIBRE_R, FIBRE_R, 40, 48, 1, true, -Math.PI / 2, Math.PI]} /></mesh>
          </group>
        )}
      </group>
      {pores > 0.02 && <Pores k={pores} />}
      {OTHERS.map(([y, z], i) => (
        <group key={i} position={[0, y, z]} rotation-z={-Math.PI / 2}>
          <mesh material={glass("#fff4dc", 0.2)}><cylinderGeometry args={[FIBRE_R, FIBRE_R, 44, 32, 1, true]} /></mesh>
        </group>
      ))}
      <Cells f={f} tubes={OTHERS} n={22} />
      {liquid > 0.02 && <Liquid k={liquid} f={f} />}
    </group>
  );
};

/** tiny pores over the hero fibre's back wall, inside face (instanced), grown by `k` */
const Pores: React.FC<{ k: number }> = ({ k }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const N = 520;
  const s = q(k, 10);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const x = -12 + random(`px${i}`) * 24;
      const th = Math.PI * (0.08 + 0.84 * random(`pt${i}`)); // over the back half
      const rr = FIBRE_R - 0.085;
      const y = Math.cos(th) * rr, z = -Math.sin(th) * rr;
      o.position.set(x, y, z);
      o.lookAt(x, 0, 0);
      o.scale.setScalar(0.085 * s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [s]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]} material={basic("#3a1f1a", 1)} frustumCulled={false}>
      <circleGeometry args={[1, 10]} />
    </instancedMesh>
  );
};

/** pale-blue liquid round the fibres: drifting bright specks that run toward -x */
const Liquid: React.FC<{ k: number; f: number }> = ({ k, f }) => (
  <group>
    {Array.from({ length: 240 }, (_, i) => {
      const y = -3.4 + random(`ly${i}`) * 6.8, z = -4.2 + random(`lz${i}`) * 5.2;
      const clear = [[0, 0] as [number, number], ...OTHERS].every(([cy, cz]) => Math.hypot(y - cy, z - cz) > FIBRE_R + 0.12);
      if (!clear) return null;
      const x = 12 - ((random(`lx${i}`) * 24 + f * 0.09) % 24);
      return <mesh key={i} position={[x, y, z]} scale={[0.34, 0.13, 0.13]} material={basic(i % 3 ? "#1f7fd0" : "#49b4ec", 0.95 * k)}><sphereGeometry args={[1, 10, 6]} /></mesh>;
    })}
  </group>
);

/** red blood cells streaming toward +x inside the hero fibre (on its back half, so they show when it is open) */
export const Cells: React.FC<{ f: number; k?: number; n?: number; speed?: number; tubes?: [number, number][] }> = ({ f, k = 1, n = 70, speed = 0.08, tubes }) => {
  if (k <= 0.02) return null;
  const m = glow("#d01822", "#ff1020", 0.45);
  const N = tubes ? n * tubes.length : n;
  return (
    <group>
      {Array.from({ length: N }, (_, i) => {
        const x = -12 + ((random(`cx${i}`) * 24 + f * speed) % 24);
        if (x > -12 + 24 * k) return null;
        const full = !!tubes;
        const a = full ? random(`ca${i}`) * TAU : Math.PI * (0.15 + 0.7 * random(`ca${i}`));
        const d = 0.15 + 0.48 * random(`cd${i}`);
        const c = tubes ? tubes[i % tubes.length]! : [0, 0];
        const y = c[0]! + Math.cos(a) * d, z = c[1]! + (full ? Math.sin(a) * d : -Math.sin(a) * d * 0.9);
        return (
          <group key={i} position={[x, y, z]} rotation={[random(`r1${i}`) * 3 + f * 0.03, random(`r2${i}`) * 3, 0]}>
            <mesh material={m} castShadow><torusGeometry args={[0.17, 0.1, 10, 20]} /></mesh>
            <mesh material={m} scale={[1, 1, 0.35]}><sphereGeometry args={[0.16, 14, 10]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** yellow waste specks: carried with the blood toward +x; from `cross` (0..1 over time) each one drifts to the
 * wall, slips out through it (up or down) and is carried off toward -x by the liquid */
export const Waste: React.FC<{ f: number; cross: number; n?: number; k?: number }> = ({ f, cross, n = 26, k = 1 }) => {
  if (k <= 0.02) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const start = random(`wst${i}`) * 0.6;
        const c = clamp01((cross - start) / 0.4);
        const x0 = -9 + ((random(`wx${i}`) * 18 + f * 0.05) % 18);
        const r = 0.3 + c * 1.3;
        const a = side * (Math.PI / 2 - 0.25 + random(`wa${i}`) * 0.3);
        const x = x0 - Math.max(0, c - 0.6) * 6;
        return <mesh key={i} position={[x, Math.sin(a) * r, -Math.cos(a) * r * 0.5 - 0.15]} scale={0.2} material={glow("#e8c22a", "#ffd23a", 0.8 * k)}><sphereGeometry args={[1, 12, 10]} /></mesh>;
      })}
    </group>
  );
};

/** a flow arrow along x: a shaft and a head, growing on `k`, pointing +x (dir 1) or -x (dir -1), with a bright
 * band running along it */
export const FlowArrow: React.FC<{ at: V3; len: number; dir: 1 | -1; k: number; color: string; f: number; r?: number }> = ({ at, len, dir, k, color, f, r = 0.12 }) => {
  if (k <= 0.02) return null;
  const L = len * clamp01(k);
  const band = ((f * 0.04) % 1) * L;
  return (
    <group position={at} rotation-z={dir > 0 ? -Math.PI / 2 : Math.PI / 2}>
      <mesh position={[0, L / 2, 0]} material={glow(color, color, 0.5)}><cylinderGeometry args={[r, r, L, 16]} /></mesh>
      <mesh position={[0, L + r * 1.8, 0]} material={glow(color, color, 0.5)}><coneGeometry args={[r * 2.4, r * 3.6, 20]} /></mesh>
      <mesh position={[0, band, 0]} material={basic("#ffffff", 0.7)}><cylinderGeometry args={[r * 1.08, r * 1.08, 0.12, 16]} /></mesh>
    </group>
  );
};

export default {};
