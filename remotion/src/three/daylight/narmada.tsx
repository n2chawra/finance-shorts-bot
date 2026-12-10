// Well foundations in a river (first made for v-20261207-71, the bullet train's Narmada bridge): a hollow
// concrete well (caisson) that sinks itself into the riverbed: its steel cutting edge, the lifts cast one on
// another, the formwork a new lift is cast in, the water and sand inside; a clamshell grab on a crane barge that
// digs the sand out from inside; the riverbed cut open as a side section (water, sand, the hard layer) with the
// well cut in half; a plain pillar on a shallow footing whose sand the flood scours away; hydraulic jacks and
// pull-back cables that straighten a tilting well; the concrete plug poured down a pipe, the cap and the pier;
// the finished bridge (piers, box girders) and a bullet train; a depth staff with a figure board; Qutub Minar
// for scale; a muddy gush when a well lurches down; the brown river with sand islands and far banks.
// Units: metres. The river's surface is y = 0, the bridge runs along x, the section plane is z = 0 (the cut
// pieces keep only z <= 0, facing the camera at +z). Pure functions of their props; figures come in as props.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { concreteMap, dirtMap, paintedIron } from "./materials";
import { Tree } from "./models";
import type { V3 } from "./stage";
import { Worker } from "./viaduct";
import { BevelGeometry } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };

/** the proportions: a 10 m well with a thick wall, the bed under about 10 m of water, the hard layer deep down */
export const NM = {
  R: 5, // the well's outer radius
  wall: 1.7,
  bed: -10, // the riverbed's top
  hard: -72, // the hard layer's top (where the deepest well is founded)
  lift: 5, // the height of one cast lift
  cap: 2.4, // the cap's thickness
  span: 50, // between piers
  deck: 20, // the girders' top
};
/** dawn from the left, in front of the section */
export const NM_SUN: V3 = [-40, 16, 34];
export const NM_NOON: V3 = [12, 44, 24];
export const NM_EVENING: V3 = [46, 13, 26];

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
const speck = (g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], a: number, s0: number, s1: number) => {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * (0.4 + 0.6 * random(`${seed}a${i}`));
    g.fillStyle = cols[i % cols.length]!;
    const s = s0 + random(`${seed}s${i}`) * (s1 - s0);
    g.beginPath(); g.arc(random(`${seed}x${i}`) * w, random(`${seed}y${i}`) * h, s, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
};
/** wet river sand seen in section: fine grains in faint wavy layers (a shape's uv is metres: repeat 1/16) */
function sandTex() {
  return canvasTex("nm-sand", 512, 512, (g) => {
    g.fillStyle = "#b89d6e"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9; i++) {
      g.globalAlpha = 0.38; g.fillStyle = i % 2 ? "#8f7449" : "#dcc597";
      g.beginPath(); g.moveTo(0, i * 57);
      for (let x = 0; x <= 512; x += 16) g.lineTo(x, i * 57 + Math.sin(x * 0.0245 + i) * 7);
      g.lineTo(512, i * 57 + 30); g.lineTo(0, i * 57 + 30); g.fill();
    }
    g.globalAlpha = 1;
    speck(g, "sd", 512, 512, 9000, ["#7a6140", "#e0cfa8", "#5f4a2e", "#f0e4c8"], 0.75, 0.6, 2.0);
    speck(g, "sp", 512, 512, 420, ["#6d6456", "#a39a8c", "#4f4a42"], 0.95, 2, 6);
  }, [1, 1]);
}
function hardTex() {
  return canvasTex("nm-hard", 512, 512, (g) => {
    g.fillStyle = "#5e5a55"; g.fillRect(0, 0, 512, 512);
    speck(g, "hd", 512, 512, 5000, ["#3a3632", "#8a837a", "#2c2925", "#a39b90"], 0.85, 1, 4.5);
    g.strokeStyle = "rgba(25,20,15,0.35)"; g.lineWidth = 2;
    for (let i = 0; i < 30; i++) {
      g.beginPath(); const x = random(`hk${i}`) * 512, y = random(`hl${i}`) * 512;
      g.moveTo(x, y); g.lineTo(x + 30 + random(`hm${i}`) * 50, y + (random(`hn${i}`) - 0.5) * 20); g.stroke();
    }
  }, [1, 1]);
}

const useFlat = (col: string, rough = 0.8, metal = 0.05) =>
  useMemo(() => new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal }), [col, rough, metal]);
const useConcrete = (tint = "#c9c3b6", rep: [number, number] = [3, 3]) =>
  useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap(rep, tint), roughness: 0.93 }), [tint, rep[0], rep[1]]);
const CUT_RED = new THREE.MeshStandardMaterial({ color: "#c4462f", roughness: 0.6 });

/** a straight rod from a to b */
export const Rod: React.FC<{ a: V3; b: V3; r: number; mat: THREE.Material }> = ({ a, b, r, mat }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={mid} quaternion={q} material={mat} castShadow><cylinderGeometry args={[r, r, len, 8]} /></mesh>;
};

// ---- the river ----------------------------------------------------------------------------------------

/** the brown Narmada flowing along -z; `cut` keeps only z <= 0 (the section); `tint` darkens it in a flood */
export const NarmadaWater: React.FC<{ f: number; cut?: boolean; flow?: number; tint?: string; size?: number }> = ({ f, cut = false, flow = 0.05, tint = "#eed8b0", size = 2400 }) => {
  const mat = useMemo(() => {
    const t = canvasTex("nm-water", 1024, 1024, (g) => {
      g.fillStyle = "#8a7d5c"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 3400; i++) {
        g.globalAlpha = 0.1 + random(`nw${i}`) * 0.25;
        g.fillStyle = random(`nc${i}`) > 0.62 ? "#d2c7a4" : random(`nd${i}`) > 0.5 ? "#655a40" : "#a3a184";
        g.fillRect(random(`nx${i}`) * 1024, random(`ny${i}`) * 1024, 2, 8 + random(`nl${i}`) * 40);
      }
      g.globalAlpha = 1;
    }, [14, 14]);
    return new THREE.MeshStandardMaterial({ map: t, color: "#c8a878", roughness: 0.42, metalness: 0.05, side: THREE.DoubleSide });
  }, []);
  mat.color.set(tint);
  mat.map!.offset.set(Math.sin(f * 0.01) * 0.004, (f * flow) / 160);
  const h = cut ? size / 2 : size;
  return <mesh rotation-x={-Math.PI / 2} position={[0, 0, cut ? -h / 2 : 0]} material={mat} receiveShadow><planeGeometry args={[size, h]} /></mesh>;
};

