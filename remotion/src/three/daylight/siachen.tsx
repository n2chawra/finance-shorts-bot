// The Siachen ridge post and the cold-weather clothing of a soldier, cut open (first made for v-20261216-71, how a
// jawan on Siachen stays alive: the layers of still air in his clothes and boots). A snow shelf on a high ridge with
// a ring of sharp white peaks and the glacier far below; a half-round fibreglass hut, sandbags, a tricolour on its
// pole; a jawan in white snow clothing (hood, goggles, scarf, gloves, big boots) whose body heat can glow through
// his clothes; warm particles torn off by the wind or drained into the ice; a giant cut-open sleeve whose layers
// (skin, thin base layer, thick fleece with trapped air bubbles, windproof shell) build up, wick sweat, hold air,
// shed wind, soak and let the heat out; and a boot cut lengthways whose sole is full of air cells above the ice.
// Units: metres, y up; the jawan faces +z (the camera side) unless turned by `yaw`. Pure functions of their props;
// no figure is typed here (the altitude board takes its text from the beat's params).
import { RoundedBox } from "@react-three/drei";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** a hard high-altitude light: the sun high and from the left, a pale blue haze */
export const SIACHEN_SUN: V3 = [-16, 22, 10];
export const SIACHEN_FOG = { near: 40, far: 330 };
export const SIACHEN_FOG_COLOR = "#dfe7f0";

