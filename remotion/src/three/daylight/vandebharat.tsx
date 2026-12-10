// The electric multiple unit and the locomotive-hauled train (first made for v-20261204-71, why the Vande Bharat
// has no engine in front): a white-and-blue Vande Bharat trainset with an aerodynamic driving car at each end,
// traction motors beside the axles of its motor coaches (a small pinion on the motor shaft turning the big gear
// on the axle), pantographs on the overhead wire and current that runs down into the motors (blue) or back up
// to the wire when it brakes (orange); a red electric locomotive with its six motored axles hauling maroon coaches
// through couplings; broad-gauge double track with catenary masts, a station platform with a canopy and a coach
// board whose figure comes in as a prop, fields and a city edge, and the driver's cab inside the nose with a
// speed dial and a desk screen. Units: metres; x along the track (trains run toward +x), y up, z across.
// Pure functions of their props; no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { concreteMap, dirtMap, leafMap, paintedIron } from "./materials";
import { Person, Tree } from "./models";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** proportions (simplified from the real trainset: about 23 m coaches on 1,676 mm broad gauge) */
export const VBX = {
  gauge: 1.676,
  railTop: 0.2,
  wheelR: 0.46,
  coachLen: 22,
  gapLen: 0.9,
  noseLen: 5.6,
  bodyLo: 1.15,
  bodyHi: 4.15,
  width: 3.2,
  bogieAt: 7.6,
  axleAt: 1.3,
  wire: 5.7,
  /** the two tracks: the Vande Bharat's (far from the usual camera) and the old train's */
  vbZ: -2.6,
  oldZ: 2.6,
  platformTop: 1.05,
  platformEdge: -4.35,
};
export const AXLE_Y = VBX.railTop + VBX.wheelR;
/** the sun of this set: late morning from behind-left */
export const VB_SUN: V3 = [-18, 22, 14];

// ---- textures and materials ---------------------------------------------------------------------------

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

const matCache = new Map<string, THREE.Material>();
/** a cached standard material; `see` (quantised) makes it see-through */
function mat(key: string, make: () => THREE.MeshStandardMaterial, see = 0): THREE.Material {
  const s = q(see);
  const k = `${key}|${s}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = make();
  if (s > 0) {
    m.transparent = true;
    m.opacity = 1 - 0.85 * s;
    m.depthWrite = s < 0.5;
  }
  matCache.set(k, m);
  return m;
}
const std = (color: string, rough = 0.5, metal = 0.1) => () => finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
/** a glowing material: `k` 0..1 brightness of `color` over a base */
function glowMat(base: string, color: string, k: number, rough = 0.4, metal = 0.6): THREE.Material {
  const s = q(k, 8);
  const key = `glow${base}${color}${s}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color: base, roughness: rough, metalness: metal, emissive: color, emissiveIntensity: s * 2.2 });
  matCache.set(key, m);
  return m;
}
const basic = (color: string) => {
  const key = `basic${color}`;
  const hit = matCache.get(key);
  if (hit) return hit as THREE.MeshBasicMaterial;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
  matCache.set(key, m);
  return m;
};

const WHITE = "#f2f3f1";
const BLUE = "#1d4f9c";
const GLASS = "#18222c";
const STEEL = "#8e9296";
const DARK = "#2b2d30";
const RED = "#b3261e";
const MAROON = "#6e2419";
export const BLUE_I = "#38a3ff";
export const ORANGE_I = "#ff8a1e";

// ---- the track and the wires ---------------------------------------------------------------------------

