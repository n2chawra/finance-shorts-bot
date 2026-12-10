// The launch vehicle (first made for v-20261202-71, ISRO's LVM3 and why it drops its stages): a white three-stage
// rocket with two solid strap-on boosters, a liquid core with two engines, a cryogenic top stage under a wide nose
// cover, and the satellite inside; flames, a smoke trail, separation (boosters swing off and fall, the core drops,
// the nose cover splits); a glass mode that shows the solid fuel in the boosters burning from the bore outward and
// the core's liquid level falling. Places: the Sriharikota-style launch pad on a sandy coast (umbilical tower,
// lightning masts, flame trench, casuarina trees, a board whose figure comes in as a prop), the sea and coast far
// below a climbing rocket, a cloud deck, and the Earth's curve under a black sky. Units: metres. Pure functions of
// the frame; figures come in as props (from `params.fig`), never typed here.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { concreteMap, dirtMap } from "./materials";
import type { V3 } from "./stage";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };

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

/** the rocket's proportions (simplified from the real vehicle: core 4 m wide, boosters 3.2 m, a 5 m nose cover) */
export const RKT = {
  coreR: 2, coreTop: 21, cryoTop: 31.5, fairR: 2.5, fairBase: 32.5, fairCyl: 37.5, top: 43.5,
  bR: 1.6, bX: 3.75, bTop: 22, bNose: 25.5, bBase: -0.5,
};

// ---- skins --------------------------------------------------------------------------------------------

/** white painted skin with panel lines and a faint grime toward the base */
const skinTex = () => canvasTex("rkt-skin", 512, 1024, (g) => {
  g.fillStyle = "#eef0ee"; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 260; i++) {
    g.globalAlpha = 0.05 + random(`sk${i}`) * 0.05;
    g.fillStyle = random(`skc${i}`) > 0.5 ? "#c9cdd0" : "#ffffff";
    g.fillRect(random(`skx${i}`) * 512, random(`sky${i}`) * 1024, 20 + random(`skw${i}`) * 60, 4 + random(`skh${i}`) * 10);
  }
  g.globalAlpha = 0.6; g.strokeStyle = "#8f959a"; g.lineWidth = 3;
  for (let y = 64; y < 1024; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let x = 0; x < 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); }
  const grd = g.createLinearGradient(0, 760, 0, 1024);
  grd.addColorStop(0, "rgba(90,80,70,0)"); grd.addColorStop(1, "rgba(90,80,70,0.35)");
  g.globalAlpha = 1; g.fillStyle = grd; g.fillRect(0, 760, 512, 264);
});

/** the national flag and the agency's name, painted vertically on a booster or the nose cover */
const markTex = () => canvasTex("rkt-mark", 256, 1024, (g) => {
  g.clearRect(0, 0, 256, 1024);
  const fx = 40, fy = 40, fw = 176, fh = 117;
  g.fillStyle = "#ff9933"; g.fillRect(fx, fy, fw, fh / 3);
  g.fillStyle = "#ffffff"; g.fillRect(fx, fy + fh / 3, fw, fh / 3);
  g.fillStyle = "#138808"; g.fillRect(fx, fy + (2 * fh) / 3, fw, fh / 3);
  g.strokeStyle = "#000080"; g.lineWidth = 3;
  g.beginPath(); g.arc(fx + fw / 2, fy + fh / 2, fh / 6 - 2, 0, TAU); g.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    g.beginPath(); g.moveTo(fx + fw / 2, fy + fh / 2); g.lineTo(fx + fw / 2 + Math.cos(a) * (fh / 6 - 2), fy + fh / 2 + Math.sin(a) * (fh / 6 - 2)); g.stroke();
  }
  g.save(); g.translate(128, 620); g.rotate(-Math.PI / 2);
  g.fillStyle = "#1f3f8f"; g.font = "bold 150px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("ISRO", 0, 0);
  g.restore();
});

const useSkin = () => useMemo(() => new THREE.MeshStandardMaterial({ map: skinTex(), roughness: 0.55, metalness: 0.1 }), []);
function skinState(m: THREE.MeshStandardMaterial, glass: number, steel: number) {
  const g = clamp01(glass);
  m.transparent = g > 0.01;
  m.opacity = 1 - 0.82 * g;
  m.depthWrite = g < 0.5;
  m.color.set(steel > 0 ? new THREE.Color("#ffffff").lerp(new THREE.Color("#6d7378"), clamp01(steel)) : "#ffffff");
  m.metalness = 0.1 + 0.6 * clamp01(steel);
  m.roughness = 0.55 - 0.25 * g;
  m.needsUpdate = true;
}

// ---- flame and smoke ------------------------------------------------------------------------------------