// ---- materials -----------------------------------------------------------------------------------------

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
const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material): THREE.Material {
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (key: string, color: string, rough = 0.6, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  mat(`s${key}${color}${rough}${metal}`, () => finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra })));
function basic(color: string, opacity = 1): THREE.Material {
  const o = Math.round(opacity * 20) / 20;
  return mat(`b${color}${o}`, () => new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o >= 1 }));
}
function glass(color: string, opacity: number): THREE.Material {
  const o = Math.round(opacity * 20) / 20;
  return mat(`g${color}${o}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.12, metalness: 0.05, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }));
}
/** a cloth colour that can glow from inside (body heat seen through it) */
function warmCloth(color: string, heat: number): THREE.Material {
  const h = q(heat, 8);
  return mat(`w${color}${h}`, () => finish(new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0, emissive: "#ff6a1a", emissiveIntensity: h * 1.6 })));
}
const lerpCol = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), q(t, 10)).getHexString();

function snowTex() {
  return canvasTex("sia-snow", 1024, 1024, (g) => {
    g.fillStyle = "#f4f7fb"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 1100; i++) {
      g.globalAlpha = 0.04 + random(`ssn${i}`) * 0.1;
      g.fillStyle = random(`ssc${i}`) > 0.55 ? "#c5d3e5" : "#ffffff";
      const r = 8 + random(`ssr${i}`) * 80;
      g.beginPath(); g.ellipse(random(`ssx${i}`) * 1024, random(`ssy${i}`) * 1024, r, r * 0.35, random(`ssa${i}`) * 0.6, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }, [24, 24]);
}
const SNOW = () => mat("sia-snowm", () => new THREE.MeshStandardMaterial({ map: snowTex(), color: "#ffffff", roughness: 0.9, metalness: 0 }));
const ROCK = () => std("rock", "#5d5f66", 1, 0, { flatShading: true });

// ---- the ridge --------------------------------------------------------------------------------------------

/** the snow shelf of a ridge post: a white floor that ends at a drop, a ring of sharp peaks, the glacier far
 * below, wind-carved drifts and dark rock teeth breaking through the snow */
export const SiachenRidge: React.FC<{ trench?: { x0: number; x1: number; z: number } }> = ({ trench }) => {
  const peaks = useMemo(() => Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * TAU + random(`spa${i}`) * 0.2;
    const d = 150 + random(`spd${i}`) * 90;
    return { x: Math.cos(a) * d, z: Math.sin(a) * d - 40, h: 80 + random(`sph${i}`) * 110, r: 35 + random(`spr${i}`) * 35, rot: random(`spt${i}`) * TAU };
  }), []);
  const drifts = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    x: -26 + random(`sdx${i}`) * 52, z: -24 + random(`sdz${i}`) * 30, s: 1.5 + random(`sds${i}`) * 3.5, r: random(`sdr${i}`) * TAU,
  })), []);
  const teeth = useMemo(() => Array.from({ length: 9 }, (_, i) => ({
    x: -30 + random(`stx${i}`) * 60, z: -18 - random(`stz${i}`) * 25, s: 0.8 + random(`sts${i}`) * 2.2, r: random(`str${i}`) * TAU,
  })), []);
  return (
    <group>
      {/* the shelf */}
      {!trench && <mesh rotation-x={-Math.PI / 2} position={[0, 0, -20]} material={SNOW()} receiveShadow><planeGeometry args={[90, 70, 1, 1]} /></mesh>}
      {trench && (
        <group>
          {/* the shelf around an open trench in front of (trench.z, x0..x1): a section cut into the ice */}
          <mesh rotation-x={-Math.PI / 2} position={[0, 0, (trench.z - 55) / 2]} material={SNOW()} receiveShadow><planeGeometry args={[90, trench.z + 55]} /></mesh>
          <mesh rotation-x={-Math.PI / 2} position={[(trench.x0 - 45) / 2, 0, (trench.z + 15) / 2]} material={SNOW()} receiveShadow><planeGeometry args={[trench.x0 + 45, 15 - trench.z]} /></mesh>
          <mesh rotation-x={-Math.PI / 2} position={[(trench.x1 + 45) / 2, 0, (trench.z + 15) / 2]} material={SNOW()} receiveShadow><planeGeometry args={[45 - trench.x1, 15 - trench.z]} /></mesh>
          <mesh rotation-x={-Math.PI / 2} position={[(trench.x0 + trench.x1) / 2, -1.1, (trench.z + 15) / 2]} material={std("trenchfloor", "#5f86ad", 0.3)}><planeGeometry args={[trench.x1 - trench.x0, 15 - trench.z]} /></mesh>
          {[trench.x0, trench.x1].map((x) => (
            <mesh key={x} position={[x, -0.55, (trench.z + 15) / 2]} rotation-y={Math.PI / 2} material={std("trenchwall", "#8fb6dc", 0.25)}><planeGeometry args={[15 - trench.z, 1.1]} /></mesh>
          ))}
        </group>
      )}
      {/* the drop at the front edge, then the glacier far below */}
      <mesh position={[0, -30, 15.5]} rotation-x={-0.25} material={SNOW()} receiveShadow><boxGeometry args={[90, 60, 1]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -70, 120]} material={SNOW()}><planeGeometry args={[700, 240]} /></mesh>
      {drifts.map((d, i) => (
        <mesh key={i} position={[d.x, -0.1, d.z]} rotation-y={d.r} scale={[d.s * 1.8, d.s * 0.28, d.s]} material={SNOW()} receiveShadow castShadow>
          <sphereGeometry args={[1, 18, 10, 0, TAU, 0, Math.PI / 2]} />
        </mesh>
      ))}
      {teeth.map((d, i) => (
        <group key={i} position={[d.x, 0, d.z]} rotation-y={d.r}>
          <mesh position={[0, d.s * 0.5, 0]} scale={[d.s * 0.7, d.s, d.s * 0.6]} material={ROCK()} castShadow><dodecahedronGeometry args={[1, 0]} /></mesh>
          <mesh position={[0, d.s * 1.05, 0]} scale={[d.s * 0.55, d.s * 0.25, d.s * 0.45]} material={SNOW()}><sphereGeometry args={[1, 12, 8]} /></mesh>
        </group>
      ))}
      {peaks.map((p, i) => (
        <group key={i} position={[p.x, -40, p.z]} rotation-y={p.rot}>
          <mesh position={[0, p.h / 2, 0]} material={ROCK()}><coneGeometry args={[p.r, p.h, 6]} /></mesh>
          <mesh position={[0, p.h * 0.62, 0]} material={SNOW()}><coneGeometry args={[p.r * 0.72, p.h * 0.78, 6]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---- the post ---------------------------------------------------------------------------------------------

function flagTex() {
  return canvasTex("sia-flag", 600, 400, (g) => {
    g.fillStyle = "#ff9933"; g.fillRect(0, 0, 600, 134);
    g.fillStyle = "#ffffff"; g.fillRect(0, 133, 600, 134);
    g.fillStyle = "#138808"; g.fillRect(0, 266, 600, 134);
    g.strokeStyle = "#000080"; g.lineWidth = 5;
    g.beginPath(); g.arc(300, 200, 52, 0, TAU); g.stroke();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      g.beginPath(); g.moveTo(300, 200); g.lineTo(300 + Math.cos(a) * 52, 200 + Math.sin(a) * 52); g.lineWidth = 2; g.stroke();
    }
  });
}

/** a flag on a pole, its cloth rippling in the wind (`t` frames, `gust` 0..1 whips it harder) */
export const Tricolour: React.FC<{ at: V3; t: number; gust?: number; h?: number }> = ({ at, t, gust = 0, h = 4.2 }) => {
  const n = 12, w = 1.5, fh = 1.0;
  const tex = flagTex();
  const strips = Array.from({ length: n }, (_, i) => {
    const u = i / n;
    const amp = (0.05 + 0.12 * gust) * u;
    const z = Math.sin(t * (0.35 + 0.2 * gust) - u * 7) * amp * 4;
    const rot = Math.cos(t * (0.35 + 0.2 * gust) - u * 7) * (0.35 + 0.35 * gust) * u;
    return { u, z, rot };
  });
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]} material={std("pole", "#8d9198", 0.35, 0.8)} castShadow><cylinderGeometry args={[0.035, 0.045, h, 10]} /></mesh>
      {strips.map((s, i) => {
        const g = new THREE.PlaneGeometry(w / n + 0.004, fh);
        const uv = g.attributes.uv as THREE.BufferAttribute;
        for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / n);
        return (
          <mesh key={i} geometry={g} position={[0.02 + (s.u + 0.5 / n) * w, h - fh / 2 - 0.05, s.z]} rotation-y={s.rot} castShadow>
            <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.85} />
          </mesh>
        );
      })}
    </group>
  );
};

/** a half-round fibreglass hut with snow on its roof, a door, a stove pipe and a wall of sandbags before it */
export const PostHut: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => {
  const shell = std("hut", "#d96f2c", 0.45, 0.05);
  const rib = std("hutrib", "#b85a22", 0.5, 0.05);
  const bags = useMemo(() => {
    const out: { p: V3; r: number }[] = [];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9 - row; i++) {
      out.push({ p: [-2.3 + i * 0.56 + row * 0.28, 0.14 + row * 0.25, 2.9 + random(`sbz${row}${i}`) * 0.04], r: (random(`sbr${row}${i}`) - 0.5) * 0.2 });
    }
    return out;
  }, []);
  return (
    <group position={at} rotation-y={yaw}>
      {/* the half-round shell along x */}
      <mesh rotation-z={Math.PI / 2} position={[0, 0, 0]} material={shell} castShadow receiveShadow>
        <cylinderGeometry args={[1.6, 1.6, 5.2, 36, 1, false, 0, Math.PI]} />
      </mesh>
      {[-2.6, -1.3, 0, 1.3, 2.6].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation-y={Math.PI / 2} material={rib} castShadow><torusGeometry args={[1.62, 0.05, 8, 36, Math.PI]} /></mesh>
      ))}
      {/* end walls and a door on the front end */}
      {[-2.6, 2.6].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation-y={x > 0 ? Math.PI / 2 : -Math.PI / 2} material={shell}><circleGeometry args={[1.6, 36, 0, Math.PI]} /></mesh>
      ))}
      <mesh position={[2.62, 0.75, 0]} rotation-y={Math.PI / 2} material={std("door", "#5b4a3a", 0.7)}><planeGeometry args={[0.8, 1.5]} /></mesh>
      {/* snow lying on the roof */}
      <mesh position={[0, 1.45, 0]} scale={[1, 0.2, 0.75]} material={SNOW()} castShadow><cylinderGeometry args={[1.3, 1.5, 5.5, 24]} /></mesh>
      {/* a stove pipe */}
      <mesh position={[-1.6, 1.9, -0.6]} material={std("pipe", "#3a3c40", 0.4, 0.7)} castShadow><cylinderGeometry args={[0.07, 0.07, 1.1, 10]} /></mesh>
      {/* sandbags */}
      {bags.map((b, i) => (
        <RoundedBox key={i} args={[0.54, 0.24, 0.36]} radius={0.09} smoothness={3} position={b.p} rotation-y={b.r} castShadow receiveShadow material={std("bag", "#8b8462", 0.95)} />
      ))}
      <mesh position={[-0.05, 0.82, 2.9]} scale={[2.4, 0.12, 0.24]} material={SNOW()}><sphereGeometry args={[1, 14, 8]} /></mesh>
    </group>
  );
};

function boardTex(label: string, text: string) {
  return canvasTex(`sia-board-${label}-${text}`, 1024, 600, (g) => {
    g.fillStyle = "#f2c230"; g.fillRect(0, 0, 1024, 600);
    g.fillStyle = "#1c1c1c"; g.fillRect(18, 18, 988, 564);
    g.fillStyle = "#f2c230"; g.fillRect(36, 36, 952, 150);
    g.fillStyle = "#1c1c1c"; g.textAlign = "center"; g.textBaseline = "middle";
    let lf = 96;
    g.font = `bold ${lf}px Poppins, Arial, sans-serif`;
    while (lf > 40 && g.measureText(label).width > 900) { lf -= 4; g.font = `bold ${lf}px Poppins, Arial, sans-serif`; }
    g.fillText(label, 512, 112);
    g.fillStyle = "#ffffff";
    let fs = 270;
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`;
    while (fs > 60 && g.measureText(text).width > 900) { fs -= 6; g.font = `bold ${fs}px Poppins, Arial, sans-serif`; }
    g.fillText(text, 512, 390);
  });
}

