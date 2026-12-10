// A railway viaduct built span by span with whole precast box girders (first made for v-20261203-71, India's
// bullet-train viaduct): concrete piers with hammerhead caps and bearings, a full-span box girder (hollow
// trapezoid section, a stencil on its web whose text comes in as a prop), the launching gantry (two yellow
// truss main girders on three legs, two lifting trolleys with cables that hold the girder, legs that lift and
// re-plant so it walks forward), the girder transporter (a long many-wheeled carrier with a cab), the straddle
// carrier of the casting yard (a tall wheeled portal crane), the casting mould (steel shutters that open, a
// rebar cage, concrete that rises), an older segmental bridge (short segments hung under a blue launching
// girder) over a city road, and the sets: green fields with a tree line, the casting yard, a city street.
// Units: metres; x runs along the viaduct, y up. Pure functions of their props; figures come in as props.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { concreteMap, dirtMap, leafMap, paintedIron } from "./materials";
import { Person, Tree } from "./models";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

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

/** the viaduct's proportions (simplified from the real line: 40 m spans, a 12.4 m wide box girder 3.4 m deep) */
export const VIA = {
  span: 40,
  girderLen: 39.4,
  pierTop: 14,
  bearing: 0.35,
  depth: 3.4,
  width: 12.4,
  /** the deck's top */
  get deck() { return this.pierTop + this.bearing + this.depth; },
};
export const DECK = VIA.pierTop + VIA.bearing + VIA.depth;
/** the morning sun over the fields, low from the east (behind-left of the usual camera) */
export const VIA_SUN: V3 = [-30, 26, 22];

const useConcrete = (tint = "#cdc8be", rep: [number, number] = [6, 1]) =>
  useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap(rep, tint), roughness: 0.92 }), [tint, rep[0], rep[1]]);
const usePaint = (col: string, seed: string) =>
  useMemo(() => finish(new THREE.MeshStandardMaterial({ map: paintedIron(col, seed), roughness: 0.55, metalness: 0.25 }), "paint"), [col, seed]);
const useFlat = (col: string, rough = 0.7, metal = 0.1) =>
  useMemo(() => finish(new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal })), [col, rough, metal]);

// ---- the pier ---------------------------------------------------------------------------------------

/** a pier at `x`: a pile cap in the ground, a rounded column, a hammerhead cap and four bearings on top */
export const Pier: React.FC<{ x: number; z?: number; h?: number }> = ({ x, z = 0, h = VIA.pierTop }) => {
  const conc = useConcrete("#c9c3b8", [2, 3]);
  const dark = useFlat("#2b2b2b", 0.6);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.3, 0]} receiveShadow castShadow material={conc}><BevelGeometry args={[7, 0.6, 9]} /></mesh>
      <mesh position={[0, (h - 3) / 2, 0]} scale={[1, 1, 1.55]} castShadow receiveShadow material={conc}>
        <cylinderGeometry args={[1.6, 1.75, h - 3, 32]} />
      </mesh>
      {/* the hammerhead: narrow at the column, wide under the bearings */}
      <mesh position={[0, h - 1.7, 0]} castShadow receiveShadow material={conc}><BevelGeometry args={[3.6, 1.4, 6]} /></mesh>
      <mesh position={[0, h - 0.6, 0]} castShadow receiveShadow material={conc}><BevelGeometry args={[3.8, 1.2, 9.6]} /></mesh>
      {[-1.1, 1.1].map((dx) => [-2.2, 2.2].map((dz) => (
        <mesh key={`${dx}${dz}`} position={[dx, h + VIA.bearing / 2, dz]} castShadow material={dark}><BevelGeometry args={[0.9, VIA.bearing, 0.9]} /></mesh>
      )))}
    </group>
  );
};

// ---- the box girder ---------------------------------------------------------------------------------

function girderGeom(len: number) {
  const s = new THREE.Shape();
  const P: [number, number][] = [[-6.2, 3.4], [6.2, 3.4], [6.2, 3.05], [3.6, 2.75], [2.6, 0], [-2.6, 0], [-3.6, 2.75], [-6.2, 3.05]];
  s.moveTo(P[0]![0], P[0]![1]);
  P.slice(1).forEach(([a, b]) => s.lineTo(a, b));
  s.closePath();
  const h = new THREE.Path();
  const H: [number, number][] = [[-2.9, 3.05], [-2.1, 0.35], [2.1, 0.35], [2.9, 3.05]];
  h.moveTo(H[0]![0], H[0]![1]);
  H.slice(1).forEach(([a, b]) => h.lineTo(a, b));
  h.closePath();
  s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
  g.translate(0, 0, -len / 2);
  g.rotateY(Math.PI / 2);
  // ExtrudeGeometry's UVs are in metres: scale them so the concrete texture keeps its grain
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 8, uv.getY(i) / 8);
  return g;
}
const geoCache = new Map<number, THREE.ExtrudeGeometry>();
const girderGeometry = (len: number) => {
  const hit = geoCache.get(len);
  if (hit) return hit;
  const g = girderGeom(len);
  geoCache.set(len, g);
  return g;
};

