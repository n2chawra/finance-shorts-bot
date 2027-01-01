// Kit pieces first made for the hook, dave and keys beats of v-20270102-111 ("Pick a Lane"): where Dave's teal car is on the deck
// at each story second, Ray's navy arms on the wheel (seen from the driver's seat), Dave's face in the rear-view mirror
// (a second camera rendered into the mirror's glass), Dave seated in the passenger seat, a gull feather, and the driver
// assistance kiosk at the St. Ignace toll plaza with its sign and the flip board that carries the count from params.fig.
// Pure functions of their props and the frame; no figure is typed here.
import { hitJolt } from "./folks";
import { PerspectiveCamera, RenderTexture } from "@react-three/drei";
import React, { useMemo } from "react";
import * as THREE from "three";
import { camPath, CamNow, type PathKey } from "./jamnagar";
import { CartoonHand, CartoonHead, handTip, type FaceProps, type FigureProps, type HandPose } from "./folks";
import { deckY, MK } from "./mackinac";
import { CARPT, TC } from "./tealcar";
import type { V3 } from "./stage";

export { camPath, CamNow };
export default {};

export const KS = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos, look, fov, ...(glide !== undefined ? { glide } : {}) });
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
/** 0 before frame a, easing to 1 over d frames */
export const ramp = (f: number, a: number, d: number) => sm((f - a) / Math.max(1, d));

// ---- the car on the deck ----------------------------------------------------------------------------------------------

export const RAY_SKIN = "#d69873";
/** m/s: Ray keeps a calm 29 mph */
export const CAR_SPEED = 13;
/** the car's z at story second 0 (on the north side span, the north main tower 510 m ahead) */
export const CAR_Z0 = 1092;
export const carZ = (s: number) => CAR_Z0 - CAR_SPEED * s;
/** the car's origin on the deck (south inner lane: the open grating) at story second s */
export const carAt = (s: number): V3 => [MK.lane.southInner, deckY(carZ(s)), carZ(s)];
/** radians the wheels have turned by story second s */
export const carSpin = (s: number) => (CAR_SPEED * s) / TC.tyreR;
/** a small buzz of the body over the grating */
export const carBuzz = (f: number) => 0.004 * Math.sin(f * 2.3) + 0.003 * Math.sin(f * 3.7 + 1);

/** Ray's eyes in the driver's seat (he sits lower than the car's standard eye point) */
export const RAY_EYE: V3 = [CARPT.eyeDriver[0], 1.1, CARPT.eyeDriver[2]];
/** the hook's driver-seat camera: a little toward the car's middle so the rear-view mirror and Ray's right hand share
 * the tall frame (the real eye point puts the mirror 40 degrees to the right) */
export const POV_EYE: V3 = [-0.1, 1.08, 0.56];

// ---- Ray's arms on the wheel (the driver's view) ---------------------------------------------------------------------

const V = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
const arr = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
function basis(fingers: THREE.Vector3, palm: THREE.Vector3) {
  const y = fingers.clone().normalize();
  const z = palm.clone().addScaledVector(y, -palm.dot(y)).normalize();
  const x = y.clone().cross(z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

const armMats = () => ({
  sleeve: new THREE.MeshStandardMaterial({ color: "#22315a", roughness: 0.88 }),
  cuff: new THREE.MeshStandardMaterial({ color: "#182544", roughness: 0.9 }),
  hivis: new THREE.MeshStandardMaterial({ color: "#d9f23a", roughness: 0.55, emissive: new THREE.Color("#8fa000"), emissiveIntensity: 0.18 }),
  silver: new THREE.MeshStandardMaterial({ color: "#d9dde0", roughness: 0.25, metalness: 0.75 }),
});
let AM: ReturnType<typeof armMats> | null = null;
const CYL = new THREE.CylinderGeometry(1, 1, 1, 20, 1, false);
const BALL = new THREE.SphereGeometry(1, 20, 14);

const Seg: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r0: number; r1?: number; m: THREE.Material }> = ({ a, b, r0, r1, m }) => {
  const d = b.clone().sub(a), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const g = useMemo(() => new THREE.CylinderGeometry(r1 ?? r0, r0, 1, 20, 1, false), [r0, r1]);
  return <mesh geometry={r1 === undefined ? CYL : g} material={m} position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} scale={r1 === undefined ? [r0, len, r0] : [1, len, 1]} castShadow receiveShadow />;
};