/** low far banks with fields and trees on both sides of the river (z = ±zBank) */
export const FarBanks: React.FC<{ zBank?: number }> = ({ zBank = 420 }) => {
  const land = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([40, 40]), color: "#a8a07a", roughness: 1 }), []);
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0, 1.2, s * (zBank + 300)]} receiveShadow material={land}><BevelGeometry args={[2400, 3, 600]} /></mesh>
          {Array.from({ length: 30 }, (_, i) => (
            <Tree key={i} at={[-700 + i * 48 + random(`fbx${s}${i}`) * 30, 2.7, s * (zBank + 8 + random(`fbz${s}${i}`) * 40)]} s={3.4} seed={`nm${s}${i}`} />
          ))}
        </group>
      ))}
    </group>
  );
};

/** a low sand island round a well while it is built (`r` its top radius) */
export const SandIsland: React.FC<{ x: number; r?: number; z?: number }> = ({ x, r = 13, z = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([6, 6]), color: "#d4bf92", roughness: 1 }), []);
  return <mesh position={[x, 0.2, z]} receiveShadow material={mat}><cylinderGeometry args={[r, r + 7, 1.6, 48]} /></mesh>;
};

// ---- the well -----------------------------------------------------------------------------------------

export type WellProps = {
  x?: number;
  /** the top of the concrete (y) and the bottom of its steel cutting edge */
  top: number;
  bottom: number;
  /** cut in half: only the back half, with red cut faces, the water and sand inside shown in section */
  cut?: boolean;
  /** the water level inside, and the sand's top inside (y); `crater` digs a cone into the sand's middle */
  water?: number;
  sand?: number;
  crater?: number;
  /** a concrete plug filling the bottom up to this y */
  plug?: number;
  /** weight glows down the wall (0..1), the beads at `phase` (0..1, advance it with the frame) */
  glow?: number;
  phase?: number;
  /** how far up the newest lift's concrete has reached in its formwork (0..1 of one lift; 1 = no formwork) */
  cast?: number;
  /** a painted figure on the wall: `text` and how far painted (`k`) */
  paint?: { text: string; k: number };
};