/** one broad-gauge track along x at z: ballast, sleepers (instanced) and two rails */
export const Rails: React.FC<{ z: number; x0?: number; x1?: number }> = ({ z, x0 = -400, x1 = 600 }) => {
  const n = Math.floor((x1 - x0) / 0.6);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      o.position.set(x0 + i * 0.6, 0.08, z);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  }, [n, x0, z]);
  const ballast = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([4, 300]), color: "#a29b90", roughness: 1 }), []);
  const len = x1 - x0, mid = (x0 + x1) / 2;
  return (
    <group>
      <mesh position={[mid, -0.05, z]} material={ballast} receiveShadow><BevelGeometry args={[len, 0.2, 3.6]} /></mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, n]} material={mat("sleeper", std("#8d8a84", 0.9))} receiveShadow>
        <boxGeometry args={[0.25, 0.14, 2.75]} />
      </instancedMesh>
      {[-VBX.gauge / 2, VBX.gauge / 2].map((dz) => (
        <group key={dz}>
          <mesh position={[mid, 0.15, z + dz]} material={mat("railside", std("#5a4637", 0.8, 0.5))} receiveShadow><BevelGeometry args={[len, 0.09, 0.08]} /></mesh>
          <mesh position={[mid, 0.19, z + dz]} material={mat("railtop", std("#b9bcc0", 0.3, 0.9))} receiveShadow><BevelGeometry args={[len, 0.025, 0.075]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** catenary masts on both sides every `every` metres, cantilevers and a contact wire over each track */
export const Catenary: React.FC<{ x0?: number; x1?: number; every?: number }> = ({ x0 = -400, x1 = 600, every = 55 }) => {
  const masts = Math.floor((x1 - x0) / every);
  const pole = mat("mast", std("#7f8489", 0.6, 0.7));
  const wire = mat("wire", std("#3b3226", 0.5, 0.8));
  const len = x1 - x0, mid = (x0 + x1) / 2;
  return (
    <group>
      {Array.from({ length: masts }, (_, i) => {
        const x = x0 + i * every;
        return (
          <group key={i}>
            {[-1, 1].map((s) => {
              const z = s * 6.4;
              const tz = s < 0 ? VBX.vbZ : VBX.oldZ;
              return (
                <group key={s}>
                  <mesh position={[x, 3.6, z]} material={pole} castShadow><BevelGeometry args={[0.3, 7.2, 0.3]} /></mesh>
                  <mesh position={[x, 6.55, (z + tz) / 2]} material={pole} castShadow><BevelGeometry args={[0.09, 0.09, Math.abs(z - tz) + 0.3]} /></mesh>
                  <mesh position={[x, 6.1, (z + tz) / 2]} rotation-x={s * 0.2} material={pole}><BevelGeometry args={[0.06, 0.06, Math.abs(z - tz)]} /></mesh>
                </group>
              );
            })}
          </group>
        );
      })}
      {[VBX.vbZ, VBX.oldZ].map((z) => (
        <group key={z}>
          <mesh position={[mid, VBX.wire, z]} material={wire}><BevelGeometry args={[len, 0.03, 0.03]} /></mesh>
          <mesh position={[mid, 6.55, z]} material={wire}><BevelGeometry args={[len, 0.025, 0.025]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---- running gear --------------------------------------------------------------------------------------

/** a disc wheel on the rail at (x, z); `rot` its turn; a painted mark shows it turning */
const Wheel: React.FC<{ x: number; z: number; rot: number; r?: number; hot?: number; ghost?: number }> = ({ x, z, rot, r = VBX.wheelR, hot = 0, ghost = 0 }) => {
  const out = z > 0 ? 1 : -1;
  const disc = hot > 0.02 ? glowMat("#5c5f63", "#ff7a1a", hot * 0.5) : mat("wdisc", std("#5c5f63", 0.45, 0.8), ghost);
  return (
    <group position={[x, VBX.railTop + r, z]} rotation-z={rot}>
      <mesh rotation-x={Math.PI / 2} material={disc} castShadow><cylinderGeometry args={[r, r, 0.14, 32]} /></mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, 0, -out * 0.05]} material={mat("flange", std("#3d3f42", 0.5, 0.8), ghost)}><cylinderGeometry args={[r * 1.07, r * 1.07, 0.03, 32]} /></mesh>
      <mesh position={[r * 0.55, 0, out * 0.075]} material={mat("wmark", std("#e6e2d6", 0.6), ghost)}><BevelGeometry args={[r * 0.6, 0.06, 0.01]} /></mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, 0, out * 0.08]} material={mat("hub", std(DARK, 0.4, 0.6), ghost)}><cylinderGeometry args={[0.13, 0.13, 0.05, 16]} /></mesh>
    </group>
  );
};

function gearShape(teeth: number, r: number, depth: number, hole: number): THREE.Shape {
  const sh = new THREE.Shape();
  const rr = r - depth, rt = r + depth * 0.6;
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU, w = TAU / teeth;
    const pts: [number, number][] = [[a - w * 0.5, rr], [a - w * 0.22, rr], [a - w * 0.12, rt], [a + w * 0.12, rt], [a + w * 0.22, rr]];
    pts.forEach(([ang, rad], j) => {
      const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
      if (i === 0 && j === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    });
  }
  sh.closePath();
  const h = new THREE.Path();
  h.absarc(0, 0, hole, 0, TAU, true);
  sh.holes.push(h);
  return sh;
}
const gearGeo = new Map<string, THREE.ExtrudeGeometry>();
function getGear(teeth: number, r: number, thick: number): THREE.ExtrudeGeometry {
  const key = `${teeth}-${r}-${thick}`;
  const hit = gearGeo.get(key);
  if (hit) return hit;
  const g = new THREE.ExtrudeGeometry(gearShape(teeth, r, r * 0.09, r * 0.25), { depth: thick, bevelEnabled: false, curveSegments: 2 });
  g.translate(0, 0, -thick / 2);
  gearGeo.set(key, g);
  return g;
}
export const GEAR = { big: 0.36, small: 0.15, bigTeeth: 34, smallTeeth: 14, z: 0.5 };
/** the motor sits this far from its axle, toward the bogie's middle */
export const MOTOR_DX = GEAR.big + GEAR.small;

/**
 * A bogie centred at x on the track at z: two wheelsets, side frames and springs. `motor` adds a traction motor
 * beside each axle with its small gear meshing the big gear on the axle (`power` lights it blue, `regen` orange,
 * `open` turns the motor case and the near side frame to glass so the spinning rotor and gears show).
 */
export const Bogie: React.FC<{ x: number; z: number; roll: number; motor?: boolean; power?: number; regen?: number; open?: number; ghost?: number }> = ({
  x, z, roll, motor = false, power = 0, regen = 0, open = 0, ghost = 0,
}) => {
  const rot = -roll / VBX.wheelR;
  const frame = mat("bframe", std("#3a3d41", 0.55, 0.5), Math.max(ghost, open));
  const spring = mat("bspring", std("#c9a227", 0.45, 0.6), ghost);
  const lit = Math.max(power, regen);
  const glowC = regen > power ? ORANGE_I : BLUE_I;
  return (
    <group>
      {[-VBX.axleAt, VBX.axleAt].map((dx, ai) => {
        const ax = x + dx;
        const toMid = dx > 0 ? -1 : 1;
        const mx = ax + toMid * MOTOR_DX;
        const pin = (-rot * GEAR.bigTeeth) / GEAR.smallTeeth;
        return (
          <group key={ai}>
            <mesh position={[ax, AXLE_Y, z]} rotation-x={Math.PI / 2} material={mat("axle", std(STEEL, 0.35, 0.9), ghost)}><cylinderGeometry args={[0.08, 0.08, VBX.gauge + 0.3, 12]} /></mesh>
            {[-1, 1].map((s) => <Wheel key={s} x={ax} z={z + (s * VBX.gauge) / 2} rot={rot} ghost={s > 0 ? Math.max(ghost, open * 0.8) : ghost} />)}
            {motor && (
              <group>
                {/* the big gear on the axle and the small one on the motor shaft */}
                <group position={[ax, AXLE_Y, z + GEAR.z]} rotation-z={rot}>
                  <mesh geometry={getGear(GEAR.bigTeeth, GEAR.big, 0.08)} material={lit > 0.05 ? glowMat("#a7abb0", glowC, lit * 0.35, 0.3, 0.9) : mat("gearb", std("#a7abb0", 0.3, 0.9), ghost)} castShadow />
                </group>
                <group position={[mx, AXLE_Y, z + GEAR.z]} rotation-z={pin + Math.PI / GEAR.smallTeeth}>
                  <mesh geometry={getGear(GEAR.smallTeeth, GEAR.small, 0.1)} material={lit > 0.05 ? glowMat("#c2c6ca", glowC, lit * 0.5, 0.3, 0.9) : mat("gears", std("#c2c6ca", 0.3, 0.9), ghost)} castShadow />
                </group>
                {/* the motor: a fat case across the bogie, its shaft out to the small gear */}
                <group position={[mx, AXLE_Y, z - 0.02]}>
                  <mesh rotation-x={Math.PI / 2} material={lit > 0.05 ? glowMat("#4a5058", glowC, lit * (open > 0.5 ? 0.15 : 0.6), 0.5, 0.5) : mat("mcase", std("#4a5058", 0.5, 0.5), Math.max(ghost, open * 0.8))} castShadow>
                    <cylinderGeometry args={[0.3, 0.3, 0.92, 28]} />
                  </mesh>
                  {open > 0.05 && (
                    <group rotation-z={pin}>
                      {/* the rotor: copper bars round an iron core, turning with the shaft */}
                      <mesh rotation-x={Math.PI / 2} material={glowMat("#6b6f75", glowC, lit * 0.3, 0.4, 0.8)}><cylinderGeometry args={[0.17, 0.17, 0.8, 20]} /></mesh>
                      {Array.from({ length: 8 }, (_, i) => (
                        <mesh key={i} position={[Math.cos((i / 8) * TAU) * 0.19, Math.sin((i / 8) * TAU) * 0.19, 0]} material={glowMat("#b87333", glowC, lit * 0.6, 0.35, 0.9)}>
                          <BevelGeometry args={[0.05, 0.05, 0.82]} />
                        </mesh>
                      ))}
                    </group>
                  )}
                  <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.55]} material={mat("shaft", std(STEEL, 0.3, 0.9), ghost)}><cylinderGeometry args={[0.05, 0.05, 0.25, 12]} /></mesh>
                  {/* the cable that feeds it */}
                  <mesh position={[0, 0.42, -0.2]} material={lit > 0.05 ? glowMat("#222", glowC, lit, 0.5, 0.1) : mat("cable", std("#222", 0.6), ghost)}><BevelGeometry args={[0.06, 0.28, 0.06]} /></mesh>
                </group>
              </group>
            )}
          </group>
        );
      })}
      {/* side frames and springs */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[x, AXLE_Y + 0.12, z + s * 1.02]} material={frame} castShadow><BevelGeometry args={[2 * VBX.axleAt + 1.2, 0.3, 0.16]} /></mesh>
          {[-VBX.axleAt, VBX.axleAt].map((dx) => (
            <mesh key={dx} position={[x + dx, AXLE_Y + 0.38, z + s * 1.02]} material={spring}><cylinderGeometry args={[0.13, 0.13, 0.26, 12]} /></mesh>
          ))}
        </group>
      ))}
      <mesh position={[x, AXLE_Y + 0.3, z]} material={frame}><BevelGeometry args={[0.5, 0.22, 2.1]} /></mesh>
    </group>
  );
};

// ---- the pantograph ----------------------------------------------------------------------------------------

/** a single-arm pantograph on a roof at (x, roofY, z), its head pressed on the wire; `spark` flashes at the contact */
export const Pantograph: React.FC<{ x: number; roofY: number; z: number; up?: number; spark?: number; glow?: number; glowColor?: string }> = ({
  x, roofY, z, up = 1, spark = 0, glow = 0, glowColor = BLUE_I,
}) => {
  const top = roofY + 0.25 + (VBX.wire - roofY - 0.3) * up;
  const knee: [number, number] = [x - 1.1, roofY + 0.3 + (top - roofY) * 0.55];
  const arm = (a: [number, number], b: [number, number], r: number, key: string) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const L = Math.hypot(dx, dy);
    return (
      <mesh key={key} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation-z={Math.atan2(dy, dx) - Math.PI / 2}
        material={glow > 0.05 ? glowMat("#9aa0a6", glowColor, glow * 0.7, 0.4, 0.8) : mat("panto", std("#9aa0a6", 0.4, 0.8))} castShadow>
        <cylinderGeometry args={[r, r, L, 8]} />
      </mesh>
    );
  };
  return (
    <group>
      <mesh position={[x - 0.3, roofY + 0.12, z]} material={mat("pbase", std(DARK, 0.5, 0.4))}><BevelGeometry args={[1.6, 0.16, 1.2]} /></mesh>
      {arm([x + 0.4, roofY + 0.2], knee, 0.05, "a")}
      {arm(knee, [x + 0.1, top - 0.08], 0.04, "b")}
      <mesh position={[x + 0.1, top - 0.04, z]} material={mat("phead", std("#3e4247", 0.4, 0.7))}><BevelGeometry args={[0.24, 0.07, 1.9]} /></mesh>
      {spark > 0.05 && (
        <mesh position={[x + 0.1, VBX.wire - 0.02, z + 0.1]} scale={0.12 + spark * 0.22} material={basic("#cfe8ff")}><sphereGeometry args={[1, 12, 10]} /></mesh>
      )}
    </group>
  );
};

