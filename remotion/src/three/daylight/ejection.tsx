// A fighter jet's zero-zero ejection seat (first made for v-20261214-72): a desert airbase in hard morning light
// (runway with markings, a hangar, a control tower, sand and dunes beyond, heat shimmer); a light single-engine delta
// fighter in grey (lathe fuselage, delta wing, one fin, side intakes, a nozzle that glows on `burner`, roundels, a
// bubble canopy that lifts away on `canopy` 0..1+ and tumbles off past 1, or, with canopy severance, a detonating cord
// that lights across the glass on `cord` and glass that shatters into shards blown clear on `shatter`, frame staying); the cockpit cut open (`cut` hides the near
// skin): a pilot in an olive flight suit and white helmet sitting in the seat, the instrument panel glowing, a
// yellow-and-black firing handle between the knees that he pulls on `pull`; the seat itself (seat pan, back, head box,
// two guide rails behind it, a catapult gun tube that flashes on `gun`, a rocket pack under the pan whose flame burns on
// `rocket`), which rides up the rails on `rail` 0..1 and then flies as a group the caller moves; a small drogue chute
// (`drogue` 0..1) that pulls out a big striped main chute (`main` 0..1); a pilot hanging under the main chute; a seat
// that falls away on its own; and a board on a stand whose label and figure are props.
// Units: metres, y up, the jet's nose toward +x. Pure functions of their props; no figure is typed here.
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