/** the hollow concrete well: thick wall in lifts, the steel cutting edge at its foot */
export const Well: React.FC<WellProps> = ({ x = 0, top, bottom, cut = false, water, sand, crater = 0, plug, glow = 0, phase = 0, cast = 1, paint }) => {
  const { R, wall, lift } = NM;
  const ri = R - wall;
  const conc = useConcrete("#cbc5b8", [4, 6]);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#5d6266", "nmedge"), roughness: 0.5, metalness: 0.5 }), []);
  const joint = useFlat("#8d877c", 0.95);
  const inner = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([4, 6], "#a9a397"), roughness: 0.95, side: THREE.DoubleSide }), []);
  const waterMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a6b48", roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }), []);
  const sandMat = useMemo(() => { const t = sandTex().clone(); t.needsUpdate = true; t.repeat.set(1 / 12, 1 / 12); return new THREE.MeshStandardMaterial({ map: t, roughness: 1, side: THREE.DoubleSide }); }, []);
  const plugMat = useConcrete("#e4e0d6", [2, 2]);
  const glowMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ff5a2a", transparent: true, toneMapped: false, depthWrite: false }), []);
  const form = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#c8552b", "nmform"), roughness: 0.55, metalness: 0.3, side: THREE.DoubleSide }), []);
  const paintTex = useMemo(() => {
    if (!paint) return null;
    return canvasTex(`nm-paint-${paint.text}`, 1024, 512, (g) => {
      g.clearRect(0, 0, 1024, 512);
      g.fillStyle = "rgba(250,245,232,0.92)"; g.fillRect(40, 60, 944, 392);
      g.strokeStyle = "#1d1d1d"; g.lineWidth = 14; g.strokeRect(54, 74, 916, 364);
      g.fillStyle = "#c33a22"; g.beginPath();
      g.moveTo(110, 256); g.lineTo(190, 196); g.lineTo(190, 316); g.fill();
      g.beginPath(); g.moveTo(914, 256); g.lineTo(834, 196); g.lineTo(834, 316); g.fill();
      g.fillStyle = "#151515"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "bold 250px Poppins, Arial, sans-serif"; g.fillText(paint.text, 512, 262);
    });
  }, [paint?.text]);

  const castTop = cast >= 1 ? top : top - lift * (1 - clamp01(cast));
  const h = castTop - bottom;
  const th0 = cut ? Math.PI / 2 : 0, thl = cut ? Math.PI : Math.PI * 2;
  const edgeH = 1.8;
  const joints: number[] = [];
  for (let y = bottom + lift; y < castTop - 0.3; y += lift) joints.push(y);
  const sandTop = sand ?? bottom;
  const crat = Math.min(crater, Math.max(0, sandTop - bottom + 2));
  // the sand inside, front face (cut) with its crater
  const sandFace = useMemo(() => {
    if (!cut || sand === undefined) return null;
    const s = new THREE.Shape();
    const low = bottom - 0.01;
    s.moveTo(-ri, low); s.lineTo(ri, low); s.lineTo(ri, sandTop); s.lineTo(0, sandTop - crat); s.lineTo(-ri, sandTop); s.closePath();
    return new THREE.ShapeGeometry(s);
  }, [cut, Math.round(sandTop * 20), Math.round(crat * 20), Math.round(bottom * 20)]);
  const w = water ?? Math.min(0, castTop);
  return (
    <group position={[x, 0, 0]}>
      {/* the wall */}
      <mesh position={[0, bottom + h / 2, 0]} castShadow receiveShadow material={conc}><cylinderGeometry args={[R, R, h, 64, 1, true, th0, thl]} /></mesh>
      <mesh position={[0, bottom + h / 2, 0]} receiveShadow material={inner}><cylinderGeometry args={[ri, ri, h, 64, 1, true, th0, thl]} /></mesh>
      <mesh position={[0, castTop, 0]} rotation-x={-Math.PI / 2} receiveShadow material={conc}><ringGeometry args={[ri, R, 64, 1, cut ? 0 : 0, cut ? Math.PI : Math.PI * 2]} /></mesh>
      {joints.map((y) => (
        <mesh key={y} position={[0, y, 0]} material={joint}><cylinderGeometry args={[R + 0.03, R + 0.03, 0.14, 64, 1, true, th0, thl]} /></mesh>
      ))}
      {/* the steel cutting edge: a band outside, a chamfer inside down to a sharp rim */}
      <mesh position={[0, bottom + edgeH / 2, 0]} castShadow material={steel}><cylinderGeometry args={[R + 0.05, R + 0.05, edgeH, 64, 1, true, th0, thl]} /></mesh>
      <mesh position={[0, bottom + edgeH / 2, 0]} material={steel}><cylinderGeometry args={[ri, R - 0.08, edgeH, 64, 1, true, th0, thl]} /></mesh>
      {cut && [-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (R - wall / 2), bottom + edgeH + (h - edgeH) / 2, 0.005]} material={CUT_RED}><BevelGeometry args={[wall, h - edgeH, 0.01]} /></mesh>
          {/* the cut edge: a steel wedge */}
          <mesh position={[s * (R - 0.3), bottom + edgeH / 2, 0.006]} material={steel}><BevelGeometry args={[0.55, edgeH, 0.012]} /></mesh>
          {glow > 0.01 && Array.from({ length: 9 }, (_, i) => {
            const u = ((i / 9 + phase) % 1);
            glowMat.opacity = 0.9 * clamp01(glow * 3);
            return <mesh key={i} position={[s * (R - wall / 2), castTop - u * (castTop - bottom - 0.5), 0.3]} material={glowMat} scale={0.38}><sphereGeometry args={[1, 12, 8]} /></mesh>;
          })}
        </group>
      ))}
      {/* the new lift's formwork (outside and inside shells with ribs) while it is cast */}
      {cast < 1 && (
        <group>
          <mesh position={[0, top - lift / 2, 0]} castShadow material={form}><cylinderGeometry args={[R + 0.18, R + 0.18, lift, 64, 1, true, th0, thl]} /></mesh>
          <mesh position={[0, top - lift / 2, 0]} material={form}><cylinderGeometry args={[ri - 0.18, ri - 0.18, lift, 64, 1, true, th0, thl]} /></mesh>
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            if (cut && Math.cos(a) > 0) return null;
            return <mesh key={i} position={[(R + 0.32) * Math.sin(a), top - lift / 2, (R + 0.32) * Math.cos(a)]} rotation-y={a} material={form} castShadow><BevelGeometry args={[0.22, lift + 0.2, 0.28]} /></mesh>;
          })}
        </group>
      )}
      {/* the water inside */}
      {w > (sand ?? bottom) + 0.05 && (
        <group>
          <mesh position={[0, w, 0]} rotation-x={-Math.PI / 2} material={waterMat}><circleGeometry args={[ri - 0.02, 48, 0, cut ? Math.PI : Math.PI * 2]} /></mesh>
          {cut && <mesh position={[0, (w + (sand ?? bottom)) / 2, 0.004]} material={waterMat}><planeGeometry args={[ri * 2 - 0.04, w - (sand ?? bottom)]} /></mesh>}
        </group>
      )}
      {/* the sand inside: its top (a cone dug into it) and, cut, its front face */}
      {sand !== undefined && (
        <group>
          {crat > 0.05
            ? <mesh position={[0, sandTop - crat / 2, 0]} rotation-x={Math.PI} material={sandMat}><coneGeometry args={[ri - 0.02, crat, 48, 1, true, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2]} /></mesh>
            : <mesh position={[0, sandTop, 0]} rotation-x={-Math.PI / 2} material={sandMat}><circleGeometry args={[ri - 0.02, 48, 0, cut ? Math.PI : Math.PI * 2]} /></mesh>}
          {sandFace && <mesh position={[0, 0, 0.003]} geometry={sandFace} material={sandMat} />}
        </group>
      )}
      {/* the plug */}
      {plug !== undefined && plug > bottom + 0.05 && (
        <group>
          <mesh position={[0, (plug + bottom) / 2, 0]} material={plugMat}><cylinderGeometry args={[ri - 0.02, ri - 0.02, plug - bottom, 48, 1, false, th0, thl]} /></mesh>
          {cut && <mesh position={[0, (plug + bottom) / 2, 0.006]} material={plugMat}><planeGeometry args={[ri * 2 - 0.04, plug - bottom]} /></mesh>}
        </group>
      )}
      {paint && paintTex && paint.k > 0.01 && (
        <mesh position={[0, top - 2.6, R + 0.55]} scale={[sm(paint.k), 1, 1]}><planeGeometry args={[6.4, 3.2]} /><meshStandardMaterial map={paintTex} transparent roughness={0.8} /></mesh>
      )}
    </group>
  );
};

/** a ring of muddy water and foam bursting out round a well that lurched down `age` frames ago */
export const Gush: React.FC<{ x?: number; age: number; amt?: number }> = ({ x = 0, age, amt = 1 }) => {
  const mud = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8c7650", roughness: 0.5, transparent: true, depthWrite: false }), []);
  const foam = useMemo(() => new THREE.MeshStandardMaterial({ color: "#efe8d6", roughness: 0.7, transparent: true, depthWrite: false, side: THREE.DoubleSide }), []);
  if (age < 0 || age > 60) return null;
  const k = age / 60;
  mud.opacity = 0.9 * (1 - k) * amt;
  foam.opacity = 0.85 * (1 - k) * amt;
  const r0 = NM.R + 0.3 + 7 * Math.sqrt(k);
  return (
    <group position={[x, 0.05, 0]}>
      <mesh rotation-x={-Math.PI / 2} material={foam}><ringGeometry args={[r0 - 1.2 - 2 * k, r0, 64]} /></mesh>
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2 + random(`gs${i}`) * 0.2;
        const v = 0.7 + random(`gv${i}`) * 0.6;
        const t = age / 30;
        const rr = NM.R + 0.3 + t * 3 * v;
        const y = Math.max(0, (2.6 * v * t - 2.2 * t * t) * 1.6 * amt);
        return <mesh key={i} position={[Math.sin(a) * rr, y, Math.cos(a) * rr]} material={mud} scale={0.09 + 0.1 * v}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

// ---- the grab and the crane barge ---------------------------------------------------------------------

/** a clamshell grab hanging at `at` (its hinge): `open` 0..1 spreads the jaws, `load` fills them with sand */
export const Grab: React.FC<{ at: V3; open: number; load?: number; spin?: number }> = ({ at, open, load = 0, spin = 0 }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#d9a520", "nmgrab"), roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide }), []);
  const dark = useFlat("#3d3f41", 0.5, 0.6);
  const sandM = useFlat("#b39669", 1);
  const a = 0.15 + 0.95 * clamp01(open);
  return (
    <group position={at} rotation-y={spin}>
      {/* the head and its rods */}
      <mesh position={[0, 2.2, 0]} castShadow material={dark}><BevelGeometry args={[1.2, 1.1, 1.2]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Rod a={[s * 0.45, 2.0, 0]} b={[s * (0.9 + 1.4 * Math.sin(a)), -0.6 + 1.2 * (1 - Math.cos(a)), 0]} r={0.09} mat={dark} />
          <group rotation-z={s * a}>
            {/* a jaw: a quarter shell under the hinge */}
            <mesh position={[0, 0, 0]} rotation-z={s > 0 ? 0 : Math.PI / 2} rotation-y={0} castShadow material={steel}>
              <cylinderGeometry args={[1.9, 1.9, 2.2, 20, 1, true, 0, Math.PI / 2]} />
            </mesh>
          </group>
        </group>
      ))}
      <mesh rotation-x={Math.PI / 2} material={dark}><cylinderGeometry args={[0.22, 0.22, 2.4, 12]} /></mesh>
      {load > 0.02 && open < 0.35 && <mesh position={[0, -1.1, 0]} scale={[1.6, 0.8 * load, 1.0]} material={sandM}><sphereGeometry args={[1, 16, 10]} /></mesh>}
    </group>
  );
};