/** the stencil painted on a girder's web: a label and its figure (from a prop) */
const Stencil: React.FC<{ label: string; text: string; len: number; k: number }> = ({ label, text, len, k }) => {
  const tex = useMemo(() => canvasTex(`via-stencil-${label}-${text}`, 1600, 360, (g) => {
    g.clearRect(0, 0, 1600, 360);
    g.fillStyle = "rgba(25,25,25,0.92)";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 92px Poppins, Arial, sans-serif"; g.fillText(label, 800, 74);
    g.font = "bold 230px Poppins, Arial, sans-serif"; g.fillText(text, 800, 236);
  }), [label, text]);
  if (k <= 0.01) return null;
  // the outer web runs from (z 3.6, y 2.75) down to (z 2.6, y 0); the plane sits on it, facing out and a little down
  const th = Math.atan2(1.0, 2.75);
  // sized to fit a portrait close-up whole (the canvas is 1600 x 360)
  const w = Math.min(len * 0.55, 9);
  return (
    <mesh position={[0, 1.45, 3.13 + 0.04]} rotation-x={th}>
      <planeGeometry args={[w * (0.4 + 0.6 * sm(k)), (w * 360) / 1600]} />
      <meshBasicMaterial map={tex} transparent opacity={sm(k)} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

/** one full-span box girder centred at `at` (its underside at `at`'s y); `cut` 0..1 is the concrete's height in a
 * mould (1 = whole); `stencil` paints a label and figure on the near web; lifting lugs on the deck at both ends */
export const BoxGirder: React.FC<{ at: V3; len?: number; cut?: number; stencil?: { label: string; text: string; k: number }; tint?: string }> = ({
  at, len = VIA.girderLen, cut = 1, stencil, tint = "#d2cdc3",
}) => {
  const geom = girderGeometry(len);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([1, 1], tint), roughness: 0.9, side: THREE.DoubleSide }), [tint]);
  plane.constant = at[1] + VIA.depth * clamp01(cut) + 0.001;
  mat.clippingPlanes = cut < 1 ? [plane] : null;
  const lug = useFlat("#3a3a3a", 0.5, 0.6);
  return (
    <group position={at}>
      <mesh geometry={geom} material={mat} castShadow receiveShadow />
      {cut >= 1 && [-1, 1].map((s) => [-1.6, 1.6].map((z) => (
        <mesh key={`${s}${z}`} position={[s * (len / 2 - 2.2), VIA.depth + 0.15, z]} material={lug}><BevelGeometry args={[0.5, 0.3, 0.5]} /></mesh>
      )))}
      {stencil && cut >= 1 && <Stencil label={stencil.label} text={stencil.text} len={len} k={stencil.k} />}
    </group>
  );
};

