// A stolen phone and the IMEI block list (first made for v-20261212-71, how a stolen phone is found by its IMEI even
// after the thief throws the SIM away): a wet market lane at night (cobbles, shop shutters, a street lamp, an open
// drain with water that splashes and rings); a smartphone whose back turns to glass (`see`) to show its board,
// battery, camera, the SIM slot and the main chip, a SIM tray that slides out (`tray`) carrying a SIM card, a line
// of glowing digits that rises off the chip (`digits`), and a screen drawn from code (home, signal lost, alert);
// loose SIM cards; a floating digit line; a police station desk in the morning (complaint form, rubber stamp that
// slams, an empty phone box, a computer whose screen takes a texture); a server room (racks with blinking lights,
// a big screen with the block list scrolling and one red locked row); a rooftop mobile tower over a night city
// (lattice mast, panel antennas, a red light, signal rings) with beads that travel from windows to it and pass
// green or bounce back red; the thief's rented room (bare bulb, mattress, table, a SIM packet that tears open, a
// window on the night with the tower far off); a police property room (counter with trays that fill with phones,
// a register board whose label and figure are props). Units: metres, y up, the camera side +z. Pure functions of
// their props; the digits drawn are seeded, never a typed figure.
import { Billboard, RoundedBox } from "@react-three/drei";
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

/** night lane: a cool moon from behind-left; the street lamp does the work */
export const LANE_SUN: V3 = [-7, 10, -8];
export const LANE_FOG = { near: 8, far: 34 };
export const LANE_FOG_COLOR = "#1c2738";
/** a cool morning inside the police station */
export const DESK_SUN: V3 = [8, 9, 6];
export const DESK_FOG = { near: 12, far: 40 };
export const DESK_FOG_COLOR = "#cfd8d4";

// ---- materials and textures ------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.5, metal = 0.05, see = 0, emissive?: string, glow = 0): THREE.Material {
  const s = q(see), g = q(glow, 8);
  const k = `im${key}|${color}|${s}|${rough}|${metal}|${emissive ?? ""}|${g}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = g * 2.5; }
  if (s > 0) { m.transparent = true; m.opacity = 1 - 0.88 * s; m.depthWrite = s < 0.5; }
  matCache.set(k, m);
  return m;
}
function basic(color: string, opacity = 1, additive = false): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `imb${color}|${o}|${additive}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1 || additive, opacity: o, depthWrite: o >= 1 && !additive,
    side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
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
  if (texCache.size > 500) texCache.clear();
  texCache.set(key, t);
  return t;
}
function fitFont(g: CanvasRenderingContext2D, text: string, max: number, size: number, min = 24): void {
  let s = size;
  g.font = `bold ${s}px Poppins, Arial, sans-serif`;
  while (s > min && g.measureText(text).width > max) { s -= 4; g.font = `bold ${s}px Poppins, Arial, sans-serif`; }
}
function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/** a seeded string of digits (an illustrative handset number, never a real one) */
export function seededDigits(seed: string, n = 15): string {
  let s = "";
  for (let i = 0; i < n; i++) s += String(Math.floor(random(`${seed}-${i}`) * 10) % 10);
  return s;
}

/** a glowing line of digits on a transparent canvas */
export function digitTex(seed: string, color = "#7ff3ff", n = 15): THREE.CanvasTexture {
  return canvasTex(`im-dig-${seed}-${color}-${n}`, 1024, 128, (g) => {
    g.clearRect(0, 0, 1024, 128);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 92px 'Courier New', monospace";
    g.shadowColor = color; g.shadowBlur = 26;
    g.fillStyle = color;
    g.fillText(seededDigits(seed, n), 512, 68);
    g.shadowBlur = 0; g.fillStyle = "#ffffff";
    g.fillText(seededDigits(seed, n), 512, 68);
  });
}

// ---- the night lane ----------------------------------------------------------------------------------------

/** the lane's layout (metres): the lane runs along x, the drain in front of the camera side */
export const LANE = {
  drainZ: 0.75,
  drainW: 0.32,
  lamp: [-1.2, 0, -0.9] as V3,
  hand: [0.05, 1.12, 0.25] as V3,
  splash: [0.55, -0.08, 0.75] as V3,
};

/** a wet cobbled lane at night with shop shutters, a street lamp and an open drain along z = LANE.drainZ;
 * `ripple` frames since the splash (negative: none) drives rings on the drain water; `t` animates the water */