/** an army board on two posts (an altitude, a distance): a yellow label strip and a big figure (both props), lit on `k` */
export const AltBoard: React.FC<{ at: V3; label: string; text: string; k: number; w?: number; yaw?: number; hit?: number; snow?: boolean }> = ({ at, label, text, k, w = 1.7, yaw = 0, hit = 0, snow = true }) => {
  const tex = boardTex(label, text);
  const h = w * (600 / 1024);
  const s = 1 + 0.08 * Math.sin(clamp01(hit) * Math.PI);
  return (
    <group position={at} rotation-y={yaw}>
      {[-w * 0.36, w * 0.36].map((x) => <mesh key={x} position={[x, -h / 2 - 0.55, -0.03]} material={std("bpost", "#3e4a3a", 0.6, 0.3)} castShadow><BevelGeometry args={[0.07, 1.2, 0.07]} /></mesh>)}
      <group scale={s}>
        <mesh position={[0, 0, -0.03]} material={std("bbox", "#2a2d31", 0.5, 0.4)} castShadow><BevelGeometry args={[w * 1.05, h * 1.08, 0.05]} /></mesh>
        <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.45 + 0.55 * clamp01(k))} /></mesh>
        {snow && <mesh position={[0, h * 0.56, 0]} scale={[w * 0.55, 0.05, 0.1]} material={SNOW()}><sphereGeometry args={[1, 14, 8]} /></mesh>}
      </group>
    </group>
  );
};

// ---- the jawan -------------------------------------------------------------------------------------------

const Seg: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; mat: THREE.Material }> = ({ a, b, r, mat: m }) => {
  const d = b.clone().sub(a);
  const len = d.length();
  const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={qn} material={m} castShadow receiveShadow>
      <capsuleGeometry args={[r, Math.max(0.001, len), 6, 14]} />
    </mesh>
  );
};

/** A soldier in white snow clothing standing at `at`, facing +z turned by `yaw`. `t` frames drive a breath and a
 * sway; `turn` turns the head (radians); `stamp` 0..1 lifts and stamps the right boot; `heat` 0..1 shows his body
 * heat glowing through the cloth; `frost` 0..1 crusts the chest with ice; `arms` raises the forearms (0 at his
 * sides, 1 hugging the chest); `frostSize` scales the frost crystals (1 by default). */