/** a row of piers from `x0` to `x1` (every span), with girders on the spans that end at or before `builtTo` */
export const Viaduct: React.FC<{ x0: number; x1: number; builtTo: number; parapet?: boolean }> = ({ x0, x1, builtTo, parapet = true }) => {
  const piers: number[] = [];
  for (let x = Math.ceil(x0 / VIA.span) * VIA.span; x <= x1; x += VIA.span) piers.push(x);
  const wall = useConcrete("#dcd7cd", [4, 1]);
  return (
    <group>
      {piers.map((x) => <Pier key={x} x={x} />)}
      {piers.slice(0, -1).filter((x) => x + VIA.span <= builtTo + 0.01).map((x) => (
        <group key={`g${x}`}>
          <BoxGirder at={[x + VIA.span / 2, VIA.pierTop + VIA.bearing, 0]} />
          {parapet && [-1, 1].map((s) => (
            <mesh key={s} position={[x + VIA.span / 2, DECK + 0.75, s * 6.0]} castShadow material={wall}><BevelGeometry args={[VIA.girderLen, 1.5, 0.25]} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

// ---- truss and steel bits ------------------------------------------------------------------------------

/** a steel bar between two points (box section `w`) */
const Bar: React.FC<{ a: V3; b: V3; w: number; mat: THREE.Material }> = ({ a, b, w, mat }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={mid} quaternion={q} castShadow material={mat}><BevelGeometry args={[w, len, w]} /></mesh>
  );
};

/** a flat truss along x: top and bottom chords and diagonals, `len` long, `h` deep, panels of `panel` m */
const Truss: React.FC<{ len: number; h: number; panel?: number; mat: THREE.Material; w?: number }> = ({ len, h, panel = 5, mat, w = 0.45 }) => {
  const n = Math.max(1, Math.round(len / panel));
  const p = len / n;
  return (
    <group>
      <mesh position={[0, h / 2, 0]} castShadow material={mat}><BevelGeometry args={[len, 0.9, 1.2]} /></mesh>
      <mesh position={[0, -h / 2, 0]} castShadow material={mat}><BevelGeometry args={[len, 0.9, 1.2]} /></mesh>
      {Array.from({ length: n + 1 }, (_, i) => -len / 2 + i * p).map((x, i) => (
        <group key={i}>
          <mesh position={[x, 0, 0]} castShadow material={mat}><BevelGeometry args={[w, h, w]} /></mesh>
          {i < n && <Bar a={[x, (i % 2 ? 1 : -1) * h / 2, 0]} b={[x + p, (i % 2 ? -1 : 1) * h / 2, 0]} w={w * 0.8} mat={mat} />}
        </group>
      ))}
    </group>
  );
};

/** a hanging steel cable from `a` down to `b` */
const Cable: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => {
  const m = useFlat("#222222", 0.4, 0.8);
  return <Bar a={a} b={b} w={0.12} mat={m} />;
};

// ---- the launching gantry ----------------------------------------------------------------------------------

/** gantry dimensions: the main girders' underside sits `GANTRY.under` above the deck */
export const GANTRY = { len: 92, under: 8.6, depth: 4.2, half: 8.6 };

/**
 * The full-span launching gantry: two yellow truss main girders at z = ±`GANTRY.half`, its front 44 m ahead of `x`
 * (the pier it reaches to), a middle leg at `x` on the last pier, a rear leg on the deck 40 m behind; portals across
 * the top; two trolleys at `tA` and `tB` (x, along the girders) whose cables reach down `drop` metres to a lifting
 * beam. `legUp` lifts the front leg off its pier (0..1) so the machine can slide forward; `rearUp` the rear one.
 */
export const LaunchingGantry: React.FC<{ x: number; tA: number; tB: number; drop: number; legUp?: number; rearUp?: number; midUp?: number }> = ({
  x, tA, tB, drop, legUp = 0, rearUp = 0, midUp = 0,
}) => {
  const yel = usePaint("#e3a51b", "gant");
  const grey = useFlat("#5b6066", 0.5, 0.5);
  const base = DECK + GANTRY.under + GANTRY.depth / 2;
  const cx = x - GANTRY.len / 2 + 46;
  const front = x + VIA.span;
  /** a leg: two posts hanging from the portal at `lx` down to `footY` (`w` their half-spread across), feet lifted by `up` */
  const leg = (lx: number, footY: number, up: number, w: number, k: string) => {
    const top = DECK + GANTRY.under;
    const foot = footY + up * 3.2;
    return (
      <group key={k}>
        <mesh position={[lx, top - 0.5, 0]} castShadow material={yel}><BevelGeometry args={[1.3, 1.0, GANTRY.half * 2]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[lx, (top + foot) / 2, s * w]} castShadow material={yel}><BevelGeometry args={[1.0, top - foot, 1.0]} /></mesh>
            <mesh position={[lx, foot + 0.2, s * w]} castShadow material={grey}><BevelGeometry args={[1.8, 0.4, 1.6]} /></mesh>
          </group>
        ))}
      </group>
    );
  };
  const trolley = (tx: number, k: string) => (
    <group key={k}>
      <mesh position={[tx, base + GANTRY.depth / 2 + 1.0, 0]} castShadow material={yel}><BevelGeometry args={[3.2, 1.6, GANTRY.half * 2 + 2]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[tx, base + GANTRY.depth / 2 + 2.3, s * 3]} castShadow material={grey}><cylinderGeometry args={[0.9, 0.9, 2.2, 20]} /></mesh>
      ))}
      {/* four cables from the trolley's cross beam down to the lifting beam */}
      {[-1.6, 1.6].map((z) => [-0.8, 0.8].map((dx) => (
        <Cable key={`${z}${dx}`} a={[tx + dx, base + GANTRY.depth / 2 + 0.3, z]} b={[tx + dx, base + GANTRY.depth / 2 + 0.3 - drop, z]} />
      )))}
      <mesh position={[tx, base + GANTRY.depth / 2 + 0.3 - drop - 0.4, 0]} castShadow material={yel}><BevelGeometry args={[2.2, 0.8, 5.0]} /></mesh>
    </group>
  );
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[cx, base, s * GANTRY.half]}>
          <Truss len={GANTRY.len} h={GANTRY.depth} mat={yel} />
        </group>
      ))}
      {/* portals across the top at the legs */}
      {[front + 1.4, x - 2.5, x - VIA.span + 1].map((px, i) => (
        <mesh key={i} position={[px, base + GANTRY.depth / 2 + 0.2, 0]} castShadow material={yel}><BevelGeometry args={[1.2, 1.2, GANTRY.half * 2 + 1.2]} /></mesh>
      ))}
      {leg(front + 1.4, VIA.pierTop, legUp, 4.0, "front")}
      {leg(x - 2.5, DECK + 1.5, midUp, 6.9, "mid")}
      {leg(x - VIA.span + 1, DECK + 1.5, rearUp, 6.9, "rear")}
      {trolley(tA, "a")}
      {trolley(tB, "b")}
      {/* the nose: a lighter tapered truss reaching past the front leg */}
      <mesh position={[front + 3.5, base, 0]} castShadow material={grey}><BevelGeometry args={[2.0, 2.0, GANTRY.half * 2]} /></mesh>
    </group>
  );
};
/** where the gantry's lifting beams hang (their underside) for a given drop */
export const hookY = (drop: number) => DECK + GANTRY.under + GANTRY.depth + 0.3 - drop - 0.8;
/** the drop that holds a girder whose underside is at `u` (its lugs reach 3.7 m above it) */
export const dropFor = (u: number) => hookY(0) - (u + VIA.depth + 0.3);