/** a crane on a steel barge moored at (x, z): the boom swings (`yaw`) and luffs (`luff`, radians up); returns
 * the hook's hanging point through `tip` */
export function boomTip(x: number, z: number, yaw: number, luff: number, len = 30): V3 {
  const base: V3 = [x + 3 * Math.cos(yaw), 4.6, z - 3 * Math.sin(yaw)];
  return [base[0] + len * Math.cos(luff) * Math.cos(yaw), base[1] + len * Math.sin(luff), base[2] - len * Math.cos(luff) * Math.sin(yaw)];
}
export const CraneBarge: React.FC<{ x: number; z: number; yaw: number; luff?: number; hook: V3; f: number }> = ({ x, z, yaw, luff = 0.95, hook, f }) => {
  const hull = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#4c5f6e", "nmhull"), roughness: 0.6, metalness: 0.3 }), []);
  const yel = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#e2a51b", "nmcrane"), roughness: 0.5, metalness: 0.3 }), []);
  const dark = useFlat("#2f3133", 0.5, 0.6);
  const bob = Math.sin(f * 0.05) * 0.12;
  const len = 30;
  const base: V3 = [x + 3 * Math.cos(yaw), 4.6 + bob, z - 3 * Math.sin(yaw)];
  const tip = boomTip(x, z, yaw, luff, len);
  tip[1] += bob;
  // two boom chords and lacing
  const side = (s: number): V3 => [Math.sin(yaw) * s, 0, Math.cos(yaw) * s];
  const at = (u: number, s: number): V3 => [base[0] + (tip[0] - base[0]) * u + side(s * (1 - u * 0.6))[0], base[1] + (tip[1] - base[1]) * u, base[2] + (tip[2] - base[2]) * u + side(s * (1 - u * 0.6))[2]];
  return (
    <group>
      <mesh position={[x, 0.6 + bob, z]} rotation-y={yaw} castShadow receiveShadow material={hull}><BevelGeometry args={[22, 3, 12]} /></mesh>
      <group position={[x, 2.1 + bob, z]} rotation-y={yaw}>
        <mesh position={[0, 0.6, 0]} castShadow material={dark}><BevelGeometry args={[7, 1.2, 5]} /></mesh>
        <mesh position={[0, 2.4, 0]} castShadow material={yel}><BevelGeometry args={[6.5, 2.6, 4.2]} /></mesh>
        <mesh position={[2.2, 2.6, 1.6]} material={dark}><BevelGeometry args={[1.8, 1.8, 1.2]} /></mesh>
      </group>
      {[-0.7, 0.7].map((s) => <Rod key={s} a={at(0, s)} b={at(1, s)} r={0.16} mat={yel} />)}
      {Array.from({ length: 10 }, (_, i) => <Rod key={i} a={at(i / 10, i % 2 ? -0.7 : 0.7)} b={at((i + 1) / 10, i % 2 ? 0.7 : -0.7)} r={0.07} mat={yel} />)}
      <Rod a={[x - 2 * Math.cos(yaw), 6.5 + bob, z + 2 * Math.sin(yaw)]} b={tip} r={0.05} mat={dark} />
      <Rod a={tip} b={[hook[0], hook[1] + 2.7, hook[2]]} r={0.06} mat={dark} />
    </group>
  );
};

// ---- the riverbed section -----------------------------------------------------------------------------

/** the riverbed cut open at z = 0: brown water above the bed, sand down to the hard layer; a slot for a cut well
 * at x = wellX (radius R) down to `wellBottom`; `dip` scours a hole into the bed round x = dipX; `flood` darkens
 * the water and sends streaks racing along it */