// ---- current (round glowing tracers along a path) --------------------------------------------------------

/** round tracers running along a polyline (`pts`), `t` frames moving them, `k` 0..1 how far along they have spread */
export const Current: React.FC<{ pts: V3[]; t: number; k?: number; color?: string; n?: number; speed?: number; r?: number }> = ({
  pts, t, k = 1, color = BLUE_I, n = 22, speed = 0.012, r = 0.09,
}) => {
  const seg = useMemo(() => {
    const L: number[] = [0];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1]!, b = pts[i]!;
      L.push(L[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
    }
    return L;
  }, [pts]);
  const total = seg[seg.length - 1]!;
  const at = (u: number): V3 => {
    const d = u * total;
    let i = 1;
    while (i < seg.length - 1 && seg[i]! < d) i++;
    const a = pts[i - 1]!, b = pts[i]!;
    const w = (d - seg[i - 1]!) / Math.max(1e-6, seg[i]! - seg[i - 1]!);
    return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
  };
  if (k <= 0.01) return null;
  return (
    <group userData={{ noClip: true }}>
      {Array.from({ length: n }, (_, i) => {
        const u = (i / n + t * speed) % 1;
        if (u > k) return null;
        return <mesh key={i} position={at(u)} scale={r * (0.8 + 0.3 * Math.sin(i * 1.7 + t * 0.3))} material={basic(color)}><sphereGeometry args={[1, 12, 10]} /></mesh>;
      })}
    </group>
  );
};

// ---- the Vande Bharat ------------------------------------------------------------------------------------

/** the driving car's nose: a side profile extruded across the body, rounded at its edges */
let noseGeo: THREE.ExtrudeGeometry | null = null;
function getNose(): THREE.ExtrudeGeometry {
  if (noseGeo) return noseGeo;
  const L = VBX.noseLen, lo = VBX.bodyLo, hi = VBX.bodyHi;
  const sh = new THREE.Shape();
  sh.moveTo(0, lo);
  sh.lineTo(L - 0.5, lo);
  sh.quadraticCurveTo(L, lo + 0.05, L, lo + 0.55);
  sh.bezierCurveTo(L - 0.2, lo + 1.5, L - 2.2, hi - 0.05, 0, hi);
  sh.lineTo(0, lo);
  const bev = 0.35;
  const g = new THREE.ExtrudeGeometry(sh, { depth: VBX.width - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 5, curveSegments: 20 });
  g.translate(0, 0, -(VBX.width - 2 * bev) / 2);
  noseGeo = g;
  return g;
}
/** the slope of the nose's windscreen, local to the nose: centre, angle */
const SCREEN = { x: 3.4, y: 3.82, ang: -0.4, len: 1.9 };

