// An expressway camera-enforcement set (first made for v-20261210-72, how the Mumbai-Pune Expressway's camera
// gantries turn a speeding car into an e-challan on the owner's phone): a six-lane ghat road between green hills
// with a rock cutting, crash barriers and a median; steel camera gantries spanning it (a truss beam on two legs,
// number-plate cameras that tilt and flash, a speed sensor box that sweeps pulses over the lanes, a green
// expressway sign and a board on the leg whose figure is a prop); cars (a white hero car with a plate whose
// digits are blurred, wheels that turn, a coloured ring when the sensor touches it); a round speed-limit sign
// whose figure is a prop; the inside of the car (dashboard, wheel, windscreen frame, a phone on a mount whose
// screen takes a message); and a traffic control room (desks, a wall of screens) with screens drawn from code: a
// car still with a plate box that hunts, snaps and reads character by character, a vehicle-records list that
// scrolls and stops on one owner card, and a totals panel whose figures are props. Units: metres; the road runs
// along x (our carriageway toward +x on z > 0), y up, the camera side +z. Pure functions of their props.
import { RoundedBox } from "@react-three/drei";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Tree } from "./models";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** a hazy monsoon-season afternoon on the ghat: the sun high from the south-west */
export const GHAT_SUN: V3 = [-16, 18, 14];
export const GHAT_FOG = { near: 60, far: 420 };
export const GHAT_FOG_COLOR = "#dfe7e6";

export const EXP = {
  lane: 3.6,
  /** our carriageway's lanes' centres (z) */
  lanes: [1.8 + 0.6, 5.4 + 0.6, 9.0 + 0.6] as number[],
  /** the far carriageway's lanes */
  far: [-2.4, -6.0, -9.6] as number[],
  beam: 7.0,
  /** the speed sensor's place on the beam, over our middle lane */
  sensor: [0.25, 6.55, 6.0] as V3,
  /** the number-plate cameras' places on the beam, one over each of our lanes */
  cams: [2.4, 6.0, 9.6] as number[],
  /** the white car's lane */
  hz: 6.0,
};