const flameMat = (col: string) => new THREE.MeshBasicMaterial({ color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide });

/** a rocket flame pointing down from its nozzle exit (y=0): a white-hot core inside an orange sheath, flickering */
export const Plume: React.FC<{ f: number; k: number; r: number; len: number; seed: string; blue?: boolean }> = ({ f, k, r, len, seed, blue = false }) => {
  const mats = useMemo(() => [flameMat(blue ? "#cfe4ff" : "#fff6d8"), flameMat(blue ? "#5b8cff" : "#ffb347"), flameMat(blue ? "#2a3fb8" : "#ff6a1a")], [blue]);
  if (k <= 0.01) return null;
  const fl = 1 + 0.08 * Math.sin(f * 1.7 + random(seed) * 9) + 0.05 * Math.sin(f * 3.1 + random(`${seed}b`) * 9);
  const L = len * k * fl;
  mats[0]!.opacity = 0.95 * k; mats[1]!.opacity = 0.55 * k; mats[2]!.opacity = 0.28 * k;
  return (
    <group>
      <mesh position={[0, -L * 0.18, 0]} rotation-x={Math.PI} material={mats[0]}><coneGeometry args={[r * 0.75, L * 0.36, 20, 1, true]} /></mesh>
      <mesh position={[0, -L * 0.42, 0]} rotation-x={Math.PI} scale={[1 + 0.04 * Math.sin(f * 2.3), 1, 1]} material={mats[1]}><coneGeometry args={[r * 1.05, L * 0.84, 20, 1, true]} /></mesh>
      <mesh position={[0, -L * 0.55, 0]} rotation-x={Math.PI} material={mats[2]}><coneGeometry args={[r * 1.5, L * 1.1, 20, 1, true]} /></mesh>
      <pointLight position={[0, -r * 2, 0]} intensity={60 * k} distance={r * 30} color={blue ? "#9db8ff" : "#ffb060"} />
    </group>
  );
};

/** puffs of exhaust smoke left behind a moving nozzle: they stream away below it at `speed` m/frame and swell */
export const Smoke: React.FC<{ f: number; k: number; at: V3; speed?: number; n?: number; len?: number; r?: number; seed?: string }> = ({ f, k, at, speed = 1.2, n = 40, len = 160, r = 2.2, seed = "sm" }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 1, transparent: true, depthWrite: false }), []);
  if (k <= 0.01) return null;
  mat.opacity = 0.55 * k;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const d = (f * speed + (i * len) / n) % len;
        const s = r * (0.7 + d / 22) * (0.8 + random(`${seed}s${i}`) * 0.4);
        const jx = (random(`${seed}x${i}`) - 0.5) * (1 + d * 0.06), jz = (random(`${seed}z${i}`) - 0.5) * (1 + d * 0.06);
        return <mesh key={i} position={[jx, -d - 3, jz]} scale={[s, s * 1.2, s]} material={mat}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

/** a brief bright flash at a separation joint */
export const JointFlash: React.FC<{ at: V3; k: number }> = ({ at, k }) => {
  const mat = useMemo(() => flameMat("#fff2c0"), []);
  if (k <= 0.01 || k >= 0.99) return null;
  const b = Math.sin(k * Math.PI);
  mat.opacity = b;
  return <mesh position={at} scale={0.4 + 1.6 * b} material={mat}><sphereGeometry args={[1, 14, 10]} /></mesh>;
};

// ---- the stages -----------------------------------------------------------------------------------------

const Nozzle: React.FC<{ at: V3; r: number; h: number }> = ({ at, r, h }) => (
  <group position={at}>
    <mesh position={[0, -h / 2, 0]} castShadow><cylinderGeometry args={[r * 0.45, r, h, 20, 1, true]} /><meshStandardMaterial color="#3b3a3a" roughness={0.45} metalness={0.8} side={THREE.DoubleSide} /></mesh>
  </group>
);

/** one solid strap-on booster, its own base at y=0: casing, nose cone, nozzle; `burn` 0..1 hollows its fuel from the
 * bore outward (seen in `glass`), `steel` turns the skin to bare heavy steel */