// ---- the girder transporter ---------------------------------------------------------------------------------

/** the girder transporter on the deck at `x` (its middle), facing +x: two long wheeled units joined under the girder,
 * a cab at the front; `roll` is the distance it has driven (turns the wheels); `load` puts a girder on it */
export const Transporter: React.FC<{ x: number; y?: number; roll: number; load?: boolean; stencil?: { label: string; text: string; k: number } }> = ({
  x, y = DECK, roll, load = true, stencil,
}) => {
  const body = usePaint("#2f63a6", "trans");
  const tyre = useFlat("#1d1d1d", 0.85);
  const hub = useFlat("#c7c9cc", 0.4, 0.7);
  const glass = useFlat("#9fc4dc", 0.1, 0.4);
  const R = 0.55;
  const axles: number[] = [];
  for (let i = 0; i < 10; i++) axles.push(-17 + i * 1.6, 3 + i * 1.6);
  return (
    <group position={[x, y, 0]}>
      {[-12, 8].map((u) => (
        <mesh key={u} position={[u, R * 2 + 0.45, 0]} castShadow receiveShadow material={body}><BevelGeometry args={[18, 0.9, 5.2]} /></mesh>
      ))}
      {axles.map((ax, i) => [-2.1, -1.4, 1.4, 2.1].map((z) => (
        <group key={`${i}${z}`} position={[ax, R, z]} rotation-z={-roll / R}>
          <mesh rotation-x={Math.PI / 2} castShadow material={tyre}><cylinderGeometry args={[R, R, 0.55, 18]} /></mesh>
          <mesh rotation-x={Math.PI / 2} position={[0, 0, z > 0 ? 0.29 : -0.29]} material={hub}><cylinderGeometry args={[0.22, 0.22, 0.04, 10]} /></mesh>
          <mesh position={[0.3, 0, z > 0 ? 0.3 : -0.3]} material={hub}><BevelGeometry args={[0.12, 0.12, 0.04]} /></mesh>
        </group>
      )))}
      {/* saddles the girder sits on */}
      {[-12, 12].map((u) => (
        <mesh key={u} position={[u, R * 2 + 1.1, 0]} castShadow material={hub}><BevelGeometry args={[2, 0.5, 4]} /></mesh>
      ))}
      {/* the cab */}
      <group position={[18.5, R * 2 + 0.9, 0]}>
        <mesh position={[0, 1.2, 0]} castShadow material={body}><BevelGeometry args={[2.4, 2.4, 3.0]} /></mesh>
        <mesh position={[1.22, 1.5, 0]} material={glass}><BevelGeometry args={[0.05, 1.2, 2.6]} /></mesh>
      </group>
      {load && <BoxGirder at={[0, R * 2 + 1.35, 0]} stencil={stencil} />}
    </group>
  );
};
export const TRANS_TOP = 0.55 * 2 + 1.35;

// ---- the straddle carrier ----------------------------------------------------------------------------------

/** the casting yard's straddle carrier at `x` (its middle), straddling the girder line: two portal frames on
 * wheel bogies at x ± 15, a deep beam along each side on top, hoists whose cables reach down to `hook` (world y of
 * the lifting beams); `roll` turns its wheels; `girder` hangs one from the hooks */
