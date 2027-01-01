// Kit pieces first made for v-20270102-111 ("Pick a Lane", Built Like That), for the beats lanes, argue, holes and handle of v-20270102-111 ("Pick a Lane"): a camera that glides
// between keys and parks, the teal car on the deck with Ray driving and Dave beside him, a mooring buoy with its
// painted figure (text from params.fig only), stranger drivers and their cars, and a lane's light strip.
// Pure functions of the frame; no figure is typed here.
import { hitJolt } from "./folks";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { deckY, MK } from "./mackinac";
import { CARPT, TealCar, type TealCarProps } from "./tealcar";
import { Dave, Ray, SEAT_H, RoundBoxGeometry, type FigureProps } from "./folks";
import type { V3 } from "./stage";

export default {};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mixV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** 0..1 eased from frame a over d frames */
export const kIn = (f: number, a: number, d: number) => ease(clamp01((f - a) / Math.max(1, d)));

// ---- the camera ------------------------------------------------------------------------------------------------------

export type Pose = { pos: V3; look: V3; fov: number };
/** a key: from frame `at` the camera glides (over `glide` frames; 0 = a cut) from wherever it is to this pose, then parks */
export type Key = { at: number; pos: V3; look: V3; fov?: number; glide?: number };
export function camAt(f: number, keys: Key[], glide = 20, sway = 0.004): Pose {
  const ks = [...keys].sort((a, b) => a.at - b.at);
  const poseAt = (ff: number, n: number): Pose => {
    const k = ks[n]!;
    if (n === 0) return { pos: k.pos, look: k.look, fov: k.fov ?? 45 };
    if (ff < k.at) return poseAt(ff, n - 1);
    const g = k.glide ?? glide;
    const to = { pos: k.pos, look: k.look, fov: k.fov ?? 45 };
    if (g <= 0) return to;
    const from = poseAt(k.at, n - 1);
    const t = ease(clamp01((ff - k.at) / g));
    return { pos: mixV(from.pos, to.pos, t), look: mixV(from.look, to.look, t), fov: from.fov + (to.fov - from.fov) * t };
  };
  const p = poseAt(f, ks.length - 1);
  const s = (j: number) => (Math.sin(f * 0.045 + j * 1.7) + 0.4 * Math.sin(f * 0.11 + j)) * sway;
  return { pos: [p.pos[0] + s(1), p.pos[1] + s(2), p.pos[2] + s(3)], look: p.look, fov: p.fov };
}