export const Booster: React.FC<{ f: number; flame: number; glass?: number; burn?: number; steel?: number; side: 1 | -1 }> = ({ f, flame, glass = 0, burn = 0, steel = 0, side }) => {
  const skin = useSkin();
  skinState(skin, glass, steel);
  const mark = useMemo(() => new THREE.MeshStandardMaterial({ map: markTex(), transparent: true, roughness: 0.6 }), []);
  mark.opacity = 1 - 0.85 * clamp01(glass);
  const grain = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a5236", roughness: 0.9, transparent: true }), []);
  const bore = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ff8a2a", emissive: "#ff5a10", emissiveIntensity: 1.4, roughness: 0.6, transparent: true }), []);
  const H = RKT.bTop - RKT.bBase, R = RKT.bR;
  const show = clamp01(glass);
  const gIn = 0.25 + clamp01(burn) * (R - 0.35);
  grain.opacity = show * (1 - sm((burn - 0.8) / 0.2)) * 0.92;
  bore.opacity = show * (flame > 0.05 ? 0.9 : 0.35) * (1 - sm((burn - 0.9) / 0.1));
  return (
    <group>
      <mesh position={[0, RKT.bBase + H / 2, 0]} material={skin} castShadow={glass < 0.5} receiveShadow><cylinderGeometry args={[R, R, H, 40, 1, glass > 0.3]} /></mesh>
      <mesh position={[0, RKT.bTop + (RKT.bNose - RKT.bTop) / 2, 0]} material={skin} castShadow><coneGeometry args={[R, RKT.bNose - RKT.bTop, 40]} /></mesh>
      <mesh position={[0, RKT.bBase - 0.3, 0]}><cylinderGeometry args={[R * 0.9, R, 0.6, 32]} /><meshStandardMaterial color="#5b5d60" roughness={0.5} metalness={0.7} /></mesh>
      <Nozzle at={[0, RKT.bBase - 0.6, 0]} r={1.05} h={2.4} />
      <mesh position={[side * 0.02 + Math.cos(0.9) * (R + 0.01) * 0, 15, R + 0.012]} material={mark}><planeGeometry args={[1.6, 6.4]} /></mesh>
      {show > 0.01 && grain.opacity > 0.01 && (
        <mesh position={[0, RKT.bBase + H / 2, 0]} material={grain}><cylinderGeometry args={[R * 0.93, R * 0.93, H * 0.96, 32]} /></mesh>
      )}
      {show > 0.01 && bore.opacity > 0.01 && (
        <mesh position={[0, RKT.bBase + H / 2, 0]} scale={[gIn, 1, gIn]} material={bore}><cylinderGeometry args={[1, 1, H * 0.95, 24]} /></mesh>
      )}
      <group position={[0, RKT.bBase - 3, 0]}><Plume f={f} k={flame} r={1.0} len={22} seed={`b${side}`} /></group>
    </group>
  );
};

/** the liquid core (base at y=0, two engines), the cryogenic top stage and the nose cover with the satellite inside.
 * `level` 0..1 the core tanks' fuel (seen in `glass`), `fair` 0..1 the nose cover's halves opening (above 1 they fall away, gone at 5), `coreOff` frames
 * since the core dropped away (-1 attached), `sat` frames since the satellite was pushed off (-1 on the stage) */