/** where a hand holds the wheel rim at ten (L) or two (R), steered by `steer` radians (car frame) */
export function gripAt(side: "L" | "R", steer: number, deg = 30): V3 {
  const w = CARPT.wheel, ax = V(w.axis).normalize();
  const u = new THREE.Vector3(0, 1, 0).addScaledVector(ax, -ax.y).normalize();
  const v = u.clone().cross(ax).normalize();
  const a = (deg * Math.PI) / 180, sx = side === "L" ? -1 : 1;
  const p = v.multiplyScalar(sx * Math.cos(a) * w.r).addScaledVector(u, Math.sin(a) * w.r).applyAxisAngle(ax, steer);
  return arr(p.add(V(w.at)));
}

/** Ray's forearms in navy sleeves with a hi-vis cuff band, his hands round the wheel at ten and two (car frame).
 * `steer` turns the hands with the wheel; `tap` lifts the right hand's fingers off the rim and back (0..1). */
export const RayArms: React.FC<{ steer?: number; tapL?: number; tapR?: number }> = ({ steer = 0, tapL = 0, tapR = 0 }) => {
  AM ??= armMats();
  const m = AM;
  const axis = V(CARPT.wheel.axis).normalize();
  return (
    <group>
      {(["L", "R"] as const).map((sd) => {
        const s = sd === "L" ? -1 : 1; // the car's x side of this hand
        const grip = V(gripAt(sd, steer));
        const radial = grip.clone().sub(V(CARPT.wheel.at)).normalize();
        // fingers: up along the rim's radius and forward over it; palm toward the wheel
        const fingers = radial.clone().multiplyScalar(0.55).add(new THREE.Vector3(-s * 0.12, 0.55, -0.45)).normalize();
        const palm = axis.clone().multiplyScalar(-1).add(radial.clone().multiplyScalar(-0.35)).normalize();
        const q = basis(fingers, palm);
        const tap = sd === "L" ? tapL : tapR;
        const g = 1 - 0.55 * tap;
        const pose: HandPose = "grip";
        const k = 1.22;
        const tip = handTip(s as 1 | -1, pose, 1, "pinch").multiplyScalar(k).applyQuaternion(q);
        const wrist = grip.clone().sub(tip).add(axis.clone().multiplyScalar(0.012));
        // the forearm runs back and down to the elbow beside the seat
        const elbow = wrist.clone().add(new THREE.Vector3(s * 0.1, -0.2, 0.22).normalize().multiplyScalar(0.27));
        const shoulder = V([CARPT.eyeDriver[0] + s * 0.19, 0.86, CARPT.eyeDriver[2] + 0.06]);
        const along = wrist.clone().sub(elbow).normalize();
        const c0 = wrist.clone().addScaledVector(along, -0.05), c1 = wrist.clone().addScaledVector(along, -0.012);
        const b0 = wrist.clone().addScaledVector(along, -0.095), b1 = wrist.clone().addScaledVector(along, -0.06);
        const st = wrist.clone().addScaledVector(along, -0.079), st1 = wrist.clone().addScaledVector(along, -0.073);
        return (
          <group key={sd}>
            <Seg a={shoulder} b={elbow} r0={0.055} r1={0.05} m={m.sleeve} />
            <mesh geometry={BALL} material={m.sleeve} position={elbow} scale={0.05} castShadow />
            <Seg a={elbow} b={c0} r0={0.05} r1={0.043} m={m.sleeve} />
            <Seg a={c0} b={c1} r0={0.046} m={m.cuff} />
            <Seg a={b0} b={b1} r0={0.0485} m={m.hivis} />
            <Seg a={st} b={st1} r0={0.0492} m={m.silver} />
            <CartoonHand side={s as 1 | -1} pose={pose} grip={g} skin={RAY_SKIN} k={k} position={wrist} quaternion={q} />
          </group>
        );
      })}
    </group>
  );
};

// ---- Dave's face in the rear-view mirror ----------------------------------------------------------------------------

export type MirrorFace = FaceProps & { turn?: number; nod?: number; tilt?: number; lean?: number };

/** For TealCar's `mirror` slot: the glass shows Dave's face (a second camera on his head, lit like the cabin, the rear
 * window's sky and the headliner behind him). Eyes fill the glass, as in the approved still. */