/** the white body of one coach of length `len` centred at x on the track at z (windows, blue band, roof, skirt) */
const VBBody: React.FC<{ x: number; z: number; len: number; see?: number; doors?: boolean }> = ({ x, z, len, see = 0, doors = true }) => {
  const w = VBX.width, lo = VBX.bodyLo, hi = VBX.bodyHi;
  const white = mat("vbwhite", () => new THREE.MeshStandardMaterial({ map: paintedIron(WHITE, "vbw"), roughness: 0.35, metalness: 0.15 }), see);
  const blue = mat("vbblue", std(BLUE, 0.4, 0.2), see);
  const glass = mat("vbglass", std(GLASS, 0.1, 0.7), see);
  const roof = mat("vbroof", std("#c9ccce", 0.5, 0.4), see);
  const skirt = mat("vbskirt", std("#5e6267", 0.6, 0.4), see);
  return (
    <group>
      <RoundedBox args={[len, hi - lo, w]} radius={0.22} smoothness={3} position={[x, (lo + hi) / 2, z]} material={white} castShadow receiveShadow />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[x, 2.35, z + s * (w / 2 + 0.005)]} material={glass}><BevelGeometry args={[len - 2.2, 0.75, 0.02]} /></mesh>
          <mesh position={[x, 1.6, z + s * (w / 2 + 0.006)]} material={blue}><BevelGeometry args={[len - 0.4, 0.32, 0.02]} /></mesh>
          {doors && [-1, 1].map((e) => (
            <mesh key={e} position={[x + e * (len / 2 - 1.3), 2.3, z + s * (w / 2 + 0.008)]} material={mat("vbdoor", std("#d9dcdc", 0.4, 0.2), see)}><BevelGeometry args={[1.1, 2.0, 0.02]} /></mesh>
          ))}
        </group>
      ))}
      <mesh position={[x, hi + 0.04, z]} material={roof}><BevelGeometry args={[len - 0.6, 0.1, w - 0.6]} /></mesh>
      <mesh position={[x, lo - 0.18, z]} material={skirt} castShadow><BevelGeometry args={[len - 6, 0.36, w - 0.2]} /></mesh>
    </group>
  );
};

/** the floor and the under-floor boxes, seen when the body goes see-through */
const VBFloor: React.FC<{ x: number; z: number; len: number; k: number }> = ({ x, z, len, k }) => {
  if (k <= 0.02) return null;
  return (
    <group>
      <mesh position={[x, VBX.bodyLo + 0.18, z]} material={mat("vbfloor", std("#7c8187", 0.6, 0.3))} receiveShadow><BevelGeometry args={[len - 0.4, 0.06, VBX.width - 0.3]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[x - len / 2 + 2 + i * ((len - 4) / 5), 2.0, z]} material={mat("seatrow", std("#2f4f7f", 0.8))}><BevelGeometry args={[0.6, 0.9, VBX.width - 0.6]} /></mesh>
      ))}
    </group>
  );
};

export type VBProps = {
  /** where the front of the train (the nose tip) is */
  head: number;
  z?: number;
  /** coaches drawn (the rest of the train runs on into the haze) */
  n?: number;
  /** distance travelled, for the wheels' turn */
  roll?: number;
  /** 0..1 every body turns see-through */
  see?: number;
  /** 0..1 how far along the train the blue current has spread (front to back) */
  power?: number;
  /** 0..1 how far the orange braking current has spread */
  regen?: number;
  /** frames, for the tracers */
  t?: number;
  /** which coach opens its near bogie's motor (-1 none) */
  open?: { coach: number; k: number };
  /** hide the front driving car's body (the camera is inside its cab) */
  noFrontBody?: boolean;
  /** the coach whose pantograph flashes */
  spark?: number;
};

/** motor coaches: every other coach between the two driving cars (an illustration; the real layout varies) */
export const isMotorCoach = (i: number, n: number) => i > 0 && i < n - 1 && i % 2 === 1;
/** the centre of coach i (0 = the front driving car's body behind its nose) */
export const vbCoachX = (head: number, i: number) => head - VBX.noseLen - VBX.coachLen / 2 - i * (VBX.coachLen + VBX.gapLen);
/** the pantographs ride on the motor coaches */
export const pantoCoaches = (n: number) => Array.from({ length: n }, (_, i) => i).filter((i) => isMotorCoach(i, n) && i % 4 === 1);