export const CoreStack: React.FC<{
  f: number; core: number; cryo: number; glass?: number; level?: number; fair?: number; coreOff?: number; sat?: number;
  payload?: string; tag?: number;
}> = ({ f, core, cryo, glass = 0, level = 1, fair = 0, coreOff = -1, sat = -1, payload = "", tag = 0 }) => {
  const skin = useSkin();
  skinState(skin, glass, 0);
  const upper = useMemo(() => new THREE.MeshStandardMaterial({ map: skinTex(), roughness: 0.5, metalness: 0.1 }), []);
  skinState(upper, glass, 0);
  const fairM = useMemo(() => new THREE.MeshStandardMaterial({ map: skinTex(), roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide }), []);
  const mark = useMemo(() => new THREE.MeshStandardMaterial({ map: markTex(), transparent: true, roughness: 0.6 }), []);
  mark.opacity = 1 - 0.85 * clamp01(glass);
  const fuel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3d7fd1", roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.85 }), []);
  const tankWall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c7ccd2", roughness: 0.3, metalness: 0.7, transparent: true, opacity: 0.35 }), []);
  const show = clamp01(glass);
  const R = RKT.coreR;
  // the core falls away below the top stage once it is off
  const off = coreOff >= 0 ? coreOff : -1;
  const coreDy = off >= 0 ? -(0.04 * off * off + 0.15 * off) : 0;
  const coreRot = off >= 0 ? off * 0.004 : 0;
  const tanks: [number, number][] = [[2, 9.5], [11, 19.5]];
  // nose cover halves swing outward about their bases
  const open = sm(fair);
  const away = Math.max(0, fair - 1);
  const fx = open * 6 + away * 3, fRot = open * 0.9 + away * 0.3, fDy = -open * 2 - away * away * 6;
  const satUp = sat >= 0 ? 0.05 * sat + 0.002 * sat * sat : 0;
  return (
    <group>
      <group position={[0, coreDy, 0]} rotation-z={coreRot}>
        <mesh position={[0, RKT.coreTop / 2, 0]} material={skin} castShadow={glass < 0.5} receiveShadow><cylinderGeometry args={[R, R, RKT.coreTop, 48, 1, glass > 0.3]} /></mesh>
        <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[R * 0.95, R, 0.5, 40]} /><meshStandardMaterial color="#5b5d60" roughness={0.5} metalness={0.7} /></mesh>
        {[-0.85, 0.85].map((x) => (
          <group key={x} position={[x, -0.5, 0]}>
            <Nozzle at={[0, 0, 0]} r={0.62} h={1.9} />
            <group position={[0, -1.9, 0]}><Plume f={f} k={core} r={0.6} len={16} seed={`c${x}`} /></group>
          </group>
        ))}
        {show > 0.01 && tanks.map(([y0, y1], i) => {
          const h = y1 - y0;
          const lv = clamp01(level);
          return (
            <group key={i}>
              <mesh position={[0, (y0 + y1) / 2, 0]} material={tankWall}><cylinderGeometry args={[R * 0.9, R * 0.9, h, 32]} /></mesh>
              {lv > 0.01 && <mesh position={[0, y0 + (h * lv) / 2, 0]} scale={[1, Math.max(0.01, lv), 1]} material={fuel}><cylinderGeometry args={[R * 0.86, R * 0.86, h, 32]} /></mesh>}
            </group>
          );
        })}
      </group>
      {/* the cryogenic top stage */}
      <mesh position={[0, (RKT.coreTop + RKT.cryoTop) / 2, 0]} material={upper} castShadow><cylinderGeometry args={[R, R, RKT.cryoTop - RKT.coreTop, 48]} /></mesh>
      <mesh position={[0, RKT.cryoTop + 0.5, 0]} material={upper}><cylinderGeometry args={[RKT.fairR, R, 1, 48]} /></mesh>
      <group position={[0, RKT.coreTop - 0.4, 0]}>
        <Nozzle at={[0, 0, 0]} r={0.75} h={2.2} />
        <group position={[0, -2.2, 0]}><Plume f={f} k={cryo} r={0.7} len={14} seed="cryo" blue /></group>
      </group>
      {/* the satellite on its adapter */}
      <group position={[0, RKT.fairBase + 0.4 + satUp, 0]} rotation-y={sat >= 0 ? sat * 0.01 : 0}>
        <Satellite payload={payload} tag={tag} />
      </group>
      {/* the nose cover: two halves */}
      {fair < 5 && [1, -1].map((s) => (
        <group key={s} position={[s * fx, RKT.fairBase + fDy, 0]} rotation-z={-s * fRot}>
          <mesh position={[0, (RKT.fairCyl - RKT.fairBase) / 2, 0]} rotation-y={s > 0 ? -Math.PI / 2 : Math.PI / 2} material={fairM} castShadow><cylinderGeometry args={[RKT.fairR, RKT.fairR, RKT.fairCyl - RKT.fairBase, 48, 1, true, 0, Math.PI]} /></mesh>
          <mesh position={[0, RKT.fairCyl - RKT.fairBase + (RKT.top - RKT.fairCyl) / 2, 0]} rotation-y={s > 0 ? -Math.PI / 2 : Math.PI / 2} material={fairM} castShadow><coneGeometry args={[RKT.fairR, RKT.top - RKT.fairCyl, 48, 1, true, 0, Math.PI]} /></mesh>
        </group>
      ))}
      {open < 0.05 && <mesh position={[0, RKT.fairBase + 2.4, RKT.fairR + 0.01]} material={mark}><planeGeometry args={[1.7, 6.8]} /></mesh>}
    </group>
  );
};