export const Jawan: React.FC<{ at: V3; yaw?: number; t: number; turn?: number; stamp?: number; heat?: number; frost?: number; arms?: number; hit?: number; frostSize?: number }> = ({
  at, yaw = 0, t, turn = 0, stamp = 0, heat = 0, frost = 0, arms = 0.4, hit = 0, frostSize = 1,
}) => {
  const suit = warmCloth("#e9edf0", heat * 0.8);
  const suitDark = warmCloth("#c9d0d6", heat * 0.6);
  const boot = std("boot", "#2b2d2f", 0.7);
  const glove = std("glove", "#3c4034", 0.85);
  const scarf = warmCloth("#596048", heat * 0.5);
  const goggle = std("gog", "#1b2a3a", 0.08, 0.6, { envMapIntensity: 1.4 });
  const breath = Math.sin(t * 0.09) * 0.012;
  const sway = Math.sin(t * 0.04) * 0.02;
  const lift = Math.sin(clamp01(stamp) * Math.PI) * 0.18;
  const hip = new THREE.Vector3(0, 0.98, 0);
  const chest = new THREE.Vector3(0, 1.42 + breath, 0);
  const sh = [-1, 1].map((s) => new THREE.Vector3(s * 0.27, 1.5 + breath, 0));
  const elbow = sh.map((s, i) => s.clone().add(new THREE.Vector3((i ? 1 : -1) * 0.07, -0.3, 0.04 + arms * 0.12)));
  const hand = elbow.map((e, i) => e.clone().add(new THREE.Vector3((i ? -1 : 1) * arms * 0.2, -0.27 + arms * 0.22, 0.06 + arms * 0.16)));
  const feet = [-1, 1].map((s, i) => new THREE.Vector3(s * 0.15, 0.1 + (i === 1 ? lift : 0), i === 1 ? lift * 0.4 : 0));
  const knee = feet.map((f, i) => new THREE.Vector3(f.x, 0.52 + (i === 1 ? lift * 0.6 : 0), 0.06 + (i === 1 ? lift * 0.5 : 0)));
  return (
    <group position={at} rotation-y={yaw} rotation-z={sway} rotation-x={-0.06 * Math.sin(clamp01(hit) * Math.PI)}>
      {/* legs in padded trousers and big boots */}
      {[0, 1].map((i) => (
        <group key={i}>
          <Seg a={new THREE.Vector3((i ? 1 : -1) * 0.13, 0.95, 0)} b={knee[i]!} r={0.11} mat={suitDark} />
          <Seg a={knee[i]!} b={feet[i]!.clone().add(new THREE.Vector3(0, 0.12, 0))} r={0.1} mat={suitDark} />
          <RoundedBox args={[0.17, 0.2, 0.36]} radius={0.06} smoothness={3} position={[feet[i]!.x, feet[i]!.y + 0.02, feet[i]!.z + 0.06]} material={boot} castShadow />
          <RoundedBox args={[0.19, 0.06, 0.39]} radius={0.02} smoothness={2} position={[feet[i]!.x, feet[i]!.y - 0.08, feet[i]!.z + 0.06]} material={std("sole", "#141414", 0.9)} castShadow />
        </group>
      ))}
      {/* the parka: a puffed body with a hem and a front zip */}
      <mesh position={[0, 1.22 + breath / 2, 0]} scale={[1, 1, 0.78]} material={suit} castShadow receiveShadow><capsuleGeometry args={[0.27, 0.5, 8, 20]} /></mesh>
      <mesh position={[0, 0.9, 0]} scale={[1, 0.35, 0.8]} material={suitDark} castShadow><cylinderGeometry args={[0.3, 0.33, 0.3, 20]} /></mesh>
      <mesh position={[0, 1.25, 0.215]} material={std("zip", "#8b9096", 0.4, 0.6)}><boxGeometry args={[0.02, 0.55, 0.01]} /></mesh>
      {/* frost crust on the chest */}
      {/* frost crust: ice crystals that spread out from the middle of the chest as `frost` rises */}
      {frost > 0.02 && Array.from({ length: 46 }, (_, i) => {
        const a = random(`jfa${i}`) * TAU, d = Math.sqrt(random(`jfd${i}`));
        const k = clamp01(frost * 1.8 - d * 0.8);
        if (k <= 0.03) return null;
        const px = Math.cos(a) * d * 0.22, py = Math.sin(a) * d * 0.24;
        const z = 0.205 * Math.sqrt(Math.max(0, 1 - (px / 0.3) ** 2)) + 0.01;
        return (
          <mesh key={i} position={[px, 1.3 + py, z]} rotation-z={random(`jfr${i}`) * TAU} scale={(0.016 + random(`jfs${i}`) * 0.018) * (0.4 + 0.6 * k) * frostSize} material={std("frostx", "#b9e2ff", 0.15, 0, { emissive: "#8fd0ff", emissiveIntensity: 0.35 })}>
            <circleGeometry args={[1, 6]} />
          </mesh>
        );
      })}
      {/* arms */}
      {[0, 1].map((i) => (
        <group key={i}>
          <Seg a={sh[i]!} b={elbow[i]!} r={0.085} mat={suit} />
          <Seg a={elbow[i]!} b={hand[i]!} r={0.078} mat={suit} />
          <mesh position={hand[i]!} scale={[1, 1.15, 1]} material={glove} castShadow><sphereGeometry args={[0.075, 14, 10]} /></mesh>
        </group>
      ))}
      {/* scarf, hood, balaclava face with goggles */}
      <mesh position={[0, 1.6 + breath, 0.02]} material={scarf} castShadow><torusGeometry args={[0.13, 0.06, 10, 22]} /></mesh>
      <group position={[0, 1.79 + breath, 0]} rotation-y={turn}>
        <mesh scale={[1, 1.1, 1]} material={suit} castShadow><sphereGeometry args={[0.17, 24, 18]} /></mesh>
        <mesh position={[0, -0.02, 0.06]} scale={[0.95, 1.0, 0.9]} material={std("bala", "#2f332a", 0.95)}><sphereGeometry args={[0.135, 20, 14]} /></mesh>
        <mesh position={[0, 0.02, 0.135]} rotation-x={Math.PI / 2} scale={[1.1, 1, 0.55]} material={goggle}><cylinderGeometry args={[0.1, 0.1, 0.06, 24]} /></mesh>
        <mesh position={[0, 0.02, 0.1]} rotation-x={Math.PI / 2} material={std("strap", "#222", 0.8)}><torusGeometry args={[0.145, 0.012, 6, 24]} /></mesh>
        {/* the hood's fur rim */}
        <mesh position={[0, 0, 0.05]} material={std("fur", "#d8d2c4", 1)}><torusGeometry args={[0.15, 0.035, 8, 22]} /></mesh>
      </group>
    </group>
  );
};

// ---- heat and air ---------------------------------------------------------------------------------------

/** warm particles leaving a body: from points around `from` (spread `r`), flying along `dir` with a little scatter,
 * fading over `life` frames; `rate` 0..1 how many are out; `cool` turns them blue as they age (heat lost) */