export const VandeBharat: React.FC<VBProps> = ({ head, z = VBX.vbZ, n = 8, roll = 0, see = 0, power = 0, regen = 0, t = 0, open, noFrontBody = false, spark = 0 }) => {
  const L = VBX.coachLen;
  const nose = mat("vbnose", () => new THREE.MeshStandardMaterial({ map: paintedIron(WHITE, "vbn"), roughness: 0.3, metalness: 0.15 }), see);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const cx = vbCoachX(head, i);
        const motor = isMotorCoach(i, n);
        // how lit this coach's motors are: the current spreads front to back
        const u = n > 1 ? i / (n - 1) : 0;
        const pw = motor ? clamp01((power - u * 0.85) * 6) : 0;
        const rg = motor ? clamp01((regen - u * 0.85) * 6) : 0;
        const op = open && open.coach === i ? open.k : 0;
        const hideBody = noFrontBody && i === 0;
        return (
          <group key={i}>
            {!hideBody && <VBBody x={cx} z={z} len={L} see={see} />}
            <VBFloor x={cx} z={z} len={L} k={see} />
            {[-1, 1].map((e) => (
              <Bogie key={e} x={cx + e * VBX.bogieAt} z={z} roll={roll} motor={motor} power={pw} regen={rg} open={e === 1 ? op : 0} />
            ))}
            {/* the gangway to the next coach */}
            {i < n - 1 && <mesh position={[cx - L / 2 - VBX.gapLen / 2, 2.6, z]} material={mat("gangway", std("#3d4044", 0.8))}><BevelGeometry args={[VBX.gapLen + 0.2, 2.6, 2.4]} /></mesh>}
            {pantoCoaches(n).includes(i) && (
              <Pantograph x={cx} roofY={VBX.bodyHi} z={z} spark={i === pantoCoaches(n)[0] ? spark : 0} glow={Math.max(pw, rg)} glowColor={rg > pw ? ORANGE_I : BLUE_I} />
            )}
          </group>
        );
      })}
      {/* the front driving car's nose */}
      {!noFrontBody && (
        <group position={[head - VBX.noseLen, 0, z]}>
          <mesh geometry={getNose()} material={nose} castShadow receiveShadow />
          <group position={[SCREEN.x, SCREEN.y, 0]} rotation-z={SCREEN.ang}>
            <mesh position={[0, 0.07, 0]} material={mat("vbglass", std(GLASS, 0.1, 0.7), see)}><BevelGeometry args={[SCREEN.len, 0.05, VBX.width - 0.5]} /></mesh>
          </group>
          {/* the blue sweep down the nose's sides and the headlights */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[2.2, 1.6, s * (VBX.width / 2 + 0.01)]} material={mat("vbblue", std(BLUE, 0.4, 0.2), see)}><BevelGeometry args={[4.2, 0.32, 0.02]} /></mesh>
              <mesh position={[2.9, 2.35, s * (VBX.width / 2 + 0.01)]} rotation-z={-0.35} material={mat("vbglass", std(GLASS, 0.1, 0.7), see)}><BevelGeometry args={[1.6, 0.55, 0.02]} /></mesh>
              <mesh position={[VBX.noseLen - 0.12, VBX.bodyLo + 0.42, s * 0.85]} rotation-z={Math.PI / 2} material={basic("#fff7e0")}><cylinderGeometry args={[0.11, 0.11, 0.06, 16]} /></mesh>
            </group>
          ))}
          <mesh position={[VBX.noseLen - 0.05, VBX.bodyLo + 0.2, 0]} material={mat("vbblue", std(BLUE, 0.4, 0.2), see)}><BevelGeometry args={[0.1, 0.25, 1.4]} /></mesh>
        </group>
      )}
      {/* tracers: down from the pantograph, along the floor to every motor coach (or back up when braking) */}
      {(power > 0.02 || regen > 0.02) && pantoCoaches(n).map((pi) => {
        const px = vbCoachX(head, pi);
        const pts: V3[] = [[px + 0.1, VBX.wire, z], [px + 0.1, VBX.bodyHi + 0.3, z], [px, VBX.bodyLo + 0.25, z + 0.6]];
        const left = Math.max(0, pi - 1), right = Math.min(n - 1, pi + 3);
        const reach: V3[] = [[vbCoachX(head, left) + VBX.bogieAt, VBX.bodyLo + 0.25, z + 0.6], [vbCoachX(head, right) - VBX.bogieAt, VBX.bodyLo + 0.25, z + 0.6]];
        const rg = regen > power;
        const path: V3[] = rg ? [reach[1]!, reach[0]!, ...pts.slice().reverse()] : [...pts, reach[0]!, reach[1]!];
        return <Current key={pi} pts={path} t={t} k={rg ? regen : power} color={rg ? ORANGE_I : BLUE_I} n={40} speed={0.01} r={0.17} />;
      })}
    </group>
  );
};

// ---- the locomotive-hauled train ----------------------------------------------------------------------------

export const LOCO = { len: 20.2, coachLen: 21, gap: 1.0, wheelR: 0.55, axles: [-1.9, 0, 1.9], bogie: 6.4 };
/** the centre of old coach i behind a locomotive whose front is at `head` (`stretch` opens the couplings) */
export const oldCoachX = (head: number, i: number, stretch = 0) => head - LOCO.len - LOCO.gap - LOCO.coachLen / 2 - i * (LOCO.coachLen + LOCO.gap) - (i + 1) * stretch;