/** a communications satellite in gold foil: a box body, a dish, folded dark-blue solar wings and a mass tag */
export const Satellite: React.FC<{ payload?: string; tag?: number }> = ({ payload = "", tag = 0 }) => {
  const foil = useMemo(() => new THREE.MeshStandardMaterial({
    map: canvasTex("rkt-foil", 512, 512, (g) => {
      g.fillStyle = "#c9962e"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 500; i++) {
        g.globalAlpha = 0.25; g.fillStyle = random(`fo${i}`) > 0.5 ? "#f3d27a" : "#7a5212";
        g.beginPath();
        const x = random(`fx${i}`) * 512, y = random(`fy${i}`) * 512, r = 6 + random(`fr${i}`) * 26;
        g.moveTo(x, y); g.lineTo(x + r, y + r * 0.3); g.lineTo(x + r * 0.4, y + r); g.closePath(); g.fill();
      }
    }), roughness: 0.25, metalness: 0.9,
  }), []);
  const tagTex = useMemo(() => canvasTex(`rkt-tag-${payload}`, 1024, 512, (g) => {
    g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = "#1f3f8f"; g.lineWidth = 18; g.strokeRect(12, 12, 1000, 488);
    g.fillStyle = "#1f3f8f"; g.textAlign = "center"; g.textBaseline = "middle";
    const text = `${payload} kg`;
    g.font = "bold 220px Poppins, Arial, sans-serif";
    const w = g.measureText(text).width;
    const fs = Math.min(220, Math.floor((220 * 900) / Math.max(1, w)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`;
    g.fillText(text, 512, 230);
    g.font = "bold 70px Poppins, Arial, sans-serif"; g.fillText("TO GTO", 512, 410);
  }), [payload]);
  const k = sm(tag);
  return (
    <group>
      <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[1.2, 1.6, 0.8, 32]} /><meshStandardMaterial color="#8d9196" roughness={0.4} metalness={0.8} /></mesh>
      <mesh position={[0, 2.6, 0]} material={foil} castShadow><BevelGeometry args={[2.6, 3.6, 2.2]} /></mesh>
      <mesh position={[0, 4.7, 0]} rotation-x={-0.4}><sphereGeometry args={[0.9, 24, 12, 0, TAU, 0, 0.9]} /><meshStandardMaterial color="#e9e9e4" roughness={0.5} side={THREE.DoubleSide} /></mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * 1.36, 2.6, 0]}><BevelGeometry args={[0.08, 3.2, 1.8]} /><meshStandardMaterial color="#1d2d5a" roughness={0.3} metalness={0.6} /></mesh>
      ))}
      {k > 0.01 && (
        <group position={[0, 2.6, 1.13]} scale={[k, k, 1]}>
          <mesh><planeGeometry args={[2.3, 1.15]} /><meshStandardMaterial map={tagTex} roughness={0.7} /></mesh>
        </group>
      )}
    </group>
  );
};

/** the whole vehicle at its base (y=0 the core's base). `bSep` frames since the boosters separated (-1 attached):
 * they swing outward about their lower ends and fall behind; `flash` 0..1 the joints' flash */
export const Rocket: React.FC<{
  f: number; boost: number; core: number; cryo?: number; glass?: number; burn?: number; level?: number; steel?: number;
  bSep?: number; flash?: number; fair?: number; coreOff?: number; sat?: number; payload?: string; tag?: number; boosters?: boolean;
}> = ({ f, boost, core, cryo = 0, glass = 0, burn = 0, level = 1, steel = 0, bSep = -1, flash = 0, fair = 0, coreOff = -1, sat = -1, payload, tag, boosters = true }) => {
  const t = bSep;
  return (
    <group>
      <CoreStack f={f} core={core} cryo={cryo} glass={glass} level={level} fair={fair} coreOff={coreOff} sat={sat} payload={payload} tag={tag} />
      {boosters && ([1, -1] as const).map((s) => {
        const out = t >= 0 ? 0.06 * t + 0.0025 * t * t : 0;
        const fall = t >= 0 ? 0.035 * t * t : 0;
        const rot = t >= 0 ? Math.min(1.4, 0.012 * t + 0.0004 * t * t) : 0;
        return (
          <group key={s} position={[s * (RKT.bX + out), -fall, 0]} rotation-z={-s * rot}>
            <Booster f={f} side={s} flame={boost} glass={glass} burn={burn} steel={steel} />
          </group>
        );
      })}
      {boosters && [1, -1].flatMap((s) => [
        <JointFlash key={`l${s}`} at={[s * (RKT.coreR + 0.1), 3, 0]} k={flash} />,
        <JointFlash key={`u${s}`} at={[s * (RKT.coreR + 0.1), 19, 0]} k={flash} />,
      ])}
    </group>
  );
};

// ---- the sky, the sea, the clouds, the Earth -------------------------------------------------------------

/** a sky dome that darkens with height: `dark` 0 a deep day blue, 1 black with a thin blue band at the horizon */
export const HighSky: React.FC<{ dark: number }> = ({ dark }) => {
  const tex = useMemo(() => {
    const out: THREE.CanvasTexture[] = [];
    for (let i = 0; i <= 4; i++) {
      const d = i / 4;
      out.push(canvasTex(`rkt-sky${i}`, 16, 512, (g) => {
        const grd = g.createLinearGradient(0, 0, 0, 512);
        const mixc = (a: string, b: string) => `#${new THREE.Color(a).lerp(new THREE.Color(b), d).getHexString()}`;
        grd.addColorStop(0, mixc("#1f5fae", "#02040a"));
        grd.addColorStop(0.35, mixc("#4a8ad0", "#050a1c"));
        grd.addColorStop(0.47, mixc("#9cc4e8", "#1c3f86"));
        grd.addColorStop(0.5, mixc("#dbe8f0", "#7fb3ea"));
        grd.addColorStop(0.53, mixc("#b9cdd8", "#2a4f8a"));
        grd.addColorStop(1, mixc("#6d8fa8", "#0b1830"));
        g.fillStyle = grd; g.fillRect(0, 0, 16, 512);
      }));
    }
    return out;
  }, []);
  const i = Math.round(clamp01(dark) * 4);
  return (
    <mesh scale={280}>
      <sphereGeometry args={[1, 48, 32]} />
      <meshBasicMaterial map={tex[i]} side={THREE.BackSide} fog={false} toneMapped={false} />
    </mesh>
  );
};