export const Section: React.FC<{ f: number; wellX?: number; wellBottom?: number; dip?: number; dipX?: number; flood?: number; low?: number; width?: number }> = ({
  f, wellX, wellBottom = NM.bed, dip = 0, dipX = 0, flood = 0, low = NM.hard - 30, width = 300,
}) => {
  const { R, bed, hard } = NM;
  const W = width;
  const sandM = useMemo(() => { const t = sandTex().clone(); t.needsUpdate = true; t.repeat.set(1 / 9, 1 / 9); return new THREE.MeshStandardMaterial({ map: t, roughness: 1, side: THREE.DoubleSide }); }, []);
  const hardM = useMemo(() => { const t = hardTex().clone(); t.needsUpdate = true; t.repeat.set(1 / 10, 1 / 10); return new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); }, []);
  const bedTop = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([60, 30]), color: "#b49c70", roughness: 1, side: THREE.DoubleSide }), []);
  const waterM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6f6a4e", roughness: 0.3, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }), []);
  const streakM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#efe6cf", transparent: true, depthWrite: false, toneMapped: false }), []);
  const grainM = useFlat("#c9ad7c", 1);
  waterM.color.set(new THREE.Color("#6f6a4e").lerp(new THREE.Color("#4a3e2a"), clamp01(flood)));
  waterM.opacity = 0.5 + 0.25 * clamp01(flood);
  const dipAt = (x: number) => dip * Math.exp(-(((x - dipX) / 7) ** 2));
  const slot = wellX !== undefined;
  // the sand's front face: its top follows the bed (and the scour hole), a slot for the well
  const face = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-W, hard); s.lineTo(W, hard);
    const top: [number, number][] = [];
    for (let x = W; x >= -W; x -= x > dipX - 25 && x < dipX + 25 ? 0.5 : 10) top.push([x, bed - dipAt(x)]);
    let inSlot = false;
    for (const [x, y] of top) {
      if (slot && x < wellX! + R && x > wellX! - R) {
        if (!inSlot) { s.lineTo(wellX! + R, bed); s.lineTo(wellX! + R, wellBottom); s.lineTo(wellX! - R, wellBottom); s.lineTo(wellX! - R, bed); inSlot = true; }
        continue;
      }
      s.lineTo(x, y);
    }
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, [Math.round(dip * 40), Math.round((wellBottom ?? 0) * 20), wellX ?? 9999, dipX, W]);
  // the bed's top (z < 0): a notch round the well, or a dip
  const top = useMemo(() => {
    if (slot) {
      const s = new THREE.Shape();
      s.moveTo(-W, 0); s.lineTo(wellX! - R, 0);
      s.absarc(wellX!, 0, R, Math.PI, 0, true);
      s.lineTo(W, 0); s.lineTo(W, 400); s.lineTo(-W, 400); s.closePath();
      return new THREE.ShapeGeometry(s, 48);
    }
    return new THREE.PlaneGeometry(2 * W, 400, 160, 40);
  }, [slot, wellX, W]);
  if (!slot && dip > 0) {
    const pos = top.attributes.position!;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, -dipAt(x) * Math.exp(-(((y + 200) / 8) ** 2)));
    }
    pos.needsUpdate = true;
    top.computeVertexNormals();
  }
  const waterFace = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-W, bed); s.lineTo(W, bed); s.lineTo(W, 0); s.lineTo(-W, 0); s.closePath();
    if (slot) { const h = new THREE.Path(); h.moveTo(wellX! - R, bed - 0.01); h.lineTo(wellX! + R, bed - 0.01); h.lineTo(wellX! + R, 0.01); h.lineTo(wellX! - R, 0.01); h.closePath(); s.holes.push(h); }
    return new THREE.ShapeGeometry(s);
  }, [slot, wellX, W]);
  return (
    <group>
      <mesh geometry={face} material={sandM} receiveShadow />
      <mesh position={[0, (hard + low) / 2, 0.01]} material={hardM}><planeGeometry args={[2 * W, hard - low]} /></mesh>
      {/* a thin wavy line where the hard layer starts */}
      <mesh position={[0, hard + 0.15, 0.015]}><planeGeometry args={[2 * W, 0.3]} /><meshBasicMaterial color="#3a2d1e" transparent opacity={0.45} /></mesh>
      {slot
        ? <mesh geometry={top} rotation-x={-Math.PI / 2} position={[0, bed, 0]} material={bedTop} receiveShadow />
        : <mesh geometry={top} rotation-x={-Math.PI / 2} position={[0, bed, -200]} material={bedTop} receiveShadow />}
      {/* the sand and hard ground behind the face, so a low camera sees solid ground, not the sky */}
      <mesh position={[0, (hard + bed) / 2, -401]} material={sandM}><planeGeometry args={[2 * W, bed - hard]} /></mesh>
      <mesh geometry={waterFace} position={[0, 0, 0.02]} material={waterM} />
      {flood > 0.01 && Array.from({ length: 70 }, (_, i) => {
        const y = bed + 0.6 + random(`sy${i}`) * (-bed - 1.2);
        const v = (0.6 + random(`sv${i}`)) * (0.25 + 1.6 * flood);
        const x = ((random(`sx${i}`) * 140 + f * v) % 140) - 70 + dipX;
        streakM.opacity = 0.55 * clamp01(flood * 2);
        return <mesh key={i} position={[x, y, 0.4 + random(`sz${i}`) * 0.6]} material={streakM}><BevelGeometry args={[2 + 3 * flood, 0.08, 0.02]} /></mesh>;
      })}
      {dip > 0.05 && Array.from({ length: 36 }, (_, i) => {
        const t = ((f * (1 + random(`gt${i}`)) * 0.7 + random(`go${i}`) * 60) % 60) / 60;
        const x0 = dipX + (random(`gx${i}`) - 0.5) * 8;
        return <mesh key={i} position={[x0 + t * 22, bed - dipAt(x0) + 0.3 + Math.sin(t * Math.PI) * 3.5 * random(`gy${i}`), 0.5]} material={grainM} scale={0.18 + random(`gr${i}`) * 0.18}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

/** a plain pillar on a shallow footing on the bed at x (the wrong way): `tip` tilts it about its downstream
 * footing edge and lets it sink into the scour hole, `red` warns */
export const PlainPillar: React.FC<{ x: number; tip: number; red: number; sink?: number }> = ({ x, tip, red, sink = 0 }) => {
  const conc = useConcrete("#c3bdb1", [2, 3]);
  const warn = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e2372b", transparent: true, depthWrite: false, emissive: "#e2372b" }), []);
  warn.opacity = 0.55 * clamp01(red);
  warn.emissiveIntensity = 0.6 * clamp01(red);
  const H = 30;
  return (
    <group position={[x + 4, NM.bed - sink, 0]} rotation-z={-tip}>
      <group position={[-4, 0, 0]}>
        <mesh position={[0, 0.7, -1]} castShadow receiveShadow material={conc}><BevelGeometry args={[8, 1.4, 8]} /></mesh>
        <mesh position={[0, 1.4 + H / 2, -1]} castShadow receiveShadow material={conc}><cylinderGeometry args={[2, 2.2, H, 32]} /></mesh>
        {red > 0.01 && <mesh position={[0, 1.4 + H / 2, -1]} material={warn} scale={1.04}><cylinderGeometry args={[2, 2.2, H, 32]} /></mesh>}
        {red > 0.01 && <mesh position={[0, 0.7, -1]} material={warn} scale={1.03}><BevelGeometry args={[8, 1.4, 8]} /></mesh>}
      </group>
    </group>
  );
};

// ---- jacks, plug, cap, pier, bridge ---------------------------------------------------------------------

/** a steel frame over the well's top with hydraulic jacks on one side (+x) pressing down on the rim (`ram` 0..1)
 * and cables from the frame to anchor blocks on the island (`taut` 0..1); a level bar across the rim that is red
 * while `lean` is off zero and green when straight */
export const Jacks: React.FC<{ top: number; ram: number; taut: number; lean: number; f: number }> = ({ top, ram, taut, lean, f }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#2f5f8f", "nmjack"), roughness: 0.5, metalness: 0.4 }), []);
  const chrome = useFlat("#d8dde0", 0.2, 0.9);
  const cable = useFlat("#262626", 0.6, 0.4);
  const block = useConcrete("#b9b2a4", [1, 1]);
  const bar = useMemo(() => new THREE.MeshBasicMaterial({ color: "#e2372b", toneMapped: false }), []);
  const ok = 1 - clamp01(Math.abs(lean) * 25);
  bar.color.set(new THREE.Color("#e2372b").lerp(new THREE.Color("#2fc25b"), ok));
  const { R } = NM;
  return (
    <group>
      <group position={[0, top, 0]}>
        {[0, Math.PI / 2].map((a) => <mesh key={a} position={[0, 2.6, 0]} rotation-y={a} castShadow material={steel}><BevelGeometry args={[2 * R + 3, 0.9, 0.8]} /></mesh>)}
        {[-0.9, 0.9].map((dz) => (
          <group key={dz} position={[R - 0.85, 0, dz * 2.2]}>
            <mesh position={[0, 1.55, 0]} castShadow material={steel}><cylinderGeometry args={[0.45, 0.45, 1.6, 16]} /></mesh>
            <mesh position={[0, 0.5 - 0.15 * ram + 0.15, 0]} material={chrome}><cylinderGeometry args={[0.26, 0.26, 1.0 + 0.3 * ram, 14]} /></mesh>
            <mesh position={[0, 2.5, 0]} material={steel}><BevelGeometry args={[1.1, 0.4, 1.1]} /></mesh>
          </group>
        ))}
        <mesh position={[0, 0.2, R - 0.6]} material={bar}><BevelGeometry args={[2 * R - 1, 0.25, 0.25]} /></mesh>
        <mesh position={[0, 0.2 + 0.05 * Math.sin(f * 0.3), R - 0.45]} material={chrome} scale={[1, 1, 1]}><sphereGeometry args={[0.2, 12, 8]} /></mesh>
      </group>
      {/* cables from the frame's ends down to anchor blocks (the pull-back) */}
      {[[R + 1.5, 0], [0, R + 1.5], [0, -R - 1.5]].map(([dx, dz], i) => {
        const end: V3 = [dx! * 2.6 + (dx! > 0 ? 6 : 0), 0.9, dz! * 2.6];
        const from: V3 = [dx!, top + 2.6, dz!];
        const sag = (1 - taut) * 1.6;
        const mid: V3 = [(from[0] + end[0]) / 2, (from[1] + end[1]) / 2 - sag, (from[2] + end[2]) / 2];
        return (
          <group key={i}>
            <Rod a={from} b={mid} r={0.08} mat={cable} />
            <Rod a={mid} b={end} r={0.08} mat={cable} />
            <mesh position={[end[0], 0.9, end[2]]} castShadow material={block}><BevelGeometry args={[2.4, 1.8, 2.4]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** a tremie pipe down the well's middle from `top` to `bottom`, concrete running out at its foot (`pour` 0..1) */
export const Tremie: React.FC<{ top: number; bottom: number; pour: number; f: number }> = ({ top, bottom, pour, f }) => {
  const pipe = useFlat("#6d7175", 0.45, 0.6);
  const conc = useFlat("#9a958c", 0.9);
  return (
    <group>
      <mesh position={[0, (top + bottom) / 2, 0]} material={pipe} castShadow><cylinderGeometry args={[0.35, 0.35, top - bottom, 14]} /></mesh>
      <mesh position={[0, top + 0.6, 0]} material={pipe}><cylinderGeometry args={[1.3, 0.4, 1.6, 18]} /></mesh>
      {pour > 0.02 && Array.from({ length: 8 }, (_, i) => {
        const u = ((f * 0.06 + i / 8) % 1);
        return <mesh key={i} position={[(i % 2 ? 1 : -1) * u * 2.2, bottom - 0.2 - u * 0.4, 0.2]} material={conc} scale={0.45 * (1 - u * 0.5) * pour}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

/** the cap on a finished well (`k` slides it down onto the top) and the pier rising on it (`pier` 0..1) */
export const CapPier: React.FC<{ x?: number; top: number; k?: number; pier?: number; cut?: boolean }> = ({ x = 0, top, k = 1, pier = 1, cut = false }) => {
  const conc = useConcrete("#d3cdc0", [3, 4]);
  if (k <= 0.01) return null;
  const y = top + NM.cap / 2 + (1 - sm(k)) * 8;
  const ph = (NM.deck - 3.6 - top - NM.cap) * clamp01(pier);
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, y, cut ? -0.0 : 0]} castShadow receiveShadow material={conc}><cylinderGeometry args={[NM.R + 0.8, NM.R + 0.8, NM.cap, 64, 1, false, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2]} /></mesh>
      {cut && <mesh position={[0, y, 0.004]} material={CUT_RED}><planeGeometry args={[2 * NM.R + 1.6, NM.cap]} /></mesh>}
      {ph > 0.05 && (
        <group position={[0, top + NM.cap + ph / 2, 0]}>
          <mesh castShadow receiveShadow material={conc}><BevelGeometry args={[4.2, ph, 7.5]} /></mesh>
          {pier >= 0.99 && <mesh position={[0, ph / 2 + 0.9, 0]} castShadow material={conc}><BevelGeometry args={[6.5, 1.8, 11]} /></mesh>}
        </group>
      )}
    </group>
  );
};

/** a full-span box girder between x0 and x1, its top at the deck */
export const Girder: React.FC<{ x0: number; x1: number }> = ({ x0, x1 }) => {
  const conc = useConcrete("#dcd6ca", [10, 1]);
  const dark = useFlat("#77746d", 0.9);
  return (
    <group position={[(x0 + x1) / 2, NM.deck - 1.7, 0]}>
      <mesh castShadow receiveShadow material={conc}><BevelGeometry args={[Math.abs(x1 - x0) - 0.4, 3.4, 8]} /></mesh>
      <mesh position={[0, 1.55, 0]} castShadow material={conc}><BevelGeometry args={[Math.abs(x1 - x0) - 0.4, 0.3, 12.4]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, 2.3, s * 6]} material={dark}><BevelGeometry args={[Math.abs(x1 - x0) - 0.4, 1.2, 0.3]} /></mesh>)}
    </group>
  );
};

/** a white bullet train on the deck, its nose at x heading `dir`; `cars` long; `ghost` 0..1 makes it a pale see-through
 * future train (for a line not yet open) */
export const BulletTrain: React.FC<{ x: number; dir?: number; cars?: number; z?: number; ghost?: number }> = ({ x, dir = -1, cars = 4, z = -2.2, ghost = 0 }) => {
  const mk = (c: string, r: number, m: number) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, transparent: ghost > 0, depthWrite: ghost <= 0 });
  const white = useMemo(() => mk("#f2f2ee", 0.35, 0.2), [ghost > 0]);
  const blue = useMemo(() => mk("#1f5fae", 0.4, 0.2), [ghost > 0]);
  const glass = useMemo(() => mk("#1b2630", 0.15, 0.6), [ghost > 0]);
  const grey = useMemo(() => mk("#5a5e62", 0.6, 0.3), [ghost > 0]);
  for (const m of [white, blue, glass, grey]) { m.opacity = 1 - 0.55 * clamp01(ghost); m.emissive.set("#bfe3ff"); m.emissiveIntensity = 0.35 * clamp01(ghost); }
  const L = 25;
  const y = NM.deck + 0.9 + 1.8;
  return (
    <group position={[x, y, z]} scale={[dir < 0 ? 1 : -1, 1, 1]}>
      {Array.from({ length: cars }, (_, i) => {
        const cx = i * (L + 0.6) + L / 2 + (i === 0 ? 0 : 0);
        return (
          <group key={i} position={[cx, 0, 0]}>
            {i === 0 ? (
              <group>
                <mesh position={[3, 0, 0]} castShadow material={white}><BevelGeometry args={[L - 6, 3.6, 3.4]} /></mesh>
                <mesh position={[-L / 2 + 6, -0.2, 0]} rotation-z={Math.PI / 2} scale={[1, 4.2, 1]} castShadow material={white}><sphereGeometry args={[1.75, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
                <mesh position={[-L / 2 + 5.2, 0.9, 0]} rotation-z={0.45} material={glass}><BevelGeometry args={[2.6, 0.7, 2.2]} /></mesh>
              </group>
            ) : (
              <mesh castShadow material={white}><BevelGeometry args={[L, 3.6, 3.4]} /></mesh>
            )}
            <mesh position={[i === 0 ? 2 : 0, -0.5, 1.72]} material={blue}><BevelGeometry args={[i === 0 ? L - 8 : L, 0.35, 0.02]} /></mesh>
            <mesh position={[i === 0 ? 2 : 0, -0.5, -1.72]} material={blue}><BevelGeometry args={[i === 0 ? L - 8 : L, 0.35, 0.02]} /></mesh>
            {Array.from({ length: 9 }, (_, j) => (
              <group key={j}>
                {[1.72, -1.72].map((zz) => <mesh key={zz} position={[-L / 2 + 4 + j * 2.2 + (i === 0 ? 5 : 0), 0.55, zz]} material={glass}><BevelGeometry args={[1.4, 0.75, 0.03]} /></mesh>)}
              </group>
            ))}
            <mesh position={[0, -1.95, 0]} material={grey}><BevelGeometry args={[L - 2, 0.4, 2.8]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** the bridge's finished part: piers on capped wells at x = xs, girders between them */
export const FinishedBridge: React.FC<{ xs: number[]; cut?: boolean }> = ({ xs, cut = false }) => (
  <group>
    {xs.map((x) => <CapPier key={x} x={x} top={2} cut={cut} />)}
    {xs.slice(1).map((x, i) => <Girder key={x} x0={xs[i]!} x1={x} />)}
  </group>
);

// ---- the depth staff and Qutub Minar ------------------------------------------------------------------------

/** a yellow-and-black staff down the well's side from `top` to `bottom` (`k` draws it down) and a board whose
 * figure is a prop, at the staff's foot */
export const DepthStaff: React.FC<{ x: number; top: number; bottom: number; k: number; text: string; label?: string; board: number; boardAt?: V3 }> = ({ x, top, bottom, k, text, label = "", board, boardAt }) => {
  const yel = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f4c21b", toneMapped: false }), []);
  const blk = useFlat("#141414", 0.6);
  const tex = useMemo(() => canvasTex(`nm-board-${label}-${text}`, 1024, 560, (g) => {
    g.fillStyle = "#f6f1e3"; g.fillRect(0, 0, 1024, 560);
    g.fillStyle = "#f4c21b"; g.fillRect(0, 0, 1024, 70); g.fillRect(0, 490, 1024, 70);
    for (let i = 0; i < 16; i++) { g.fillStyle = "#151515"; g.beginPath(); g.moveTo(i * 70, 0); g.lineTo(i * 70 + 35, 0); g.lineTo(i * 70 + 5, 70); g.lineTo(i * 70 - 30, 70); g.fill(); g.beginPath(); g.moveTo(i * 70, 490); g.lineTo(i * 70 + 35, 490); g.lineTo(i * 70 + 5, 560); g.lineTo(i * 70 - 30, 560); g.fill(); }
    g.fillStyle = "#151515"; g.textAlign = "center"; g.textBaseline = "middle";
    const tw = (() => { g.font = "bold 300px Poppins, Arial, sans-serif"; return g.measureText(text).width; })();
    const fs = Math.min(300, Math.floor((300 * 940) / Math.max(1, tw)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(text, 512, 290);
  }), [label, text]);
  const len = (top - bottom) * clamp01(k);
  const ticks: number[] = [];
  for (let d = 5; d <= len; d += 5) ticks.push(d);
  const bp = boardAt ?? [x + 13, bottom + 6, 0.6];
  return (
    <group>
      {k > 0.005 && <mesh position={[x, top - len / 2, 0.5]} material={yel}><BevelGeometry args={[0.9, len, 0.2]} /></mesh>}
      {ticks.map((d) => <mesh key={d} position={[x, top - d, 0.62]} material={blk}><BevelGeometry args={[d % 10 === 0 ? 1.8 : 1.2, 0.35, 0.05]} /></mesh>)}
      {k > 0.01 && <mesh position={[x, top - len, 0.6]} material={yel} scale={1}><sphereGeometry args={[0.8, 14, 10]} /></mesh>}
      {board > 0.01 && (
        <group position={bp} scale={[1, sm(board), 1]}>
          <mesh position={[0, 0, -0.1]} material={blk}><BevelGeometry args={[21, 11.6, 0.2]} /></mesh>
          <mesh><planeGeometry args={[20.4, 11.1]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        </group>
      )}
    </group>
  );
};

/** a cylinder whose side is fluted like Qutub Minar's lower storeys: `n` flutes, alternately round and angular */
function flutedGeom(r0: number, r1: number, h: number, n: number, angular: boolean): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(r1, r0, h, n * 8, 1, false);
  const pos = g.attributes.position!;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.01) continue;
    const a = Math.atan2(x, z);
    const u = ((a / (Math.PI * 2)) * n % 1 + 1) % 1;
    const bump = angular ? 1 - Math.abs(u - 0.5) * 2 : Math.sin(u * Math.PI);
    const k = 1 + 0.09 * bump;
    pos.setX(i, x * k); pos.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

/** Qutub Minar: five tapering storeys of red sandstone, the lower ones fluted (round and angular flutes), each
 * ringed with carved bands and topped by a projecting balcony on dark corbels, the top storeys banded with pale
 * marble; `height` from its foot at `at`; `k` 0..1 raises it out of the ground */
export const QutubMinar: React.FC<{ at: V3; height: number; k: number }> = ({ at, height, k }) => {
  const red = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a9533a", roughness: 0.85 }), []);
  const band = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a3f2b", roughness: 0.9 }), []);
  const corbel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6e3324", roughness: 0.9 }), []);
  const marble = useFlat("#e6ddcc", 0.6);
  const storeys = useMemo(() => [
    { h: 29, r0: 7.2, r1: 5.9, n: 24, ang: false },
    { h: 15.5, r0: 5.7, r1: 4.9, n: 20, ang: true },
    { h: 11.5, r0: 4.7, r1: 4.1, n: 18, ang: true },
    { h: 7.5, r0: 3.9, r1: 3.5, n: 0, ang: false },
    { h: 7.0, r0: 3.4, r1: 3.0, n: 0, ang: false },
  ].map((st) => ({ ...st, g: st.n ? flutedGeom(st.r0, st.r1, st.h, st.n, st.ang) : new THREE.CylinderGeometry(st.r1, st.r0, st.h, 32) })), []);
  if (k <= 0.005) return null;
  const s = height / 72.5;
  let y = 0;
  const parts = storeys.map((st, i) => {
    const y0 = y; y += st.h;
    const rAt = (u: number) => st.r0 - (st.r0 - st.r1) * u;
    return (
      <group key={i}>
        <mesh position={[0, y0 + st.h / 2, 0]} castShadow receiveShadow geometry={st.g} material={red} />
        {/* carved bands round the storey */}
        {(i < 3 ? [0.25, 0.5, 0.75] : [0.5]).map((u) => <mesh key={u} position={[0, y0 + st.h * u, 0]} material={i >= 3 ? marble : band}><cylinderGeometry args={[rAt(u) * 1.1, rAt(u) * 1.1, i < 3 ? 0.9 : 1.6, 40]} /></mesh>)}
        {i < 4 && (
          <group position={[0, y, 0]}>
            <mesh position={[0, -0.9, 0]} material={corbel}><cylinderGeometry args={[st.r1 + 1.6, st.r1 + 0.2, 1.8, 40]} /></mesh>
            <mesh position={[0, 0.25, 0]} castShadow material={red}><cylinderGeometry args={[st.r1 + 1.8, st.r1 + 1.8, 0.5, 40]} /></mesh>
            <mesh position={[0, 0.9, 0]} material={band}><cylinderGeometry args={[st.r1 + 1.75, st.r1 + 1.75, 0.8, 40, 1, true]} /></mesh>
          </group>
        )}
      </group>
    );
  });
  return (
    <group position={at} scale={[s, s * sm(k), s]}>
      {parts}
      <mesh position={[0, y + 1.0, 0]} castShadow material={red}><cylinderGeometry args={[2.2, 2.6, 2.0, 24]} /></mesh>
      <mesh position={[0, y + 2.0, 0]} material={band}><sphereGeometry args={[2.0, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    </group>
  );
};

/** two site workers on a well's rim at `top` (they sway and hold on) */
export const RimWorkers: React.FC<{ x?: number; top: number; f: number; jolt?: number }> = ({ x = 0, top, f, jolt = 0 }) => (
  <group>
    <Worker feet={[x - 2.2, top + jolt, 3.4]} yaw={0.4 + Math.sin(f * 0.04) * 0.1} wave={0.2 + 0.3 * Math.max(0, Math.sin(f * 0.07))} />
    <Worker feet={[x + 2.6, top + jolt, 3.0]} yaw={-0.5} shirt="#2e7fc4" wave={jolt < -0.05 ? 0.8 : 0} />
  </group>
);

export default {};

/** a yellow measuring tape drawn across a well's top at height y (`k` 0..1 runs it from one side to the other) */
export const Tape: React.FC<{ y: number; k: number; z?: number }> = ({ y, k, z = 0 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f4c21b", toneMapped: false }), []);
  if (k <= 0.01) return null;
  return <mesh position={[-NM.R + NM.R * k, y, z]} material={mat}><BevelGeometry args={[2 * NM.R * k, 0.12, 0.35]} /></mesh>;
};

/** a concrete bucket hanging at `at`, pouring a grey stream down to `to` while `pour` is on (0..1) */
export const ConcreteBucket: React.FC<{ at: V3; to: V3; pour: number }> = ({ at, to, pour }) => {
  const conc = useFlat("#9e998f", 0.9);
  const steel = useFlat("#53585c", 0.5, 0.5);
  return (
    <group>
      <mesh position={[at[0], at[1] + 0.8, at[2]]} castShadow material={steel}><cylinderGeometry args={[1.2, 0.5, 2.2, 18]} /></mesh>
      {pour > 0.02 && pour < 0.98 && <Rod a={[at[0], at[1] - 0.3, at[2]]} b={to} r={0.35} mat={conc} />}
    </group>
  );
};