// ---- materials -----------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.5, metal = 0.05): THREE.Material {
  const k = `ex${key}|${color}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  matCache.set(k, m);
  return m;
}
function basic(color: string, opacity = 1): THREE.Material {
  const o = Math.round(opacity * 20) / 20;
  const key = `exb${color}${o}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: THREE.DoubleSide });
  matCache.set(key, m);
  return m;
}
function glassMat(color: string, opacity: number): THREE.Material {
  const o = Math.round(opacity * 20) / 20;
  const key = `exgl${color}${o}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, metalness: 0.1, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1 });
  matCache.set(key, m);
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
  if (texCache.size > 400) texCache.clear();
  texCache.set(key, t);
  return t;
}
function fitFont(g: CanvasRenderingContext2D, text: string, max: number, size: number, min = 30): void {
  let s = size;
  g.font = `bold ${s}px Poppins, Arial, sans-serif`;
  while (s > min && g.measureText(text).width > max) { s -= 4; g.font = `bold ${s}px Poppins, Arial, sans-serif`; }
}

// ---- the road and the ghat -----------------------------------------------------------------------------

/** asphalt with lane lines, a planted median and crash barriers, from x0 to x1 */
export const GhatRoad: React.FC<{ x0?: number; x1?: number }> = ({ x0 = -700, x1 = 500 }) => {
  const asphalt = useMemo(() => {
    const t = canvasTex("ex-asphalt", 512, 512, (g) => {
      g.fillStyle = "#55585a"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 3000; i++) { const v = 70 + random(`as${i}`) * 50; g.fillStyle = `rgba(${v},${v},${v + 4},0.35)`; g.fillRect(random(`ax${i}`) * 512, random(`ay${i}`) * 512, 2, 2); }
    }, [(x1 - x0) / 8, 3]);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 });
  }, [x0, x1]);
  const L = x1 - x0, cx = (x0 + x1) / 2;
  const dashes = useMemo(() => Array.from({ length: Math.floor(L / 12) }, (_, i) => x0 + i * 12 + 3), [x0, L]);
  return (
    <group>
      {[[0.6, 11.4], [-0.6, -11.4]].map(([a, b], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[cx, 0.01, (a! + b!) / 2]} receiveShadow material={asphalt}><planeGeometry args={[L, Math.abs(b! - a!)]} /></mesh>
      ))}
      {/* edge lines and lane dashes on both carriageways */}
      {[0.85, 11.15, -0.85, -11.15].map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[cx, 0.02, z]} material={basic("#e9e6d8", 0.9)}><planeGeometry args={[L, 0.15]} /></mesh>)}
      {[4.2, 7.8, -4.2, -7.8].map((z) => (
        <group key={z}>{dashes.map((x) => <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.02, z]} material={basic("#efece0", 0.9)}><planeGeometry args={[4.5, 0.13]} /></mesh>)}</group>
      ))}
      {/* the median: a kerbed strip with oleander bushes */}
      <mesh position={[cx, 0.12, 0]} receiveShadow material={mat("kerb", "#c9c4b6", 0.8)}><BevelGeometry args={[L, 0.24, 1.2]} /></mesh>
      {Array.from({ length: Math.floor(L / 9) }, (_, i) => (
        <mesh key={i} position={[x0 + i * 9 + 4, 0.55, 0]} castShadow material={mat("bush", i % 3 ? "#4f7d3a" : "#5c8a3f", 0.9)} scale={[1.6, 0.7, 0.55]}><icosahedronGeometry args={[0.8, 1]} /></mesh>
      ))}
      {/* crash barriers on both outer edges */}
      {[11.9, -11.9].map((z) => (
        <group key={z}>
          <mesh position={[cx, 0.6, z]} castShadow material={mat("barrier", "#bfc4c7", 0.35, 0.7)}><BevelGeometry args={[L, 0.32, 0.08]} /></mesh>
          {Array.from({ length: Math.floor(L / 4) }, (_, i) => <mesh key={i} position={[x0 + i * 4, 0.35, z + Math.sign(z) * 0.08]} material={mat("post", "#8f9597", 0.5, 0.5)}><BevelGeometry args={[0.1, 0.7, 0.1]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

/** the ghat around the road: a rock cutting on the far side, green slopes falling away on the near side,
 * hills behind, trees */
export const Ghat: React.FC<{ x0?: number; x1?: number }> = ({ x0 = -700, x1 = 500 }) => {
  const rock = useMemo(() => {
    const t = canvasTex("ex-rock", 512, 512, (g) => {
      g.fillStyle = "#6d6458"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${50 + random(`rk${i}`) * 60},${45 + random(`rl${i}`) * 50},${40 + random(`rm${i}`) * 40},0.5)`; g.fillRect(0, random(`ry${i}`) * 512, 512, 3 + random(`rh${i}`) * 8); }
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(70,110,50,${0.3 + random(`rg${i}`) * 0.4})`; g.beginPath(); g.arc(random(`rx${i}`) * 512, random(`rz${i}`) * 512, 6 + random(`rr${i}`) * 18, 0, TAU); g.fill(); }
    }, [(x1 - x0) / 30, 1]);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  }, [x0, x1]);
  const grass = mat("grass", "#6f9149", 0.95);
  const L = x1 - x0, cx = (x0 + x1) / 2;
  const trees = useMemo(() => Array.from({ length: 26 }, (_, i) => {
    const x = x0 + 40 + random(`tx${i}`) * (L - 80);
    const z = i % 2 ? 16 + random(`tz${i}`) * 30 : -26 - random(`tz${i}`) * 20;
    return { x, z, s: 1.2 + random(`ts${i}`) * 1.2, y: i % 2 ? -2 - (z - 16) * 0.25 : 12 };
  }), [x0, L]);
  return (
    <group>
      {/* the rock cutting beyond the far carriageway, terraced */}
      <mesh position={[cx, 6, -16]} rotation-x={-0.25} receiveShadow castShadow material={rock}><BevelGeometry args={[L, 12, 6]} /></mesh>
      <mesh position={[cx, 12.5, -30]} receiveShadow material={grass}><BevelGeometry args={[L, 1, 20]} /></mesh>
      <mesh position={[cx, -0.05, -13.5]} receiveShadow material={mat("shoulder", "#8a8172", 0.9)}><BevelGeometry args={[L, 0.1, 3]} /></mesh>
      {/* the near side: a verge, then the slope falling into the valley */}
      <mesh position={[cx, -0.05, 14]} receiveShadow material={grass}><BevelGeometry args={[L, 0.1, 4]} /></mesh>
      <mesh position={[cx, -9, 34]} rotation-x={0.45} receiveShadow material={grass}><BevelGeometry args={[L, 1, 44]} /></mesh>
      {/* hills across the valley */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[x0 + (i + 0.5) * (L / 9), -12, 140 + random(`hz${i}`) * 60]} scale={[90 + random(`hs${i}`) * 50, 45 + random(`hh${i}`) * 35, 50]} material={mat("hill", i % 2 ? "#6c8a5a" : "#77946a", 1)}><sphereGeometry args={[1, 24, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
      ))}
      {trees.map((t, i) => <Tree key={i} at={[t.x, t.y, t.z]} s={t.s} seed={`gt${i}`} />)}
    </group>
  );
};

// ---- the gantry ----------------------------------------------------------------------------------------

/** a steel camera gantry over both carriageways at x: two box legs, a truss beam, three number-plate cameras
 * over our lanes (tilted by `tilt` toward -x, the oncoming traffic; `flash` 0..1 fires the middle one's
 * infrared flash), the speed sensor box (`sensor` lights its face), the green expressway sign, and a board on
 * the near leg whose `label` and `text` come from props (`board` lights it, 0 hides it) */
export const Gantry: React.FC<{ x: number; tilt?: number; flash?: number; sensor?: number; board?: number; label?: string; text?: string; sign?: number }> = ({
  x, tilt = 0.35, flash = 0, sensor = 0, board = 0, label = "", text = "", sign = 1,
}) => {
  const steel = mat("gsteel", "#a9b0b4", 0.35, 0.75);
  const dark = mat("gdark", "#33373b", 0.4, 0.4);
  const B = EXP.beam;
  const signTex = useMemo(() => canvasTex("ex-sign", 1024, 300, (g) => {
    g.fillStyle = "#13703f"; g.fillRect(0, 0, 1024, 300);
    g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 272);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    fitFont(g, "MUMBAI-PUNE EXPRESSWAY", 940, 96);
    g.fillText("MUMBAI-PUNE EXPRESSWAY", 512, 110);
    fitFont(g, "PUNE →", 600, 80);
    g.fillText("PUNE →", 512, 215);
  }), []);
  return (
    <group position={[x, 0, 0]}>
      {[12.6, -12.6].map((z) => (
        <group key={z}>
          <mesh position={[0, B / 2, z]} castShadow material={steel}><BevelGeometry args={[0.5, B, 0.5]} /></mesh>
          <mesh position={[0, 0.2, z]} material={mat("footing", "#b8b2a6", 0.8)}><BevelGeometry args={[1.2, 0.4, 1.2]} /></mesh>
        </group>
      ))}
      {/* the truss beam: two chords and diagonals */}
      {[B, B - 0.9].map((y) => <mesh key={y} position={[0, y, 0]} castShadow material={steel}><BevelGeometry args={[0.22, 0.22, 25.6]} /></mesh>)}
      {Array.from({ length: 18 }, (_, i) => {
        const z = -12.6 + (i + 0.5) * (25.2 / 18);
        return <mesh key={i} position={[0, B - 0.45, z]} rotation-x={i % 2 ? 0.95 : -0.95} material={steel}><BevelGeometry args={[0.08, 1.15, 0.08]} /></mesh>;
      })}
      {/* walkway grating under the beam */}
      <mesh position={[0.45, B - 1.0, 0]} material={mat("grate", "#7d8488", 0.5, 0.6)}><BevelGeometry args={[0.8, 0.05, 25]} /></mesh>
      {/* the green sign over the far carriageway */}
      {sign > 0 && (
        <group position={[-0.2, B - 0.2, -6]}>
          <mesh rotation-y={-Math.PI / 2} position={[-0.02, 0, 0]}><planeGeometry args={[8, 2.35]} /><meshBasicMaterial map={signTex} toneMapped={false} color={new THREE.Color().setScalar(0.78 + 0.22 * sign)} /></mesh>
          <mesh material={dark}><BevelGeometry args={[0.04, 2.4, 8.05]} /></mesh>
        </group>
      )}
      {/* the cameras over our lanes */}
      {EXP.cams.map((z, i) => (
        <group key={z} position={[-0.25, B - 1.25, z]}>
          <mesh position={[0, 0.35, 0]} material={dark}><BevelGeometry args={[0.08, 0.5, 0.08]} /></mesh>
          <group rotation-z={tilt}>
            <RoundedBox args={[0.6, 0.24, 0.26]} radius={0.04} position={[-0.15, 0, 0]} castShadow material={mat("camhouse", "#e9ecee", 0.35, 0.2)} />
            <mesh position={[-0.47, 0, 0]} rotation-z={Math.PI / 2} material={dark}><cylinderGeometry args={[0.08, 0.08, 0.06, 20]} /></mesh>
            <mesh position={[-0.5, 0, 0]} rotation-y={-Math.PI / 2} material={basic(i === 1 && flash > 0.05 ? "#fff6f0" : "#28313a")}><circleGeometry args={[0.065, 20]} /></mesh>
            {/* the infrared ring round the lens */}
            {[0, 1, 2, 3, 4, 5].map((j) => <mesh key={j} position={[-0.49, Math.cos(j) * 0.1, Math.sin(j) * 0.1]} material={basic(i === 1 && flash > 0.05 ? "#ff6a6a" : "#5a2a2a", 1)}><sphereGeometry args={[0.014, 8, 6]} /></mesh>)}
            {i === 1 && flash > 0.02 && (
              <group position={[-0.55, 0, 0]}>
                <mesh scale={0.25 + 0.35 * flash} material={basic("#ffffff", 0.7 * flash)}><sphereGeometry args={[1, 16, 12]} /></mesh>
                <mesh scale={0.7 + 0.8 * flash} material={basic("#ffe0e0", 0.18 * flash)}><sphereGeometry args={[1, 16, 12]} /></mesh>
              </group>
            )}
          </group>
        </group>
      ))}
      {/* the speed sensor box */}
      <group position={[EXP.sensor[0], EXP.sensor[1], EXP.sensor[2]]}>
        <RoundedBox args={[0.42, 0.42, 0.55]} radius={0.04} castShadow material={mat("sensor", "#5d666d", 0.4, 0.3)} />
        <mesh position={[-0.22, -0.02, 0]} rotation-y={-Math.PI / 2} material={basic(sensor > 0.1 ? "#7fe9ff" : "#2c3a44", 1)}><planeGeometry args={[0.44, 0.34]} /></mesh>
        <mesh position={[0, 0.4, 0]} material={dark}><BevelGeometry args={[0.08, 0.4, 0.08]} /></mesh>
      </group>
      {/* the cable tray down the near leg to a cabinet */}
      <mesh position={[0.3, B / 2, 12.9]} material={dark}><BevelGeometry args={[0.08, B, 0.12]} /></mesh>
      <RoundedBox args={[0.6, 1.2, 0.5]} radius={0.03} position={[0.9, 0.8, 13.2]} castShadow material={mat("cab", "#c8cdd0", 0.5, 0.3)} />
      {board > 0.01 && <Board at={[1.1, 2.9, 13.05]} label={label} text={text} k={board} />}
    </group>
  );
};

/** a board facing +z: a header `label` over a big figure line `text` (both from props); `k` lights it */
export const Board: React.FC<{ at: V3; label: string; text: string; k: number; w?: number; yaw?: number; color?: string }> = ({ at, label, text, k, w = 2.4, yaw = 0, color = "#1d4f9c" }) => {
  const tex = useMemo(() => canvasTex(`ex-board-${label}-${text}-${color}`, 1024, 600, (g) => {
    g.fillStyle = "#0f1a24"; g.fillRect(0, 0, 1024, 600);
    g.fillStyle = color; g.fillRect(0, 0, 1024, 170);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    fitFont(g, label, 960, 84, 40);
    g.fillText(label, 512, 88);
    g.fillStyle = "#ffcf3a";
    g.font = "bold 280px Poppins, Arial, sans-serif";
    const tw = g.measureText(text).width;
    const fs = Math.min(280, Math.floor((280 * 930) / Math.max(1, tw)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(text, 512, 385);
  }), [label, text, color]);
  const h = w * (600 / 1024);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 0, -0.04]} castShadow material={mat("bbox", "#2a2d31", 0.5, 0.5)}><BevelGeometry args={[w * 1.04, h * 1.06, 0.06]} /></mesh>
      <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.25 + 0.75 * clamp01(k))} /></mesh>
    </group>
  );
};

/** a round speed-limit sign on a post at `at`, facing +x (oncoming traffic) turned by `yaw`; its figure from props */
export const LimitSign: React.FC<{ at: V3; text: string; k?: number; yaw?: number; s?: number }> = ({ at, text, k = 1, yaw = -0.9, s = 1 }) => {
  const tex = useMemo(() => canvasTex(`ex-limit-${text}`, 512, 512, (g) => {
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(256, 256, 250, 0, TAU); g.fill();
    g.strokeStyle = "#d42a2a"; g.lineWidth = 64; g.beginPath(); g.arc(256, 256, 214, 0, TAU); g.stroke();
    g.fillStyle = "#111111"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 220px Poppins, Arial, sans-serif";
    const tw = g.measureText(text).width;
    const fs = Math.min(220, Math.floor((220 * 300) / Math.max(1, tw)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(text, 256, 268);
  }), [text]);
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      <mesh position={[0, 1.4, 0]} material={mat("spost", "#8d9396", 0.4, 0.6)}><cylinderGeometry args={[0.05, 0.05, 2.8, 10]} /></mesh>
      <mesh position={[0, 3.2, -0.02]} material={mat("sback", "#9ba1a4", 0.5, 0.5)}><cylinderGeometry args={[0.62, 0.62, 0.03, 32]} /></mesh>
      <mesh position={[0, 3.2, 0.01]} rotation-x={0}><circleGeometry args={[0.6, 40]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.55 + 0.45 * clamp01(k))} /></mesh>
    </group>
  );
};

// ---- cars ----------------------------------------------------------------------------------------------

/** a saloon car facing +x at (x, z): body, cabin glass, wheels turned by `roll` (metres travelled), head and
 * tail lights, a rear number plate with the state letters and the rest blurred; `ring` draws a coloured ring of
 * light round it (`ringColor`), `cabin` false leaves out the roof (for a camera inside) */
export const Car: React.FC<{ x: number; z: number; roll?: number; color?: string; ring?: number; ringColor?: string; plate?: boolean; cabin?: boolean }> = ({
  x, z, roll = 0, color = "#f2f3f1", ring = 0, ringColor = "#3fd08a", plate = true, cabin = true,
}) => {
  const paint = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.1 }), [color]);
  const tyre = mat("tyre", "#1c1d1f", 0.8);
  const rim = mat("rim", "#c3c7ca", 0.3, 0.8);
  const plateTex = useMemo(() => plateTexture(), []);
  const wr = 0.33, wa = -roll / wr;
  return (
    <group position={[x, 0, z]}>
      <RoundedBox args={[4.4, 0.62, 1.8]} radius={0.18} position={[0, 0.62, 0]} castShadow receiveShadow material={paint} />
      {cabin && (
        <group position={[-0.25, 1.18, 0]}>
          <RoundedBox args={[2.3, 0.6, 1.62]} radius={0.22} castShadow material={paint} />
          <mesh position={[0, 0.02, 0]} material={glassMat("#1d2a33", 0.85)} scale={[1.01, 0.82, 1.01]}><BevelGeometry args={[2.3, 0.6, 1.62]} /></mesh>
        </group>
      )}
      {[[1.35, 0.8], [1.35, -0.8], [-1.4, 0.8], [-1.4, -0.8]].map(([wx, wz], i) => (
        <group key={i} position={[wx!, wr, wz!]} rotation-z={wa}>
          <mesh rotation-x={Math.PI / 2} castShadow material={tyre}><cylinderGeometry args={[wr, wr, 0.24, 24]} /></mesh>
          <mesh rotation-x={Math.PI / 2} position={[0, 0, Math.sign(wz!) * 0.125]} material={rim}><cylinderGeometry args={[wr * 0.62, wr * 0.62, 0.01, 6]} /></mesh>
        </group>
      ))}
      {/* lights */}
      {[0.6, -0.6].map((lz) => (
        <group key={lz}>
          <mesh position={[2.2, 0.72, lz]} rotation-y={Math.PI / 2} material={basic("#fffbe8")}><planeGeometry args={[0.36, 0.12]} /></mesh>
          <mesh position={[-2.21, 0.75, lz]} rotation-y={-Math.PI / 2} material={basic("#d32020")}><planeGeometry args={[0.34, 0.12]} /></mesh>
        </group>
      ))}
      {plate && <mesh position={[-2.215, 0.5, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[0.52, 0.12]} /><meshBasicMaterial map={plateTex} toneMapped={false} /></mesh>}
      {ring > 0.02 && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, 0]} scale={[1.6, 0.85, 1]}><ringGeometry args={[1.55, 1.75, 48]} /><meshBasicMaterial color={ringColor} toneMapped={false} transparent opacity={0.9 * ring} side={THREE.DoubleSide} /></mesh>
      )}
    </group>
  );
};

/** an Indian number plate with the state letters showing and the rest blurred (no real registration drawn) */
function plateTexture(): THREE.CanvasTexture {
  return canvasTex("ex-plate", 520, 120, (g) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 520, 120);
    g.strokeStyle = "#111"; g.lineWidth = 6; g.strokeRect(4, 4, 512, 112);
    g.fillStyle = "#1a3d8f"; g.fillRect(8, 8, 40, 104);
    g.fillStyle = "#111"; g.font = "bold 84px Arial, sans-serif"; g.textBaseline = "middle"; g.textAlign = "left";
    g.fillText("MH", 62, 64);
    blurBlocks(g, 200, 26, 300, 76);
  });
}
/** soft grey blobs where a plate's registration would be */
function blurBlocks(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  for (let i = 0; i < 8; i++) {
    const cx = x + (i + 0.5) * (w / 8);
    const grd = g.createRadialGradient(cx, y + h / 2, 2, cx, y + h / 2, w / 9);
    grd.addColorStop(0, "rgba(40,40,40,0.75)"); grd.addColorStop(1, "rgba(40,40,40,0)");
    g.fillStyle = grd; g.fillRect(cx - w / 8, y, w / 4, h);
  }
}

/** the speed sensor's pulses: rings that fall from the sensor over the lanes (`k` 0..1, `t` frames) */
export const SensorPulses: React.FC<{ gx: number; k: number; t: number; color?: string }> = ({ gx, k, t, color = "#7fe9ff" }) => {
  if (k <= 0.02) return null;
  const s = EXP.sensor;
  return (
    <group position={[gx + s[0], 0, 0]}>
      {[0, 1, 2, 3].map((i) => {
        const u = ((t * 0.035 + i / 4) % 1);
        const y = s[1] - u * (s[1] - 0.2);
        const r = 0.4 + u * 5.2;
        return (
          <mesh key={i} position={[-u * 9, y, s[2]]} rotation-x={-Math.PI / 2} scale={[1, 1.35, 1]}><ringGeometry args={[r, r + 0.12, 48]} /><meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.7 * k * (1 - u * 0.6)} side={THREE.DoubleSide} depthWrite={false} /></mesh>
        );
      })}
      {/* the beam's cone */}
      <mesh position={[-4.5, s[1] / 2, s[2]]} rotation-z={Math.PI / 2 + 0.98}><coneGeometry args={[4.2, 9.6, 32, 1, true]} /><meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.08 * k} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    </group>
  );
};

/** a red line from the sensor to the car that locks onto it (`k` 0..1) */
export const LockLine: React.FC<{ from: V3; to: V3; k: number; color?: string }> = ({ from, to, k, color = "#ff3030" }) => {
  if (k <= 0.02) return null;
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const end = a.clone().lerp(b, clamp01(k));
  const d = end.clone().sub(a);
  const len = Math.max(0.01, d.length());
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <mesh position={a.clone().add(end).multiplyScalar(0.5)} quaternion={quat} material={basic(color, 0.85)}><cylinderGeometry args={[0.035, 0.035, len, 8]} /></mesh>
  );
};

// ---- inside the car ------------------------------------------------------------------------------------

/** the cabin of the car at (x, z), seen from the driver's seat: dashboard, steering wheel, windscreen pillars,
 * roof edge, and a phone on a dashboard mount whose screen (`msg` 0..1 slides the e-challan message in, `buzz`
 * shakes it) */
export const Cabin: React.FC<{ x: number; z: number; msg?: number; buzz?: number; t?: number; title?: string; body?: string }> = ({ x, z, msg = 0, buzz = 0, t = 0, title = "e-CHALLAN", body = "OVERSPEED" }) => {
  const dash = mat("dash", "#2b2d30", 0.7);
  const trimM = mat("ctrim", "#4a4d52", 0.6);
  const shake = buzz > 0 ? Math.sin(t * 2.2) * 0.006 * buzz : 0;
  const phoneTex = useMemo(() => phoneTexture(msg, title, body), [msg, title, body]);
  return (
    <group position={[x, 0, z]}>
      {/* dashboard across the front */}
      <RoundedBox args={[0.8, 0.28, 1.7]} radius={0.08} position={[0.85, 0.95, 0]} material={dash} />
      <mesh position={[0.62, 1.08, 0]} rotation-z={0.35} material={trimM}><BevelGeometry args={[0.35, 0.03, 1.66]} /></mesh>
      {/* the steering wheel in front of the driver (right-hand drive: z > 0 seat) */}
      <group position={[0.38, 1.0, 0.38]} rotation-z={1.15}>
        <mesh material={dash}><torusGeometry args={[0.18, 0.022, 10, 32]} /></mesh>
        <mesh material={dash} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.03, 0.03, 0.36, 8]} /></mesh>
      </group>
      {/* windscreen pillars and roof edge */}
      {[0.82, -0.82].map((pz) => <mesh key={pz} position={[1.05, 1.42, pz]} rotation-z={0.75} material={trimM}><BevelGeometry args={[0.07, 0.75, 0.07]} /></mesh>)}
      <mesh position={[0.72, 1.7, 0]} material={trimM}><BevelGeometry args={[0.12, 0.05, 1.7]} /></mesh>
      <mesh position={[1.1, 1.38, 0]} rotation-z={0.75} material={glassMat("#c9dbe6", 0.08)}><planeGeometry args={[0.9, 1.6]} /></mesh>
      {/* the phone on its mount, at the middle of the dash, screen toward the driver (-x) */}
      <group position={[0.6, 1.17 + shake, 0.02]} rotation-y={-Math.PI / 2 + 0.25} rotation-x={-0.1}>
        <mesh position={[0, -0.08, -0.03]} material={dash}><BevelGeometry args={[0.03, 0.08, 0.03]} /></mesh>
        <RoundedBox args={[0.085, 0.17, 0.01]} radius={0.008} material={mat("phone", "#111214", 0.3, 0.4)} />
        <mesh position={[0, 0, 0.0055]}><planeGeometry args={[0.076, 0.157]} /><meshBasicMaterial map={phoneTex} toneMapped={false} /></mesh>
        {buzz > 0.05 && <mesh position={[0, 0, 0.004]} scale={[1.25, 1.12, 1]} material={basic("#ffe7a0", 0.3 * buzz)}><planeGeometry args={[0.085, 0.17]} /></mesh>}
      </group>
    </group>
  );
};

/** the phone's screen: a home screen, and from `msg` 0..1 the e-challan message sliding in */
export function phoneTexture(msg: number, title: string, body: string): THREE.CanvasTexture {
  msg = q(msg, 8);   // draw exactly what the cache key names (a parallel render reuses it)
  return canvasTex(`ex-phone-${q(msg, 8)}-${title}-${body}`, 360, 720, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 720); grd.addColorStop(0, "#1e3a5f"); grd.addColorStop(1, "#3e6a8a");
    g.fillStyle = grd; g.fillRect(0, 0, 360, 720);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = "bold 40px Arial, sans-serif";
    for (let i = 0; i < 12; i++) { g.fillStyle = ["#e9c24a", "#4fa39e", "#d4574e", "#6c8fd8"][i % 4]!; roundRect(g, 40 + (i % 4) * 75, 380 + Math.floor(i / 4) * 90, 56, 56, 14); g.fill(); }
    if (msg > 0.02) {
      const y = -260 + 300 * clamp01(msg);
      g.fillStyle = "rgba(250,250,250,0.97)"; g.fillRect(18, y + 40, 324, 250);
      g.fillStyle = "#c8303a"; g.fillRect(18, y + 40, 324, 70);
      g.fillStyle = "#ffffff"; g.font = "bold 40px Arial, sans-serif"; g.fillText(title, 180, y + 90);
      g.fillStyle = "#1b2228"; fitFont(g, body, 300, 44); g.fillText(body, 180, y + 170);
      g.fillStyle = "#4a5560"; g.font = "bold 30px Arial, sans-serif"; g.fillText("SMS", 180, y + 240);
    }
  });
}

/** the car owner's home: a wooden table by a sunny window at the origin (top at y = 0.75), a cup, the car keys and
 * a phone lying screen-up whose screen takes the message (`msg`), buzzing on `buzz` */
export const HomeTable: React.FC<{ msg?: number; buzz?: number; t?: number; title?: string; body?: string }> = ({ msg = 0, buzz = 0, t = 0, title = "e-CHALLAN", body = "OVERSPEED" }) => {
  const wood = mat("table", "#8a5a36", 0.55);
  const wall = mat("hwall", "#efe3cf", 0.9);
  const tex = useMemo(() => phoneTexture(msg, title, body), [msg, title, body]);
  const shake = buzz > 0 ? Math.sin(t * 2.4) * 0.004 * buzz : 0;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("hfloor", "#b9a58a", 0.7)}><planeGeometry args={[12, 12]} /></mesh>
      <mesh position={[0, 1.6, -1.4]} receiveShadow material={wall}><BevelGeometry args={[8, 3.2, 0.1]} /></mesh>
      <mesh position={[0.3, 1.7, -1.34]} material={basic("#f6fbff")}><BevelGeometry args={[1.6, 1.2, 0.02]} /></mesh>
      {[-0.5, 0.3, 1.1].map((x) => <mesh key={x} position={[x, 1.7, -1.32]} material={mat("hframe", "#f7f5f0", 0.5)}><BevelGeometry args={[0.05, 1.25, 0.04]} /></mesh>)}
      <RoundedBox args={[1.4, 0.05, 0.85]} radius={0.015} position={[0, 0.725, 0]} castShadow receiveShadow material={wood} />
      {[[-0.62, -0.36], [0.62, -0.36], [-0.62, 0.36], [0.62, 0.36]].map(([x, z], i) => <mesh key={i} position={[x!, 0.35, z!]} castShadow material={wood}><BevelGeometry args={[0.06, 0.7, 0.06]} /></mesh>)}
      {/* a cup of tea */}
      <group position={[-0.42, 0.75, -0.12]}>
        <mesh position={[0, 0.045, 0]} castShadow material={mat("cup", "#f4f1ea", 0.3)}><cylinderGeometry args={[0.04, 0.032, 0.09, 20]} /></mesh>
        <mesh position={[0, 0.085, 0]} rotation-x={-Math.PI / 2} material={mat("tea", "#9a6235", 0.3)}><circleGeometry args={[0.036, 20]} /></mesh>
      </group>
      {/* the car keys */}
      <group position={[0.18, 0.755, 0.14]} rotation-y={0.6}>
        <RoundedBox args={[0.06, 0.018, 0.035]} radius={0.006} castShadow material={mat("fob", "#1c1d20", 0.4)} />
        <mesh position={[0.05, 0, 0]} rotation-x={Math.PI / 2} material={mat("ring", "#c9ccd0", 0.3, 0.8)}><torusGeometry args={[0.014, 0.003, 6, 16]} /></mesh>
        <mesh position={[0.085, 0, 0]} material={mat("key", "#c9ccd0", 0.3, 0.8)}><BevelGeometry args={[0.05, 0.004, 0.012]} /></mesh>
      </group>
      {/* the phone, screen up */}
      <group position={[-0.05 + shake, 0.756, 0.08]} rotation-x={-Math.PI / 2} rotation-z={0.15}>
        <RoundedBox args={[0.085, 0.17, 0.01]} radius={0.008} castShadow material={mat("phone", "#111214", 0.3, 0.4)} />
        <mesh position={[0, 0, 0.0055]}><planeGeometry args={[0.076, 0.157]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        {buzz > 0.05 && <mesh position={[0, 0, 0.004]} scale={[1.3, 1.15, 1]} material={basic("#ffe7a0", 0.3 * buzz)}><planeGeometry args={[0.085, 0.17]} /></mesh>}
      </group>
    </group>
  );
};

// ---- the control room ----------------------------------------------------------------------------------

/** a traffic control room at the origin, the screen wall on the back wall (z = -4) facing +z: floor, walls, a
 * long window, two desks with monitors and chairs, a wall of six dark screens framing a big one (children go on
 * the screens) */
export const ControlRoom: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const wall = mat("crwall", "#d8dcd9", 0.85);
  const floor = mat("crfloor", "#7a8088", 0.6);
  const desk = mat("crdesk", "#e6e2d8", 0.5);
  const dark = mat("crdark", "#1e2328", 0.4, 0.3);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={floor}><planeGeometry args={[20, 16]} /></mesh>
      <mesh position={[0, 2.2, -4.2]} receiveShadow material={wall}><BevelGeometry args={[14, 4.4, 0.2]} /></mesh>
      <mesh position={[-6, 2.2, 0]} receiveShadow material={wall}><BevelGeometry args={[0.2, 4.4, 10]} /></mesh>
      <mesh position={[6, 2.2, 0]} receiveShadow material={wall}><BevelGeometry args={[0.2, 4.4, 10]} /></mesh>
      <mesh position={[-5.88, 2.4, 0.5]} material={basic("#eef6fb")}><BevelGeometry args={[0.02, 1.4, 6]} /></mesh>
      {/* the screen wall: a frame */}
      <mesh position={[0, 2.25, -4.05]} material={dark}><BevelGeometry args={[8.6, 3.5, 0.1]} /></mesh>
      {/* desks in two rows with monitors */}
      {[[-1.6, 0.2], [1.6, 0.2], [-1.6, 2.4], [1.6, 2.4]].map(([dx, dz], i) => (
        <group key={i} position={[dx!, 0, dz!]}>
          <RoundedBox args={[2.6, 0.06, 0.9]} radius={0.02} position={[0, 0.76, 0]} castShadow receiveShadow material={desk} />
          <mesh position={[0, 0.38, -0.3]} material={dark}><BevelGeometry args={[2.4, 0.74, 0.05]} /></mesh>
          {[-0.6, 0.6].map((mx) => (
            <group key={mx} position={[mx, 1.05, -0.2]}>
              <mesh castShadow material={dark}><BevelGeometry args={[0.62, 0.38, 0.04]} /></mesh>
              <mesh position={[0, 0, 0.021]} material={basic(i % 2 ? "#2f6f9c" : "#2c7a63", 0.95)}><planeGeometry args={[0.58, 0.34]} /></mesh>
              <mesh position={[0, -0.25, 0]} material={dark}><BevelGeometry args={[0.05, 0.14, 0.05]} /></mesh>
            </group>
          ))}
          <RoundedBox args={[0.5, 0.5, 0.5]} radius={0.06} position={[0, 0.5, 0.7]} castShadow material={mat("chair", "#3a4f6a", 0.7)} />
        </group>
      ))}
      {children}
    </group>
  );
};

/** a screen panel facing +z at `at`, `w` wide, showing a canvas drawn by `draw` (cached under `key`) */
export const Panel: React.FC<{ at: V3; w: number; h: number; tex: THREE.Texture; k?: number }> = ({ at, w, h, tex, k = 1 }) => (
  <group position={at}>
    <mesh position={[0, 0, -0.02]} material={mat("pframe", "#0e1114", 0.4)}><BevelGeometry args={[w + 0.06, h + 0.06, 0.03]} /></mesh>
    <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.3 + 0.7 * clamp01(k))} /></mesh>
  </group>
);

/** the car still: the back of the car with its plate; `hunt` 0..1 moves a green box over the picture, `snap`
 * locks it on the plate, `lift` enlarges the plate beside, `read` 0..1 steps a box across its characters */
export function stillTexture(hunt: number, snap: number, lift: number, read: number): THREE.CanvasTexture {
  const h = q(hunt, 12), s = q(snap, 6), l = q(lift, 8), r = q(read, 16);
  return canvasTex(`ex-still-${h}-${s}-${l}-${r}`, 1280, 720, (g) => {
    // the photo: road, car from behind
    g.fillStyle = "#4a4d50"; g.fillRect(0, 0, 1280, 720);
    g.fillStyle = "#6e8a5a"; g.fillRect(0, 0, 1280, 200);
    g.fillStyle = "#e9e6d8"; g.fillRect(150, 200, 8, 520); g.fillRect(1120, 200, 8, 520);
    g.fillStyle = "#e8e9e6"; roundRect(g, 330, 250, 520, 330, 50); g.fill();
    g.fillStyle = "#26313a"; roundRect(g, 400, 270, 380, 120, 30); g.fill();
    g.fillStyle = "#c81e1e"; g.fillRect(345, 420, 110, 40); g.fillRect(725, 420, 110, 40);
    g.fillStyle = "#1b1c1e"; g.fillRect(360, 580, 90, 70); g.fillRect(730, 580, 90, 70);
    // the plate on the photo
    const px = 495, py = 485, pw = 190, ph = 46;
    drawPlate(g, px, py, pw, ph);
    g.fillStyle = "rgba(255,255,255,0.75)"; g.font = "bold 30px Arial, sans-serif"; g.textAlign = "left"; g.fillText("CAM 14 · LANE 2", 24, 44);
    // the hunting box
    if (h > 0) {
      const hx = 120 + (px - 120) * s + Math.sin(h * 9) * 200 * (1 - s), hy = 160 + (py - 160) * s + Math.cos(h * 7) * 120 * (1 - s);
      const hw = 260 + (pw + 20 - 260) * s, hh = 160 + (ph + 20 - 160) * s;
      g.strokeStyle = s > 0.9 ? "#3fd08a" : "#e9d24a"; g.lineWidth = 7; g.strokeRect(hx - 10, hy - 10, hw, hh);
    }
    // the plate lifted and enlarged at the top right, read character by character
    if (l > 0) {
      const W = 520 * l, H = 126 * l, X = 1240 - W, Y = 60;
      g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(X - 14, Y - 14, W + 28, H + 74);
      drawPlate(g, X, Y, W, H);
      if (r > 0 && l > 0.95) {
        const n = 10, cw = (W - 70) / n;
        const i = Math.min(n - 1, Math.floor(r * n));
        for (let j = 0; j <= i; j++) { g.fillStyle = j === i ? "rgba(233,210,74,0.45)" : "rgba(63,208,138,0.35)"; g.fillRect(X + 60 + j * cw, Y + 8, cw - 4, H - 16); }
        g.strokeStyle = "#e9d24a"; g.lineWidth = 6; g.strokeRect(X + 60 + i * cw, Y + 6, cw - 2, H - 12);
        g.fillStyle = "#3fd08a"; g.font = "bold 40px Arial, sans-serif"; g.textAlign = "left";
        g.fillText(r >= 0.99 ? "READ ✓" : "READING…", X, Y + H + 46);
      }
    }
  });
}
function drawPlate(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  g.fillStyle = "#ffffff"; g.fillRect(x, y, w, h);
  g.strokeStyle = "#111"; g.lineWidth = Math.max(2, h * 0.05); g.strokeRect(x, y, w, h);
  g.fillStyle = "#1a3d8f"; g.fillRect(x + h * 0.06, y + h * 0.06, w * 0.08, h * 0.88);
  g.fillStyle = "#111"; g.font = `bold ${Math.round(h * 0.72)}px Arial, sans-serif`; g.textBaseline = "middle"; g.textAlign = "left";
  g.fillText("MH", x + w * 0.12, y + h * 0.54);
  blurBlocks(g, x + w * 0.38, y + h * 0.18, w * 0.58, h * 0.64);
}
function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}

/** the vehicle records: rows that scroll by `scroll` (rows), the matched row lit on `match`, the owner card
 * opening on `card` (a silhouette, a blurred name, a phone icon) */
export function recordsTexture(scroll: number, match: number, card: number): THREE.CanvasTexture {
  const sc = Math.round(scroll * 4) / 4, m = q(match, 4), c = q(card, 8);
  return canvasTex(`ex-rec-${sc}-${m}-${c}`, 1280, 720, (g) => {
    g.fillStyle = "#0f2233"; g.fillRect(0, 0, 1280, 720);
    g.fillStyle = "#1d4f7c"; g.fillRect(0, 0, 1280, 90);
    g.fillStyle = "#ffffff"; g.font = "bold 50px Arial, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
    g.fillText("VEHICLE RECORDS · SEARCH", 30, 47);
    const rowH = 80;
    for (let i = -1; i < 9; i++) {
      const y = 110 + i * rowH - ((sc * rowH) % rowH);
      const idx = i + Math.floor(sc);
      const hit = m > 0.5 && i === 3;
      g.fillStyle = hit ? "rgba(63,208,138,0.35)" : idx % 2 ? "#15304a" : "#12293f";
      g.fillRect(20, y, 760, rowH - 6);
      g.fillStyle = "#ffffff"; g.font = "bold 34px Arial, sans-serif"; g.fillText("MH", 40, y + 37);
      blurBlocks(g, 110, y + 14, 220, 46);
      g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(380, y + 26, 160 + (idx * 37) % 160, 22);
    }
    if (c > 0) {
      const X = 820, Y = 130, W = 430, H = 540 * c;
      g.fillStyle = "#f4f6f8"; g.fillRect(X, Y, W, H);
      if (c > 0.6) {
        g.fillStyle = "#1d4f7c"; g.fillRect(X, Y, W, 70);
        g.fillStyle = "#ffffff"; g.font = "bold 40px Arial, sans-serif"; g.textAlign = "center"; g.fillText("OWNER", X + W / 2, Y + 36);
        g.fillStyle = "#8a97a3"; g.beginPath(); g.arc(X + W / 2, Y + 170, 62, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(X + W / 2, Y + 300, 110, 70, 0, Math.PI, 0); g.fill();
        g.fillStyle = "#c9d2d9"; g.fillRect(X + 60, Y + 340, W - 120, 30);
        g.fillStyle = "#3fd08a"; roundRect(g, X + W / 2 - 55, Y + 400, 110, 110, 22); g.fill();
        g.fillStyle = "#ffffff"; roundRect(g, X + W / 2 - 22, Y + 418, 44, 74, 8); g.fill();
      }
    }
  });
}

/** the e-challan slip drawn on a screen as it prints (`k` 0..1) */
export function challanTexture(k: number): THREE.CanvasTexture {
  const kk = q(k, 8);
  return canvasTex(`ex-challan-${kk}`, 1280, 720, (g) => {
    g.fillStyle = "#0f2233"; g.fillRect(0, 0, 1280, 720);
    const H = 560 * kk;
    g.fillStyle = "#fbfaf5"; g.fillRect(390, 80, 500, H);
    if (kk > 0.4) {
      g.fillStyle = "#c8303a"; g.fillRect(390, 80, 500, 90);
      g.fillStyle = "#ffffff"; g.font = "bold 54px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("e-CHALLAN", 640, 126);
      g.fillStyle = "#1b2228"; g.font = "bold 46px Arial, sans-serif"; g.fillText("OVERSPEED", 640, 240);
      g.fillStyle = "#c9d2d9"; for (let i = 0; i < 4; i++) g.fillRect(440, 300 + i * 60, 400 - i * 50, 26);
    }
  });
}

/** the totals panel: a header and two figure rows whose texts come from props; `a`, `b` light each row */
export function totalsTexture(head: string, la: string, ta: string, lb: string, tb: string, a: number, b: number): THREE.CanvasTexture {
  const qa = q(a, 6), qb = q(b, 6);
  return canvasTex(`ex-tot-${head}-${ta}-${tb}-${qa}-${qb}`, 1280, 720, (g) => {
    g.fillStyle = "#0f2233"; g.fillRect(0, 0, 1280, 720);
    g.fillStyle = "#1d4f7c"; g.fillRect(0, 0, 1280, 120);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    fitFont(g, head, 1200, 64); g.fillText(head, 640, 62);
    const row = (y: number, label: string, text: string, k: number, color: string) => {
      g.globalAlpha = 0.25 + 0.75 * k;
      g.fillStyle = "#c9d2d9"; fitFont(g, label, 1180, 48); g.fillText(label, 640, y);
      g.fillStyle = color; fitFont(g, text, 1180, 150, 60); g.fillText(text, 640, y + 115);
      g.globalAlpha = 1;
    };
    row(200, la, ta, qa, "#ffcf3a");
    if (tb) row(470, lb, tb, qb, "#3fd08a");
  });
}

/** a rubber-stamp mark: `text` in a rounded box, in `color` (e.g. CHECKED, APPROVED), for a plane over a screen */
export function stampTexture(text: string, color: string): THREE.CanvasTexture {
  return canvasTex(`ex-stamp-${text}-${color}`, 640, 240, (g) => {
    g.clearRect(0, 0, 640, 240);
    g.strokeStyle = color; g.lineWidth = 18; roundRect(g, 14, 14, 612, 212, 30); g.stroke();
    g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; fitFont(g, text, 560, 120); g.fillText(text, 320, 126);
  });
}

/** a stack of paper challan slips that grows to `n` (fractional) slips at `at` */
export const SlipStack: React.FC<{ at: V3; n: number }> = ({ at, n }) => (
  <group position={at}>
    {Array.from({ length: Math.floor(n) }, (_, i) => (
      <mesh key={i} position={[(random(`sx${i}`) - 0.5) * 0.04, 0.006 + i * 0.012, (random(`sz${i}`) - 0.5) * 0.04]} rotation-y={(random(`sr${i}`) - 0.5) * 0.3} castShadow material={mat("slip", i % 4 ? "#fbfaf5" : "#f3d9d9", 0.8)}>
        <BevelGeometry args={[0.21, 0.01, 0.3]} />
      </mesh>
    ))}
  </group>
);

export default {};