/** the desert morning: the sun low from the east, hard light, warm haze */
export const DESERT_SUN: V3 = [-16, 11, 9];
export const DESERT_FOG = { near: 40, far: 260 };
export const DESERT_FOG_COLOR = "#e9d6b4";

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.6, metal = 0.05, emissive?: string, glow = 0): THREE.Material {
  const g = q(glow, 10);
  const k = `ej${key}|${color}|${rough}|${metal}|${emissive ?? ""}|${g}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = g * 2.4; }
  matCache.set(k, m);
  return m;
}
function basic(color: string, opacity = 1, additive = false): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `ejb${color}|${o}|${additive}`;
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
  if (texCache.size > 300) texCache.clear();
  texCache.set(key, t);
  return t;
}
function fitFont(g: CanvasRenderingContext2D, text: string, max: number, size: number, min = 24): void {
  let s = size;
  g.font = `bold ${s}px Poppins, Arial, sans-serif`;
  while (s > min && g.measureText(text).width > max) { s -= 4; g.font = `bold ${s}px Poppins, Arial, sans-serif`; }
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

// ---- the airbase -------------------------------------------------------------------------------------------

/** the desert airbase: a runway along x with centre dashes, threshold bars and edge lines, a taxiway, sand and dunes,
 * a hangar with an arched roof, a control tower; `shimmer` wobbles the far haze */
export const Airbase: React.FC<{ f: number }> = ({ f }) => {
  const sand = useMemo(() => canvasTex("ej-sand", 512, 512, (g) => {
    g.fillStyle = "#d9b98a"; g.fillRect(0, 0, 512, 512);
    // wind blotches and ripples so the sand reads as sand, not a flat colour
    for (let i = 0; i < 60; i++) { const x = random(`sb${i}`) * 512, y = random(`sc${i}`) * 512, r = 30 + random(`sr${i}`) * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, random(`sk${i}`) < 0.5 ? "rgba(176,140,96,0.55)" : "rgba(240,214,170,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }
    g.lineWidth = 3;
    for (let j = 0; j < 48; j++) { g.strokeStyle = j % 2 ? "rgba(150,118,80,0.45)" : "rgba(250,228,190,0.5)"; g.beginPath(); for (let x = 0; x <= 512; x += 8) { const y = j * 10.7 + Math.sin(x * 0.03 + j) * 5; if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 5000; i++) { const v = random(`sd${i}`); g.fillStyle = v < 0.5 ? "#b89668" : "#efd3a4"; g.fillRect(random(`sx${i}`) * 512, random(`sy${i}`) * 512, 2, 2); }
  }, [60, 60]), []);
  const tar = useMemo(() => canvasTex("ej-tar", 512, 512, (g) => {
    g.fillStyle = "#4e4f52"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) { const v = 58 + Math.floor(random(`ep${i}`) * 34); g.fillStyle = `rgba(${v},${v},${v + 4},0.6)`; g.fillRect(random(`eq${i}`) * 512, random(`er${i}`) * 512, 40 + random(`es${i}`) * 120, 20 + random(`eu${i}`) * 60); }
    g.strokeStyle = "rgba(20,20,22,0.55)"; g.lineWidth = 2;
    for (let i = 0; i < 30; i++) { let x = random(`cx${i}`) * 512, y = random(`cy${i}`) * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (random(`cz${i}${k}`) - 0.5) * 40; y += random(`cw${i}${k}`) * 20; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 3000; i++) { const v = 52 + Math.floor(random(`et${i}`) * 50); g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(random(`ex${i}`) * 512, random(`ey${i}`) * 512, 3, 3); }
  }, [20, 2]), []);
  const sandMat = useMemo(() => new THREE.MeshStandardMaterial({ map: sand, roughness: 0.95 }), [sand]);
  const tarMat = useMemo(() => new THREE.MeshStandardMaterial({ map: tar, roughness: 0.85 }), [tar]);
  const scrub = useMemo(() => Array.from({ length: 160 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    return { p: [-120 + random(`sbx${i}`) * 240, 0.2, side * (17 + random(`sbz${i}`) * 70)] as V3, s: 0.5 + random(`sbs${i}`) * 1.2 };
  }), []);
  const clouds = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ p: [-160 + i * 26 + random(`clx${i}`) * 10, 40 + random(`cly${i}`) * 50, -120 - random(`clz${i}`) * 60] as V3, s: 40 + random(`cls${i}`) * 50 })), []);
  const dunes = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: -160 + i * 22 + random(`dn${i}`) * 10, z: -90 - random(`dz${i}`) * 60, s: 14 + random(`ds${i}`) * 16 })), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]} receiveShadow material={sandMat}><planeGeometry args={[600, 600]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow material={tarMat}><planeGeometry args={[400, 30]} /></mesh>
      {Array.from({ length: 30 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[-150 + i * 10, 0.01, 0]} material={basic("#f2f2ee", 0.9)}><planeGeometry args={[5, 0.4]} /></mesh>)}
      {[-14.2, 14.2].map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.01, z]} material={basic("#f2f2ee", 0.85)}><planeGeometry args={[400, 0.3]} /></mesh>)}
      {Array.from({ length: 8 }, (_, i) => <mesh key={`t${i}`} rotation-x={-Math.PI / 2} position={[-40, 0.01, -11 + i * 3.1]} material={basic("#f2f2ee", 0.9)}><planeGeometry args={[8, 1.4]} /></mesh>)}
      <mesh rotation-x={-Math.PI / 2} position={[20, 0.002, -30]} receiveShadow material={tarMat}><planeGeometry args={[14, 36]} /></mesh>
      {/* hangar */}
      <group position={[30, 0, -52]}>
        <mesh position={[0, 4, 0]} castShadow receiveShadow material={mat("hangw", "#b9b3a4", 0.8, 0.2)}><BevelGeometry args={[30, 8, 22]} /></mesh>
        <mesh position={[0, 8, 0]} rotation-x={Math.PI / 2} castShadow material={mat("hangr", "#8e8f8a", 0.5, 0.5)}><cylinderGeometry args={[11, 11, 30, 24, 1, false, 0, Math.PI]} /></mesh>
        <mesh position={[0, 3.5, 11.05]} material={mat("hangd", "#5c5e5a", 0.6, 0.4)}><planeGeometry args={[24, 7]} /></mesh>
      </group>
      {/* control tower */}
      <group position={[-30, 0, -46]}>
        <mesh position={[0, 7, 0]} castShadow material={mat("tower", "#d8d0bd", 0.85)}><BevelGeometry args={[4, 14, 4]} /></mesh>
        <mesh position={[0, 15, 0]} castShadow material={mat("towtop", "#3a4652", 0.2, 0.4)}><cylinderGeometry args={[3.4, 2.8, 2.4, 8]} /></mesh>
        <mesh position={[0, 16.6, 0]} material={mat("towcap", "#d8d0bd", 0.85)}><cylinderGeometry args={[3.6, 3.6, 0.4, 8]} /></mesh>
        <mesh position={[0, 18, 0]} material={mat("mast", "#c22", 0.5)}><cylinderGeometry args={[0.08, 0.08, 2.4, 6]} /></mesh>
      </group>
      {dunes.map((d, i) => <mesh key={i} position={[d.x, -d.s * 0.7, d.z]} scale={[1.8, 1, 1]} castShadow receiveShadow material={sandMat}><sphereGeometry args={[d.s, 24, 12]} /></mesh>)}
      {/* scrub bushes over the sand on both sides of the runway */}
      {scrub.map((b, i) => <mesh key={`b${i}`} position={b.p} scale={[b.s, b.s * 0.6, b.s]} castShadow material={mat(`scrub${i % 3}`, ["#7d7a45", "#6b6a3c", "#8a7f4c"][i % 3]!, 0.95)}><icosahedronGeometry args={[0.6, 1]} /></mesh>)}
      {/* a few soft clouds so the sky is not a flat sheet */}
      {clouds.map((c, i) => <sprite key={`c${i}`} position={[c.p[0] + f * 0.02, c.p[1], c.p[2]]} scale={[c.s, c.s * 0.35, 1]}><spriteMaterial map={glowTexture()} color="#ffffff" transparent opacity={0.55} depthWrite={false} fog={false} /></sprite>)}
      {/* a windsock */}
      <group position={[-18, 0, -18]}>
        <mesh position={[0, 3, 0]} material={mat("wspole", "#ddd", 0.5, 0.5)}><cylinderGeometry args={[0.05, 0.05, 6, 6]} /></mesh>
        <mesh position={[0.9, 5.8, 0]} rotation-z={-Math.PI / 2 + Math.sin(f * 0.15) * 0.08} material={mat("sock", "#ff6a1a", 0.8)}><cylinderGeometry args={[0.15, 0.3, 1.6, 12, 1, true]} /></mesh>
      </group>
    </group>
  );
};

// ---- the jet ---------------------------------------------------------------------------------------------

export const JET = {
  /** the seat's rails sit at x = cockpit, the pilot's hips at y = hip (in the jet's frame) */
  cockpit: 3.2, hip: 1.72, canopyY: 2.35, len: 13.2,
};

/** IAF roundel texture: saffron, white, green rings */
function roundelTex(): THREE.CanvasTexture {
  return canvasTex("ej-roundel", 128, 128, (g) => {
    const r = [[60, "#ff8a1a"], [40, "#ffffff"], [20, "#138808"]] as const;
    for (const [rad, c] of r) { g.fillStyle = c; g.beginPath(); g.arc(64, 64, rad, 0, TAU); g.fill(); }
  });
}

/** a light single-engine delta fighter; `canopy` 0..1 lifts the canopy up and back, past 1 it tumbles away; `cut`
 * 0..1 turns the fuselage skin to a see-through ghost so the seat shows (`ghost` its opacity, 0.28 by default; lower
 * it for a clear look inside); `burner` glows the nozzle */
export const Fighter: React.FC<{ canopy?: number; cut?: number; burner?: number; cord?: number; shatter?: number; ghost?: number; f: number; children?: React.ReactNode; /** no national markings (a generic jet, not a named air force's) */ plain?: boolean }> = ({ canopy = 0, cut = 0, burner = 0, cord = 0, shatter = 0, ghost: ghostOpacity = 0.28, f, children, plain = false }) => {
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const prof = (u: number) => {
      if (u < 0.18) return 0.06 + 0.8 * Math.sin((u / 0.18) * Math.PI / 2);
      if (u < 0.85) return 0.86;
      return 0.86 - (u - 0.85) / 0.15 * 0.26;
    };
    for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new THREE.Vector2(prof(u), u * JET.len)); }
    return new THREE.LatheGeometry(pts, 40).rotateZ(Math.PI / 2).translate(JET.len / 2, 0, 0);
  }, []);
  const wing = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(2.2, 0); s.lineTo(-4.6, 4.2); s.lineTo(-5.4, 4.2); s.lineTo(-5.6, 0); s.lineTo(-5.4, -4.2); s.lineTo(-4.6, -4.2); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).rotateX(Math.PI / 2);
  }, []);
  const fin = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(-2.6, 3.0); s.lineTo(-3.4, 3.0); s.lineTo(-3.6, 0); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }).translate(0, 0, -0.06);
  }, []);
  const grey = mat("jgrey", "#8f989f", 0.45, 0.35);
  const dark = mat("jdark", "#3b4045", 0.5, 0.4);
  const ghostQ = Math.round(clamp01(ghostOpacity) * 20) / 20;
  const ghost = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9fb4c4", roughness: 0.4, metalness: 0.1, transparent: true, opacity: ghostQ, depthWrite: false, side: THREE.DoubleSide }), [ghostQ]);
  const rt = roundelTex();
  const up = Math.min(1, canopy);
  const away = Math.max(0, canopy - 1);
  return (
    <group>
      {/* fuselage: solid, or a see-through ghost skin when the cockpit is opened (`cut`) so the seat shows inside */}
      <mesh geometry={body} castShadow={cut < 0.5} receiveShadow material={cut < 0.5 ? grey : ghost} position={[0, 1.35, 0]} />
      <mesh geometry={wing} position={[-0.4, 1.05, 0]} castShadow receiveShadow material={grey} />
      <mesh geometry={fin} position={[-2.2, 2.0, 0]} castShadow material={grey} />
      {/* intakes on both sides under the wing root */}
      {[1, -1].map((s) => <mesh key={s} position={[2.0, 1.05, s * 0.85]} rotation-z={Math.PI / 2} castShadow material={dark}><cylinderGeometry args={[0.32, 0.38, 2.2, 16, 1, true]} /></mesh>)}
      {/* nozzle */}
      <mesh position={[-6.65, 1.35, 0]} rotation-z={Math.PI / 2} material={mat("noz", "#4a4440", 0.4, 0.8)}><cylinderGeometry args={[0.55, 0.5, 0.6, 20, 1, true]} /></mesh>
      {burner > 0.02 && <Glow at={[-7.4, 1.35, 0]} s={2.2 * burner} color="#ff9b40" o={0.8} />}
      {/* the radome nose cone */}
      <mesh position={[JET.len / 2 + 0.15, 1.35, 0]} rotation-z={-Math.PI / 2} castShadow material={mat("radome", "#7c848b", 0.5, 0.2)}><coneGeometry args={[0.07, 0.4, 16]} /></mesh>
      {/* roundels on the wings, fin flash */}
      {!plain && [2.6, -2.6].map((z) => <mesh key={z} position={[-3.2, 1.15, z]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.6, 24]} /><meshStandardMaterial map={rt} roughness={0.6} /></mesh>)}
      {!plain && <mesh position={[-4.4, 3.6, 0.07]}><circleGeometry args={[0.38, 24]} /><meshStandardMaterial map={rt} roughness={0.6} /></mesh>}
      {/* roundels on both sides of the fuselage behind the cockpit, and the tricolour fin flash */}
      {!plain && [1, -1].map((s) => <mesh key={`fr${s}`} position={[0.6, 1.45, s * 0.87]} rotation-y={s > 0 ? 0 : Math.PI}><circleGeometry args={[0.36, 24]} /><meshStandardMaterial map={rt} roughness={0.6} /></mesh>)}
      {!plain && ["#ff8a1a", "#ffffff", "#138808"].map((c, i) => [1, -1].map((s) => <mesh key={`ff${i}${s}`} position={[-3.3 - i * 0.28, 2.55, s * 0.07]} rotation-y={s > 0 ? 0 : Math.PI}><planeGeometry args={[0.26, 0.7]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>))}
      {/* the canopy: a bubble on a frame, hinged at the back */}
      <group position={[JET.cockpit - 1.2 - away * 1.6, JET.canopyY - 0.6 + up * 0.9 + away * (3 - away * 1.2), 0]} rotation-z={up * 0.5 + away * 2.6}>
        {shatter <= 0.001 && <mesh position={[1.2, 0.6, 0]} scale={[2.0, 0.6, 0.62]} castShadow>
          <sphereGeometry args={[1, 32, 16, 0, TAU, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#b8d6e8" roughness={0.05} metalness={0} transmission={0.6} transparent opacity={0.45} thickness={0.05} />
        </mesh>}
        {/* the severance cord: a zig-zag line on the glass that burns bright from the back to the front on `cord` */}
        {cord > 0.01 && shatter < 0.5 && Array.from({ length: 24 }, (_, i) => {
          const u = i / 23;
          if (u > clamp01(cord)) return null;
          const th = 0.25 + u * 2.6, ph = (i % 2 ? 0.35 : -0.35);
          return <Glow key={i} at={[1.2 + Math.cos(th) * 1.95 * 0.98, 0.6 + Math.sin(th) * 0.58 * Math.cos(ph), Math.sin(ph) * 0.6 * Math.sin(th)]} s={0.22 + 0.2 * (u > cord - 0.08 ? 1 : 0)} color="#fff1a8" o={1} />;
        })}
        {/* the shattered glass: shards blown up and out from where they sat */}
        {shatter > 0.001 && Array.from({ length: 40 }, (_, i) => {
          const th = random(`sh-t${i}`) * Math.PI, ph = (random(`sh-p${i}`) - 0.5) * Math.PI * 0.9;
          const base: V3 = [1.2 + Math.cos(th) * 2.0, 0.6 + Math.sin(th) * 0.6 * Math.cos(ph), Math.sin(ph) * 0.62 * Math.sin(th)];
          const t = clamp01(shatter) * 1.6;
          const out: V3 = [base[0] + (base[0] - 1.2) * 0.6 * t, base[1] + (1.5 + random(`sh-u${i}`) * 2) * t - 1.2 * t * t, base[2] + base[2] * 2.2 * t];
          return <mesh key={i} position={out} rotation={[t * 6 * random(`sh-a${i}`), t * 5, t * 4 * random(`sh-b${i}`)]} material={basic("#cfe6f2", 0.6 * (1 - clamp01(shatter - 0.6) * 2.5))}><tetrahedronGeometry args={[0.07 + random(`sh-s${i}`) * 0.07, 0]} /></mesh>;
        })}
        <mesh position={[1.2, 0.6, 0]} rotation-x={Math.PI / 2} scale={[2.0, 0.62, 1]} material={dark}><torusGeometry args={[1, 0.03, 6, 40, Math.PI]} /></mesh>
      </group>
      {children}
    </group>
  );
};

// ---- the pilot and the seat ------------------------------------------------------------------------------

const Seg: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const len = va.distanceTo(vb);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return <mesh position={mid.toArray() as V3} quaternion={quat} castShadow material={m}><capsuleGeometry args={[r, Math.max(0.001, len - r * 2), 4, 10]} /></mesh>;
};

/** a seated pilot (hips at the origin, facing +x): olive flight suit, white helmet with a dark visor, oxygen mask,
 * gloves; `pull` 0..1 brings both hands down to the handle between the knees and pulls it up; `hang` 0..1 straightens
 * the legs (hanging under a chute) and lifts the arms to the risers; `detail` (off by default) adds the kit a real
 * fast-jet pilot wears over the suit: a survival vest with pockets, a neck, an oxygen hose from the mask to the
 * chest, thigh pockets and knee boards, the helmet's visor guard and a dark G-suit */
export const Pilot: React.FC<{ pull?: number; hang?: number; detail?: boolean }> = ({ pull = 0, hang = 0, detail = false }) => {
  const suit = mat("suit", "#5f6a45", 0.9);
  const glove = mat("glove", "#2a2622", 0.7);
  const helmet = mat("helmet", "#eef0ee", 0.35, 0.05);
  const visor = mat("visor", "#1c2430", 0.08, 0.6);
  const boot = mat("boot", "#1a1a1a", 0.6);
  const knee: V3 = [0.48 - hang * 0.4, 0.12 - hang * 0.4, 0];
  const foot: V3 = [0.62 - hang * 0.55, -0.38 - hang * 0.55, 0];
  const sh: V3 = [-0.12, 0.62, 0];
  const handle: V3 = [0.34, 0.08 + pull * 0.12, 0];
  const restHand: V3 = [0.45, 0.25, 0];
  const riser: V3 = [-0.05, 1.05, 0];
  const hand = (s: number): V3 => {
    const tgt = hang > 0 ? riser : pull > 0 ? handle : restHand;
    const from = restHand;
    const k = hang > 0 ? hang : pull;
    return [from[0] + (tgt[0] - from[0]) * k, from[1] + (tgt[1] - from[1]) * k, s * (0.18 - 0.12 * k)];
  };
  return (
    <group>
      <Seg a={[0, 0, 0]} b={sh} r={0.2} m={suit} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Seg a={[0, 0, s * 0.12]} b={[knee[0], knee[1], s * 0.13]} r={0.09} m={suit} />
          <Seg a={[knee[0], knee[1], s * 0.13]} b={[foot[0], foot[1], s * 0.13]} r={0.075} m={suit} />
          <RoundedBox args={[0.28, 0.12, 0.12]} radius={0.04} position={[foot[0] + 0.08, foot[1] - 0.04, s * 0.13]} castShadow material={boot} />
          <Seg a={[sh[0], sh[1] - 0.05, s * 0.22]} b={[(sh[0] + hand(s)[0]) / 2 + 0.05, (sh[1] + hand(s)[1]) / 2 - 0.08, s * 0.24]} r={0.065} m={suit} />
          <Seg a={[(sh[0] + hand(s)[0]) / 2 + 0.05, (sh[1] + hand(s)[1]) / 2 - 0.08, s * 0.24]} b={hand(s)} r={0.055} m={suit} />
          {/* a gloved hand, not a ball: a padded mitt with a thumb that wraps toward the other hand */}
          <group position={hand(s)} rotation-z={-0.5 - 0.6 * (hang > 0 ? 0 : pull)}>
            <RoundedBox args={[0.13, 0.06, 0.085]} radius={0.025} position={[0.03, 0, 0]} castShadow material={glove} />
            <Seg a={[0.0, 0.02, -s * 0.035]} b={[0.06, 0.035, -s * 0.06]} r={0.02} m={glove} />
            <Seg a={[-0.05, 0, 0]} b={[-0.1, 0.01, 0]} r={0.045} m={glove} />
          </group>
        </group>
      ))}
      {/* harness straps */}
      <mesh position={[0.08, 0.35, 0]} rotation-z={0.15} material={mat("strap", "#2f3a52", 0.8)}><boxGeometry args={[0.03, 0.55, 0.42]} /></mesh>
      {detail && (
        <group>
          {/* survival vest over the chest, two pockets and a light on it */}
          <RoundedBox args={[0.2, 0.36, 0.44]} radius={0.05} position={[0.03, 0.42, 0]} rotation-z={0.12} castShadow material={mat("vest", "#3e4632", 0.85)} />
          {[0.11, -0.11].map((z) => <RoundedBox key={z} args={[0.05, 0.11, 0.12]} radius={0.02} position={[0.14, 0.36, z]} rotation-z={0.12} material={mat("vpock", "#353c2b", 0.85)} />)}
          <mesh position={[0.15, 0.52, 0.14]} material={mat("vlight", "#c9a43a", 0.5)}><boxGeometry args={[0.03, 0.04, 0.05]} /></mesh>
          {/* the neck under the helmet */}
          <Seg a={[-0.1, 0.66, 0]} b={[-0.09, 0.8, 0]} r={0.075} m={suit} />
          {/* oxygen hose from the mask down to the chest connector */}
          <Seg a={[0.16, 0.8, 0.02]} b={[0.17, 0.62, 0.08]} r={0.022} m={mat("hose", "#2b2d2f", 0.6)} />
          <Seg a={[0.17, 0.62, 0.08]} b={[0.12, 0.48, 0.16]} r={0.022} m={mat("hose", "#2b2d2f", 0.6)} />
          {/* G-suit over the legs, thigh pockets, a knee board on the right thigh */}
          {[1, -1].map((s) => (
            <group key={`g${s}`}>
              <Seg a={[0.06, 0.02, s * 0.12]} b={[knee[0] * 0.8, knee[1] * 0.8, s * 0.13]} r={0.1} m={mat("gsuit", "#4b5338", 0.9)} />
              <RoundedBox args={[0.14, 0.08, 0.06]} radius={0.02} position={[knee[0] * 0.5, knee[1] * 0.5 + 0.08, s * 0.2]} material={mat("tpock", "#3d442e", 0.85)} />
            </group>
          ))}
          <mesh position={[knee[0] * 0.55, knee[1] * 0.55 + 0.1, 0.13]} rotation-z={Math.atan2(knee[1], knee[0])} material={mat("kboard", "#d8d4c6", 0.7)}><boxGeometry args={[0.16, 0.01, 0.11]} /></mesh>
        </group>
      )}
      {/* head */}
      <group position={[-0.08, 0.92, 0]}>
        <mesh castShadow material={helmet}><sphereGeometry args={[0.16, 24, 18]} /></mesh>
        <mesh position={[0.005, -0.005, 0]} material={visor}><sphereGeometry args={[0.165, 24, 14, Math.PI / 2, Math.PI, 0.78, 0.82]} /></mesh>
        <mesh position={[0.04, 0.09, 0]} rotation-z={-0.35} material={mat("vcover", "#d9dcd6", 0.4)}><boxGeometry args={[0.1, 0.03, 0.26]} /></mesh>
        <mesh position={[0.14, -0.1, 0]} rotation-z={-1.2} material={mat("mask", "#4a5048", 0.7)}><coneGeometry args={[0.06, 0.12, 12]} /></mesh>
        {detail && <mesh position={[-0.02, 0.12, 0]} rotation-z={-0.2} material={mat("hstripe", "#c9a43a", 0.5)}><boxGeometry args={[0.2, 0.025, 0.05]} /></mesh>}
      </group>
    </group>
  );
};

/** the ejection seat in its own frame (the pan's front edge at +x, the pan at y = 0): pan, back, head box, two
 * guide rollers, a yellow-and-black firing handle at the pan's front (`pull` lifts it), the catapult gun tube behind
 * (`gun` flashes its base), a rocket pack under the pan (`rocket` 0..1 burns its nozzles downward), and an optional
 * pilot (`pilot`); `detail` (off by default) adds a real seat's parts: side beams up the back, the bucket's side walls,
 * the drogue gun on the head box, a yellow-and-black head-box band and the leg-restraint lines at the pan's front */
export const EjectSeat: React.FC<{ pull?: number; gun?: number; rocket?: number; pilot?: boolean; hang?: number; f: number; detail?: boolean }> = ({ pull = 0, gun = 0, rocket = 0, pilot = true, hang = 0, f, detail = false }) => {
  const frame = mat("sframe", "#3a3f3a", 0.5, 0.5);
  const cush = mat("scush", "#2b3329", 0.9);
  const yb = useMemo(() => canvasTex("ej-yb", 64, 64, (g) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#111" : "#f4c21a"; g.save(); g.translate(i * 8, 0); g.transform(1, 0, -1, 1, 0, 0); g.fillRect(0, 0, 8, 64); g.restore(); }
  }, [2, 1]), []);
  const flick = 0.75 + 0.25 * Math.sin(f * 1.7);
  return (
    <group>
      <RoundedBox args={[0.6, 0.12, 0.58]} radius={0.03} position={[0.1, 0, 0]} castShadow material={frame} />
      <RoundedBox args={[0.5, 0.08, 0.5]} radius={0.03} position={[0.1, 0.09, 0]} material={cush} />
      <RoundedBox args={[0.14, 1.0, 0.58]} radius={0.03} position={[-0.25, 0.55, 0]} castShadow material={frame} />
      <RoundedBox args={[0.08, 0.85, 0.48]} radius={0.03} position={[-0.15, 0.55, 0]} material={cush} />
      <RoundedBox args={[0.26, 0.4, 0.5]} radius={0.04} position={[-0.26, 1.24, 0]} castShadow material={mat("hbox", "#4a4f46", 0.6, 0.3)} />
      {/* the yellow-and-black firing handle loop at the pan's front */}
      <group position={[0.42, 0.04 + pull * 0.16, 0]}>
        <mesh rotation-y={Math.PI / 2}><torusGeometry args={[0.09, 0.018, 8, 20, Math.PI]} /><meshStandardMaterial map={yb} roughness={0.5} /></mesh>
      </group>
      {/* the catapult gun behind the back: a tube along the rails */}
      <mesh position={[-0.42, 0.45, 0]} castShadow material={mat("gun", "#6b7076", 0.35, 0.8)}><cylinderGeometry args={[0.05, 0.05, 1.3, 12]} /></mesh>
      {gun > 0.02 && <Glow at={[-0.42, -0.2, 0]} s={1.6 * gun} color="#ffd080" o={0.9} />}
      {/* rollers */}
      {[0.25, 0.95].map((y) => [1, -1].map((s) => <mesh key={`${y}${s}`} position={[-0.36, y, s * 0.24]} rotation-x={Math.PI / 2} material={mat("roll", "#222", 0.4, 0.6)}><cylinderGeometry args={[0.04, 0.04, 0.05, 10]} /></mesh>))}
      {/* the rocket pack under the pan, its two nozzles pointing down and a little back */}
      <RoundedBox args={[0.5, 0.1, 0.46]} radius={0.02} position={[0.05, -0.11, 0]} castShadow material={mat("rpack", "#59605a", 0.4, 0.6)} />
      {[0.14, -0.14].map((z) => <mesh key={z} position={[-0.05, -0.2, z]} material={mat("rnoz", "#2c2c2c", 0.4, 0.8)}><coneGeometry args={[0.05, 0.1, 10, 1, true]} /></mesh>)}
      {rocket > 0.02 && [0.14, -0.14].map((z) => (
        <group key={z}>
          <mesh position={[-0.1, -0.55 * rocket * flick - 0.25, z]} rotation-z={-0.15}><coneGeometry args={[0.06, 0.7 * rocket * flick, 12]} /><meshBasicMaterial color="#ffd27a" transparent opacity={0.9} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
          <Glow at={[-0.1, -0.35, z]} s={1.2 * rocket} color="#ffb050" o={0.9} />
        </group>
      ))}
      {rocket > 0.02 && <pointLight position={[0, -0.5, 0.3]} intensity={20 * rocket} distance={6} color="#ffb060" />}
      {detail && (
        <group>
          {/* the two side beams up the back, carrying the rollers */}
          {[0.3, -0.3].map((z) => <mesh key={`sb${z}`} position={[-0.31, 0.68, z]} castShadow material={mat("sbeam", "#2c302c", 0.45, 0.6)}><boxGeometry args={[0.09, 1.36, 0.035]} /></mesh>)}
          {/* the bucket's side walls */}
          {[0.3, -0.3].map((z) => <RoundedBox key={`sw${z}`} args={[0.58, 0.2, 0.03]} radius={0.01} position={[0.06, 0.1, z]} castShadow material={frame} />)}
          {/* the drogue gun on the head box's side, and a yellow-and-black band round the head box */}
          <mesh position={[-0.3, 1.28, 0.28]} castShadow material={mat("dgun", "#7a7f84", 0.35, 0.8)}><cylinderGeometry args={[0.035, 0.035, 0.36, 12]} /></mesh>
          <mesh position={[-0.26, 1.42, 0]}><boxGeometry args={[0.27, 0.05, 0.51]} /><meshStandardMaterial map={yb} roughness={0.5} /></mesh>
          {/* leg-restraint lines from the pan's front */}
          {[0.12, -0.12].map((z) => <mesh key={`lr${z}`} position={[0.4, -0.04, z]} rotation-z={0.5} material={mat("lline", "#c9c4b4", 0.8)}><cylinderGeometry args={[0.008, 0.008, 0.16, 6]} /></mesh>)}
        </group>
      )}
      {pilot && <group position={[0, 0.18, 0]}><Pilot pull={pull} hang={hang} detail={detail} /></group>}
    </group>
  );
};

/** the guide rails behind the seat (in the jet's frame), two steel channels rising from the cockpit floor */
export const SeatRails: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <group position={[JET.cockpit - 0.36, JET.hip - 0.4, 0]}>
    {[0.24, -0.24].map((z) => <mesh key={z} position={[0, 1.0, z]} castShadow material={mat("rail", "#9aa1a8", 0.3, 0.9, "#7fd3ff", glow)}><boxGeometry args={[0.05, 2.0, 0.06]} /></mesh>)}
  </group>
);

/** the instrument panel and glare shield in front of the pilot, screens glowing */
export const Panel: React.FC<{ f: number }> = ({ f }) => (
  <group position={[JET.cockpit + 0.95, JET.hip + 0.35, 0]}>
    <RoundedBox args={[0.12, 0.5, 0.8]} radius={0.03} castShadow material={mat("panel", "#26292c", 0.6, 0.2)} />
    {[-0.2, 0.2].map((z) => <mesh key={z} position={[-0.065, 0.02, z]} rotation-y={-Math.PI / 2} material={basic(z > 0 ? "#3ad17a" : "#47b6ff", 0.75 + 0.2 * Math.sin(f * 0.2 + z * 5))}><planeGeometry args={[0.26, 0.2]} /></mesh>)}
    <mesh position={[0.05, 0.3, 0]} material={mat("glare", "#1a1c1e", 0.7)}><BevelGeometry args={[0.3, 0.05, 0.85]} /></mesh>
  </group>
);


/** two round cockpit dials side by side (height and speed), tick marks only and no numbers; needles at `a` and `b`
 * 0..1 of their sweep (0 rests on the stop); `glow` lights their faces */
export const Dials: React.FC<{ a: number; b: number; glow?: number; labels?: [string, string] }> = ({ a, b, glow = 0, labels = ["ALT", "SPEED"] }) => {
  const face = (label: string) => canvasTex(`ej-dial-${label}`, 256, 256, (g) => {
    g.fillStyle = "#111417"; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill();
    g.strokeStyle = "#dfe6ea"; g.lineWidth = 4;
    for (let i = 0; i <= 20; i++) {
      const t = -Math.PI * 1.25 + (i / 20) * Math.PI * 1.5;
      const r0 = i % 5 ? 98 : 86;
      g.beginPath(); g.moveTo(128 + Math.cos(t) * r0, 128 + Math.sin(t) * r0); g.lineTo(128 + Math.cos(t) * 112, 128 + Math.sin(t) * 112); g.stroke();
    }
    g.fillStyle = "#c62828"; g.beginPath(); g.arc(128 + Math.cos(-Math.PI * 1.25) * 105, 128 + Math.sin(-Math.PI * 1.25) * 105, 8, 0, TAU); g.fill();
    g.fillStyle = "#9fdcff"; g.font = "bold 30px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.fillText(label, 128, 190);
  });
  const dial = (x: number, k: number, label: string) => {
    const ang = Math.PI * 1.25 - clamp01(k) * Math.PI * 1.5; // screen angle, counter-clockwise from +x
    return (
      <group position={[0, 0, x]}>
        <mesh rotation-y={Math.PI / 2} material={mat("dialrim", "#2a2d30", 0.4, 0.6)}><torusGeometry args={[0.13, 0.015, 8, 32]} /></mesh>
        <mesh rotation-y={Math.PI / 2}><circleGeometry args={[0.13, 32]} /><meshStandardMaterial map={face(label)} roughness={0.4} emissive="#9fdcff" emissiveIntensity={0.15 * glow} /></mesh>
        <group rotation-x={-(ang - Math.PI / 2)} position={[0.005, 0, 0]}>
          <mesh position={[0, 0.05, 0]} material={basic("#ffffff", 1)}><boxGeometry args={[0.004, 0.1, 0.008]} /></mesh>
        </group>
      </group>
    );
  };
  return (
    <group>
      <RoundedBox args={[0.06, 0.36, 0.7]} radius={0.02} position={[-0.04, 0, 0]} material={mat("dialbox", "#1e2124", 0.6, 0.3)} />
      {dial(0.17, a, labels[0])}
      {dial(-0.17, b, labels[1])}
    </group>
  );
};

// ---- the chutes -----------------------------------------------------------------------------------------

/** a parachute canopy over the origin, its lines running down to `to` (a point below); `open` 0..1 inflates it
 * from a streamer into a dome; `r` its full radius; stripes alternate `a` and `b` */
export const Chute: React.FC<{ open: number; r: number; to: V3; a?: string; b?: string; f: number }> = ({ open, r, to, a = "#f2f2ee", b = "#ff7a1a", f }) => {
  const o = clamp01(open);
  const breathe = 1 + 0.03 * Math.sin(f * 0.25) * o;
  const rr = r * (0.15 + 0.85 * o) * breathe;
  const h = r * (1.6 - 1.0 * o);
  const gores = 12;
  return (
    <group>
      {Array.from({ length: gores }, (_, i) => (
        <mesh key={i} scale={[rr, h * 0.5, rr]} castShadow>
          <sphereGeometry args={[1, 6, 10, (i / gores) * TAU, TAU / gores, 0, Math.PI / 2 * (0.6 + 0.4 * o)]} />
          <meshStandardMaterial color={i % 2 ? a : b} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {Array.from({ length: 8 }, (_, i) => {
        const ang = (i / 8) * TAU;
        const top: V3 = [Math.cos(ang) * rr * 0.95, h * 0.05, Math.sin(ang) * rr * 0.95];
        return <Seg key={i} a={top} b={to} r={0.008} m={mat("cline", "#e8e8e0", 0.8)} />;
      })}
    </group>
  );
};

// ---- the board -------------------------------------------------------------------------------------------

function boardTex(label: string, text: string, k: number): THREE.CanvasTexture {
  k = q(k, 8);
  return canvasTex(`ej-board-${label}-${text}-${k}`, 768, 480, (g) => {
    g.fillStyle = "#1f3b2c"; g.fillRect(0, 0, 768, 480);
    g.strokeStyle = "#f4c21a"; g.lineWidth = 14; g.strokeRect(7, 7, 754, 466);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#f4f4ee"; fitFont(g, label, 680, 60, 28); g.fillText(label, 384, 400);
    if (k <= 0) return;
    g.globalAlpha = k;
    g.fillStyle = "#f4c21a"; fitFont(g, text, 680, 220, 60); g.fillText(text, 384, 190);
  });
}

/** a painted board on two legs, its label and figure from props; `k` 0..1 paints the figure on */
export const BaseBoard: React.FC<{ at: V3; label: string; text: string; k: number; yaw?: number }> = ({ at, label, text, k, yaw = 0 }) => {
  const t = boardTex(label, text, k);
  return (
    <group position={at} rotation-y={yaw}>
      {[-1.4, 1.4].map((x) => <mesh key={x} position={[x, 1.0, -0.05]} castShadow material={mat("bleg", "#5a5e62", 0.5, 0.6)}><cylinderGeometry args={[0.07, 0.07, 2.0, 8]} /></mesh>)}
      <mesh position={[0, 2.8, -0.04]} castShadow material={mat("bframe", "#2b2f33", 0.5, 0.4)}><BevelGeometry args={[3.4, 2.15, 0.08]} /></mesh>
      <mesh position={[0, 2.8, 0.005]}><planeGeometry args={[3.3, 2.05]} /><meshStandardMaterial map={t} roughness={0.7} /></mesh>
    </group>
  );
};

/** a puff of dust / smoke at a point: `k` frames since it started */
export const Puff: React.FC<{ at: V3; k: number; color?: string; s?: number; seed?: string }> = ({ at, k, color = "#d8c7a6", s = 1, seed = "pf" }) => {
  if (k < 0 || k > 50) return null;
  const t = k / 50;
  return (
    <group>
      {Array.from({ length: 10 }, (_, i) => {
        const a = random(`${seed}a${i}`) * TAU, r = (0.4 + random(`${seed}r${i}`)) * s * (0.4 + t * 1.6);
        return <mesh key={i} position={[at[0] + Math.cos(a) * r, at[1] + t * s * 0.8 + random(`${seed}y${i}`) * 0.3 * s, at[2] + Math.sin(a) * r]}><sphereGeometry args={[0.35 * s * (0.6 + t), 10, 8]} /><meshStandardMaterial color={color} roughness={1} transparent opacity={0.55 * (1 - t)} depthWrite={false} /></mesh>;
      })}
    </group>
  );
};

export default {};