export const HeatWisps: React.FC<{ from: V3; r?: number; dir: V3; t: number; rate: number; n?: number; life?: number; size?: number; seed?: string; cool?: boolean; jitter?: number; streak?: number; tint?: string }> = ({
  from, r = 0.3, dir, t, rate, n = 60, life = 40, size = 0.05, seed = "hw", cool = false, jitter = 0.3, streak = 0, tint,
}) => {
  // `streak` > 0 draws each wisp as a solid comet stretched along its flight (length = streak × size), no halo
  const rot = useMemo(() => new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize())), [dir[0], dir[1], dir[2]]);
  if (rate <= 0.02) return null;
  const out: { p: V3; s: number; c: string; o: number }[] = [];
  for (let i = 0; i < n; i++) {
    if (random(`${seed}on${i}`) > rate) continue;
    const off = random(`${seed}o${i}`) * life;
    const age = ((t + off) % life) / life;
    const a = random(`${seed}a${i}`) * TAU, b = random(`${seed}b${i}`) * 2 - 1;
    const rr = r * Math.sqrt(random(`${seed}r${i}`));
    const sx = Math.cos(a) * rr, sy = b * r * 0.9, sz = Math.sin(a) * rr;
    const wob = Math.sin(t * 0.2 + i) * jitter * age;
    out.push({
      p: [from[0] + sx + dir[0] * age + wob * 0.3, from[1] + sy + dir[1] * age + wob * 0.5, from[2] + sz + dir[2] * age],
      s: size * (0.6 + random(`${seed}s${i}`) * 0.8) * (1 - 0.4 * age),
      c: tint ?? (cool ? (age < 0.45 ? "#ff7a1a" : lerpCol("#ff7a1a", "#4f9cff", (age - 0.45) / 0.55)) : (age < 0.5 ? "#ffa040" : "#ff7a26")),
      o: Math.min(1, Math.min(1, age * 6) * (1 - age) * (streak > 0 ? 1.4 : 0.95)),
    });
  }
  return (
    <group userData={{ noClip: true }}>
      {out.map((d, i) => streak > 0 ? (
        <mesh key={i} position={d.p} rotation={rot} material={basic(d.c, Math.round(d.o * 10) / 10)}><capsuleGeometry args={[d.s * 0.55, d.s * streak, 3, 8]} /></mesh>
      ) : (
        <group key={i} position={d.p}>
          <mesh scale={d.s} material={basic(d.c, Math.round(d.o * 10) / 10)}><sphereGeometry args={[1, 10, 8]} /></mesh>
          <mesh scale={d.s * 2.1} material={basic(d.c, Math.round(d.o * 2.5) / 10)}><sphereGeometry args={[1, 10, 8]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** wind streaks rushing along +x past a point: thin white dashes at frame t, `k` how strong the wind is */
export const WindStreaks: React.FC<{ c: V3; t: number; k: number; box?: V3; n?: number; speed?: number; seed?: string; bendR?: number; color?: string; thick?: number }> = ({
  c, t, k, box = [10, 4, 4], n = 50, speed = 0.4, seed = "ws", bendR = 0, color = "#ffffff", thick = 0.008,
}) => {
  if (k <= 0.02) return null;
  return (
    <group userData={{ noClip: true }}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = random(`${seed}x${i}`), y0 = random(`${seed}y${i}`) - 0.5, z0 = random(`${seed}z${i}`) - 0.5;
        const u = (x0 + t * speed * (0.8 + random(`${seed}v${i}`) * 0.5) / box[0]) % 1;
        let x = c[0] - box[0] / 2 + u * box[0];
        let y = c[1] + y0 * box[1];
        const z = c[2] + z0 * box[2];
        let rz = Math.PI / 2;
        // streaks round a cylinder of radius bendR at c (axis z): those heading into it are spread over a band just
        // outside its surface and turned along it, so the flow is seen parting round the shell
        if (bendR > 0) {
          const dx = x - c[0], dy = y - c[1];
          const d = Math.hypot(dx, dy);
          const R = bendR * 1.6;
          if (d < R) {
            const nd = bendR * 1.06 + (d / R) * (R - bendR * 1.06);
            const s = nd / Math.max(0.001, d);
            x = c[0] + dx * s; y = c[1] + dy * s;
            const th = Math.atan2(dy, dx);
            let tx = -Math.sin(th), ty = Math.cos(th);
            if (tx < 0) { tx = -tx; ty = -ty; }
            const w = 1 - d / R;
            const vx = 1 - w + tx * w, vy = ty * w;
            rz = Math.atan2(vy, vx) - Math.PI / 2;
          }
        }
        const len = (0.25 + random(`${seed}l${i}`) * 0.5) * (0.5 + k * 0.7);
        const o = Math.sin(u * Math.PI) * 0.7 * k;
        return (
          <mesh key={i} position={[x, y, z]} rotation-z={rz} material={basic(color, Math.round(o * 10) / 10)}>
            <capsuleGeometry args={[thick, len, 2, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- the cut-open sleeve ----------------------------------------------------------------------------------

/** the sleeve's radii, metres (a giant section): skin core, base layer, fleece, shell */
export const SLEEVE = { skin: 0.42, base: 0.5, fleece: 0.92, shell: 1.0, len: 2.4 };

/** A giant cut-open sleeve lying along z with its cut face toward +z at z = 0, on a low steel cradle. Each layer
 * grows on its own 0..1 (`base`, `fleece`, `shell`); `sweat` 0..1 raises beads on the skin, `wick` 0..1 pulls them
 * out through the base layer; `bubbles` 0..1 fills the fleece with air bubbles, `still` 0..1 stops them drifting;
 * `heat` 0..1 sends heat dots out of the skin (stopped by still air unless `wet`); `wet` 0..1 soaks the fleece
 * dark and pushes the bubbles out (`push` 0..1); `cold` 0..1 turns the skin from warm to cold blue. */
export const Sleeve: React.FC<{
  t: number; base: number; fleece: number; shell: number; sweat?: number; wick?: number; bubbles?: number; still?: number;
  heat?: number; wet?: number; push?: number; cold?: number; hit?: number; hand?: boolean;
}> = ({ t, base, fleece, shell, sweat = 0, wick = 0, bubbles = 0, still = 0, heat = 0, wet = 0, push = 0, cold = 0, hit = 0, hand = false }) => {
  const L = SLEEVE.len;
  const skinCol = lerpCol("#c8805c", "#8fb0d8", cold);
  const skin = std(`skin${skinCol}`, skinCol, 0.55, 0, { emissive: "#ff5a10", emissiveIntensity: (1 - cold) * 0.25 });
  const baseM = std("base", "#3c7bd6", 0.8);
  const fleeceCol = lerpCol("#e8dcc4", "#7c7465", wet);
  const fleeceM = std(`fl${fleeceCol}`, fleeceCol, 0.98);
  const shellM = std("shell", "#d6e3ef", 0.4);
  const red = std("cutred", "#c8342a", 0.6);
  // a layer is a tube from r0 to r1 that slides out along z on its k
  const Layer: React.FC<{ r0: number; r1: number; k: number; m: THREE.Material; face: THREE.Material }> = ({ r0, r1, k, m, face }) => {
    if (k <= 0.01) return null;
    const rr = r0 + (r1 - r0) * clamp01(k * 1.3);
    const len = L * clamp01(k);
    return (
      <group>
        <mesh position={[0, 0, -len / 2]} rotation-x={Math.PI / 2} material={m} castShadow receiveShadow>
          <cylinderGeometry args={[rr, rr, len, 48, 1, true]} />
        </mesh>
        <mesh position={[0, 0, 0.002]} material={face}><ringGeometry args={[r0, rr, 64]} /></mesh>
        <mesh position={[0, 0, 0.003]} material={red}><ringGeometry args={[rr - 0.006, rr, 64]} /></mesh>
      </group>
    );
  };
  const squash = 1 + 0.04 * Math.sin(clamp01(hit) * Math.PI);
  // fibres: little curls in the fleece ring on the cut face
  const fibres = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    a: random(`slfa${i}`) * TAU, r: SLEEVE.base + 0.04 + random(`slfr${i}`) * (SLEEVE.fleece - SLEEVE.base - 0.08), rot: random(`slfo${i}`) * TAU, s: 0.03 + random(`slfs${i}`) * 0.03,
  })), []);
  const bub = useMemo(() => Array.from({ length: 64 }, (_, i) => ({
    a: random(`slba${i}`) * TAU, r: SLEEVE.base + 0.06 + random(`slbr${i}`) * (SLEEVE.fleece - SLEEVE.base - 0.12), s: 0.018 + random(`slbs${i}`) * 0.018, ph: random(`slbp${i}`) * TAU,
  })), []);
  const beads = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ a: (i / 22) * TAU + random(`slsa${i}`) * 0.2, d: random(`slsd${i}`) })), []);
  const dots = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ a: random(`slha${i}`) * TAU, ph: random(`slhp${i}`), sp: 0.7 + random(`slhs${i}`) * 0.6 })), []);
  const fleeceShown = clamp01(fleece * 1.3);
  const wall = SLEEVE.base + (SLEEVE.fleece - SLEEVE.base) * fleeceShown;
  return (
    <group scale={squash}>
      {/* cradle */}
      <group position={[0, -SLEEVE.shell - 0.05, -L / 2]}>
        {[-L * 0.35, L * 0.35].map((z) => (
          <mesh key={z} position={[0, 0.25, z]} material={std("cradle", "#4a5058", 0.45, 0.7)} castShadow><BevelGeometry args={[1.5, 0.5, 0.12]} /></mesh>
        ))}
        <mesh position={[0, -0.02, 0]} material={std("cradlebase", "#3a3f45", 0.5, 0.6)} castShadow receiveShadow><BevelGeometry args={[1.8, 0.08, L * 0.9]} /></mesh>
      </group>
      {/* skin core */}
      <mesh position={[0, 0, -L / 2]} rotation-x={Math.PI / 2} material={skin} castShadow><cylinderGeometry args={[SLEEVE.skin, SLEEVE.skin, L, 48]} /></mesh>
      <mesh position={[0, 0, 0.001]} material={skin}><circleGeometry args={[SLEEVE.skin, 48]} /></mesh>
      <mesh position={[0, 0, 0.002]} material={std("musc", lerpCol("#b5543f", "#6f86a8", cold), 0.6)}><circleGeometry args={[SLEEVE.skin * 0.82, 48]} /></mesh>
      <mesh position={[0.05, 0.03, 0.003]} material={std("bone", "#efe7d6", 0.5)}><circleGeometry args={[SLEEVE.skin * 0.28, 32]} /></mesh>
      <Layer r0={SLEEVE.skin} r1={SLEEVE.base} k={base} m={baseM} face={baseM} />
      <Layer r0={SLEEVE.base} r1={SLEEVE.fleece} k={fleece} m={fleeceM} face={fleeceM} />
      <Layer r0={SLEEVE.fleece} r1={SLEEVE.shell} k={shell} m={shellM} face={shellM} />
      {/* the shell closes like a jacket: a zip along its top, its pull riding at the shell's leading edge */}
      {shell > 0.02 && shell < 0.995 && (
        <group>
          <mesh position={[0, SLEEVE.fleece + (SLEEVE.shell - SLEEVE.fleece) * clamp01(shell * 1.3) + 0.012, -(L * shell) / 2]} material={std("zipt", "#2c3238", 0.5, 0.5)}><boxGeometry args={[0.07, 0.025, L * shell]} /></mesh>
          <mesh position={[0, SLEEVE.fleece + (SLEEVE.shell - SLEEVE.fleece) * clamp01(shell * 1.3) + 0.05, -L * shell + 0.06]} rotation-x={-0.4} material={std("zipp", "#9aa3ab", 0.3, 0.8)} castShadow><boxGeometry args={[0.12, 0.05, 0.22]} /></mesh>
        </group>
      )}
      {shell >= 0.995 && <mesh position={[0, SLEEVE.shell + 0.012, -L / 2]} material={std("zipt", "#2c3238", 0.5, 0.5)}><boxGeometry args={[0.07, 0.025, L]} /></mesh>}
      {/* fleece fibres on the face */}
      {fleece > 0.3 && fibres.map((f, i) => {
        if (f.r > wall - 0.03) return null;
        return (
          <mesh key={i} position={[Math.cos(f.a) * f.r, Math.sin(f.a) * f.r, 0.012]} rotation-z={f.rot + Math.sin(t * 0.05 + i) * 0.1} material={std(`fib${fleeceCol}`, lerpCol("#bfae8e", "#5d564a", wet), 0.9)}>
            <torusGeometry args={[f.s, 0.004, 4, 10, Math.PI * 1.3]} />
          </mesh>
        );
      })}
      {/* air bubbles in the fleece: drift, then sit still; pushed out by water */}
      {bubbles > 0.01 && bub.map((b, i) => {
        if (random(`slbon${i}`) > bubbles) return null;
        const drift = (1 - still) * 0.05;
        const pr = b.r + Math.sin(t * 0.08 + b.ph) * drift + push * (SLEEVE.shell + 0.6 - b.r) * clamp01(push * 1.4 - random(`slbq${i}`) * 0.4);
        const pa = b.a + Math.cos(t * 0.06 + b.ph) * drift * 2;
        const gone = push > 0.85 ? 1 - (push - 0.85) / 0.15 : 1;
        const o = 0.75 * gone;
        if (o <= 0.05) return null;
        return (
          <mesh key={i} position={[Math.cos(pa) * pr, Math.sin(pa) * pr, 0.02 + push * push * (0.15 + 0.5 * random(`slbz${i}`))]} scale={b.s * (1 + 0.15 * Math.sin(t * 0.3 + b.ph) * (1 - still) + 0.6 * push)} material={glass("#dff2ff", Math.round(o * 10) / 10)}>
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
        );
      })}
      {/* water filling the fleece's pockets as it soaks (`wet`), where the air bubbles sat */}
      {wet > 0.05 && bub.map((b, i) => {
        const k = clamp01(wet * 1.5 - random(`slwq${i}`) * 0.5);
        if (k <= 0.03) return null;
        return <mesh key={i} position={[Math.cos(b.a + 0.07) * b.r, Math.sin(b.a + 0.07) * b.r, 0.016]} scale={b.s * 1.35 * k} material={glass("#2f86e6", 0.9)}><sphereGeometry args={[1, 12, 8]} /></mesh>;
      })}
      {/* the arm's mitten at the sleeve's far end, so the cylinder reads as an arm */}
      {hand && (
        <group position={[0, -0.05, -L - 0.55]}>
          <mesh scale={[1.05, 0.8, 0.9]} material={std("mitt", "#4a5040", 0.9)} castShadow><sphereGeometry args={[1, 28, 20]} /></mesh>
          <mesh position={[0.85, 0.35, 0.15]} rotation-z={-0.6} scale={[0.32, 0.55, 0.32]} material={std("mitt", "#4a5040", 0.9)} castShadow><sphereGeometry args={[1, 18, 12]} /></mesh>
          <mesh position={[0, 0, 0.6]} rotation-x={Math.PI / 2} material={std("cuffk", "#d6e3ef", 0.6)} castShadow><torusGeometry args={[0.98, 0.12, 12, 40]} /></mesh>
        </group>
      )}
      {/* sweat beads: rise on the skin, pulled out through the base layer */}
      {sweat > 0.01 && beads.map((b, i) => {
        const r = SLEEVE.skin + 0.01 + wick * (SLEEVE.base + 0.05 - SLEEVE.skin) * clamp01(wick * 1.5 - b.d * 0.5) + wet * (SLEEVE.fleece - SLEEVE.base) * b.d;
        const s = 0.022 * clamp01(sweat * 1.5 - b.d * 0.4);
        if (s <= 0.002) return null;
        return <mesh key={i} position={[Math.cos(b.a) * r, Math.sin(b.a) * r, 0.025]} scale={s} material={glass("#6fb6ff", 0.85)}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
      {/* heat dots: out of the skin; still dry air stops them at the fleece, a wet fleece lets them through */}
      {heat > 0.01 && dots.map((d, i) => {
        if (random(`slhon${i}`) > heat) return null;
        const life = 36;
        const u = ((t * d.sp + d.ph * life) % life) / life;
        const stop = SLEEVE.base + 0.08 + (SLEEVE.fleece - SLEEVE.base) * 0.25 * random(`slhst${i}`);
        const free = SLEEVE.skin + u * (SLEEVE.shell + 0.9 - SLEEVE.skin);
        const blocked = Math.min(free, stop);
        const block = fleeceShown * still * (1 - wet);
        const r = mix(free, blocked, block);
        const c = r > SLEEVE.shell ? lerpCol("#ff8a2a", "#9cc4ff", clamp01((r - SLEEVE.shell) / 0.8)) : "#ff8a2a";
        const o = (1 - u * (1 - block)) * 0.9;
        return (
          <group key={i} position={[Math.cos(d.a) * r, Math.sin(d.a) * r, 0.035]}>
            <mesh scale={0.026} material={basic(c, Math.round(o * 10) / 10)}><sphereGeometry args={[1, 10, 8]} /></mesh>
            <mesh scale={0.055} material={basic(c, Math.round(o * 3) / 10)}><sphereGeometry args={[1, 10, 8]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// ---- the boot cut open ---------------------------------------------------------------------------------

/** A cold-weather boot cut lengthways, its section facing +z, the toe toward +x, standing on ice at y = 0 (a block of
 * ice cut open below it, `ice` 0..1 opens the section). `open` 0..1 opens the boot's section; `cells` 0..1 fills the
 * thick sole with air cells; `heat` 0..1 sends heat dots down from the foot (stopped by the cells as `cells` rises);
 * `drain` 0..1 how much warmth has gone into the ice (a warm stain in it); `stampY` lifts the boot. */
export const BootSection: React.FC<{ t: number; open: number; cells: number; heat: number; ice?: number; drain?: number; stampY?: number; hit?: number }> = ({
  t, open, cells, heat, ice = 1, drain = 0, stampY = 0, hit = 0,
}) => {
  const S = 1 + 0.04 * Math.sin(clamp01(hit) * Math.PI); // metres, a squash on its word
  const sole = { x0: -0.17, x1: 0.19, y0: 0, y1: 0.07 };
  const shellM = std("bootsh", "#2b2d2f", 0.65);
  const linerM = std("liner", "#8e8a7a", 0.95);
  const footM = std("foot", "#c8805c", 0.55, 0, { emissive: "#ff5a10", emissiveIntensity: 0.2 });
  const soleM = std("bsole", "#1a1a1a", 0.9);
  const cellM = glass("#dff2ff", 0.8);
  const iceM = glass("#9cc8ee", 0.55);
  const iceDeep = std("icedeep", "#6c9cc8", 0.2, 0, { transparent: true, opacity: 0.7 });
  const cut = clamp01(open);
  const cellList = useMemo(() => {
    const out: { x: number; y: number; s: number }[] = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) out.push({ x: sole.x0 + 0.025 + i * 0.039 + (r ? 0.018 : 0), y: 0.02 + r * 0.028, s: 0.013 + random(`bc${r}${i}`) * 0.004 });
    return out;
  }, []);
  return (
    <group scale={S}>
      {/* ice block, cut open below the boot */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, -0.55, -0.3]} material={iceM} receiveShadow><boxGeometry args={[1.4, 1.1, 0.6]} /></mesh>
        <mesh position={[0, -0.55, 0.001]} material={iceDeep}><planeGeometry args={[1.4 * Math.max(0.05, ice), 1.1]} /></mesh>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[-0.5 + random(`icl${i}`) * 1, -0.05 - i * 0.075, 0.003]} rotation-z={(random(`ica${i}`) - 0.5) * 0.2} material={basic("#e8f6ff", 0.5)}><planeGeometry args={[0.3 + random(`icw${i}`) * 0.5, 0.004]} /></mesh>
        ))}
        {/* the warm stain that heat leaves in the ice */}
        {/* a soft plume, hottest just under the sole, that soaks down and spreads as `drain` rises */}
        {drain > 0.02 && [0, 1, 2, 3].map((j) => {
          const g = 1 - j * 0.22;
          return (
            <mesh key={j} position={[0.01, -0.02 - (0.06 + 0.1 * j) * drain, 0.004 + j * 0.0005]} scale={[(0.12 + 0.07 * j) * (0.5 + 0.5 * drain), (0.04 + 0.08 * j) * drain + 0.02, 1]} material={basic(j < 2 ? "#ff8a2a" : "#ffb070", Math.round(0.5 * g * drain * 10) / 10)}><circleGeometry args={[1, 32]} /></mesh>
          );
        })}
      </group>
      <group position={[0, stampY, 0]}>
        {/* the boot: thick sole, padded upper and cuff; the near half removed on `open` */}
        <group position={[0, 0, -0.06 * cut]}>
          <RoundedBox args={[0.38, 0.075, 0.14]} radius={0.025} smoothness={3} position={[0.01, 0.0375, 0]} material={soleM} castShadow />
          <RoundedBox args={[0.34, 0.14, 0.13]} radius={0.05} smoothness={3} position={[0.02, 0.14, 0]} material={shellM} castShadow />
          <RoundedBox args={[0.15, 0.24, 0.13]} radius={0.05} smoothness={3} position={[-0.08, 0.3, 0]} material={shellM} castShadow />
          <mesh position={[-0.08, 0.43, 0]} material={std("cuff", "#4b4f45", 0.9)}><torusGeometry args={[0.065, 0.025, 8, 18]} /></mesh>
        </group>
        {/* the section face */}
        {cut > 0.05 && (
          <group position={[0, 0, 0.012]}>
            <mesh position={[0.01, 0.0375, 0]} material={soleM}><planeGeometry args={[0.38 * cut, 0.075]} /></mesh>
            <mesh position={[0.02, 0.15, 0]} material={linerM}><planeGeometry args={[0.34 * cut, 0.15]} /></mesh>
            <mesh position={[-0.08, 0.3, 0]} material={linerM}><planeGeometry args={[0.15 * cut, 0.24]} /></mesh>
            {/* the foot */}
            <mesh position={[0.03, 0.125, 0.002]} scale={[0.14, 0.04, 1]} material={footM}><circleGeometry args={[1, 32]} /></mesh>
            <mesh position={[-0.07, 0.25, 0.002]} scale={[0.045, 0.14, 1]} material={footM}><circleGeometry args={[1, 32]} /></mesh>
            {/* air cells in the sole */}
            {cellList.map((c, i) => {
              const k = clamp01(cells * 1.6 - i / cellList.length * 0.6);
              if (k <= 0.02) return null;
              return <mesh key={i} position={[c.x, c.y, 0.004]} scale={c.s * k} material={cellM}><circleGeometry args={[1, 18]} /></mesh>;
            })}
            {/* heat dots falling from the foot */}
            {heat > 0.02 && Array.from({ length: 16 }, (_, i) => {
              if (random(`bhon${i}`) > heat) return null;
              const life = 30;
              const u = ((t + random(`bhp${i}`) * life) % life) / life;
              const yFree = 0.1 - u * 0.36;
              const stop = 0.085 + random(`bhs${i}`) * 0.012;
              const y = mix(yFree, Math.max(yFree, stop), clamp01(cells));
              const x = -0.08 + random(`bhx${i}`) * 0.2;
              const c = y < 0 ? lerpCol("#ff8a2a", "#7fb4ff", clamp01(-y / 0.25)) : "#ff8a2a";
              const o = (1 - u * (1 - cells)) * 0.9;
              return <mesh key={i} position={[x, y, 0.008]} scale={0.011} material={basic(c, Math.round(o * 10) / 10)}><sphereGeometry args={[1, 8, 6]} /></mesh>;
            })}
          </group>
        )}
      </group>
    </group>
  );
};

/** the jawan's padded trouser leg standing in a boot (put it at the boot's place) */
export const SuitLeg: React.FC<{ heat?: number }> = ({ heat = 0 }) => {
  const m = warmCloth("#c9d0d6", heat);
  return (
    <group>
      <mesh position={[-0.08, 0.75, -0.04]} material={m} castShadow><capsuleGeometry args={[0.1, 0.6, 6, 14]} /></mesh>
      <mesh position={[-0.08, 1.25, -0.04]} material={m} castShadow><capsuleGeometry args={[0.115, 0.35, 6, 14]} /></mesh>
    </group>
  );
};

export default {};