export const StraddleCarrier: React.FC<{ x: number; z?: number; hook: number; roll: number; girder?: boolean; stencil?: { label: string; text: string; k: number } }> = ({
  x, z = 0, hook, roll, girder = false, stencil,
}) => {
  const org = usePaint("#d0532a", "strad");
  const tyre = useFlat("#1d1d1d", 0.85);
  const grey = useFlat("#5b6066", 0.5, 0.5);
  const H = 24, W = 10.5, R = 0.9;
  return (
    <group position={[x, 0, z]}>
      {[-15, 15].map((u) => (
        <group key={u}>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[u, R * 2 + 0.4, s * W]} castShadow material={org}><BevelGeometry args={[6, 0.8, 1.6]} /></mesh>
              {[-2, 2].map((dw) => (
                <mesh key={dw} position={[u + dw, R, s * W]} rotation-x={Math.PI / 2} rotation-y={-roll / R} castShadow material={tyre}>
                  <cylinderGeometry args={[R, R, 0.9, 20]} />
                </mesh>
              ))}
              <Bar a={[u - 2, R * 2 + 0.8, s * W]} b={[u, H, s * W]} w={1.1} mat={org} />
              <Bar a={[u + 2, R * 2 + 0.8, s * W]} b={[u, H, s * W]} w={1.1} mat={org} />
            </group>
          ))}
        </group>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, H + 1, s * W]} castShadow material={org}><BevelGeometry args={[34, 2.2, 1.4]} /></mesh>
      ))}
      {[-15, 15].map((u) => (
        <group key={`h${u}`}>
          <mesh position={[u * 0.8, H + 1.2, 0]} castShadow material={org}><BevelGeometry args={[2.4, 1.6, W * 2]} /></mesh>
          <mesh position={[u * 0.8, H + 2.3, 0]} castShadow material={grey}><cylinderGeometry args={[0.8, 0.8, 4, 18]} /></mesh>
          {[-1.6, 1.6].map((zz) => <Cable key={zz} a={[u * 0.8, H + 0.4, zz]} b={[u * 0.8, hook + 0.8, zz]} />)}
          <mesh position={[u * 0.8, hook + 0.4, 0]} castShadow material={org}><BevelGeometry args={[1.8, 0.8, 4.6]} /></mesh>
        </group>
      ))}
      {girder && <BoxGirder at={[0, hook - VIA.depth - 0.3, 0]} stencil={stencil} />}
    </group>
  );
};

// ---- the casting mould -----------------------------------------------------------------------------------------

/** a steel mould for one girder at `at` (x, z on the yard): side shutters with stiffener ribs that swing open on
 * `open` (0..1), end bulkheads, the rebar cage (shown while `cast` < 1) and the concrete rising on `cast` */
export const Mould: React.FC<{ at: V3; cast: number; open: number; girder?: boolean }> = ({ at, cast, open, girder = true }) => {
  const steel = usePaint("#4d5a63", "mould");
  const rib = useFlat("#39444b", 0.6, 0.4);
  const rebar = useFlat("#8a4b2a", 0.7, 0.3);
  const L = VIA.girderLen + 1.2;
  const a = sm(open) * 0.9;
  return (
    <group position={at}>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0.2, s * 4.4]} rotation-x={s * a}>
          <group rotation-x={-s * 0.33}>
            <mesh position={[0, 1.9, s * 0.3]} castShadow receiveShadow material={steel}><BevelGeometry args={[L, 3.9, 0.25]} /></mesh>
            {Array.from({ length: 14 }, (_, i) => -L / 2 + 1.5 + i * ((L - 3) / 13)).map((x, i) => (
              <mesh key={i} position={[x, 1.9, s * 0.55]} castShadow material={rib}><BevelGeometry args={[0.25, 3.9, 0.45]} /></mesh>
            ))}
          </group>
        </group>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`e${s}`} position={[s * (L / 2 + 0.2), 1.9, 0]} castShadow material={steel}><BevelGeometry args={[0.35, 4.1, 13.2 * (1 - sm(open))+ 0.01]} /></mesh>
      ))}
      {/* the bed */}
      <mesh position={[0, 0.1, 0]} receiveShadow material={rib}><BevelGeometry args={[L + 1, 0.2, 6]} /></mesh>
      {/* the rebar cage: longitudinal bars and hoops, shown until the concrete covers them */}
      {cast < 0.98 && (
        <group position={[0, 0.2, 0]}>
          {Array.from({ length: 20 }, (_, i) => -VIA.girderLen / 2 + i * (VIA.girderLen / 19)).map((x, i) => (
            <group key={i} position={[x, 0, 0]}>
              <Bar a={[0, 0.3, -2.4]} b={[0, 3.2, -3.4]} w={0.06} mat={rebar} />
              <Bar a={[0, 0.3, 2.4]} b={[0, 3.2, 3.4]} w={0.06} mat={rebar} />
              <Bar a={[0, 0.3, -2.4]} b={[0, 0.3, 2.4]} w={0.06} mat={rebar} />
              <Bar a={[0, 3.25, -5.9]} b={[0, 3.25, 5.9]} w={0.06} mat={rebar} />
            </group>
          ))}
          {[-5, -3.2, -2.4, 0, 2.4, 3.2, 5].map((zz, i) => (
            <mesh key={i} position={[0, Math.abs(zz) < 2.5 ? 0.3 : 3.25, zz]} material={rebar}><BevelGeometry args={[VIA.girderLen, 0.06, 0.06]} /></mesh>
          ))}
        </group>
      )}
      {girder && cast > 0.01 && <BoxGirder at={[0, 0.2, 0]} cut={cast} />}
    </group>
  );
};