export const MirrorDave: React.FC<{ f: number; face: MirrorFace; hit?: number | number[] }> = ({ f, face, hit }) => {
  const w = CARPT.mirror.w, h = CARPT.mirror.h;
  const { turn = 0, nod: nod0 = 0, tilt = 0, lean = 0, ...fp } = face;
  const nod = nod0 - 0.1 * hitJolt(f, hit);   // he starts on his words
  return (
    <mesh scale={[w, h, 1]} position-z={0.0006}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial toneMapped={false}>
        <RenderTexture attach="map" width={1152} height={320} samples={4}>
          <PerspectiveCamera makeDefault manual aspect={w / h} position={[0, 0.16, 4.2]} fov={17.5} near={0.1} far={40}
            onUpdate={(c) => { c.lookAt(0, 0.16, 0); c.updateProjectionMatrix(); }} />
          <color attach="background" args={["#bcd3e2"]} />
          <hemisphereLight args={["#f1f5ff", "#8a6f4e", 1.15]} />
          <directionalLight position={[2.5, 3, 5]} intensity={2.3} color="#fff1d8" />
          <directionalLight position={[-4, 1, 2]} intensity={0.6} color="#cfe0ff" />
          {/* behind him: the headliner, the rear window's bright sky, the rear pillar */}
          <mesh position={[0, 1.55, -1.6]}><planeGeometry args={[12, 1.6]} /><meshStandardMaterial color="#c9bea9" roughness={0.95} /></mesh>
          <mesh position={[2.6, 0, -1.5]} rotation-z={-0.35}><planeGeometry args={[1.2, 5]} /><meshStandardMaterial color="#8c7f6a" roughness={0.9} /></mesh>
          <group position={[lean * 0.3, 0, 0]} rotation={[nod, turn, -tilt, "YXZ"]}>
            <CartoonHead who="dave" f={f} {...fp} />
          </group>
        </RenderTexture>
      </meshBasicMaterial>
    </mesh>
  );
};

// ---- Dave in the passenger seat -------------------------------------------------------------------------------------

/** Dave seated in the passenger seat (car frame; hand targets in the car frame) */
export const daveSeat = (o: Partial<FigureProps> = {}): Omit<FigureProps, "who"> => ({
  at: [CARPT.seatPassenger[0], 0.17, CARPT.seatPassenger[2] + 0.02], yaw: Math.PI, sit: 1, seatH: 0.33, space: "world", ...o,
});
/** Ray seated in the driver's seat */
export const raySeat = (o: Partial<FigureProps> = {}): Omit<FigureProps, "who"> => ({
  at: [CARPT.seatDriver[0], 0.2, CARPT.seatDriver[2] + 0.02], yaw: Math.PI, sit: 1, seatH: 0.32, space: "world", ...o,
});

// ---- a gull feather ---------------------------------------------------------------------------------------------------

const featherGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(0.012, 0.02, 0.016, 0.06, 0.004, 0.1);
    s.bezierCurveTo(-0.004, 0.08, -0.012, 0.04, 0, 0);
    g = new THREE.ShapeGeometry(s, 12);
    return g;
  };
})();
const FM = () => new THREE.MeshStandardMaterial({ color: "#f4f2ec", roughness: 0.8, side: THREE.DoubleSide });
let FMAT: THREE.MeshStandardMaterial | null = null;
/** a small white gull feather (10 cm) */
export const Feather: React.FC<{ at: V3; rot?: V3; k?: number }> = ({ at, rot = [0, 0, 0], k = 1 }) => {
  FMAT ??= FM();
  return <mesh geometry={featherGeo()} material={FMAT} position={at} rotation={rot} scale={k} castShadow />;
};