/** the sea far below with a sandy coast and green land on one side; `scroll` slides it under a moving camera */
export const SeaBelow: React.FC<{ y: number; scroll?: number; coast?: boolean }> = ({ y, scroll = 0, coast = true }) => {
  const sea = useMemo(() => {
    const t = canvasTex("rkt-sea", 1024, 1024, (g) => {
      g.fillStyle = "#2a6f8f"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 2600; i++) {
        g.globalAlpha = 0.12 + random(`sw${i}`) * 0.2;
        g.fillStyle = random(`sc${i}`) > 0.55 ? "#9fd0de" : "#1a5470";
        g.fillRect(random(`sx${i}`) * 1024, random(`sy${i}`) * 1024, 6 + random(`sl${i}`) * 30, 2);
      }
    }, [8, 8]);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.2 });
  }, []);
  sea.map!.offset.set(0, scroll);
  const land = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([6, 12]), color: "#5d7a3c", roughness: 1 }), []);
  const sand = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([2, 20]), color: "#e3d3a8", roughness: 1 }), []);
  return (
    <group position={[0, y, 0]}>
      <mesh rotation-x={-Math.PI / 2} material={sea} receiveShadow><planeGeometry args={[1400, 1400]} /></mesh>
      {coast && (
        <group position={[0, 0.2, -((scroll * 175) % 700) - 60]}>
          <mesh position={[-160, 0, 0]} rotation-x={-Math.PI / 2} material={sand}><planeGeometry args={[26, 1400]} /></mesh>
          <mesh position={[-480, 0.1, 0]} rotation-x={-Math.PI / 2} material={land}><planeGeometry args={[620, 1400]} /></mesh>
          <mesh position={[-118, 0.05, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[60, 1400]} /><meshStandardMaterial color="#5fa6b0" transparent opacity={0.55} roughness={0.3} /></mesh>
        </group>
      )}
    </group>
  );
};