/** a concrete pump's boom over a mould, pouring at `at` while `pour` > 0 (a grey stream that wobbles) */
export const PumpBoom: React.FC<{ at: V3; pour: number; f: number; swing?: number }> = ({ at, pour, f, swing = 0 }) => {
  const org = usePaint("#e0e0dc", "pump");
  const hose = useFlat("#222222", 0.8);
  const crete = useFlat("#8f8a82", 0.95);
  const truck = usePaint("#c43b2c", "ptruck");
  const base: V3 = [at[0] - 6, 0, at[2] + 16];
  const elbow: V3 = [at[0] - 3 + Math.sin(swing) * 3, 17, at[2] + 9];
  const tip: V3 = [at[0], at[1] + 5.5, at[2]];
  return (
    <group>
      <mesh position={[base[0], 1.6, base[2]]} castShadow material={truck}><BevelGeometry args={[9, 2.4, 2.8]} /></mesh>
      <mesh position={[base[0] + 5.2, 1.8, base[2]]} castShadow material={org}><BevelGeometry args={[2.2, 2.8, 2.7]} /></mesh>
      <Bar a={[base[0], 3, base[2]]} b={elbow} w={0.7} mat={org} />
      <Bar a={elbow} b={tip} w={0.55} mat={org} />
      <Bar a={tip} b={[tip[0], tip[1] - 2.2, tip[2]]} w={0.35} mat={hose} />
      {pour > 0.01 && (
        <mesh position={[tip[0], (tip[1] - 2.2 + at[1]) / 2, tip[2]]} scale={[1 + Math.sin(f * 0.9) * 0.08, 1, 1 + Math.cos(f * 0.7) * 0.08]} material={crete}>
          <cylinderGeometry args={[0.28 * pour, 0.4 * pour, Math.max(0.1, tip[1] - 2.2 - at[1]), 12]} />
        </mesh>
      )}
    </group>
  );
};

// ---- the older way: a segmental bridge ------------------------------------------------------------------------

/** a short precast segment (3 m long) of the older bridge */
const Segment: React.FC<{ at: V3; mat: THREE.Material }> = ({ at, mat }) => {
  const geom = useMemo(() => girderGeom(2.9), []);
  return <mesh position={at} geometry={geom} material={mat} scale={[1, 0.75, 0.72]} castShadow receiveShadow />;
};

/**
 * An older concrete bridge over a city road, built from short segments: two piers 36 m apart, a blue launching
 * girder above them, and segments hung from it on bars; `n` (0..12, fractional) is how many have been brought in
 * (the next one rises from the road on its fraction), `joined` 0..1 slides them together into one span.
 */
export const SegmentalSpan: React.FC<{ n: number; joined: number }> = ({ n, joined }) => {
  const seg = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([1, 1], "#bdb6aa"), roughness: 0.9 }), []);
  const blue = usePaint("#2e5fa3", "segg");
  const bar = useFlat("#2a2a2a", 0.4, 0.8);
  const N = 12, top = 11.5, under = top + 0.3;
  const hangY = under + 6.5;
  const items: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const k = clamp01(n - i);
    if (k <= 0) continue;
    const gap = (1 - sm(joined)) * 0.35;
    const x = -16.5 + i * (3 + gap);
    const y = under - (1 - sm(k)) * (under - 0.2);
    items.push(
      <group key={i}>
        <Segment at={[x, y, 0]} mat={seg} />
        {[-1.4, 1.4].map((zz) => <Bar key={zz} a={[x, hangY, zz]} b={[x, y + 2.55, zz]} w={0.08} mat={bar} />)}
      </group>,
    );
  }
  return (
    <group>
      {[-19, 19].map((x) => <Pier key={x} x={x} h={top} />)}
      <group position={[0, hangY + 1.6, 0]}>
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0, s * 2.2]}><Truss len={52} h={3} panel={4} mat={blue} w={0.3} /></group>
        ))}
      </group>
      {items}
    </group>
  );
};

// ---- people ------------------------------------------------------------------------------------------------