export const NightLane: React.FC<{ t?: number; ripple?: number; at?: V3 }> = ({ t = 0, ripple = -1, at = LANE.splash }) => {
  const cob = useMemo(() => canvasTex("im-cobble", 512, 512, (g) => {
    g.fillStyle = "#2a2d31"; g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) {
      const x = c * 58 + (r % 2) * 29 + random(`cb${r}-${c}`) * 6, y = r * 44;
      const v = 52 + Math.floor(random(`cv${r}-${c}`) * 30);
      g.fillStyle = `rgb(${v},${v + 3},${v + 8})`; roundRect(g, x + 3, y + 3, 52, 38, 10); g.fill();
      g.fillStyle = "rgba(255,220,160,0.10)"; roundRect(g, x + 10, y + 8, 20, 8, 4); g.fill();
    }
  }, [6, 4]), []);
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ map: cob, roughness: 0.22, metalness: 0.15, color: "#bfc6cf" }), [cob]);
  const shut = useMemo(() => canvasTex("im-shutter", 256, 512, (g) => {
    g.fillStyle = "#6b7a7f"; g.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 512; y += 16) { g.fillStyle = "#56646a"; g.fillRect(0, y, 256, 5); g.fillStyle = "#8494997a"; g.fillRect(0, y + 6, 256, 3); }
    g.fillStyle = "rgba(60,40,20,0.35)"; g.fillRect(0, 430, 256, 82);
  }), []);
  const shutMat = useMemo(() => new THREE.MeshStandardMaterial({ map: shut, roughness: 0.6, metalness: 0.4 }), [shut]);
  const wall = mat("lwall", "#8a6f5a", 0.9);
  const glow = glowTexture();
  const w = Math.sin(t * 0.07) * 0.004;
  const rings = ripple >= 0 ? [0, 9, 18].map((d) => ripple - d).filter((r) => r >= 0 && r < 50) : [];
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -1]} receiveShadow material={floorMat}><planeGeometry args={[16, 5]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 2.6]} receiveShadow material={floorMat}><planeGeometry args={[16, 3]} /></mesh>
      {/* the drain: stone kerbs and dark water */}
      {[-1, 1].map((sd) => <mesh key={sd} position={[0, -0.02, LANE.drainZ + sd * (LANE.drainW / 2 + 0.04)]} castShadow receiveShadow material={mat("kerb", "#5d6166", 0.7)}><BevelGeometry args={[16, 0.1, 0.08]} /></mesh>)}
      <mesh position={[0, -0.2, LANE.drainZ]} material={mat("drainwall", "#2d3135", 0.9)}><boxGeometry args={[16, 0.3, LANE.drainW + 0.02]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.09 + w, LANE.drainZ]} material={mat("water", "#3d5d70", 0.05, 0.4)}><planeGeometry args={[16, LANE.drainW]} /></mesh>
      {rings.map((r, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[at[0], at[1] + 0.005, at[2]]} material={basic("#cfe6ff", 0.6 * (1 - r / 50), true)}>
          <ringGeometry args={[0.01 + r * 0.004, 0.016 + r * 0.004, 40]} />
        </mesh>
      ))}
      {/* the shop fronts: brick walls with shutters and a sign band */}
      <mesh position={[0, 1.8, -2.2]} receiveShadow material={wall}><BevelGeometry args={[16, 3.6, 0.3]} /></mesh>
      {[-3.4, -1.6, 0.2, 2.0, 3.8].map((x, i) => (
        <group key={x} position={[x, 0, -2.04]}>
          <mesh position={[0, 1.05 + (i === 2 ? 0.5 : 0), 0]} castShadow material={shutMat}><BevelGeometry args={[1.5, 2.1 - (i === 2 ? 1 : 0), 0.06]} /></mesh>
          <mesh position={[0, 2.35, 0.03]} material={mat(`band${i % 3}`, ["#b5432f", "#2e6a8f", "#c98a1f"][i % 3]!, 0.6)}><BevelGeometry args={[1.5, 0.32, 0.05]} /></mesh>
          {i === 2 && <mesh position={[0, 0.25, -0.05]} material={basic("#e8b25f", 0.9)}><planeGeometry args={[1.4, 0.45]} /></mesh>}
        </group>
      ))}
      {i2(-0.2, 3.2)}
      {/* the street lamp */}
      <group position={LANE.lamp}>
        <mesh position={[0, 1.6, 0]} castShadow material={mat("pole", "#3a3f44", 0.5, 0.6)}><cylinderGeometry args={[0.04, 0.06, 3.2, 12]} /></mesh>
        <mesh position={[0.35, 3.15, 0]} rotation-z={Math.PI / 2} material={mat("pole", "#3a3f44", 0.5, 0.6)}><cylinderGeometry args={[0.025, 0.025, 0.7, 8]} /></mesh>
        <mesh position={[0.7, 3.08, 0]} material={mat("lamphead", "#2b2f33", 0.4, 0.5)}><cylinderGeometry args={[0.08, 0.2, 0.12, 20]} /></mesh>
        <mesh position={[0.7, 3.02, 0]} material={basic("#ffd69a")}><circleGeometry args={[0.15, 20]} /></mesh>
        <pointLight position={[0.7, 2.9, 0.1]} intensity={14} distance={9} decay={1.4} color="#ffcf8a" castShadow />
        <sprite position={[0.7, 2.98, 0.05]} scale={[1.2, 1.2, 1]}><spriteMaterial map={glow} color="#ffcf8a" transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
      </group>
      <pointLight position={[2.5, 1.2, 1.5]} intensity={1.6} distance={7} decay={1.5} color="#9fb8ff" />
    </group>
  );
};
/** puddle highlights on the cobbles (lamp reflections) */
function i2(x: number, z: number): React.ReactNode {
  return [0, 1, 2].map((i) => (
    <mesh key={i} rotation-x={-Math.PI / 2} position={[x + i * 0.9 - 0.9, 0.003, z - 2.2 + i * 0.4]} material={basic("#ffd9a3", 0.18)}>
      <circleGeometry args={[0.22 + i * 0.05, 24]} />
    </mesh>
  ));
}

// ---- the phone ------------------------------------------------------------------------------------------

/** phone size (metres) */
export const PH = { w: 0.075, h: 0.16, d: 0.009 };
/** where the main chip and the SIM slot sit on the board, in phone-local coordinates (front +z) */
export const CHIP: V3 = [-0.008, 0.035, -0.001];
export const SLOT: V3 = [PH.w / 2 - 0.012, 0.045, -0.0015];

export type ScreenMode = "home" | "nosignal" | "alert" | "lock";
/** the phone's screen: a home screen with signal bars; "nosignal" crosses the bars red; "alert" slides a red alert
 * card in by `k`; "lock" is a lock screen with a padlock */
export function screenTex(mode: ScreenMode, k = 1, title = "ALERT", body = "BLOCKED PHONE IN USE"): THREE.CanvasTexture {
  k = q(k, 8);   // draw exactly what the cache key names (a parallel render reuses it)
  return canvasTex(`im-scr-${mode}-${q(k, 8)}-${title}-${body}`, 360, 720, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 720); grd.addColorStop(0, "#26315a"); grd.addColorStop(1, "#5a3d6e");
    g.fillStyle = grd; g.fillRect(0, 0, 360, 720);
    // signal bars
    const off = mode === "nosignal" ? clamp01(k) : 0;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = off > 0.5 ? "#7d8592" : "#ffffff";
      g.fillRect(268 + i * 18, 52 - i * 9, 12, 14 + i * 9);
    }
    if (off > 0.3) {
      g.strokeStyle = "#ff3b3b"; g.lineWidth = 9; g.beginPath(); g.moveTo(262, 18); g.lineTo(340, 70); g.moveTo(340, 18); g.lineTo(262, 70); g.stroke();
    }
    if (mode === "lock") {
      g.fillStyle = "#ffffff"; g.fillRect(150, 300, 60, 48); g.strokeStyle = "#ffffff"; g.lineWidth = 10;
      g.beginPath(); g.arc(180, 300, 22, Math.PI, 0); g.stroke();
      return;
    }
    for (let i = 0; i < 12; i++) { g.fillStyle = ["#e9c24a", "#4fa39e", "#d4574e", "#6c8fd8"][i % 4]!; roundRect(g, 40 + (i % 4) * 75, 400 + Math.floor(i / 4) * 90, 56, 56, 14); g.fill(); }
    if (mode === "nosignal" && off > 0.5) {
      g.fillStyle = "rgba(20,20,24,0.85)"; roundRect(g, 30, 200, 300, 120, 18); g.fill();
      g.fillStyle = "#ff6b6b"; fitFont(g, "NO SERVICE", 260, 48); g.textAlign = "center"; g.fillText("NO SERVICE", 180, 275);
    }
    if (mode === "alert" && k > 0.02) {
      const y = -280 + 330 * clamp01(k);
      g.fillStyle = "rgba(250,250,250,0.97)"; roundRect(g, 18, y + 40, 324, 260, 20); g.fill();
      g.fillStyle = "#c8303a"; roundRect(g, 18, y + 40, 324, 74, 20); g.fill(); g.fillRect(18, y + 90, 324, 24);
      g.fillStyle = "#ffffff"; g.textAlign = "center"; fitFont(g, title, 290, 46); g.fillText(title, 180, y + 94);
      g.fillStyle = "#1b2228"; fitFont(g, body, 290, 36); g.fillText(body, 180, y + 180);
      // a map pin
      g.fillStyle = "#e0393e"; g.beginPath(); g.arc(180, y + 236, 20, Math.PI, 0); g.lineTo(180, y + 278); g.closePath(); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(180, y + 236, 8, 0, TAU); g.fill();
    }
  });
}