/** a deck of fair-weather clouds at height `y`, passing at `speed` m/frame */
export const CloudDeck: React.FC<{ y: number; f: number; speed?: number; n?: number; spread?: number }> = ({ y, f, speed = 0, n = 60, spread = 220 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, transparent: true, opacity: 0.92 }), []);
  return (
    <group position={[0, y + f * speed, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const x = (random(`cl${i}`) - 0.5) * spread * 2, z = (random(`cz${i}`) - 0.5) * spread * 2;
        const s = 6 + random(`cs${i}`) * 14;
        return (
          <group key={i} position={[x, (random(`cy${i}`) - 0.5) * 4, z]}>
            <mesh scale={[s, s * 0.35, s * 0.8]} material={mat}><sphereGeometry args={[1, 14, 10]} /></mesh>
            <mesh position={[s * 0.6, s * 0.08, 0]} scale={[s * 0.6, s * 0.3, s * 0.6]} material={mat}><sphereGeometry args={[1, 12, 8]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** the Earth's curve far below: a sphere with sea, cloud swirls and land, and a thin glowing atmosphere */
export const EarthBelow: React.FC<{ y?: number; r?: number; spin?: number }> = ({ y = -540, r = 400, spin = 0 }) => {
  const earth = useMemo(() => new THREE.MeshStandardMaterial({
    map: canvasTex("rkt-earth", 2048, 1024, (g) => {
      g.fillStyle = "#1b4f86"; g.fillRect(0, 0, 2048, 1024);
      for (let i = 0; i < 40; i++) {
        g.globalAlpha = 0.9; g.fillStyle = random(`el${i}`) > 0.5 ? "#7c8a4a" : "#a68d5c";
        g.beginPath(); g.ellipse(random(`ex${i}`) * 2048, 300 + random(`ey${i}`) * 420, 30 + random(`ew${i}`) * 140, 20 + random(`eh${i}`) * 70, random(`et${i}`) * 3, 0, TAU); g.fill();
      }
      for (let i = 0; i < 900; i++) {
        g.globalAlpha = 0.35 + random(`ca${i}`) * 0.4; g.fillStyle = "#ffffff";
        g.beginPath(); g.ellipse(random(`cx${i}`) * 2048, random(`cy${i}`) * 1024, 8 + random(`cw${i}`) * 50, 3 + random(`ch${i}`) * 10, random(`ct${i}`) * 0.6, 0, TAU); g.fill();
      }
    }), roughness: 0.7,
  }), []);
  const air = useMemo(() => new THREE.MeshBasicMaterial({ color: "#6fb4ff", transparent: true, opacity: 0.35, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), []);
  return (
    <group position={[0, y, 0]}>
      <mesh rotation-y={spin} rotation-x={0.3} material={earth}><sphereGeometry args={[r, 96, 64]} /></mesh>
      <mesh scale={1.035} material={air}><sphereGeometry args={[r, 64, 48]} /></mesh>
    </group>
  );
};

// ---- the launch pad -----------------------------------------------------------------------------------------

/** a lattice tower: four legs and cross braces, `h` tall, `w` wide */
const Lattice: React.FC<{ at: V3; w: number; h: number; col?: string }> = ({ at, w, h, col = "#b8b8b4" }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, metalness: 0.5 }), [col]);
  const n = Math.round(h / 3);
  return (
    <group position={at}>
      {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b], i) => (
        <mesh key={i} position={[(a! * w) / 2, h / 2, (b! * w) / 2]} material={mat} castShadow><BevelGeometry args={[0.35, h, 0.35]} /></mesh>
      ))}
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[0, (i + 0.5) * (h / n), 0]}>
          {[0, 1, 2, 3].map((q) => (
            <mesh key={q} rotation-y={(q * Math.PI) / 2} material={mat} castShadow>
              <group position={[0, 0, w / 2]}>
                <mesh rotation-z={Math.atan2(h / n, w)} material={mat}><BevelGeometry args={[Math.hypot(w, h / n), 0.18, 0.18]} /></mesh>
              </group>
            </mesh>
          ))}
          <mesh position={[0, h / n / 2, 0]} material={mat}><BevelGeometry args={[w, 0.2, 0.2]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** a casuarina tree: a thin trunk and a tall, feathery dark-green crown */
export const Casuarina: React.FC<{ at: V3; s?: number; seed: string }> = ({ at, s = 1, seed }) => {
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ color: "#36552c", roughness: 0.95 }), []);
  return (
    <group position={at} scale={s} rotation-y={random(seed) * TAU}>
      <mesh position={[0, 3, 0]} castShadow><cylinderGeometry args={[0.12, 0.22, 6, 8]} /><meshStandardMaterial color="#5a4433" roughness={0.9} /></mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[(random(`${seed}x${i}`) - 0.5) * 1.2, 5 + i * 1.1, (random(`${seed}z${i}`) - 0.5) * 1.2]} material={leaf} castShadow>
          <coneGeometry args={[1.8 - i * 0.18, 2.4, 9]} />
        </mesh>
      ))}
    </group>
  );
};

/** the board by the pad with the lift-off mass painted on it (the figure from `params.fig`) */
export const PadBoard: React.FC<{ at: V3; text: string; k: number; shake?: number; yaw?: number }> = ({ at, text, k, shake = 0, yaw = 0 }) => {
  const tex = useMemo(() => canvasTex(`rkt-board-${text}`, 1024, 640, (g) => {
    g.fillStyle = "#16365f"; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = "#f2c14e"; g.lineWidth = 18; g.strokeRect(16, 16, 992, 608);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 92px Poppins, Arial, sans-serif"; g.fillText("LIFT-OFF MASS", 512, 140);
    const big = `${text} t`;
    g.font = "bold 260px Poppins, Arial, sans-serif";
    const w = g.measureText(big).width;
    const fs = Math.min(260, Math.floor((260 * 920) / Math.max(1, w)));
    g.fillStyle = "#f2c14e"; g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(big, 512, 380);
  }), [text]);
  if (k <= 0.01) return null;
  return (
    <group position={[at[0] + shake * 0.05, at[1], at[2]]} rotation-y={yaw} rotation-z={shake * 0.01} scale={[1, sm(k), 1]}>
      {[-3.6, 3.6].map((x) => (
        <mesh key={x} position={[x, -2.5, -0.2]} castShadow><BevelGeometry args={[0.3, 5, 0.3]} /><meshStandardMaterial color="#8d9196" metalness={0.6} roughness={0.4} /></mesh>
      ))}
      <mesh position={[0, 2.2, -0.1]} castShadow><BevelGeometry args={[8.6, 5.6, 0.2]} /><meshStandardMaterial color="#16365f" /></mesh>
      <mesh position={[0, 2.2, 0.01]}><planeGeometry args={[8.4, 5.25]} /><meshStandardMaterial map={tex} roughness={0.7} /></mesh>
    </group>
  );
};