/** sets the camera while the frame is drawn (and again after), with an optional up vector (a straight-down shot) */
export const Cam: React.FC<{ pose: Pose; up?: V3 }> = ({ pose, up = [0, 1, 0] }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => {
    camera.position.set(...pose.pos);
    camera.up.set(...up);
    camera.lookAt(...pose.look);
    if (camera.fov !== pose.fov) { camera.fov = pose.fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

// ---- the car on the deck ---------------------------------------------------------------------------------------------

export type CarOnDeck = { x: number; z: number; yaw?: number; roll?: number; bounce?: number };
/** a point in the car's own axes (nose -z, driver's side -x) to the world, for a car at (x, z) turned by yaw */
export function carToWorld(c: CarOnDeck, p: V3): V3 {
  const y = c.yaw ?? 0, cs = Math.cos(y), sn = Math.sin(y);
  return [c.x + p[0] * cs + p[2] * sn, deckY(c.z) + p[1] + (c.bounce ?? 0), c.z - p[0] * sn + p[2] * cs];
}
/** the slope of the deck (pitch of a car on it) at z, nose toward -z */
const pitchAt = (z: number) => Math.atan((deckY(z - 1) - deckY(z + 1)) / 2);

export type Seated = Omit<FigureProps, "who" | "at" | "yaw" | "sit">;
/** seat a figure on a car seat (the hip point), facing -z, low enough that the head clears the headliner */
const seatAt = (seat: V3, drop = 0): V3 => [seat[0], seat[1] - SEAT_H - drop, seat[2]];

/** The teal car at (x, z) on the deck with Ray at the wheel and Dave beside him (either may be left out). */
export const CarWithPair: React.FC<{
  c: CarOnDeck; f: number; car?: TealCarProps; ray?: Seated | null; dave?: Seated | null; children?: React.ReactNode;
  /** frames of words the car reacts on: a dip of the body (onto the grid, a rock as a door is clamped) */
  hit?: number | number[];
}> = ({ c, f, car: car0 = {}, ray = {}, dave = {}, children, hit }) => {
  const car: TealCarProps = { ...car0, bounce: (car0.bounce ?? 0) - 0.035 * hitJolt(f, hit) };
  const pitch = pitchAt(c.z);
  return (
    <group position={[c.x, deckY(c.z), c.z]} rotation={[pitch, c.yaw ?? 0, c.roll ?? 0, "YXZ"]}>
      <TealCar frame={f} {...car} />
      <group position-y={c.bounce ?? 0}>
        {ray && <Ray f={f} at={seatAt(CARPT.seatDriver, 0.02)} yaw={Math.PI} sit={1} {...ray} />}
        {dave && <Dave f={f} at={seatAt(CARPT.seatPassenger, 0.09)} yaw={Math.PI} sit={1} {...dave} />}
        {children}
      </group>
    </group>
  );
};

/** Ray's hands on the wheel at ten to two (car space) */
export const RAY_WHEEL: Partial<Seated> = {
  handL: CARPT.wheel.gripL, handR: CARPT.wheel.gripR, space: "world", poseL: "grip", poseR: "grip", gripL: 0.85, gripR: 0.85,
  // figure-local (+z is his front): palms on the rim, fingers wrapping up and forward (the rig's "wheel" hands)
  palmL: [-0.5, 0, 0.85], palmR: [0.5, 0, 0.85], fingersL: [0.3, 0.6, 0.75], fingersR: [-0.3, 0.6, 0.75],
};

// ---- text on a face ---------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
export function paintTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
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

/** A white mooring buoy (about 2.4 m across) with a blue band, its flat top painted with `text` (read from above, the
 * top of the letters toward -z), rocking on the swell; `hit` a frame it bobs hard (a wave lifts it). */
export const MooringBuoy: React.FC<{ at: [number, number]; t: number; text: string; hit?: number; f?: number; r?: number }> = ({ at, t, text, hit = -99, f = 0, r = 1.2 }) => {
  const M = useMemo(() => ({
    white: new THREE.MeshStandardMaterial({ color: "#f4f2ec", roughness: 0.45 }),
    blue: new THREE.MeshStandardMaterial({ color: "#1f5fa8", roughness: 0.5 }),
    steel: new THREE.MeshStandardMaterial({ color: "#8b8f90", roughness: 0.5, metalness: 0.6 }),
  }), []);
  const top = useMemo(() => {
    const tex = paintTex(`buoy|${text}`, 512, 512, (g) => {
      g.fillStyle = "#f4f2ec"; g.fillRect(0, 0, 512, 512);
      g.strokeStyle = "#1f5fa8"; g.lineWidth = 26; g.beginPath(); g.arc(256, 256, 236, 0, Math.PI * 2); g.stroke();
      let px = 150;
      const font = () => `800 ${px}px Poppins, "Helvetica Neue", Arial, sans-serif`;
      g.font = font();
      while (px > 20 && g.measureText(text).width > 400) { px -= 4; g.font = font(); }
      g.fillStyle = "#13243a"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(text, 256, 262);
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  }, [text]);
  const since = f - hit;
  const kick = since >= 0 && since < 30 ? Math.sin((since / 30) * Math.PI) * (1 - since / 30) : 0;
  const bob = Math.sin(t * 1.7) * 0.12 + kick * 0.45;
  const rx = Math.sin(t * 1.3 + 0.4) * 0.06 + kick * 0.12, rz = Math.sin(t * 1.1) * 0.05;
  return (
    <group position={[at[0], 0.2 + bob, at[1]]} rotation={[rx, 0, rz]}>
      <mesh material={M.white} castShadow receiveShadow position-y={0.15}><cylinderGeometry args={[r, r * 0.92, 1.1, 40]} /></mesh>
      <mesh material={M.blue} position-y={0.05}><cylinderGeometry args={[r * 1.01, r * 0.98, 0.36, 40]} /></mesh>
      <mesh material={top} position-y={0.705} rotation-x={-Math.PI / 2}><circleGeometry args={[r * 0.98, 48]} /></mesh>
      <mesh material={M.steel} position-y={0.8}><torusGeometry args={[0.16, 0.04, 8, 16]} /></mesh>
      {/* foam ring where it sits in the chop */}
      <mesh position-y={-0.38} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[r * 1.02, r * 1.22 + kick * 0.25, 40]} />
        <meshBasicMaterial color="#eef6f7" transparent opacity={0.4} depthWrite={false} />
      </mesh>
    </group>
  );
};

// ---- the lanes' light ---------------------------------------------------------------------------------------------------

/** a glowing strip along a lane (x centre, width w) from z0 to z1, drawn on from the far end as k goes 0..1 */
export const LaneLight: React.FC<{ x: number; w?: number; z0: number; z1: number; k: number; color: string; opacity?: number }> = ({ x, w = 2.6, z0, z1, k, color, opacity = 0.55 }) => {
  const geo = useMemo(() => {
    const n = 60, P: number[] = [], I: number[] = [];
    for (let i = 0; i <= n; i++) {
      const z = z0 + ((z1 - z0) * i) / n, y = deckY(z) + 0.06;
      P.push(x - w / 2, y, z, x + w / 2, y, z);
      if (i) { const a = (i - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    return g;
  }, [x, w, z0, z1]);
  const n = 60, shown = Math.round(clamp01(k) * n) * 6;
  if (shown <= 0) return null;
  geo.setDrawRange(0, shown);
  return (
    <mesh geometry={geo} renderOrder={3} frustumCulled={false}>
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-4} />
    </mesh>
  );
};

// ---- stranger drivers and their cars --------------------------------------------------------------------------------

type DriverLook = { skin: string; hair: string; shirt: string; cap?: string; glasses?: boolean; beard?: string };
export const STRANGERS: Record<"rail" | "grate", DriverLook> = {
  rail: { skin: "#f0c09a", hair: "#c98a3c", shirt: "#3b78c4", glasses: true },
  grate: { skin: "#9a6a4a", hair: "#2a1d16", shirt: "#e7a21a", cap: "#c0392b", beard: "#2a1d16" },
};

const mat = (c: string, r = 0.6, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, ...o });
const matCache = new Map<string, THREE.Material>();
const cm = (c: string, r = 0.6, o: THREE.MeshPhysicalMaterialParameters = {}) => {
  const k = `${c}|${r}|${JSON.stringify(o)}`;
  let m = matCache.get(k);
  if (!m) { m = mat(c, r, o); matCache.set(k, m); }
  return m;
};

/** A stranger's cartoon head (radius about 0.13 m), facing +z: eyes that look (`look` x, y -0.5..0.5) with lids and
 * brows (`brow` -1 frown .. 1 horror), a mouth (`open` 0..1), hair and an optional cap, glasses or beard. */
export const StrangerHead: React.FC<{ who: DriverLook; look?: [number, number]; brow?: number; open?: number; lids?: number; blink?: number }> = ({ who, look = [0, 0], brow = 0, open = 0, lids = 0.15, blink = 0 }) => {
  const R = 0.13;
  const lid = Math.max(lids, blink);
  const eye = (s: 1 | -1) => (
    <group key={s} position={[s * 0.047, 0.03, R * 0.86]}>
      <mesh material={cm("#fdfaf2", 0.2, { clearcoat: 1 })}><sphereGeometry args={[0.034, 20, 16]} /></mesh>
      <group rotation={[-look[1] * 0.9, look[0] * 0.9, 0]}>
        <mesh material={cm("#3f5f7a", 0.3)} position-z={0.028} scale={[1, 1, 0.35]}><sphereGeometry args={[0.017 - 0.004 * Math.max(0, brow), 16, 12]} /></mesh>
        <mesh material={cm("#07080a", 0.15)} position-z={0.0335} scale={[1, 1, 0.3]}><sphereGeometry args={[0.009 - 0.003 * Math.max(0, brow), 12, 10]} /></mesh>
      </group>
      {/* upper lid: a shell of skin closing down over the eye */}
      <mesh material={cm(who.skin, 0.55)} rotation-x={-0.2 + (1 - lid) * -1.25 + 1.2}>
        <sphereGeometry args={[0.0365, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* brow */}
      <mesh material={cm(who.hair, 0.8)} position={[s * 0.004, 0.05 + 0.014 * brow, 0.014]} rotation-z={s * (0.12 + 0.35 * brow)}>
        <boxGeometry args={[0.05, 0.011, 0.014]} />
      </mesh>
    </group>
  );
  return (
    <group>
      <mesh material={cm(who.skin, 0.55, { sheen: 0.3, sheenColor: new THREE.Color("#ff9a78") })} scale={[0.95, 1.08, 1]} castShadow><sphereGeometry args={[R, 32, 24]} /></mesh>
      {/* ears, nose */}
      {[-1, 1].map((s) => <mesh key={s} material={cm(who.skin, 0.55)} position={[s * R * 0.93, 0.0, 0]} scale={[0.35, 1, 0.6]}><sphereGeometry args={[0.03, 12, 10]} /></mesh>)}
      <mesh material={cm(who.skin, 0.5)} position={[0, -0.012, R * 0.98]} scale={[0.85, 1, 1]}><sphereGeometry args={[0.024, 16, 12]} /></mesh>
      {eye(1)}{eye(-1)}
      {/* mouth: a dark opening that grows with `open`, lips round it */}
      <mesh material={cm("#4a1113", 0.6)} position={[0, -0.062, R * 0.84]} scale={[1, 0.25 + 1.1 * open, 0.4]}><sphereGeometry args={[0.028, 16, 10]} /></mesh>
      <mesh material={cm("#b0604f", 0.5)} position={[0, -0.062, R * 0.845]} scale={[1, 0.2 + open * 0.9, 0.45]}><torusGeometry args={[0.028, 0.006, 8, 20]} /></mesh>
      {/* hair cap */}
      <mesh material={cm(who.hair, 0.75)} position={[0, 0.02, -0.01]} scale={[1.0, 1.08, 1.04]}>
        <sphereGeometry args={[R * 1.02, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
      </mesh>
      <mesh material={cm(who.hair, 0.75)} position={[0, -0.01, -0.03]} scale={[1.0, 1.05, 1.0]}>
        <sphereGeometry args={[R * 1.02, 32, 16, Math.PI * 0.62, Math.PI * 0.76, 0, Math.PI * 0.62]} />
      </mesh>
      {who.cap && (
        <group position-y={0.045}>
          <mesh material={cm(who.cap, 0.8)}><sphereGeometry args={[R * 1.07, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.45]} /></mesh>
          <mesh material={cm(who.cap, 0.8)} position={[0, 0.02, R * 1.0]} rotation-x={0.15} scale={[1, 0.12, 1]}><cylinderGeometry args={[0.085, 0.085, 0.06, 24, 1, false, -Math.PI / 2, Math.PI]} /></mesh>
        </group>
      )}
      {who.beard && (
        <mesh material={cm(who.beard, 0.85)} position={[0, -0.055, 0.03]} scale={[0.92, 0.72, 0.95]}>
          <sphereGeometry args={[R, 28, 16, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.55, Math.PI * 0.45]} />
        </mesh>
      )}
      {who.glasses && [-1, 1].map((s) => (
        <mesh key={s} material={cm("#222222", 0.4)} position={[s * 0.047, 0.03, R * 0.86 + 0.036]}><torusGeometry args={[0.031, 0.0045, 8, 24]} /></mesh>
      ))}
    </group>
  );
};

/** A stranger at the wheel (seated, facing -z like the car): torso, arms to the wheel, the head turned by `turn`
 * (radians, + to his left) and shaken by `shake`. */
export const StrangerDriver: React.FC<{ who: DriverLook; f?: number; hit?: number | number[]; turn?: number; nod?: number; shake?: number; look?: [number, number]; brow?: number; open?: number; lean?: number; blink?: number }> = ({ who, turn = 0, nod = 0, shake = 0, look, brow, open, lean = 0, blink, f = 0, hit }) => {
  nod = nod - 0.12 * hitJolt(f, hit);   // a start on the word
  const torso = useMemo(() => new RoundBoxGeometry(0.42, 0.55, 0.26, 3, 0.1), []);
  const arm = useMemo(() => new THREE.CapsuleGeometry(0.05, 0.42, 4, 10), []);
  return (
    <group rotation-y={Math.PI}>
      <group rotation-x={lean}>
        <mesh geometry={torso} material={cm(who.shirt, 0.8)} position={[0, 0.78, -0.02]} castShadow />
        {/* arms forward to the wheel */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.2, 0.98, 0]} rotation={[-1.05, 0, s * 0.12]}>
            <mesh geometry={arm} material={cm(who.shirt, 0.8)} position-y={-0.24} castShadow />
            <mesh material={cm(who.skin, 0.55)} position-y={-0.5}><sphereGeometry args={[0.055, 14, 10]} /></mesh>
          </group>
        ))}
        <mesh material={cm(who.skin, 0.55)} position={[0, 1.1, 0]}><cylinderGeometry args={[0.05, 0.055, 0.12, 14]} /></mesh>
        <group position={[0, 1.3, 0.01]} rotation={[nod, turn + shake, 0, "YXZ"]} scale={1.3}>
          <StrangerHead who={who} look={look} brow={brow} open={open} blink={blink} />
        </group>
      </group>
    </group>
  );
};

/** A plain mid-size sedan (about 4.6 m, nose toward -z) with its side windows down and a clear windscreen, so the
 * driver shows: body, glasshouse pillars, roof, wheels, a seat and a wheel; `children` sit in the driver's seat. */
export const StrangerCar: React.FC<{ color: string; children?: React.ReactNode; wheelSpin?: number }> = ({ color, children, wheelSpin = 0 }) => {
  const G = useMemo(() => ({
    body: new RoundBoxGeometry(1.78, 0.62, 4.5, 4, 0.2),
    hood: new RoundBoxGeometry(1.7, 0.2, 1.3, 3, 0.08),
    roof: new RoundBoxGeometry(1.36, 0.07, 1.5, 3, 0.03),
    pillar: new THREE.CylinderGeometry(0.035, 0.045, 1, 8),
    tyre: new THREE.CylinderGeometry(0.33, 0.33, 0.22, 24).rotateZ(Math.PI / 2),
    rim: new THREE.CylinderGeometry(0.2, 0.2, 0.235, 12).rotateZ(Math.PI / 2),
    seat: new RoundBoxGeometry(0.5, 0.7, 0.16, 3, 0.06),
  }), []);
  const paint = cm(color, 0.3, { clearcoat: 0.8, clearcoatRoughness: 0.15, metalness: 0.2 });
  const dark = cm("#1c1f23", 0.8), chrome = cm("#c9cdd0", 0.2, { metalness: 0.9 });
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#a9c4cf", roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false }), []);
  const P = (a: V3, b: V3) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    return <mesh geometry={G.pillar} material={paint} position={va.clone().add(vb).multiplyScalar(0.5)} quaternion={q} scale={[1, va.distanceTo(vb), 1]} castShadow />;
  };
  const roofY = 1.55, beltY = 0.95;
  return (
    <group>
      <mesh geometry={G.body} material={paint} position={[0, 0.62, 0]} castShadow receiveShadow />
      <mesh geometry={G.hood} material={paint} position={[0, 0.9, -1.55]} rotation-x={-0.06} castShadow />
      <mesh geometry={G.roof} material={paint} position={[0, roofY, 0.25]} castShadow />
      {/* pillars: A (raked), B, C */}
      {[-1, 1].map((s) => (
        <group key={s}>
          {P([s * 0.8, beltY, -0.75], [s * 0.66, roofY, -0.45])}
          {P([s * 0.82, beltY, 0.35], [s * 0.67, roofY, 0.32])}
          {P([s * 0.8, beltY, 1.35], [s * 0.66, roofY, 0.98])}
        </group>
      ))}
      {/* windscreen and rear glass (clear) */}
      <mesh material={glass} position={[0, (beltY + roofY) / 2, -0.6]} rotation-x={-0.9}><planeGeometry args={[1.5, 0.62]} /></mesh>
      <mesh material={glass} position={[0, (beltY + roofY) / 2, 1.17]} rotation-x={0.85}><planeGeometry args={[1.5, 0.62]} /></mesh>
      {/* grille, lamps, bumpers */}
      <mesh material={dark} position={[0, 0.66, -2.25]}><boxGeometry args={[0.9, 0.18, 0.04]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={cm("#f6f4ea", 0.2)} position={[s * 0.62, 0.74, -2.24]}><boxGeometry args={[0.32, 0.12, 0.04]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={`t${s}`} material={cm("#b3261e", 0.3)} position={[s * 0.64, 0.78, 2.25]}><boxGeometry args={[0.3, 0.12, 0.04]} /></mesh>)}
      <mesh material={chrome} position={[0, 0.42, -2.27]}><boxGeometry args={[1.6, 0.1, 0.06]} /></mesh>
      <mesh material={chrome} position={[0, 0.42, 2.27]}><boxGeometry args={[1.6, 0.1, 0.06]} /></mesh>
      {/* wheels */}
      {[[-0.8, -1.38], [0.8, -1.38], [-0.8, 1.38], [0.8, 1.38]].map(([x, z], i) => (
        <group key={i} position={[x!, 0.33, z!]} rotation-x={-wheelSpin}>
          <mesh geometry={G.tyre} material={cm("#151517", 0.85)} castShadow />
          <mesh geometry={G.rim} material={chrome} />
        </group>
      ))}
      {/* cabin: dark floor, seats, the wheel */}
      <mesh material={dark} position={[0, 0.95, 0.2]}><boxGeometry args={[1.5, 0.02, 2.0]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} geometry={G.seat} material={cm("#3a3430", 0.9)} position={[s * 0.38, 1.05, 0.45]} rotation-x={-0.12} />)}
      <mesh material={dark} position={[-0.38, 1.1, -0.35]} rotation-x={-1.1}><torusGeometry args={[0.18, 0.022, 8, 28]} /></mesh>
      <mesh material={cm("#2a2d31", 0.7)} position={[0, 1.0, -0.62]}><boxGeometry args={[1.5, 0.12, 0.35]} /></mesh>
      <group position={[-0.38, 0.0, 0.3]}>{children}</group>
    </group>
  );
};

/** where a seated stranger's eyes are in his car (nose -z) */
export const STRANGER_EYES: V3 = [-0.38, 1.3, 0.28];

export const LANES = MK.lanes;

/** One gull flying alongside (facing -z, the way the car drives): a body, head, yellow beak, wings in two parts with
 * black tips that beat `flap` (0 glide .. 1 full beat) at time t, and bank by `bank` radians. About 1 m across. */
export const GlideGull: React.FC<{ at: V3; t: number; flap?: number; bank?: number; yaw?: number; size?: number }> = ({ at, t, flap = 0, bank = 0, yaw = 0, size = 1 }) => {
  const M = useMemo(() => ({
    white: new THREE.MeshStandardMaterial({ color: "#f6f6f2", roughness: 0.75, side: THREE.DoubleSide }),
    wing: new THREE.MeshStandardMaterial({ color: "#bfc9d0", roughness: 0.7, side: THREE.DoubleSide }),
    black: new THREE.MeshStandardMaterial({ color: "#1c1d20", roughness: 0.7, side: THREE.DoubleSide }),
    beak: new THREE.MeshStandardMaterial({ color: "#f2c230", roughness: 0.5 }),
    eye: new THREE.MeshStandardMaterial({ color: "#111111", roughness: 0.3 }),
  }), []);
  const G = useMemo(() => {
    const shape = (pts: [number, number][]) => { const s = new THREE.Shape(); s.moveTo(...pts[0]!); for (const q of pts.slice(1)) s.lineTo(...q); s.closePath(); return new THREE.ShapeGeometry(s).rotateX(Math.PI / 2); };
    return {
      inner: shape([[0, -0.1], [0.12, -0.118], [0.3, -0.112], [0.31, 0.06], [0.16, 0.115], [0, 0.135]]),
      outer: shape([[0, -0.112], [0.14, -0.094], [0.27, -0.055], [0.41, 0.02], [0.33, 0.055], [0.18, 0.07], [0, 0.06]]),
      tip: shape([[0.25, -0.058], [0.41, 0.02], [0.33, 0.055], [0.25, 0.062]]).translate(0, 0.003, 0),
      tail: shape([[-0.07, 0.2], [0.07, 0.2], [0.09, 0.33], [-0.09, 0.33]]),
    };
  }, []);
  const beat = Math.sin(t * Math.PI * 2 * 2.4);
  const inner = 0.12 + flap * 0.55 * beat, outer = -0.18 + flap * 0.5 * Math.sin(t * Math.PI * 2 * 2.4 - 0.9);
  return (
    <group position={at} rotation={[0, yaw, bank, "YXZ"]} scale={size}>
      <mesh material={M.white} scale={[0.075, 0.07, 0.24]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
      <mesh material={M.white} position={[0, 0.045, -0.22]} castShadow><sphereGeometry args={[0.055, 14, 10]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={M.eye} position={[s * 0.04, 0.06, -0.245]}><sphereGeometry args={[0.009, 8, 6]} /></mesh>)}
      <mesh material={M.beak} position={[0, 0.035, -0.3]} rotation-x={-Math.PI / 2}><coneGeometry args={[0.015, 0.07, 6]} /></mesh>
      <mesh geometry={G.tail} material={M.white} />
      {[-1, 1].map((s) => (
        <group key={s} scale={[s, 1, 1]} position={[0, 0.03, -0.03]}>
          <group position={[0.05, 0, 0]} rotation-z={inner}>
            <mesh geometry={G.inner} material={M.wing} castShadow />
            <group position={[0.3, 0, 0]} rotation-z={outer}>
              <mesh geometry={G.outer} material={M.wing} castShadow />
              <mesh geometry={G.tip} material={M.black} />
            </group>
          </group>
        </group>
      ))}
    </group>
  );
};