/** a SIM card (nano size, a little enlarged so it reads): `color` its plastic, gold contacts on the front */
export const SimCard: React.FC<{ at?: V3; rot?: V3; color?: string; s?: number }> = ({ at = [0, 0, 0], rot = [0, 0, 0], color = "#e8e4dc", s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh castShadow material={mat(`sim${color}`, color, 0.4)}><BevelGeometry args={[0.0123, 0.0088, 0.0008]} /></mesh>
    <mesh position={[0.001, 0, 0.00045]} material={mat("gold", "#d9b44a", 0.25, 0.9)}><planeGeometry args={[0.0075, 0.0058]} /></mesh>
    {[-0.0012, 0.0012].map((y) => <mesh key={y} position={[0.001, y, 0.00048]} material={basic("#8a6a1e")}><planeGeometry args={[0.0075, 0.0003]} /></mesh>)}
  </group>
);

/** a smartphone at `at` (its centre), screen toward +z before `rot`; `s` scales it up for close-ups.
 * `see` 0..1 turns the back and body to glass to show the board, `glowChip` lights the main chip,
 * `digits` 0..1 raises the glowing digit line off the chip (seeded by `seed`), `tray` 0..1 slides the SIM tray out
 * of the right edge, `sim` the colour of the SIM in the tray (null: empty), `slotGlow` lights the slot in that colour,
 * `mode`/`modeK` the screen, `screen` 0..1 its brightness */
export const Phone: React.FC<{
  at?: V3; rot?: V3; s?: number; see?: number; glowChip?: number; digits?: number; tray?: number; sim?: string | null; slotGlow?: number;
  mode?: ScreenMode; modeK?: number; screen?: number; seed?: string; dpulse?: number;
}> = ({ at = [0, 0, 0], rot = [0, 0, 0], s = 1, see = 0, glowChip = 0, digits = 0, tray = 0, sim = null, slotGlow = 0, mode = "home", modeK = 1, screen = 1, seed = "imei", dpulse = 0 }) => {
  const tex = useMemo(() => screenTex(mode, modeK), [mode, modeK]);
  const dtex = useMemo(() => digitTex(seed), [seed]);
  const body = mat("pbody", "#1b1e24", 0.35, 0.5, see);
  const frame = mat("pframe", "#8d949c", 0.3, 0.85, see * 0.7);
  const insides = see > 0.05;
  const tx = tray * 0.03;
  const slotCol = sim ?? "#7ff3ff";
  return (
    <group position={at} rotation={rot} scale={s}>
      <RoundedBox args={[PH.w, PH.h, PH.d]} radius={0.0045} smoothness={4} castShadow material={body} />
      <mesh material={frame}><BevelGeometry args={[PH.w + 0.0006, PH.h - 0.012, PH.d * 0.6]} /></mesh>
      {/* the screen */}
      <mesh position={[0, 0, PH.d / 2 + 0.0002]}>
        <planeGeometry args={[PH.w - 0.005, PH.h - 0.006]} />
        <meshBasicMaterial map={tex} toneMapped={false} transparent opacity={1 - 0.75 * clamp01(see)} color={new THREE.Color().setScalar(0.15 + 0.85 * clamp01(screen))} />
      </mesh>
      {/* the back camera bump */}
      <mesh position={[-0.02, 0.058, -PH.d / 2 - 0.001]} material={mat("bump", "#2a2e35", 0.3, 0.5, see * 0.5)}><BevelGeometry args={[0.026, 0.03, 0.003]} /></mesh>
      {insides && (
        <group>
          {/* the board, the battery, the camera, the chip */}
          <mesh position={[0, 0.042, -0.0015]} material={mat("pcb", "#1f6b4a", 0.5, 0.2)}><BevelGeometry args={[PH.w - 0.01, 0.06, 0.0012]} /></mesh>
          <mesh position={[0, -0.03, -0.0015]} material={mat("batt", "#56606b", 0.5, 0.4)}><BevelGeometry args={[PH.w - 0.012, 0.075, 0.003]} /></mesh>
          <mesh position={[-0.02, 0.058, -0.003]} material={mat("lens", "#0d1014", 0.1, 0.6)}><cylinderGeometry args={[0.006, 0.006, 0.003, 20]} /></mesh>
          <mesh position={CHIP} material={mat("chip", "#1c1f24", 0.35, 0.5, 0, "#2fe0ff", glowChip)}><BevelGeometry args={[0.016, 0.016, 0.0025]} /></mesh>
          <mesh position={[CHIP[0], CHIP[1], CHIP[2] - 0.0006]} material={mat("chipedge", "#c9a84a", 0.3, 0.8)}><BevelGeometry args={[0.0185, 0.0185, 0.0012]} /></mesh>
          {[[0.014, 0.05], [0.012, 0.028], [-0.022, 0.03]].map(([x, y], i) => <mesh key={i} position={[x!, y!, -0.001]} material={mat("smd", "#2b2f35", 0.4, 0.4)}><BevelGeometry args={[0.006, 0.004, 0.0015]} /></mesh>)}
          {/* the SIM slot */}
          <mesh position={SLOT} material={mat("slot", "#b8bec4", 0.3, 0.85, 0, slotCol, slotGlow)}><BevelGeometry args={[0.018, 0.013, 0.0022]} /></mesh>
        </group>
      )}
      {/* the SIM tray: slides out of the right edge */}
      <group position={[PH.w / 2 - 0.009 + tx, SLOT[1], -0.0012]}>
        <mesh material={mat("tray", "#9aa2aa", 0.3, 0.85)}><BevelGeometry args={[0.02, 0.0115, 0.0012]} /></mesh>
        <mesh position={[0.0102, 0, 0]} material={mat("traylip", "#8d949c", 0.3, 0.85)}><BevelGeometry args={[0.0012, 0.0118, PH.d * 0.55]} /></mesh>
        {sim && <SimCard at={[-0.0005, 0, 0.0009]} color={sim} />}
      </group>
      {/* the digit line, rising off the chip */}
      {digits > 0.01 && (
        <group position={[CHIP[0] + 0.008, CHIP[1] + 0.006 + 0.03 * digits, PH.d / 2 + 0.004 + 0.012 * digits]}>
          <mesh scale={1 + 0.15 * dpulse}>
            <planeGeometry args={[0.075, 0.0094]} />
            <meshBasicMaterial map={dtex} transparent opacity={clamp01(digits * 1.4)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** a floating digit line at `at`, `w` wide, facing the camera; `k` its opacity, `color` its glow */
export const DigitLine: React.FC<{ at: V3; w: number; k?: number; seed?: string; color?: string; face?: boolean }> = ({ at, w, k = 1, seed = "imei", color = "#7ff3ff", face = true }) => {
  const tex = useMemo(() => digitTex(seed, color), [seed, color]);
  if (k <= 0.01) return null;
  const plane = (
    <mesh>
      <planeGeometry args={[w, w / 8]} />
      <meshBasicMaterial map={tex} transparent opacity={clamp01(k)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
  return face ? <Billboard position={at}>{plane}</Billboard> : <group position={at}>{plane}</group>;
};

/** a soft glowing bead (a phone's signal) at `at`, `r` its size */
export const Bead: React.FC<{ at: V3; r?: number; color?: string; k?: number }> = ({ at, r = 0.12, color = "#7ff3ff", k = 1 }) => {
  const glow = glowTexture();
  if (k <= 0.01) return null;
  return (
    <group position={at}>
      <mesh material={basic(color, clamp01(k))}><sphereGeometry args={[r * 0.3, 16, 12]} /></mesh>
      <sprite scale={[r * 2.4, r * 2.4, 1]}><spriteMaterial map={glow} color={color} transparent opacity={0.85 * clamp01(k)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
    </group>
  );
};

// ---- the police station desk -----------------------------------------------------------------------------

export const DESK = {
  top: 0.76,
  form: [0.1, 0.765, 0.15] as V3,
  stamp: [0.42, 0.765, 0.12] as V3,
  box: [-0.42, 0.765, 0.1] as V3,
  screen: [0.05, 1.08, -0.28] as V3,
};

/** a sheet of paper texture: a complaint form with ruled lines, a header and a stamp mark (`stamped` 0..1) */
function formTex(stamped: number): THREE.CanvasTexture {
  stamped = q(stamped, 4);   // draw exactly what the cache key names (a parallel render reuses it)
  return canvasTex(`im-form-${q(stamped, 4)}`, 512, 700, (g) => {
    g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, 512, 700);
    g.fillStyle = "#24324a"; g.textAlign = "center"; fitFont(g, "COMPLAINT", 400, 54); g.fillText("COMPLAINT", 256, 80);
    g.fillStyle = "#6b7280"; fitFont(g, "LOST / STOLEN MOBILE", 420, 32); g.fillText("LOST / STOLEN MOBILE", 256, 130);
    g.strokeStyle = "#b8bcc4"; g.lineWidth = 3;
    for (let y = 190; y < 640; y += 52) { g.beginPath(); g.moveTo(50, y); g.lineTo(462, y); g.stroke(); }
    g.fillStyle = "#2f3b52"; g.font = "28px 'Courier New', monospace"; g.textAlign = "left";
    g.fillText(seededDigits("imei"), 60, 290);
    if (stamped > 0.2) {
      g.save(); g.translate(330, 520); g.rotate(-0.25); g.globalAlpha = Math.min(1, stamped);
      g.strokeStyle = "#c62f3a"; g.lineWidth = 8; roundRect(g, -130, -50, 260, 100, 12); g.stroke();
      g.fillStyle = "#c62f3a"; g.textAlign = "center"; fitFont(g, "RECEIVED", 220, 52); g.fillText("RECEIVED", 0, 18);
      g.restore();
    }
  });
}

/** a monitor screen with the block-list form: `k` 0..1 how far the digit line has typed in */
function deskScreenTex(k: number, alert = 0): THREE.CanvasTexture {
  k = q(k, 10);   // draw exactly what the cache key names (a parallel render reuses it)
  alert = q(alert, 8);   // draw exactly what the cache key names (a parallel render reuses it)
  return canvasTex(`im-dscr-${q(k, 10)}-${q(alert, 8)}`, 640, 400, (g) => {
    g.fillStyle = "#eef2f6"; g.fillRect(0, 0, 640, 400);
    g.fillStyle = "#1f4e8c"; g.fillRect(0, 0, 640, 60);
    g.fillStyle = "#ffffff"; g.textAlign = "left"; fitFont(g, "BLOCK LOST / STOLEN MOBILE", 600, 30); g.fillText("BLOCK LOST / STOLEN MOBILE", 20, 42);
    g.fillStyle = "#5a6472"; g.font = "bold 24px Arial, sans-serif"; g.fillText("IMEI", 30, 130);
    g.strokeStyle = "#9aa6b4"; g.lineWidth = 3; g.strokeRect(30, 145, 580, 60);
    const d = seededDigits("imei"); const n = Math.round(d.length * clamp01(k));
    g.fillStyle = "#0e1a2b"; g.font = "bold 40px 'Courier New', monospace"; g.fillText(d.slice(0, n), 44, 190);
    g.fillStyle = k >= 1 ? "#c62f3a" : "#9aa6b4"; roundRect(g, 420, 250, 190, 64, 12); g.fill();
    g.fillStyle = "#ffffff"; g.textAlign = "center"; fitFont(g, "BLOCK", 160, 32); g.fillText("BLOCK", 515, 293);
    if (alert > 0.02) {
      const y = 400 - 330 * clamp01(alert);
      g.fillStyle = "rgba(255,255,255,0.98)"; roundRect(g, 40, y, 560, 300, 18); g.fill();
      g.fillStyle = "#c8303a"; roundRect(g, 40, y, 560, 70, 18); g.fill(); g.fillRect(40, y + 50, 560, 20);
      g.fillStyle = "#ffffff"; fitFont(g, "ALERT: BLOCKED PHONE IN USE", 520, 32); g.fillText("ALERT: BLOCKED PHONE IN USE", 320, y + 46);
      // a little map with a pin
      g.fillStyle = "#d8e8d2"; g.fillRect(70, y + 95, 500, 180);
      g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.beginPath(); g.moveTo(70, y + 200); g.lineTo(570, y + 160); g.moveTo(300, y + 95); g.lineTo(340, y + 275); g.stroke();
      g.fillStyle = "#e0393e"; g.beginPath(); g.arc(330, y + 165, 22, Math.PI, 0); g.lineTo(330, y + 210); g.closePath(); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(330, y + 165, 9, 0, TAU); g.fill();
    }
  });
}

/** the duty desk of a police station in the morning, at the origin (desk top at DESK.top): pale green walls, a
 * window, a notice board, a wooden desk with a complaint form (`stamped`), a rubber stamp that slams down on
 * `stamp` (0 up, 1 down, back up after), an empty phone box, and a computer whose screen types the IMEI on `typed`
 * and slides an alert in on `alert` */
export const PoliceDesk: React.FC<{ stamp?: number; stamped?: number; typed?: number; alert?: number; t?: number }> = ({ stamp = 0, stamped = 0, typed = 0, alert = 0, t = 0 }) => {
  const ftex = useMemo(() => formTex(stamped), [stamped]);
  const stex = useMemo(() => deskScreenTex(typed, alert), [typed, alert]);
  const wall = mat("pwall", "#cfe0cf", 0.9);
  const wood = mat("pdesk", "#7a4e2e", 0.55);
  const dark = mat("pdark", "#202428", 0.4, 0.3);
  const sy = 0.16 * (1 - clamp01(stamp));
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("pfloor", "#a99f8e", 0.7)}><planeGeometry args={[12, 10]} /></mesh>
      <mesh position={[0, 1.6, -1.2]} receiveShadow material={wall}><BevelGeometry args={[8, 3.2, 0.1]} /></mesh>
      <mesh position={[0, 0.5, -1.14]} material={mat("pdado", "#8aa58a", 0.8)}><BevelGeometry args={[8, 1.0, 0.02]} /></mesh>
      {/* a window with morning light and a notice board */}
      <mesh position={[-1.6, 1.75, -1.13]} material={basic("#f3f7ff")}><planeGeometry args={[1.2, 1.0]} /></mesh>
      {[-2.2, -1.0].map((x) => <mesh key={x} position={[x, 1.75, -1.1]} material={mat("pwf", "#e9e4d8", 0.5)}><BevelGeometry args={[0.05, 1.05, 0.04]} /></mesh>)}
      <mesh position={[1.35, 1.7, -1.12]} material={mat("cork", "#b98d5a", 0.9)}><BevelGeometry args={[1.0, 0.7, 0.03]} /></mesh>
      {[[1.1, 1.82], [1.5, 1.78], [1.3, 1.55], [1.65, 1.55]].map(([x, y], i) => <mesh key={i} position={[x!, y!, -1.1]} rotation-z={(i - 1.5) * 0.06} material={mat(`note${i % 2}`, i % 2 ? "#fff6c9" : "#ffffff", 0.9)}><planeGeometry args={[0.2, 0.15]} /></mesh>)}
      <pointLight position={[-1.4, 1.9, 0.2]} intensity={4} distance={6} decay={1.5} color="#fff2dd" />
      {/* the desk */}
      <RoundedBox args={[1.6, 0.05, 0.8]} radius={0.015} position={[0, DESK.top - 0.025, 0]} castShadow receiveShadow material={wood} />
      {[[-0.74, -0.34], [0.74, -0.34], [-0.74, 0.34], [0.74, 0.34]].map(([x, z], i) => <mesh key={i} position={[x!, 0.37, z!]} castShadow material={wood}><BevelGeometry args={[0.06, 0.74, 0.06]} /></mesh>)}
      {/* the complaint form */}
      <mesh position={DESK.form} rotation-x={-Math.PI / 2} rotation-z={0.08} receiveShadow>
        <planeGeometry args={[0.24, 0.33]} /><meshStandardMaterial map={ftex} roughness={0.9} />
      </mesh>
      {/* the rubber stamp: wooden handle on a block, and its ink pad */}
      <group position={[DESK.form[0] + 0.03, DESK.top + 0.03 + sy, DESK.form[2] + 0.07]}>
        <mesh castShadow material={mat("stblock", "#3d2a1d", 0.5)}><BevelGeometry args={[0.07, 0.025, 0.045]} /></mesh>
        <mesh position={[0, 0.05, 0]} castShadow material={mat("sthandle", "#a0652f", 0.45)}><cylinderGeometry args={[0.014, 0.018, 0.07, 14]} /></mesh>
        <mesh position={[0, 0.095, 0]} castShadow material={mat("sthandle", "#a0652f", 0.45)}><sphereGeometry args={[0.022, 14, 10]} /></mesh>
      </group>
      <mesh position={[DESK.stamp[0], DESK.top + 0.008, DESK.stamp[2]]} castShadow material={mat("pad", "#2c3550", 0.6)}><BevelGeometry args={[0.1, 0.016, 0.07]} /></mesh>
      {/* the empty phone box, lid off */}
      <group position={DESK.box}>
        <mesh position={[0, 0.02, 0]} castShadow material={mat("box", "#f4f4f2", 0.6)}><BevelGeometry args={[0.1, 0.04, 0.18]} /></mesh>
        <mesh position={[0, 0.041, 0]} material={mat("boxin", "#2a2d31", 0.7)}><planeGeometry args={[0.085, 0.165]} /></mesh>
        <mesh position={[0.13, 0.012, 0.02]} rotation-y={0.4} castShadow material={mat("box", "#f4f4f2", 0.6)}><BevelGeometry args={[0.105, 0.022, 0.185]} /></mesh>
      </group>
      {/* the computer */}
      <group position={DESK.screen}>
        <mesh castShadow material={dark}><BevelGeometry args={[0.56, 0.36, 0.03]} /></mesh>
        <mesh position={[0, 0, 0.016]}><planeGeometry args={[0.52, 0.325]} /><meshBasicMaterial map={stex} toneMapped={false} /></mesh>
        <mesh position={[0, -0.24, -0.02]} material={dark}><BevelGeometry args={[0.05, 0.12, 0.05]} /></mesh>
        <mesh position={[0, -0.3, 0.02]} material={dark}><BevelGeometry args={[0.2, 0.012, 0.14]} /></mesh>
        {alert > 0.05 && <pointLight position={[0, 0, 0.3]} intensity={1.5 * alert * (0.7 + 0.3 * Math.sin(t * 0.5))} distance={1.5} color="#ff4a4a" />}
      </group>
      <mesh position={[0.05, DESK.top + 0.01, 0.02]} castShadow material={dark}><BevelGeometry args={[0.42, 0.018, 0.13]} /></mesh>
    </group>
  );
};

// ---- the server room ---------------------------------------------------------------------------------------

/** the block list: rows of digit lines scrolling by `scroll`; from `lock` 0..1 one row in the middle turns red with
 * a padlock (the stolen phone's) */
export function listTex(scroll: number, lock: number): THREE.CanvasTexture {
  const sc = Math.round(scroll * 40) / 40;
  lock = q(lock, 8);   // draw exactly what the cache key names (a parallel render reuses it)
  return canvasTex(`im-list-${sc}-${q(lock, 8)}`, 1024, 640, (g) => {
    g.fillStyle = "#0b1622"; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = "#16324d"; g.fillRect(0, 0, 1024, 70);
    g.fillStyle = "#cfe6ff"; g.textAlign = "left"; fitFont(g, "BLOCKED HANDSETS", 900, 40); g.fillText("BLOCKED HANDSETS", 30, 50);
    const rowH = 62, off = (sc * rowH * 9) % rowH, base = Math.floor(sc * 9);
    g.font = "bold 40px 'Courier New', monospace";
    for (let r = 0; r < 10; r++) {
      const y = 100 + r * rowH - off;
      if (y < 72 || y > 640) continue;
      const mid = r === 4 && lock > 0.02;
      if (mid) { g.fillStyle = `rgba(200,40,50,${0.85 * lock})`; g.fillRect(0, y - 44, 1024, rowH - 4); }
      g.fillStyle = mid ? "#ffffff" : "#5fe0a0";
      g.fillText(mid ? seededDigits("imei") : seededDigits(`row${base + r}`), 40, y);
      if (mid && lock > 0.5) {
        g.fillStyle = "#ffffff"; g.fillRect(860, y - 34, 40, 30); g.strokeStyle = "#ffffff"; g.lineWidth = 6;
        g.beginPath(); g.arc(880, y - 34, 13, Math.PI, 0); g.stroke();
      }
    }
  });
}

/** a server room at the origin facing +z: two rows of racks with blinking lights (`t`), and the big screen on the
 * back wall at SERVER.screen with the list (`scroll`, `lock`) */
export const SERVER = { screen: [0, 1.6, -2.4] as V3, sw: 2.6, sh: 1.62 };
export const ServerRoom: React.FC<{ t?: number; scroll?: number; lock?: number }> = ({ t = 0, scroll = 0, lock = 0 }) => {
  const tex = useMemo(() => listTex(scroll, lock), [scroll, lock]);
  const rack = mat("rack", "#1c2026", 0.4, 0.5);
  const leds = useMemo(() => {
    const out: { x: number; y: number; z: number; c: string; ph: number }[] = [];
    for (const side of [-1, 1]) for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
      out.push({ x: side * 1.55, y: 0.35 + i * 0.2, z: -1.6 + r * 0.75 + 0.2, c: random(`led${side}${r}${i}`) > 0.7 ? "#ffb347" : "#58ff9a", ph: random(`lp${side}${r}${i}`) * 40 });
    }
    return out;
  }, []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("sfloor", "#5b6470", 0.35, 0.3)}><planeGeometry args={[12, 12]} /></mesh>
      <mesh position={[0, 1.8, -2.6]} material={mat("swall", "#28303a", 0.8)}><BevelGeometry args={[8, 3.6, 0.1]} /></mesh>
      {[-1, 1].map((side) => [0, 1, 2, 3].map((r) => (
        <mesh key={`${side}${r}`} position={[side * 1.8, 1.0, -1.6 + r * 0.75]} castShadow receiveShadow material={rack}><BevelGeometry args={[0.6, 2.0, 0.7]} /></mesh>
      )))}
      {leds.map((l, i) => {
        const on = Math.sin((t + l.ph) * 0.35) > -0.2;
        return <mesh key={i} position={[l.x, l.y, l.z]} rotation-y={l.x < 0 ? Math.PI / 2 : -Math.PI / 2} material={basic(on ? l.c : "#203028")}><planeGeometry args={[0.05, 0.018]} /></mesh>;
      })}
      <group position={SERVER.screen}>
        <mesh position={[0, 0, -0.03]} material={mat("sframe", "#0e1114", 0.4)}><BevelGeometry args={[SERVER.sw + 0.1, SERVER.sh + 0.1, 0.05]} /></mesh>
        <mesh><planeGeometry args={[SERVER.sw, SERVER.sh]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      </group>
      <pointLight position={[0, 1.6, -1.4]} intensity={3} distance={6} decay={1.4} color="#7fb6ff" />
      <pointLight position={[0, 2.8, 1.5]} intensity={2} distance={8} decay={1.4} color="#cfe0ff" />
    </group>
  );
};

// ---- the rooftop tower over the night city ----------------------------------------------------------------

export const TOWER = { base: [0, 0, -2] as V3, h: 9, ant: [0, 8.4, -2] as V3 };

/** a lattice telecom mast on a roof at TOWER.base: four legs with cross braces, three panel antennas near the top,
 * a dish, a red aviation light that blinks on `t`; `pulse` frames since the last signal pulse (rings spread) */
export const Tower: React.FC<{ t?: number; pulse?: number; at?: V3; s?: number }> = ({ t = 0, pulse = -1, at = TOWER.base, s = 1 }) => {
  const steel = mat("tsteel", "#a7adb3", 0.45, 0.8);
  const glow = glowTexture();
  const legs: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const w0 = 0.7, w1 = 0.22, H = TOWER.h;
  const leg = (y: number) => w0 + (w1 - w0) * (y / H);
  const braces = useMemo(() => {
    const out: { p: V3; len: number; rz: number; ry: number }[] = [];
    for (let i = 0; i < 9; i++) {
      const y0 = i * H / 9, y1 = (i + 1) * H / 9, a = leg(y0), b = leg(y1);
      for (let sd = 0; sd < 4; sd++) {
        const ry = sd * Math.PI / 2;
        const dx = 2 * Math.max(a, b), dy = y1 - y0;
        out.push({ p: [Math.sin(ry) * (a + b) / 2, (y0 + y1) / 2, Math.cos(ry) * (a + b) / 2], len: Math.hypot(dx, dy), rz: Math.atan2(dx, dy) * (i % 2 ? 1 : -1), ry });
      }
    }
    return out;
  }, []);
  const blink = Math.sin(t * 0.18) > 0 ? 1 : 0.25;
  const rings = pulse >= 0 ? [0, 12, 24].map((d) => pulse - d).filter((r) => r >= 0 && r < 60) : [];
  return (
    <group position={at} scale={s}>
      {legs.map(([x, z], i) => {
        const tilt = (w0 - w1) / H;
        return <mesh key={i} position={[x * (w0 + w1) / 2, H / 2, z * (w0 + w1) / 2]} rotation={[z * tilt, 0, -x * tilt]} castShadow material={steel}><cylinderGeometry args={[0.035, 0.05, H, 8]} /></mesh>;
      })}
      {braces.map((b, i) => (
        <group key={i} position={b.p} rotation-y={b.ry}>
          <mesh rotation-z={b.rz} material={steel}><cylinderGeometry args={[0.012, 0.012, b.len, 6]} /></mesh>
        </group>
      ))}
      {/* the antenna frame and three panel antennas */}
      <mesh position={[0, H - 0.5, 0]} material={steel}><torusGeometry args={[0.55, 0.02, 6, 24]} /></mesh>
      {[0, 1, 2].map((i) => {
        const a = i * TAU / 3 + 0.4;
        return <mesh key={i} position={[Math.sin(a) * 0.55, H - 0.5, Math.cos(a) * 0.55]} rotation-y={a} castShadow material={mat("panel", "#eef0f1", 0.5)}><BevelGeometry args={[0.28, 1.2, 0.1]} /></mesh>;
      })}
      <mesh position={[0.2, H - 1.6, 0.25]} rotation-x={-0.2} material={mat("dish", "#e4e6e8", 0.4)}><cylinderGeometry args={[0.3, 0.3, 0.06, 24]} /></mesh>
      <mesh position={[0, H + 0.6, 0]} material={steel}><cylinderGeometry args={[0.02, 0.03, 1.2, 8]} /></mesh>
      <mesh position={[0, H + 1.22, 0]} material={basic("#ff2a2a", blink)}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
      <sprite position={[0, H + 1.22, 0]} scale={[1.1 * blink, 1.1 * blink, 1]}><spriteMaterial map={glow} color="#ff3030" transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
      {rings.map((r, i) => (
        <mesh key={i} position={[0, H - 0.5, 0]} rotation-x={-Math.PI / 2} material={basic("#7ff3ff", 0.55 * (1 - r / 60), true)}>
          <ringGeometry args={[0.6 + r * 0.16, 0.68 + r * 0.16, 48]} />
        </mesh>
      ))}
    </group>
  );
};

/** a city of flat roofs at night around the tower: blocks with lit windows (seeded), water tanks on the roofs */
export const NightRoofs: React.FC = () => {
  const win = useMemo(() => canvasTex("im-windows", 256, 256, (g) => {
    g.fillStyle = "#3a3f4a"; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) {
      const lit = random(`w${r}-${c}`) > 0.45;
      g.fillStyle = lit ? (random(`wc${r}${c}`) > 0.5 ? "#ffd27a" : "#9fd0ff") : "#1d222a";
      g.fillRect(14 + c * 40, 12 + r * 31, 22, 18);
    }
  }, [2, 2]), []);
  const winMat = useMemo(() => new THREE.MeshStandardMaterial({ map: win, emissiveMap: win, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.7, roughness: 0.8 }), [win]);
  const blocks = useMemo(() => {
    const out: { p: V3; s: V3 }[] = [];
    for (let i = 0; i < 40; i++) {
      const x = -24 + (i % 10) * 5.2 + random(`bx${i}`) * 1.5, z = -26 + Math.floor(i / 10) * 7 + random(`bz${i}`) * 2;
      const h = 4 + random(`bh${i}`) * 9;
      if (Math.abs(x) < 4 && Math.abs(z + 2) < 4) continue;
      out.push({ p: [x, -6 + h / 2, z], s: [3.6 + random(`bw${i}`) * 1.5, h, 4 + random(`bd${i}`)] });
    }
    return out;
  }, []);
  return (
    <group>
      {/* our roof: parapet, a water tank, a door hut */}
      <mesh position={[0, -0.05, -2]} receiveShadow material={mat("roof", "#6b6a66", 0.85)}><BevelGeometry args={[9, 0.1, 8]} /></mesh>
      <mesh position={[0, -3, -2]} material={winMat}><boxGeometry args={[8.9, 6, 7.9]} /></mesh>
      {[[-4.5, 0], [4.5, 0]].map(([x], i) => <mesh key={i} position={[x!, 0.4, -2]} material={mat("parapet", "#8a8780", 0.85)}><BevelGeometry args={[0.15, 0.8, 8]} /></mesh>)}
      <mesh position={[0, 0.4, 2]} material={mat("parapet", "#8a8780", 0.85)}><BevelGeometry args={[9, 0.8, 0.15]} /></mesh>
      <mesh position={[3, 0.6, -4]} castShadow material={mat("tank", "#2a2d30", 0.6)}><cylinderGeometry args={[0.6, 0.6, 1.2, 20]} /></mesh>
      <mesh position={[-3, 1.1, -4.5]} castShadow material={mat("hut", "#9a948a", 0.85)}><BevelGeometry args={[1.6, 2.2, 1.6]} /></mesh>
      {blocks.map((b, i) => <mesh key={i} position={b.p} material={winMat}><boxGeometry args={b.s} /></mesh>)}
      <pointLight position={[0, 6, 6]} intensity={3} distance={20} decay={1.2} color="#9fb8ff" />
    </group>
  );
};

/** the windows the phones' signals rise from (world points around the tower) */
export const WINDOWS: V3[] = [[-9, 1.5, -12], [-6, 3, -16], [7, 2.2, -13], [10, 0.5, -9], [-11, 4, -20], [5, 4.5, -19], [-4, -1, -8], [8, -1.5, -6]];

// ---- the thief's room ---------------------------------------------------------------------------------------

export const ROOM = { table: [0, 0.72, 0] as V3, phone: [0.05, 0.735, 0.08] as V3, packet: [-0.25, 0.73, 0.1] as V3, window: [0.9, 1.5, -1.19] as V3 };

/** the thief's rented room at night: a bare bulb, stained walls, a mattress, a small table, a window on the night
 * (the tower far off through it); a SIM card packet on the table whose flap tears back on `tear` */
export const ThiefRoom: React.FC<{ tear?: number; t?: number }> = ({ tear = 0, t = 0 }) => {
  const wall = mat("twall", "#8e8a6e", 0.95);
  const wood = mat("ttable", "#5a3a22", 0.6);
  const glow = glowTexture();
  const sway = Math.sin(t * 0.05) * 0.04;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("tfloor", "#6d6457", 0.8)}><planeGeometry args={[10, 10]} /></mesh>
      <mesh position={[0, 1.6, -1.25]} receiveShadow material={wall}><BevelGeometry args={[6, 3.2, 0.1]} /></mesh>
      <mesh position={[-2.2, 1.6, 0.5]} rotation-y={Math.PI / 2} receiveShadow material={wall}><BevelGeometry args={[4, 3.2, 0.1]} /></mesh>
      {/* the window on the night */}
      <mesh position={ROOM.window} material={basic("#1a2440")}><planeGeometry args={[1.0, 0.9]} /></mesh>
      {[-0.5, 0.5].map((dx) => <mesh key={dx} position={[ROOM.window[0] + dx, ROOM.window[1], ROOM.window[2] + 0.02]} material={mat("twf", "#3b3226", 0.7)}><BevelGeometry args={[0.05, 0.95, 0.05]} /></mesh>)}
      {[-0.2, 0, 0.2].map((dx) => <mesh key={dx} position={[ROOM.window[0] + dx, ROOM.window[1], ROOM.window[2] + 0.03]} material={mat("bars", "#2a2a2a", 0.5, 0.6)}><cylinderGeometry args={[0.008, 0.008, 0.9, 6]} /></mesh>)}
      {/* the mattress */}
      <mesh position={[-1.3, 0.08, -0.3]} castShadow receiveShadow material={mat("matt", "#7a4a5a", 0.95)}><BevelGeometry args={[1.0, 0.16, 1.9]} /></mesh>
      {/* the table */}
      <RoundedBox args={[0.9, 0.04, 0.6]} radius={0.01} position={[0, ROOM.table[1] - 0.02, 0]} castShadow receiveShadow material={wood} />
      {[[-0.4, -0.26], [0.4, -0.26], [-0.4, 0.26], [0.4, 0.26]].map(([x, z], i) => <mesh key={i} position={[x!, 0.35, z!]} castShadow material={wood}><BevelGeometry args={[0.04, 0.7, 0.04]} /></mesh>)}
      {/* the SIM packet: a card with a punched SIM, a flap that tears back */}
      <group position={ROOM.packet} rotation-y={0.3}>
        <mesh position={[0, 0.002, 0]} castShadow material={mat("pkt", "#e8343f", 0.6)}><BevelGeometry args={[0.09, 0.003, 0.055]} /></mesh>
        <mesh position={[0.01, 0.004, 0]} rotation-x={-Math.PI / 2} material={mat("pktcard", "#f2f2f2", 0.6)}><planeGeometry args={[0.03, 0.022]} /></mesh>
        <group position={[-0.045, 0.004, 0]} rotation-z={tear * 2.4}>
          <mesh position={[0.045, 0.0015, 0]} material={mat("pktflap", "#c92a35", 0.6)}><BevelGeometry args={[0.09, 0.002, 0.055]} /></mesh>
        </group>
      </group>
      {/* the bare bulb */}
      <group position={[0.1 + sway, 2.1, 0.1]}>
        <mesh position={[0, 0.4, 0]} material={mat("wire", "#111", 0.5)}><cylinderGeometry args={[0.004, 0.004, 0.8, 6]} /></mesh>
        <mesh material={basic("#fff0c8")}><sphereGeometry args={[0.04, 14, 10]} /></mesh>
        <pointLight intensity={7} distance={6} decay={1.4} color="#ffd9a0" castShadow />
        <sprite scale={[0.6, 0.6, 1]}><spriteMaterial map={glow} color="#ffd9a0" transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
      </group>
    </group>
  );
};

// ---- the property room ---------------------------------------------------------------------------------------

/** the register board on the wall: two lines, each a label and a figure (props), painted in by `k1`, `k2` */
function registerTex(l1: string, f1: string, k1: number, l2: string, f2: string, k2: number): THREE.CanvasTexture {
  k1 = q(k1, 8);   // draw exactly what the cache key names (a parallel render reuses it)
  k2 = q(k2, 8);   // draw exactly what the cache key names (a parallel render reuses it)
  return canvasTex(`im-reg-${l1}-${f1}-${q(k1, 8)}-${l2}-${f2}-${q(k2, 8)}`, 1024, 640, (g) => {
    g.fillStyle = "#1f3d2e"; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = "#c9a85a"; g.lineWidth = 14; g.strokeRect(10, 10, 1004, 620);
    g.textAlign = "center";
    const row = (label: string, fig: string, k: number, y: number, col: string) => {
      if (k <= 0.02) return;
      g.globalAlpha = clamp01(k * 1.5);
      g.fillStyle = "#dfe8e0"; fitFont(g, label, 900, 56); g.fillText(label, 512, y);
      const n = Math.max(1, Math.round(fig.length * clamp01(k)));
      g.fillStyle = col; fitFont(g, fig, 900, 150, 60); g.fillText(fig.slice(0, n), 512, y + 150);
      g.globalAlpha = 1;
    };
    row(l1, f1, k1, 110, "#ffffff");
    row(l2, f2, k2, 400, "#ffd35a");
  });
}
export const RegisterBoard: React.FC<{ at: V3; w?: number; l1: string; f1: string; k1: number; l2?: string; f2?: string; k2?: number }> = ({ at, w = 1.6, l1, f1, k1, l2 = "", f2 = "", k2 = 0 }) => {
  const tex = useMemo(() => registerTex(l1, f1, k1, l2, f2, k2), [l1, f1, k1, l2, f2, k2]);
  return (
    <group position={at}>
      <mesh position={[0, 0, -0.02]} castShadow material={mat("regframe", "#5a3a22", 0.6)}><BevelGeometry args={[w + 0.08, w * 0.625 + 0.08, 0.04]} /></mesh>
      <mesh position={[0, 0, 0.004]}><planeGeometry args={[w, w * 0.625]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};

export const PROP = { counter: 0.95, trays: [-0.9, -0.3, 0.3, 0.9] as number[], board: [0, 2.05, -1.15] as V3 };

/** a police property room: a long counter with four trays whose phones drop in by `fill` (0..1 each tray in turn),
 * shelves of sealed bags behind; the register board sits at PROP.board (drawn by the beat) */
export const PropertyRoom: React.FC<{ fill?: number; t?: number; lift?: number }> = ({ fill = 0, t = 0, lift = 0 }) => {
  const wall = mat("prwall", "#d9d2bf", 0.9);
  const counter = mat("prcounter", "#6e4a2f", 0.55);
  const shelf = mat("prshelf", "#8b8f94", 0.5, 0.6);
  const phones = useMemo(() => {
    const out: { tray: number; x: number; z: number; ry: number; i: number }[] = [];
    PROP.trays.forEach((tx, tr) => { for (let i = 0; i < 6; i++) out.push({ tray: tr, x: tx - 0.16 + (i % 3) * 0.16, z: 0.12 + Math.floor(i / 3) * 0.2, ry: (random(`pp${tr}${i}`) - 0.5) * 0.3, i }); });
    return out;
  }, []);
  const glow = glowTexture();
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("prfloor", "#8f8676", 0.75)}><planeGeometry args={[12, 10]} /></mesh>
      <mesh position={[0, 1.6, -1.25]} receiveShadow material={wall}><BevelGeometry args={[8, 3.2, 0.1]} /></mesh>
      {[-2.6, 2.6].map((x) => (
        <group key={x} position={[x, 0, -0.95]}>
          {[0.5, 1.1, 1.7].map((y) => <mesh key={y} position={[0, y, 0]} castShadow material={shelf}><BevelGeometry args={[1.4, 0.03, 0.45]} /></mesh>)}
          {[0.5, 1.1, 1.7].map((y, j) => [0, 1, 2, 3].map((b) => <mesh key={`${y}${b}`} position={[-0.5 + b * 0.33, y + 0.1, 0]} castShadow material={mat(`bag${(b + j) % 2}`, (b + j) % 2 ? "#e8dfc8" : "#c9d6e6", 0.8)}><BevelGeometry args={[0.24, 0.18, 0.3]} /></mesh>))}
        </group>
      ))}
      <RoundedBox args={[3.2, 0.08, 0.8]} radius={0.02} position={[0, PROP.counter - 0.04, 0.3]} castShadow receiveShadow material={counter} />
      <mesh position={[0, PROP.counter / 2 - 0.04, 0.3]} castShadow material={counter}><BevelGeometry args={[3.1, PROP.counter - 0.08, 0.7]} /></mesh>
      {PROP.trays.map((x, i) => (
        <group key={i} position={[x, PROP.counter + 0.015, 0.3]}>
          <mesh material={mat("tray", "#3b5b8a", 0.6)}><BevelGeometry args={[0.55, 0.03, 0.5]} /></mesh>
          <mesh position={[0, 0.016, 0]} rotation-x={-Math.PI / 2} material={mat("trayin", "#2c466c", 0.7)}><planeGeometry args={[0.5, 0.45]} /></mesh>
        </group>
      ))}
      {phones.map((p) => {
        const start = (p.tray * 6 + p.i) / (PROP.trays.length * 6);
        const k = clamp01((fill - start) * PROP.trays.length * 6);
        if (k <= 0) return null;
        const y = PROP.counter + 0.04 + 0.4 * (1 - k) * (1 - k);
        const lit = k >= 1 && Math.sin(t * 0.2 + p.i) > -0.4;
        return (
          <group key={`${p.tray}-${p.i}`} position={[p.x, y + (p.tray === 1 && p.i === 1 ? lift * 0.25 : 0), p.z + 0.06]} rotation={[-Math.PI / 2 + (p.tray === 1 && p.i === 1 ? lift * 1.2 : 0), 0, p.ry]}>
            <RoundedBox args={[PH.w * 1.4, PH.h * 1.4, PH.d * 1.4]} radius={0.006} castShadow material={mat("pphone", "#1b1e24", 0.35, 0.5)} />
            <mesh position={[0, 0, PH.d * 0.72]} material={basic(lit ? "#6f8fd8" : "#20252e")}><planeGeometry args={[PH.w * 1.3, PH.h * 1.32]} /></mesh>
            <mesh position={[0.02, 0.07, PH.d * 0.74]} material={mat("tag", "#fff4c2", 0.8)}><planeGeometry args={[0.05, 0.03]} /></mesh>
          </group>
        );
      })}
      <pointLight position={[0, 2.6, 1.0]} intensity={6} distance={7} decay={1.4} color="#fff1d6" castShadow />
      <sprite position={[0, 2.9, 0.4]} scale={[0.8, 0.8, 1]}><spriteMaterial map={glow} color="#fff1d6" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
    </group>
  );
};

export default {};