/** a site worker: orange vest, white hard hat; `wave` lifts one arm (signalling) */
export const Worker: React.FC<{ feet: V3; yaw?: number; wave?: number; shirt?: string }> = ({ feet, yaw = 0, wave = 0, shirt = "#e8711d" }) => {
  const hat = useFlat("#f4f2ea", 0.45);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const local = (x: number, y: number, z: number): V3 => [feet[0] + x * c + z * s, feet[1] + y, feet[2] - x * s + z * c];
  return (
    <group>
      <Person feet={feet} yaw={yaw} shirt={shirt} lean={0.03} hands={[local(0.05, 0.82, -0.3), local(0.15 + wave * 0.1, 0.85 + wave * 1.1, 0.3 + wave * 0.1)]} />
      <mesh position={local(0.0, 1.78, 0)} castShadow material={hat}><sphereGeometry args={[0.15, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={local(0.03, 1.77, 0)} material={hat}><cylinderGeometry args={[0.19, 0.19, 0.02, 18]} /></mesh>
    </group>
  );
};

// ---- the sets ----------------------------------------------------------------------------------------------

/** green fields along the line: a crop-row ground, a dusty service road under the viaduct, a tree line, a few
 * farm huts, distant low hills */
export const Fields: React.FC<{ x0?: number; x1?: number }> = ({ x0 = -260, x1 = 260 }) => {
  const crops = useMemo(() => {
    const t = canvasTex("via-crops", 1024, 1024, (g) => {
      g.fillStyle = "#6f8f3e"; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 64; i++) {
        g.fillStyle = i % 2 ? "#7fa047" : "#5e7d34";
        g.fillRect(0, i * 16, 1024, 9);
      }
      for (let i = 0; i < 3000; i++) {
        g.fillStyle = random(`cr${i}`) > 0.5 ? "rgba(140,170,80,0.5)" : "rgba(70,90,40,0.5)";
        g.fillRect(random(`cx${i}`) * 1024, random(`cy${i}`) * 1024, 3, 2);
      }
      // field edges
      g.fillStyle = "#9b8a5c";
      g.fillRect(0, 510, 1024, 6); g.fillRect(500, 0, 6, 1024);
    }, [10, 10]);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
  }, []);
  const road = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([40, 2]), color: "#cbb08a", roughness: 1 }), []);
  const hill = useFlat("#7d9468", 1);
  const hut = useFlat("#c9a37a", 0.9);
  const roof = useFlat("#8b4a33", 0.8);
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ map: leafMap(), color: "#8fa86a", roughness: 0.85 }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, 0, 0]} receiveShadow material={crops}><planeGeometry args={[x1 - x0 + 400, 900]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, 0.03, 0]} receiveShadow material={road}><planeGeometry args={[x1 - x0, 16]} /></mesh>
      {Array.from({ length: 30 }, (_, i) => (
        <Tree key={i} at={[x0 + random(`ft${i}`) * (x1 - x0), 0, (random(`fz${i}`) > 0.5 ? 1 : -1) * (40 + random(`fd${i}`) * 90)]} s={1.6 + random(`fs${i}`) * 1.4} seed={`vt${i}`} />
      ))}
      {/* the far tree line: low green mounds */}
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={`l${i}`} position={[x0 - 100 + i * ((x1 - x0 + 200) / 39), 4, -320 - random(`lz${i}`) * 40]} scale={[18, 7 + random(`lh${i}`) * 5, 10]} material={leaf}>
          <icosahedronGeometry args={[1, 2]} />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={`h${i}`} position={[x0 + i * ((x1 - x0) / 5), 0, -520]} scale={[120, 40 + random(`hh${i}`) * 30, 60]} material={hill}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      ))}
      {[[-60, 46], [30, 70], [110, -58], [-150, -66]].map(([x, z], i) => (
        <group key={`hut${i}`} position={[x!, 0, z!]}>
          <mesh position={[0, 1.4, 0]} castShadow receiveShadow material={hut}><BevelGeometry args={[6, 2.8, 4]} /></mesh>
          <mesh position={[0, 3.3, 0]} rotation-y={Math.PI / 4} castShadow material={roof}><coneGeometry args={[4.6, 1.8, 4]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** the casting yard: a concrete yard, a row of finished girders on stacking beds, site cabins and lights */
export const CastingYard: React.FC = () => {
  const yard = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([24, 24], "#b8b2a6"), roughness: 0.95 }), []);
  const soil = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([30, 30]), color: "#c8ab80", roughness: 1 }), []);
  const cabin = usePaint("#f1f1ec", "cabin");
  const blue = useFlat("#2f63a6", 0.6);
  const pole = useFlat("#777b80", 0.5, 0.6);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow material={soil}><planeGeometry args={[900, 900]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 10]} receiveShadow material={yard}><planeGeometry args={[220, 120]} /></mesh>
      {/* finished girders on their beds, further back */}
      {[-46, 46].map((x) => [ -28, -46].map((z) => (
        <group key={`${x}${z}`}>
          <BoxGirder at={[x, 0.6, z]} />
          <mesh position={[x, 0.3, z]} receiveShadow material={pole}><BevelGeometry args={[VIA.girderLen, 0.6, 3]} /></mesh>
        </group>
      )))}
      {[[-80, 50], [-66, 50], [80, 52]].map(([x, z], i) => (
        <group key={`c${i}`} position={[x!, 0, z!]}>
          <mesh position={[0, 1.4, 0]} castShadow receiveShadow material={cabin}><BevelGeometry args={[12, 2.8, 3]} /></mesh>
          <mesh position={[0, 2.9, 0]} castShadow material={blue}><BevelGeometry args={[12.3, 0.25, 3.3]} /></mesh>
        </group>
      ))}
      {[[-70, -10], [70, -10], [0, 46]].map(([x, z], i) => (
        <group key={`p${i}`} position={[x!, 0, z!]}>
          <mesh position={[0, 9, 0]} castShadow material={pole}><cylinderGeometry args={[0.25, 0.35, 18, 10]} /></mesh>
          <mesh position={[0, 18.2, 0]} castShadow material={pole}><BevelGeometry args={[3, 1, 1]} /></mesh>
        </group>
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <Tree key={i} at={[-150 + i * 33, 0, -90 - random(`yt${i}`) * 30]} s={1.8 + random(`ys${i}`)} seed={`yt${i}`} />
      ))}
    </group>
  );
};