/** a red electric locomotive (two cabs, six motored axles) with its front at `head`; `see` shows its motors */
export const Locomotive: React.FC<{ head: number; z?: number; roll?: number; see?: number; power?: number; hot?: number; t?: number; spark?: number }> = ({
  head, z = VBX.oldZ, roll = 0, see = 0, power = 0, hot = 0, t = 0, spark = 0,
}) => {
  const cx = head - LOCO.len / 2;
  const red = mat("locored", () => new THREE.MeshStandardMaterial({ map: paintedIron(RED, "loco"), roughness: 0.45, metalness: 0.2 }), see);
  const cream = mat("locostripe", std("#efe6cf", 0.5), see);
  const glass = mat("locoglass", std(GLASS, 0.1, 0.7), see);
  const rot = -roll / LOCO.wheelR;
  const lo = 1.35, hi = 4.25;
  return (
    <group>
      <RoundedBox args={[LOCO.len - 1.2, hi - lo, 3.1]} radius={0.12} position={[cx, (lo + hi) / 2, z]} material={red} castShadow receiveShadow />
      {[-1, 1].map((e) => (
        <group key={e}>
          {/* cab ends: a slanted windscreen and a cream band */}
          <mesh position={[cx + e * (LOCO.len / 2 - 0.45), 3.55, z]} rotation-z={-e * 0.25} material={glass}><BevelGeometry args={[0.1, 0.8, 2.5]} /></mesh>
          <mesh position={[cx + e * (LOCO.len / 2 - 0.55), 2.35, z]} material={red} castShadow><BevelGeometry args={[1.0, 2.0, 3.0]} /></mesh>
          <mesh position={[cx + e * (LOCO.len / 2 - 0.05), 1.75, z]} material={cream}><BevelGeometry args={[0.04, 0.3, 2.8]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[cx + e * (LOCO.len / 2 - 0.02), 2.3, z + s * 0.9]} rotation-z={Math.PI / 2} material={basic("#fff3d0")}><cylinderGeometry args={[0.1, 0.1, 0.05, 14]} /></mesh>)}
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[cx, 1.8, z + s * 1.56]} material={cream}><BevelGeometry args={[LOCO.len - 1.4, 0.22, 0.02]} /></mesh>
          {Array.from({ length: 5 }, (_, i) => (
            <mesh key={i} position={[cx - 6 + i * 3, 3.4, z + s * 1.56]} material={mat("louvre", std("#7a1a14", 0.7), see)}><BevelGeometry args={[1.8, 0.6, 0.02]} /></mesh>
          ))}
        </group>
      ))}
      <mesh position={[cx, lo - 0.15, z]} material={mat("locoframe", std(DARK, 0.6, 0.4))} castShadow><BevelGeometry args={[LOCO.len - 0.4, 0.3, 3.0]} /></mesh>
      {/* inside, seen when it goes see-through: a motor over each axle */}
      {[-1, 1].map((e) => (
        <group key={e}>
          <mesh position={[cx + e * LOCO.bogie, 0.95, z]} material={mat("locobogie", std("#2e3033", 0.6, 0.4))} castShadow><BevelGeometry args={[5.4, 0.35, 2.4]} /></mesh>
          {LOCO.axles.map((dx) => {
            const ax = cx + e * LOCO.bogie + dx;
            return (
              <group key={dx}>
                {[-1, 1].map((s) => (
                  <Wheel key={s} x={ax} z={z + (s * VBX.gauge) / 2} rot={rot} r={LOCO.wheelR} hot={hot} />
                ))}
                {see > 0.05 && (
                  <mesh position={[ax + 0.5, VBX.railTop + LOCO.wheelR, z]} rotation-x={Math.PI / 2} material={glowMat("#4a5058", BLUE_I, power * 0.7, 0.5, 0.5)}>
                    <cylinderGeometry args={[0.32, 0.32, 1.0, 20]} />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>
      ))}
      {/* the coupler at the back */}
      <mesh position={[head - LOCO.len - LOCO.gap / 2, 1.1, z]} material={mat("coupler", std("#3a3a3a", 0.5, 0.7))} castShadow><BevelGeometry args={[LOCO.gap + 0.4, 0.22, 0.3]} /></mesh>
      <Pantograph x={cx - 5} roofY={hi} z={z} spark={spark} glow={power} />
      {power > 0.02 && (
        <Current pts={[[cx - 4.9, VBX.wire, z], [cx - 4.9, hi, z], [cx - 4.5, 1.2, z + 0.3], [cx + 6.5, 1.2, z + 0.3]]} t={t} k={power} n={18} speed={0.012} r={0.1} />
      )}
    </group>
  );
};

/** an old maroon coach centred at x (windows, cream band, roof, two bogies, a coupler ahead) */
export const OldCoach: React.FC<{ x: number; z?: number; roll?: number; taut?: number }> = ({ x, z = VBX.oldZ, roll = 0, taut = 0 }) => {
  const L = LOCO.coachLen, lo = 1.2, hi = 4.0;
  const body = mat("oldbody", () => new THREE.MeshStandardMaterial({ map: paintedIron(MAROON, "icf"), roughness: 0.6, metalness: 0.15 }));
  const rot = -roll / VBX.wheelR;
  return (
    <group>
      <RoundedBox args={[L, hi - lo, 3.15]} radius={0.1} position={[x, (lo + hi) / 2, z]} material={body} castShadow receiveShadow />
      <mesh position={[x, hi + 0.12, z]} material={mat("oldroof", std("#5c5d5e", 0.7, 0.3))} castShadow><BevelGeometry args={[L - 0.2, 0.25, 2.9]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          {Array.from({ length: 11 }, (_, i) => (
            <mesh key={i} position={[x - L / 2 + 1.6 + i * ((L - 3.2) / 10), 2.75, z + s * 1.58]} material={mat("oldwin", std("#20262b", 0.3, 0.5))}><BevelGeometry args={[1.0, 0.8, 0.02]} /></mesh>
          ))}
          <mesh position={[x, 1.95, z + s * 1.58]} material={mat("oldband", std("#e0c58a", 0.6))}><BevelGeometry args={[L - 0.3, 0.12, 0.02]} /></mesh>
        </group>
      ))}
      {[-1, 1].map((e) => (
        <group key={e}>
          <mesh position={[x + e * (L / 2 - 3.2), 0.95, z]} material={mat("oldbogie", std("#2e3033", 0.6, 0.4))}><BevelGeometry args={[3.2, 0.3, 2.3]} /></mesh>
          {[-1.1, 1.1].map((dx) => [-1, 1].map((s) => <Wheel key={`${dx}${s}`} x={x + e * (L / 2 - 3.2) + dx} z={z + (s * VBX.gauge) / 2} rot={rot} />))}
        </group>
      ))}
      <mesh position={[x + L / 2 + LOCO.gap / 2, 1.1, z]} material={taut > 0.5 ? glowMat("#3a3a3a", "#ffd36b", (taut - 0.5) * 1.2, 0.5, 0.7) : mat("coupler", std("#3a3a3a", 0.5, 0.7))}>
        <BevelGeometry args={[LOCO.gap + 0.4, 0.22, 0.3]} />
      </mesh>
    </group>
  );
};

/** the whole old train: the locomotive at `head`, `n` coaches; `taut(i)` lights coupling i as it pulls */
export const OldTrain: React.FC<{ head: number; n?: number; roll?: number; see?: number; power?: number; hot?: number; t?: number; taut?: (i: number) => number; stretch?: number }> = ({
  head, n = 6, roll = 0, see = 0, power = 0, hot = 0, t = 0, taut = () => 0, stretch = 0,
}) => (
  <group>
    <Locomotive head={head} roll={roll} see={see} power={power} hot={hot} t={t} />
    {Array.from({ length: n }, (_, i) => <OldCoach key={i} x={oldCoachX(head, i, stretch)} roll={roll} taut={taut(i)} />)}
  </group>
);

/** sparks at a wheel's contact with the rail (round, seeded by frame) */
export const Sparks: React.FC<{ at: V3; t: number; k: number }> = ({ at, t, k }) => {
  if (k <= 0.02) return null;
  return (
    <group position={at}>
      {Array.from({ length: 10 }, (_, i) => {
        const ph = (t * 0.9 + i * 3.7) % 6;
        const a = random(`sp${i}`) * 1.2 + 0.3;
        return (
          <mesh key={i} position={[-Math.cos(a) * ph * 0.08, Math.sin(a) * ph * 0.06 - ph * ph * 0.004, (random(`spz${i}`) - 0.5) * 0.2]} scale={0.025 * k * (1 - ph / 6)} material={basic("#ffd27a")}>
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- the places ------------------------------------------------------------------------------------------

/** the ground: dry fields with a gravel strip along the line, trees, a far city edge */
export const Countryside: React.FC = () => {
  const ground = useMemo(() => new THREE.MeshStandardMaterial({ map: leafMap(), color: "#b7b27a", roughness: 1 }), []);
  const gravel = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([40, 4]), color: "#b3a58e", roughness: 1 }), []);
  const blocks = useMemo(() => Array.from({ length: 26 }, (_, i) => ({
    x: -260 + i * 26 + random(`bx${i}`) * 10,
    z: -95 - random(`bz${i}`) * 40,
    w: 14 + random(`bw${i}`) * 14,
    h: 12 + random(`bh${i}`) * 30,
    c: ["#d9cdb8", "#e6e0d2", "#c9b9a0", "#efe9de", "#d4c4ae"][i % 5]!,
  })), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[100, -0.12, 0]} material={ground} receiveShadow><planeGeometry args={[1200, 600]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[100, -0.1, 0]} material={gravel} receiveShadow><planeGeometry args={[1200, 18]} /></mesh>
      {Array.from({ length: 34 }, (_, i) => {
        const x = -300 + i * 26 + random(`tx${i}`) * 12;
        const z = (i % 2 ? 1 : -1) * (16 + random(`tz${i}`) * 30);
        return <Tree key={i} at={[x, -0.1, z]} s={1.4 + random(`ts${i}`) * 0.8} seed={`vbt${i}`} />;
      })}
      {blocks.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, b.z]} castShadow receiveShadow material={mat(`blk${b.c}`, () => new THREE.MeshStandardMaterial({ map: concreteMap([2, 3], b.c), roughness: 0.9 }))}>
          <BevelGeometry args={[b.w, b.h, 12]} />
        </mesh>
      ))}
    </group>
  );
};