// ---- the driver assistance kiosk at the toll plaza ------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function textTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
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
const font = (px: number) => `800 ${px}px Poppins, "Helvetica Neue", Arial, sans-serif`;
function fitLine(g: CanvasRenderingContext2D, s: string, px: number, maxW: number) {
  let p = px;
  g.font = font(p);
  while (p > 10 && g.measureText(s).width > maxW) { p -= 2; g.font = font(p); }
  return p;
}
/** the sign face: white on highway green */
const signFace = (text: string) => textTex(`ka-sign|${text}`, 1024, 256, (g) => {
  g.fillStyle = "#1f6a45"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 228);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
  fitLine(g, text, 120, 920);
  g.fillText(text, 512, 134);
});
/** the flip board's plate: the count big, a line under it */
const plateFace = (big: string, small: string) => textTex(`ka-plate|${big}|${small}`, 1024, 640, (g) => {
  g.fillStyle = "#f4f1e6"; g.fillRect(0, 0, 1024, 640);
  g.strokeStyle = "#1f6a45"; g.lineWidth = 16; g.strokeRect(12, 12, 1000, 616);
  g.fillStyle = "#15402c"; g.textAlign = "center"; g.textBaseline = "middle";
  if (big) { fitLine(g, big, 300, 900); g.fillText(big, 512, 250); }
  if (small) { fitLine(g, small, 96, 900); g.fillText(small, 512, 500); }
});
const blankFace = () => textTex("ka-blank", 64, 64, (g) => { g.fillStyle = "#2b3a33"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#1f2b25"; g.fillRect(0, 30, 64, 4); });

export const KIOSK = {
  /** the plate's centre (kiosk-local), its size */
  plate: [0, 2.05, 1.32] as V3, plateSize: [1.9, 1.19] as [number, number],
  sign: [0, 3.36, 1.42] as V3,
};

/** A small driver-assistance kiosk on the toll plaza pad (like the toll booths: green base, glass cab, ivory roof), its
 * long side facing +z. `lit` 0..1 lights the roof sign; the board under it flips over (`flip` 0 blank .. 1 the count
 * face up) with a small settle (`settle`); the amber lamp on the roof blinks with `blink`. */
export const Kiosk: React.FC<{ at: V3; yaw?: number; sign: string; big: string; small: string; lit: number; flip: number; settle?: number; blink?: number }> = ({
  at, yaw = 0, sign, big, small, lit, flip, settle = 0, blink = 0,
}) => {
  const M = useMemo(() => ({
    base: new THREE.MeshStandardMaterial({ color: "#2f6b57", roughness: 0.6, metalness: 0.1 }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#9cc4d2", roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.5 }),
    ivory: new THREE.MeshStandardMaterial({ color: "#e9e2cf", roughness: 0.6 }),
    steel: new THREE.MeshStandardMaterial({ color: "#c9cdd0", roughness: 0.35, metalness: 0.7 }),
    frame: new THREE.MeshStandardMaterial({ color: "#1d3a2d", roughness: 0.5, metalness: 0.3 }),
    back: new THREE.MeshStandardMaterial({ map: blankFace(), roughness: 0.7 }),
  }), []);
  const signM = useMemo(() => new THREE.MeshStandardMaterial({ map: signFace(sign), emissiveMap: signFace(sign), emissive: new THREE.Color("#ffffff"), roughness: 0.5 }), [sign]);
  signM.emissiveIntensity = 0.05 + 0.95 * lit;
  const plateM = useMemo(() => new THREE.MeshStandardMaterial({ map: plateFace(big, small), emissiveMap: plateFace(big, small), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.22, roughness: 0.55 }), [big, small]);
  const lamp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffb02e", emissive: new THREE.Color("#ff9a10"), roughness: 0.3 }), []);
  lamp.emissiveIntensity = 0.1 + 2.6 * blink;
  const [pw, ph] = KIOSK.plateSize;
  // the plate turns over about its top edge: blank back up, then the face
  const a = Math.PI * (1 - clamp01(flip)) + 0.05 * Math.sin(settle * Math.PI * 3) * (1 - settle);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 0.75, 0]} material={M.base} castShadow receiveShadow><boxGeometry args={[3.2, 1.5, 2.4]} /></mesh>
      <mesh position={[0, 2.15, 0]} material={M.glass}><boxGeometry args={[3.1, 1.3, 2.3]} /></mesh>
      {[-1.5, 1.5].map((x) => [-1.1, 1.1].map((z) => <mesh key={`${x}${z}`} position={[x, 2.15, z]} material={M.ivory} castShadow><boxGeometry args={[0.1, 1.3, 0.1]} /></mesh>))}
      <mesh position={[0, 2.92, 0]} material={M.ivory} castShadow receiveShadow><boxGeometry args={[3.8, 0.26, 3.0]} /></mesh>
      {/* the sign on the roof */}
      <mesh position={[0, 3.36, 1.33]} material={M.frame} castShadow><boxGeometry args={[3.5, 0.72, 0.12]} /></mesh>
      <mesh position={KIOSK.sign} material={signM}><planeGeometry args={[3.36, 0.62]} /></mesh>
      {[-1.4, 1.4].map((x) => <mesh key={x} position={[x, 3.1, 1.3]} material={M.steel}><boxGeometry args={[0.06, 0.2, 0.06]} /></mesh>)}
      {/* the amber lamp */}
      <mesh position={[1.55, 3.3, 0.6]} material={lamp}><sphereGeometry args={[0.13, 16, 12]} /></mesh>
      <mesh position={[1.55, 3.12, 0.6]} material={M.steel}><cylinderGeometry args={[0.09, 0.11, 0.14, 14]} /></mesh>
      {/* the flip board on the glass front: a frame, the plate hinged at its top */}
      <mesh position={[0, KIOSK.plate[1], 1.24]} material={M.frame} castShadow><boxGeometry args={[pw + 0.16, ph + 0.16, 0.08]} /></mesh>
      <group position={[0, KIOSK.plate[1] + ph / 2, KIOSK.plate[2] - 0.02]} rotation-x={a}>
        <mesh position={[0, -ph / 2, 0.012]} material={plateM}><planeGeometry args={[pw, ph]} /></mesh>
        <mesh position={[0, -ph / 2, -0.004]} rotation-y={Math.PI} material={M.back}><planeGeometry args={[pw, ph]} /></mesh>
      </group>
    </group>
  );
};