/** the launch pad on a sandy coast: a concrete deck with the flame trench, the umbilical tower, four lightning masts,
 * casuarina groves and the sea behind; the rocket stands with its base at `PAD_Y` */
export const PAD_Y = 6;
export const LaunchPad: React.FC = () => {
  const conc = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([6, 6], "#c4beb2"), roughness: 0.95 }), []);
  const sand = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([20, 20]), color: "#e0cfa3", roughness: 1 }), []);
  const sea = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3b7f99", roughness: 0.3, metalness: 0.2 }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={sand} receiveShadow><planeGeometry args={[900, 900]} /></mesh>
      <mesh position={[0, 0.05, -330]} rotation-x={-Math.PI / 2} material={sea}><planeGeometry args={[1200, 420]} /></mesh>
      {/* the deck and the trench */}
      <mesh position={[0, PAD_Y / 2, 0]} material={conc} castShadow receiveShadow><BevelGeometry args={[34, PAD_Y, 26]} /></mesh>
      <mesh position={[0, PAD_Y - 0.4, 0]}><BevelGeometry args={[12, 1, 6]} /><meshStandardMaterial color="#2a2522" roughness={1} /></mesh>
      <mesh position={[0, 1.6, 22]} material={conc} receiveShadow><BevelGeometry args={[14, 3.2, 20]} /></mesh>
      <mesh position={[0, 1.6, 31.5]}><BevelGeometry args={[10, 3, 0.6]} /><meshStandardMaterial color="#1f1b19" roughness={1} /></mesh>
      {/* the umbilical tower beside the rocket */}
      <Lattice at={[-13, PAD_Y, -2]} w={5} h={52} />
      {[14, 24, 34, 44].map((y) => (
        <mesh key={y} position={[-8.5, PAD_Y + y, -2]} castShadow><BevelGeometry args={[5, 0.5, 1.2]} /><meshStandardMaterial color="#c0392b" roughness={0.6} /></mesh>
      ))}
      {/* four lightning masts */}
      {[[-40, -40], [40, -40], [-40, 36], [40, 36]].map(([x, z], i) => (
        <group key={i} position={[x!, 0, z!]}>
          <Lattice at={[0, 0, 0]} w={1.6} h={72} col="#d9d9d4" />
          <mesh position={[0, 75, 0]}><cylinderGeometry args={[0.08, 0.15, 6, 6]} /><meshStandardMaterial color="#8a8a86" metalness={0.7} /></mesh>
          {[18, 36, 54].map((y) => <mesh key={y} position={[0, y, 0]}><BevelGeometry args={[1.9, 1, 1.9]} /><meshStandardMaterial color="#e74c3c" /></mesh>)}
        </group>
      ))}
      {/* casuarina groves on the sand */}
      {Array.from({ length: 70 }, (_, i) => {
        const a = random(`ca${i}`) * TAU, d = 60 + random(`cd${i}`) * 160;
        const x = Math.cos(a) * d, z = Math.sin(a) * d * 0.8 + 20;
        if (z < -110) return null;
        return <Casuarina key={i} at={[x, 0, z]} s={1.4 + random(`cs${i}`) * 0.8} seed={`cas${i}`} />;
      })}
    </group>
  );
};

/** white ground cloud billowing out of the flame trench after ignition (`t` frames since ignition) */
export const PadCloud: React.FC<{ t: number }> = ({ t }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f3f0ea", roughness: 1, transparent: true, opacity: 0.9, depthWrite: false }), []);
  if (t < 0) return null;
  return (
    <group>
      {Array.from({ length: 34 }, (_, i) => {
        const dir = random(`pc${i}`) > 0.5 ? 1 : -1;
        const ang = (random(`pa${i}`) - 0.5) * 1.2;
        const sp = 0.25 + random(`ps${i}`) * 0.35;
        const d = Math.min(70, t * sp);
        const s = 2 + Math.min(16, t * 0.12) * (0.6 + random(`pr${i}`) * 0.6);
        const x = Math.sin(ang) * d, z = dir * Math.cos(ang) * d + (dir > 0 ? 30 : -8);
        return <mesh key={i} position={[x, 2 + s * 0.6, z]} scale={[s, s * 0.8, s]} material={mat}><sphereGeometry args={[1, 12, 9]} /></mesh>;
      })}
    </group>
  );
};

export const RKT_SUN: V3 = [-30, 26, 14];
export const RKT_SUN_HIGH: V3 = [-24, 30, 10];