/** a coach board hung under the canopy: a label strip and a big figure (both props) */
export const CoachBoard: React.FC<{ at: V3; label: string; text: string; k: number; yaw?: number; w?: number }> = ({ at, label, text, k, yaw = 0, w = 6 }) => {
  const tex = useMemo(() => canvasTex(`vbboard-${label}-${text}`, 1024, 560, (g) => {
    g.fillStyle = "#101820"; g.fillRect(0, 0, 1024, 560);
    g.fillStyle = "#1d4f9c"; g.fillRect(0, 0, 1024, 170);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 92px Poppins, Arial, sans-serif"; g.fillText(label, 512, 88);
    g.fillStyle = "#ffcf3a";
    g.font = "bold 300px Poppins, Arial, sans-serif";
    const tw = g.measureText(text).width;
    const fs = Math.min(300, Math.floor((300 * 900) / Math.max(1, tw)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(text, 512, 370);
  }), [label, text]);
  const h = w * (560 / 1024);
  return (
    <group position={at} rotation-y={yaw}>
      {[-w * 0.35, w * 0.35].map((x) => <mesh key={x} position={[x, h / 2 + 0.8, 0]} material={mat("hanger", std("#555", 0.5, 0.7))}><BevelGeometry args={[0.06, 1.6, 0.06]} /></mesh>)}
      <mesh position={[0, 0, -0.08]} material={mat("boardbox", std("#2a2d31", 0.5, 0.5))} castShadow><BevelGeometry args={[w + 0.25, h + 0.25, 0.14]} /></mesh>
      <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color().setScalar(0.25 + 0.75 * clamp01(k))} /></mesh>
    </group>
  );
};

/** the station: a high platform beside the Vande Bharat's track from x0 to x1, a canopy on columns, a building */
export const Station: React.FC<{ x0?: number; x1?: number; people?: boolean; t?: number }> = ({ x0 = -140, x1 = 40, people = true, t = 0 }) => {
  const len = x1 - x0, mid = (x0 + x1) / 2;
  const top = VBX.platformTop, edge = VBX.platformEdge, depth = 9;
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([len / 6, 2], "#c8c2b6"), roughness: 0.9 }), [len]);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([6, 1], "#e8d9bd"), roughness: 0.9 }), []);
  const crowd = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    x: x0 + 12 + i * ((len - 24) / 13) + random(`px${i}`) * 4,
    z: edge - 2.2 - random(`pz${i}`) * 3.5,
    yaw: (random(`py${i}`) - 0.5) * 2.4,
    shirt: ["#c0392b", "#f2f2f2", "#2e86c1", "#d4ac0d", "#7d3c98", "#17a589", "#e67e22"][i % 7]!,
  })), [x0, len, edge]);
  return (
    <group>
      <mesh position={[mid, top / 2 - 0.1, edge - depth / 2]} material={concrete} castShadow receiveShadow><BevelGeometry args={[len, top + 0.2, depth]} /></mesh>
      <mesh position={[mid, top + 0.005, edge - 0.45]} material={mat("yellowline", std("#e8c21c", 0.6))}><BevelGeometry args={[len, 0.02, 0.18]} /></mesh>
      {/* canopy */}
      {Array.from({ length: Math.floor(len / 12) }, (_, i) => (
        <mesh key={i} position={[x0 + 6 + i * 12, top + 2.6, edge - 4.6]} material={mat("column", std("#3f6f8f", 0.5, 0.5))} castShadow><BevelGeometry args={[0.3, 5.2, 0.3]} /></mesh>
      ))}
      <mesh position={[mid, top + 5.3, edge - 4.2]} rotation-x={-0.08} material={mat("canopy", std("#b04a2a", 0.6, 0.3))} castShadow receiveShadow><BevelGeometry args={[len, 0.15, 8.4]} /></mesh>
      <mesh position={[mid, top + 3.2, edge - depth - 3]} material={wall} castShadow receiveShadow><BevelGeometry args={[len, 6.4, 6]} /></mesh>
      {Array.from({ length: Math.floor(len / 6) }, (_, i) => (
        <mesh key={i} position={[x0 + 3 + i * 6, top + 3.4, edge - depth + 0.02]} material={mat("arch", std("#6d5843", 0.7))}><BevelGeometry args={[2.2, 3.0, 0.06]} /></mesh>
      ))}
      {people && crowd.map((c, i) => {
        const sway = Math.sin(t * 0.05 + i) * 0.04;
        const fx: V3 = [c.x + Math.sin(t * 0.004 + i) * (i % 3 === 0 ? 2 : 0), top, c.z];
        const side = (s: number): V3 => [fx[0] + Math.sin(c.yaw) * s * 0.25 + 0.05, top + 0.82 + sway, fx[2] + Math.cos(c.yaw) * s * 0.25];
        return <Person key={i} feet={fx} yaw={c.yaw} hands={[side(-1), side(1)]} lean={0.05} shirt={c.shirt} />;
      })}
    </group>
  );
};

/** a lineside board beside the track (a plain yellow plate with a black chevron) */
export const LinesideBoard: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 1.4, 0]} material={mat("lpost", std("#ddd", 0.6))} castShadow><BevelGeometry args={[0.1, 2.8, 0.1]} /></mesh>
    <mesh position={[0, 2.9, 0.06]} material={mat("lplate", std("#f1c40f", 0.5))} castShadow><BevelGeometry args={[0.9, 0.9, 0.04]} /></mesh>
    <mesh position={[0, 2.9, 0.09]} rotation-z={Math.PI / 4} material={mat("lchev", std("#111", 0.5))}><BevelGeometry args={[0.5, 0.12, 0.02]} /></mesh>
  </group>
);

// ---- the driver's cab ---------------------------------------------------------------------------------------

/** where the desk screen sits across the cab (from the cab's middle), its centre's height above the desk and how far in */
export const CAB_SCREEN_Z = 0.5;
export const CAB_SCREEN = { dx: 2.05 - VBX.noseLen, dy: 2.35 + 0.38 };