/** a city road under the older bridge: asphalt with lane marks, pavements, blocks of flats, a few cars driving */
export const CityRoad: React.FC<{ f: number }> = ({ f }) => {
  const asphalt = useFlat("#4a4a4c", 0.9);
  const mark = useFlat("#f2f0e6", 0.6);
  const pave = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([20, 2], "#bfb8ab"), roughness: 0.95 }), []);
  const cols = ["#d9c7a8", "#c8d3d9", "#e3b9a0", "#d6d0bf", "#b9c9b0"];
  const win = useMemo(() => canvasTex("via-windows", 256, 512, (g) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 512);
    for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) {
      g.fillStyle = random(`w${r}${c}`) > 0.3 ? "#5a6b78" : "#8b9aa5";
      g.fillRect(18 + c * 60, 14 + r * 42, 38, 26);
    }
  }), []);
  const carCols = ["#c23b3b", "#f2f2f2", "#2f63a6", "#e0b32e"];
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]} receiveShadow material={asphalt}><planeGeometry args={[400, 22]} /></mesh>
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[-200 + i * 10, 0.03, 0]} material={mark}><planeGeometry args={[4, 0.25]} /></mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.15, s * 15]} receiveShadow material={pave}><BevelGeometry args={[400, 0.3, 8]} /></mesh>
      ))}
      {Array.from({ length: 16 }, (_, i) => {
        const s = i % 2 ? 1 : -1;
        const h = 14 + random(`bh${i}`) * 22;
        return (
          <mesh key={`b${i}`} position={[-120 + Math.floor(i / 2) * 32, h / 2, s * (34 + random(`bz${i}`) * 10)]} castShadow receiveShadow>
            <BevelGeometry args={[24, h, 16]} />
            <meshStandardMaterial color={cols[i % cols.length]} map={win} roughness={0.85} />
          </mesh>
        );
      })}
      {carCols.map((c, i) => {
        const dir = i % 2 ? 1 : -1;
        const x = ((f * 0.35 * dir + i * 47) % 160) - 80;
        return (
          <group key={c} position={[x, 0.75, dir * (2.5 + (i % 2) * 3)]}>
            <mesh castShadow><BevelGeometry args={[4.2, 1.1, 1.8]} /><meshStandardMaterial color={c} roughness={0.35} metalness={0.3} /></mesh>
            <mesh position={[-0.3, 0.8, 0]} castShadow><BevelGeometry args={[2.2, 0.7, 1.6]} /><meshStandardMaterial color="#334452" roughness={0.2} metalness={0.4} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** a site sign board on two posts (or bolted to steel with `posts` false): a small label over a big figure, both
 * from props; `k` 0..1 unrolls it; `yaw` turns it to the camera */
export const SiteBoard: React.FC<{ at: V3; label: string; text: string; k: number; yaw?: number; posts?: boolean; w?: number }> = ({
  at, label, text, k, yaw = 0, posts = true, w = 8,
}) => {
  const tex = useMemo(() => canvasTex(`via-board-${label}-${text}`, 1024, 640, (g) => {
    g.fillStyle = "#f4f1e6"; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = "#1f4e8c"; g.fillRect(0, 0, 1024, 190);
    g.strokeStyle = "#1f4e8c"; g.lineWidth = 16; g.strokeRect(8, 8, 1008, 624);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 96px Poppins, Arial, sans-serif"; g.fillText(label, 512, 98);
    g.font = "bold 280px Poppins, Arial, sans-serif";
    const tw = g.measureText(text).width;
    const fs = Math.min(280, Math.floor((280 * 920) / Math.max(1, tw)));
    g.fillStyle = "#1b1b1b"; g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(text, 512, 420);
  }), [label, text]);
  const post = useFlat("#7c8085", 0.5, 0.6);
  const h = w * 0.625;
  if (k <= 0.01) return null;
  return (
    <group position={at} rotation-y={yaw}>
      {posts && [-w * 0.42, w * 0.42].map((x) => (
        <mesh key={x} position={[x, -h / 2 - 1.2, -0.12]} castShadow material={post}><BevelGeometry args={[0.18, h + 2.4, 0.18]} /></mesh>
      ))}
      <group scale={[1, sm(k), 1]}>
        <mesh position={[0, 0, -0.06]} castShadow material={post}><BevelGeometry args={[w + 0.2, h + 0.2, 0.1]} /></mesh>
        <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>
      </group>
    </group>
  );
};