/** the dial: ticks and an arc, no numbers; the needle is a mesh */
function dialTex(): THREE.CanvasTexture {
  return canvasTex("vbdial", 512, 512, (g) => {
    g.fillStyle = "#0b1016"; g.beginPath(); g.arc(256, 256, 250, 0, TAU); g.fill();
    g.strokeStyle = "#38a3ff"; g.lineWidth = 18; g.beginPath(); g.arc(256, 256, 200, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
    g.strokeStyle = "#e8eef5";
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * 0.75 + (i / 16) * Math.PI * 1.5;
      g.lineWidth = i % 4 === 0 ? 10 : 4;
      const r0 = i % 4 === 0 ? 150 : 170;
      g.beginPath(); g.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); g.lineTo(256 + Math.cos(a) * 225, 256 + Math.sin(a) * 225); g.stroke();
    }
  });
}

/**
 * The cab inside the nose, built at the nose (put it at the train's head): the desk across the front, the speed
 * dial (`speed` 0..1 sweeps the needle), the desk screen whose label and figure are props (`screen` 0..1 lights
 * it), the power lever (`lever` 0..1 forward), the windscreen's frame, and the driver in a white shirt.
 */
export const Cab: React.FC<{ head: number; z?: number; speed: number; lever: number; screen: number; label: string; text: string; lean?: number }> = ({
  head, z = VBX.vbZ, speed, lever, screen, label, text, lean = 0.12,
}) => {
  const x0 = head - VBX.noseLen;
  const tex = useMemo(() => canvasTex(`vbscreen-${label}-${text}`, 1024, 600, (g) => {
    g.fillStyle = "#06121c"; g.fillRect(0, 0, 1024, 600);
    g.strokeStyle = "#38a3ff"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 572);
    g.fillStyle = "#9fd3ff"; g.textAlign = "center"; g.textBaseline = "middle";
    let lf = 88;
    g.font = `bold ${lf}px Poppins, Arial, sans-serif`;
    while (lf > 40 && g.measureText(label).width > 880) { lf -= 4; g.font = `bold ${lf}px Poppins, Arial, sans-serif`; }
    g.fillText(label, 512, 110);
    g.fillStyle = "#ffffff";
    g.font = "bold 300px Poppins, Arial, sans-serif";
    const tw = g.measureText(text).width;
    const fs = Math.min(300, Math.floor((300 * 900) / Math.max(1, tw)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(text, 512, 370);
  }), [label, text]);
  const desk = mat("cabdesk", std("#3b4048", 0.6, 0.3));
  const frame = mat("cabframe", std("#d8dadc", 0.5, 0.2));
  const deskTop = 2.35;
  const needle = Math.PI * 0.75 + clamp01(speed) * Math.PI * 1.5;
  const lx = x0 + 1.55, lz = z - 0.15;
  const knob: V3 = [lx + Math.sin(-0.5 + lever) * 0.32, deskTop + Math.cos(-0.5 + lever) * 0.32, lz];
  return (
    <group>
      {/* floor, back wall, side walls */}
      <mesh position={[x0 + 1.5, VBX.bodyLo + 0.3, z]} material={mat("cabfloor", std("#55595e", 0.8))}><BevelGeometry args={[4.5, 0.1, VBX.width - 0.2]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[x0 + 1.2, 2.6, z + s * (VBX.width / 2 - 0.05)]} material={frame}><BevelGeometry args={[4.2, 3, 0.08]} /></mesh>
      ))}
      <mesh position={[x0 + 1.7, 4.1, z]} material={basic("#c9ced3")}><BevelGeometry args={[3.6, 0.1, VBX.width - 0.1]} /></mesh>
      {/* windscreen pillars and lower frame */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[x0 + 3.2, 3.2, z + s * 1.35]} rotation-z={SCREEN.ang} material={frame}><BevelGeometry args={[2.0, 0.12, 0.14]} /></mesh>
      ))}
      <mesh position={[x0 + 3.9, 2.55, z]} material={frame}><BevelGeometry args={[0.2, 0.25, VBX.width - 0.3]} /></mesh>
      {/* the desk */}
      <mesh position={[x0 + 2.6, deskTop - 0.4, z]} material={desk}><BevelGeometry args={[1.6, 0.8, VBX.width - 0.4]} /></mesh>
      <mesh position={[x0 + 2.2, deskTop + 0.02, z]} rotation-z={-0.35} material={desk}><BevelGeometry args={[1.2, 0.08, VBX.width - 0.5]} /></mesh>
      {/* the dial and its needle */}
      <group position={[x0 + 2.05, deskTop + 0.33, z - 0.75]} rotation-y={-Math.PI / 2}>
        <group rotation-x={-0.35}>
          <mesh><circleGeometry args={[0.32, 40]} /><meshBasicMaterial map={dialTex()} toneMapped={false} /></mesh>
          <mesh position={[Math.cos(needle) * 0.12, -Math.sin(needle) * 0.12, 0.01]} rotation-z={-needle} material={basic("#ff5a3a")}><BevelGeometry args={[0.26, 0.022, 0.005]} /></mesh>
        </group>
      </group>
      {/* the desk screen with the figure */}
      <group position={[x0 + 2.05, deskTop + 0.38, z + CAB_SCREEN_Z]} rotation-y={-Math.PI / 2}>
        <group rotation-x={-0.35}>
          <mesh position={[0, 0, -0.03]} renderOrder={9} material={mat("scrbox", std("#15181c", 0.5, 0.4))}><BevelGeometry args={[0.86, 0.52, 0.04]} /></mesh>
          <mesh renderOrder={10}><planeGeometry args={[0.8, 0.47]} /><meshBasicMaterial map={tex} toneMapped={false} depthTest={false} color={new THREE.Color().setScalar(0.2 + 0.8 * clamp01(screen))} /></mesh>
        </group>
      </group>
      {/* the power lever */}
      <mesh position={[(lx + knob[0]) / 2, (deskTop + knob[1]) / 2, lz]} rotation-z={-(-0.5 + lever)} material={mat("lever", std("#b0b4b8", 0.3, 0.9))}><BevelGeometry args={[0.04, 0.34, 0.04]} /></mesh>
      <mesh position={knob} material={mat("knob", std("#c0392b", 0.4, 0.2))}><sphereGeometry args={[0.06, 14, 10]} /></mesh>
      {/* the driver, seated (crouched) at the desk, right hand on the lever */}
      <Person feet={[x0 + 0.9, VBX.bodyLo + 0.35, z - 0.6]} yaw={0} crouch={1} lean={lean} hands={[[x0 + 1.75, deskTop + 0.12, z - 1.0], knob]} shirt="#f4f4f0" />
    </group>
  );
};
