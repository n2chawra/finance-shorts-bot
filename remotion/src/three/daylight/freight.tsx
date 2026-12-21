// Double-stack container freight (first made for v-20261222-71, why India's double-stack container trains don't
// hit the live wire): a low-deck container flat wagon on small wheels carrying two stacked boxes (the second can
// drop on, lift off or show as a ghost), an ordinary flat wagon with its higher deck for comparison, a red-and-
// white electric freight engine whose single-arm pantograph reaches whatever wire height it is given (a normal
// arm stops short; `reach` unfolds the long high-reach arm), a single-track catenary whose contact wire height is
// a prop (it can rise up its masts), a yellow height staff with a marker and a board whose figure comes in as a
// prop, and sparks where a roof meets a wire. Units: metres; x along the track (trains run toward +x), y up,
// z across. Pure functions of their props; no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { paintedIron } from "./materials";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** proportions (simplified from Indian Railways' low-deck container flats and 40 ft high-cube boxes) */
export const FR = {
  gauge: 1.676,
  railTop: 0.2,
  /** a low-deck container wagon's deck top above the ground, and an ordinary flat wagon's */
  lowDeck: 1.0,
  highDeck: 1.45,
  wheelR: 0.42,
  bigWheelR: 0.5,
  wagonLen: 13.6,
  gap: 1.1,
  box: { len: 12.2, h: 2.9, w: 2.44 },
  /** an ordinary line's contact wire, and the masts' side offset */
  normalWire: 5.5,
  mastZ: -3.4,
  engineLen: 20.6,
  engineRoof: 4.25,
};

// ---- materials -----------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material, ghost = 0): THREE.Material {
  const s = Math.round(clamp01(ghost) * 10) / 10;
  const k = `${key}|${s}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = make() as THREE.MeshStandardMaterial;
  if (s > 0) {
    m.transparent = true;
    m.opacity = 1 - 0.8 * s;
    m.depthWrite = s < 0.5;
  }
  matCache.set(k, m);
  return m;
}
const std = (color: string, rough = 0.5, metal = 0.1) => () => finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
function glowMat(base: string, color: string, k: number): THREE.Material {
  const s = Math.round(clamp01(k) * 8) / 8;
  return mat(`glow${base}${color}${s}`, () => new THREE.MeshStandardMaterial({ color: base, roughness: 0.4, metalness: 0.6, emissive: color, emissiveIntensity: s * 2.2 }));
}
const basic = (color: string, opacity = 1) =>
  mat(`basic${color}${opacity}`, () => {
    const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    if (opacity < 1) { m.transparent = true; m.opacity = opacity; m.depthWrite = false; }
    return m as unknown as THREE.MeshStandardMaterial;
  });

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

/** a corrugated container side: vertical ribs, a little rust and grime, in `paint` */
function boxTex(paint: string, seed: string): THREE.CanvasTexture {
  return canvasTex(`box-${paint}-${seed}`, 1024, 256, (g) => {
    g.fillStyle = paint; g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 64; i++) {
      const x = i * 16;
      g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(x, 0, 4, 256);
      g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(x + 7, 0, 3, 256);
    }
    for (let i = 0; i < 40; i++) {
      const x = random(`${seed}rx${i}`) * 1024, y = random(`${seed}ry${i}`) * 256;
      g.fillStyle = `rgba(110,60,30,${0.05 + random(`${seed}ra${i}`) * 0.12})`;
      g.fillRect(x, y, 6 + random(`${seed}rw${i}`) * 30, 2 + random(`${seed}rh${i}`) * 14);
    }
    g.fillStyle = "rgba(40,30,20,0.18)"; g.fillRect(0, 226, 1024, 30);
  });
}

export const BOX_PAINTS = ["#1f5fa8", "#b8382c", "#2f7a4a", "#d9862b", "#7a3d82", "#8a8d8f", "#156d78", "#a8442a"];

// ---- one container -------------------------------------------------------------------------------------

/** a 40 ft high-cube box whose bottom centre sits at `at`; `edge` lights its roof edge; `ghost` fades it */
export const Container: React.FC<{ at: V3; paint: string; seed: string; ghost?: number; edge?: number }> = ({ at, paint, seed, ghost = 0, edge = 0 }) => {
  const { len, h, w } = FR.box;
  const side = mat(`box-${paint}-${seed}`, () => new THREE.MeshStandardMaterial({ map: boxTex(paint, seed), roughness: 0.6, metalness: 0.35 }), ghost);
  const frame = mat("boxframe", std("#3a3c3e", 0.55, 0.6), ghost);
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]} material={side} castShadow receiveShadow><BevelGeometry args={[len, h, w]} /></mesh>
      {[-1, 1].map((e) => (
        <group key={e}>
          {/* corner posts and the door end */}
          {[-1, 1].map((s) => <mesh key={s} position={[e * (len / 2 - 0.08), h / 2, s * (w / 2 - 0.08)]} material={frame}><BevelGeometry args={[0.18, h, 0.18]} /></mesh>)}
        </group>
      ))}
      <mesh position={[0, h - 0.06, 0]} material={frame}><BevelGeometry args={[len + 0.02, 0.12, w + 0.02]} /></mesh>
      <mesh position={[0, 0.07, 0]} material={frame}><BevelGeometry args={[len + 0.02, 0.14, w + 0.02]} /></mesh>
      {edge > 0.03 && (
        <group>
          {[-1, 1].map((s) => <mesh key={`l${s}`} position={[0, h + 0.03, s * (w / 2)]} material={basic("#ffd54a", Math.min(1, edge) * 0.95)}><boxGeometry args={[len + 0.06, 0.07, 0.07]} /></mesh>)}
          {[-1, 1].map((s) => <mesh key={`e${s}`} position={[s * (len / 2), h + 0.03, 0]} material={basic("#ffd54a", Math.min(1, edge) * 0.95)}><boxGeometry args={[0.07, 0.07, w + 0.06]} /></mesh>)}
        </group>
      )}
    </group>
  );
};

// ---- running gear --------------------------------------------------------------------------------------

const Wheel: React.FC<{ x: number; z: number; rot: number; r: number; ghost?: number }> = ({ x, z, rot, r, ghost = 0 }) => {
  const out = z > 0 ? 1 : -1;
  return (
    <group position={[x, FR.railTop + r, z]} rotation-z={rot}>
      <mesh rotation-x={Math.PI / 2} material={mat("fwheel", std("#4d5054", 0.45, 0.8), ghost)} castShadow><cylinderGeometry args={[r, r, 0.14, 28]} /></mesh>
      <mesh position={[r * 0.55, 0, out * 0.075]} material={mat("fwmark", std("#d9d4c6", 0.6), ghost)}><BevelGeometry args={[r * 0.55, 0.05, 0.01]} /></mesh>
    </group>
  );
};

const Bogie2: React.FC<{ x: number; z: number; roll: number; r: number; ghost?: number }> = ({ x, z, roll, r, ghost = 0 }) => (
  <group>
    <mesh position={[x, FR.railTop + r, z]} material={mat("fbogie", std("#2c2e31", 0.6, 0.4), ghost)} castShadow><BevelGeometry args={[2.6, 0.32, 2.2]} /></mesh>
    {[-0.9, 0.9].map((dx) => [-1, 1].map((s) => <Wheel key={`${dx}${s}`} x={x + dx} z={z + (s * FR.gauge) / 2} rot={-roll / r} r={r} ghost={ghost} />))}
  </group>
);

/**
 * A container flat wagon centred at x on the track at z. `deck` "low" is the double-stack wagon (deck at
 * FR.lowDeck on small wheels), "high" an ordinary flat (FR.highDeck on bigger wheels). `boxes` 0..2 how many
 * containers ride on it; `drop` 0..1 brings the second box down from above (1 = seated); `lift` raises both
 * as ghosts to show the bare deck; `deckGlow` lights the deck's edge.
 */
export const ContainerWagon: React.FC<{
  x: number; z?: number; roll?: number; deck?: "low" | "high"; boxes?: number; drop?: number; lift?: number; seed?: string;
  deckGlow?: number; topEdge?: number; ghost?: number;
}> = ({ x, z = 0, roll = 0, deck = "low", boxes = 2, drop = 1, lift = 0, seed = "w", deckGlow = 0, topEdge = 0, ghost = 0 }) => {
  const dy = deck === "low" ? FR.lowDeck : FR.highDeck;
  const r = deck === "low" ? FR.wheelR : FR.bigWheelR;
  const L = FR.wagonLen;
  const blue = mat(`wagbody${deck}`, () => new THREE.MeshStandardMaterial({ map: paintedIron(deck === "low" ? "#3a4a5c" : "#6b3a2a", `wag${deck}`), roughness: 0.6, metalness: 0.3 }), ghost);
  const p1 = BOX_PAINTS[Math.floor(random(`${seed}p1`) * BOX_PAINTS.length)]!;
  const p2 = BOX_PAINTS[Math.floor(random(`${seed}p2`) * BOX_PAINTS.length)]!;
  const liftY = lift * 4.5;
  const second = dy + FR.box.h + (1 - clamp01(drop)) * 6 + liftY;
  return (
    <group>
      {/* deck: side sills and a thin floor */}
      {[-1, 1].map((s) => <mesh key={s} position={[x, dy - 0.2, z + s * 1.25]} material={blue} castShadow><BevelGeometry args={[L - 0.4, 0.36, 0.18]} /></mesh>)}
      <mesh position={[x, dy - 0.05, z]} material={blue} receiveShadow castShadow><BevelGeometry args={[L - 0.6, 0.1, 2.5]} /></mesh>
      {deckGlow > 0.03 && [-1, 1].map((s) => (
        <mesh key={`g${s}`} position={[x, dy + 0.02, z + s * 1.36]} material={basic("#ffd54a", Math.min(1, deckGlow))}><boxGeometry args={[L - 0.4, 0.06, 0.06]} /></mesh>
      ))}
      {/* end platforms and couplers */}
      {[-1, 1].map((e) => (
        <group key={e}>
          <mesh position={[x + e * (L / 2 - 0.4), dy - 0.05, z]} material={mat("wagend", std("#2b2d30", 0.6, 0.4), ghost)} castShadow><BevelGeometry args={[0.8, 0.5, 2.6]} /></mesh>
          <mesh position={[x + e * (L / 2 + FR.gap / 4), dy - 0.2, z]} material={mat("fcoup", std("#3a3a3a", 0.5, 0.7), ghost)}><BevelGeometry args={[FR.gap / 2 + 0.1, 0.2, 0.3]} /></mesh>
        </group>
      ))}
      <Bogie2 x={x - L / 2 + 2.0} z={z} roll={roll} r={r} ghost={ghost} />
      <Bogie2 x={x + L / 2 - 2.0} z={z} roll={roll} r={r} ghost={ghost} />
      {boxes >= 1 && <Container at={[x, dy + liftY, z]} paint={p1} seed={`${seed}a`} ghost={Math.max(ghost, lift * 0.85)} />}
      {boxes >= 2 && drop > 0.001 && <Container at={[x, second, z]} paint={p2} seed={`${seed}b`} ghost={Math.max(ghost, lift * 0.85)} edge={topEdge} />}
    </group>
  );
};

/** the top of a loaded low-deck wagon's stack */
export const STACK_TOP = FR.lowDeck + 2 * FR.box.h;

// ---- the engine and its pantograph --------------------------------------------------------------------

/**
 * A single-arm pantograph on a roof at (x, roofY, z). `top` is where its head is now (metres above the ground):
 * the lower arm and the upper arm keep their lengths, so a high head straightens the knee; `long` draws the
 * high-reach arm (longer arms, a yellow band); `spark` flashes at the head; `glow` lights the arms blue.
 */
export const ReachPantograph: React.FC<{ x: number; roofY: number; z: number; top: number; long?: boolean; spark?: number; glow?: number }> = ({
  x, roofY, z, top, long = false, spark = 0, glow = 0,
}) => {
  const base: [number, number] = [x + 0.5, roofY + 0.25];
  const tip: [number, number] = [x + 0.1, top - 0.08];
  const la = long ? 2.3 : 1.35, lb = long ? 2.2 : 1.3;
  // two-bone knee pointing back (-x)
  const dx = tip[0] - base[0], dy = tip[1] - base[1];
  const d = Math.min(la + lb - 0.01, Math.hypot(dx, dy));
  const a = Math.atan2(dy, dx);
  const cosA = clamp01((la * la + d * d - lb * lb) / (2 * la * d));
  const ang = a + Math.acos(cosA);
  const knee: [number, number] = [base[0] + Math.cos(ang) * la, base[1] + Math.sin(ang) * la];
  const reachTip: [number, number] = [knee[0] + ((tip[0] - knee[0]) / Math.hypot(tip[0] - knee[0], tip[1] - knee[1])) * lb, knee[1] + ((tip[1] - knee[1]) / Math.hypot(tip[0] - knee[0], tip[1] - knee[1])) * lb];
  const armMat = glow > 0.05 ? glowMat("#a3a8ad", "#38a3ff", glow * 0.7) : mat("rpanto", std("#a3a8ad", 0.4, 0.8));
  const arm = (p: [number, number], q: [number, number], r: number, key: string) => {
    const ex = q[0] - p[0], ey = q[1] - p[1];
    return (
      <mesh key={key} position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z]} rotation-z={Math.atan2(ey, ex) - Math.PI / 2} material={armMat} castShadow>
        <cylinderGeometry args={[r, r, Math.hypot(ex, ey), 8]} />
      </mesh>
    );
  };
  return (
    <group>
      <mesh position={[x + 0.1, roofY + 0.12, z]} material={mat("rpbase", std("#2b2d30", 0.5, 0.4))}><BevelGeometry args={[1.8, 0.16, 1.3]} /></mesh>
      {[-0.45, 0.45].map((s) => <mesh key={s} position={[x + 0.1, roofY + 0.32, z + s]} material={mat("rpins", std("#8a4b2c", 0.5, 0.1))}><cylinderGeometry args={[0.07, 0.09, 0.3, 10]} /></mesh>)}
      {arm(base, knee, 0.055, "a")}
      {arm(knee, reachTip, 0.045, "b")}
      {long && <mesh position={[(base[0] + knee[0]) / 2, (base[1] + knee[1]) / 2, z]} material={basic("#ffcf3a")}><sphereGeometry args={[0.09, 10, 8]} /></mesh>}
      <mesh position={[reachTip[0], reachTip[1] + 0.04, z]} material={mat("rphead", std("#3e4247", 0.4, 0.7))} castShadow><BevelGeometry args={[0.26, 0.08, 1.95]} /></mesh>
      {spark > 0.05 && (
        <mesh position={[reachTip[0], reachTip[1] + 0.1, z + 0.12]} scale={0.12 + spark * 0.25} material={basic("#cfe8ff")}><sphereGeometry args={[1, 12, 10]} /></mesh>
      )}
    </group>
  );
};

/** where a pantograph's head is when it rises `up` (0 folded .. 1 on the wire), capped by how far its arms reach */
export function pantoTop(wire: number, up: number, long: boolean): number {
  const fold = FR.engineRoof + 0.45;
  const max = FR.engineRoof + 0.25 + (long ? 4.45 : 2.6);
  return fold + (Math.min(wire, max) - fold) * clamp01(up);
}

/**
 * A red-and-white electric freight engine (two cabs, six axles) with its front at `head` on the track at z.
 * The pantograph near the rear cab rises to `pantoTop(wire, up, long)`; `power` lights the headlamps and the
 * arm; `spark` flashes at the head.
 */
export const FreightEngine: React.FC<{ head: number; z?: number; roll?: number; wire?: number; up?: number; long?: boolean; power?: number; spark?: number }> = ({
  head, z = 0, roll = 0, wire = FR.normalWire, up = 1, long = false, power = 0, spark = 0,
}) => {
  const L = FR.engineLen, cx = head - L / 2;
  const red = mat("feng", () => new THREE.MeshStandardMaterial({ map: paintedIron("#b3261e", "feng"), roughness: 0.45, metalness: 0.2 }));
  const cream = mat("fengcream", std("#f0ead8", 0.5));
  const glass = mat("fengglass", std("#18222c", 0.1, 0.7));
  const lo = 1.35, hi = FR.engineRoof;
  const lamp = power > 0.05 ? basic("#fff6d6") : mat("lampoff", std("#5b5a52", 0.4, 0.3));
  return (
    <group>
      <RoundedBox args={[L - 1.2, hi - lo, 3.1]} radius={0.14} position={[cx, (lo + hi) / 2, z]} material={red} castShadow receiveShadow />
      {[-1, 1].map((s) => <mesh key={s} position={[cx, 2.1, z + s * 1.56]} material={cream}><BevelGeometry args={[L - 1.4, 0.5, 0.02]} /></mesh>)}
      {[-1, 1].map((e) => (
        <group key={e}>
          <mesh position={[cx + e * (L / 2 - 0.45), 3.55, z]} rotation-z={-e * 0.25} material={glass}><BevelGeometry args={[0.1, 0.8, 2.5]} /></mesh>
          <mesh position={[cx + e * (L / 2 - 0.55), 2.35, z]} material={red} castShadow><BevelGeometry args={[1.0, 2.0, 3.0]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[cx + e * (L / 2 - 0.02), 2.3, z + s * 0.9]} rotation-z={Math.PI / 2} material={lamp}><cylinderGeometry args={[0.11, 0.11, 0.05, 14]} /></mesh>)}
        </group>
      ))}
      <mesh position={[cx, lo - 0.15, z]} material={mat("fengframe", std("#2b2d30", 0.6, 0.4))} castShadow><BevelGeometry args={[L - 0.4, 0.3, 3.0]} /></mesh>
      {[-1, 1].map((e) => [-1.9, 0, 1.9].map((dx) => [-1, 1].map((s) => (
        <Wheel key={`${e}${dx}${s}`} x={cx + e * 6.4 + dx} z={z + (s * FR.gauge) / 2} rot={-roll / 0.55} r={0.55} />
      ))))}
      {[-1, 1].map((e) => <mesh key={`b${e}`} position={[cx + e * 6.4, 0.95, z]} material={mat("fengbogie", std("#2e3033", 0.6, 0.4))} castShadow><BevelGeometry args={[5.4, 0.35, 2.4]} /></mesh>)}
      <ReachPantograph x={cx - 5} roofY={hi} z={z} top={pantoTop(wire, up, long)} long={long} spark={spark} glow={power} />
      <ReachPantograph x={cx + 5} roofY={hi} z={z} top={pantoTop(wire, 0, long)} long={long} />
    </group>
  );
};

/** the x of wagon i's centre behind an engine whose front is at `head` */
export const wagonX = (head: number, i: number) => head - FR.engineLen - FR.gap - FR.wagonLen / 2 - i * (FR.wagonLen + FR.gap);

/** an engine and `n` loaded double-stack wagons; `drop(i)` seats wagon i's second box (default all seated) */
export const ContainerTrain: React.FC<{
  head: number; z?: number; n?: number; roll?: number; wire?: number; up?: number; long?: boolean; power?: number; spark?: number;
  drop?: (i: number) => number; topEdge?: (i: number) => number; deckGlow?: (i: number) => number; from?: number;
}> = ({ head, z = 0, n = 8, roll = 0, wire, up = 1, long = false, power = 0, spark = 0, drop, topEdge, deckGlow, from = 0 }) => (
  <group>
    <FreightEngine head={head} z={z} roll={roll} wire={wire} up={up} long={long} power={power} spark={spark} />
    {Array.from({ length: n }, (_, j) => j + from).map((i) => (
      <ContainerWagon key={i} x={wagonX(head, i)} z={z} roll={roll} seed={`cw${i}`} drop={drop ? drop(i) : 1} topEdge={topEdge ? topEdge(i) : 0} deckGlow={deckGlow ? deckGlow(i) : 0} />
    ))}
  </group>
);

// ---- the line ------------------------------------------------------------------------------------------

/**
 * A single electrified track's catenary from x0 to x1: masts every `every` metres on the -z side (tall enough
 * for `mastH`), cantilevers, a messenger wire and the contact wire at height `wire` over z; `glint` runs a blue
 * highlight along the contact wire around `glintX`.
 */
export const LineCatenary: React.FC<{ x0?: number; x1?: number; every?: number; z?: number; wire: number; mastH?: number; glint?: number; glintX?: number; bow?: { x: number; k: number }; thick?: number; noWire?: boolean }> = ({
  x0 = -300, x1 = 600, every = 50, z = 0, wire, mastH = 9.5, glint = 0, glintX = 0, bow, thick = 0.03, noWire = false,
}) => {
  const masts = Math.floor((x1 - x0) / every) + 1;
  const pole = mat("lmast", std("#7f8489", 0.6, 0.7));
  const wmat = mat("lwire", std("#4a3b2a", 0.45, 0.8));
  const len = x1 - x0, mid = (x0 + x1) / 2;
  const mz = z + FR.mastZ;
  return (
    <group>
      {Array.from({ length: masts }, (_, i) => {
        const x = x0 + i * every;
        return (
          <group key={i}>
            <mesh position={[x, mastH / 2, mz]} material={pole} castShadow><BevelGeometry args={[0.32, mastH, 0.32]} /></mesh>
            <mesh position={[x, mastH - 0.3, (mz + z) / 2]} material={pole} castShadow><BevelGeometry args={[0.1, 0.1, Math.abs(z - mz) + 0.5]} /></mesh>
            <mesh position={[x, wire + 0.06, z]} material={pole}><BevelGeometry args={[0.06, Math.max(0.1, mastH - wire - 0.3), 0.06]} /></mesh>
            <mesh position={[x, wire + 0.25, (mz + z) / 2]} material={pole}><BevelGeometry args={[0.07, 0.07, Math.abs(z - mz)]} /></mesh>
          </group>
        );
      })}
      {noWire ? null : bow && bow.k > 0.01 ? (
        <>
          <mesh position={[(x0 + bow.x - 3) / 2, wire, z]} material={wmat}><BevelGeometry args={[bow.x - 3 - x0, thick, thick]} /></mesh>
          <mesh position={[(bow.x + 3 + x1) / 2, wire, z]} material={wmat}><BevelGeometry args={[x1 - bow.x - 3, thick, thick]} /></mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[bow.x + s * 1.5, wire + bow.k * 0.25, z]} rotation-z={-s * Math.atan2(bow.k * 0.5, 3)} material={wmat}><BevelGeometry args={[3.05, thick, thick]} /></mesh>
          ))}
        </>
      ) : (
        <mesh position={[mid, wire, z]} material={wmat}><BevelGeometry args={[len, thick, thick]} /></mesh>
      )}
      <mesh position={[mid, mastH - 0.55, z]} material={wmat}><BevelGeometry args={[len, 0.025, 0.025]} /></mesh>
      {glint > 0.03 && !noWire && (
        <mesh position={[glintX, wire, z]} material={basic("#9fd4ff", Math.min(1, glint) * 0.9)}><boxGeometry args={[6, Math.max(0.07, thick * 2.2), Math.max(0.07, thick * 2.2)]} /></mesh>
      )}
    </group>
  );
};

/** sparks bursting from `at`: `age` frames since they started, `k` 0..1 how strong */
export const ArcSparks: React.FC<{ at: V3; age: number; k?: number; n?: number; scale?: number }> = ({ at, age, k = 1, n = 18, scale = 1 }) => {
  const dots = useMemo(() => Array.from({ length: n }, (_, i) => ({
    vx: (random(`as${i}x`) - 0.5) * 0.22, vy: 0.04 + random(`as${i}y`) * 0.16, vz: (random(`as${i}z`) - 0.5) * 0.22, s: 0.04 + random(`as${i}s`) * 0.05,
  })), [n]);
  if (age < 0 || age > 40 || k < 0.02) return null;
  const fade = clamp01(1 - age / 40) * k;
  return (
    <group position={at} scale={scale}>
      <mesh scale={0.15 + 0.5 * fade} material={basic("#e8f4ff", fade)}><sphereGeometry args={[1, 14, 10]} /></mesh>
      {dots.map((d, i) => (
        <mesh key={i} position={[d.vx * age, d.vy * age - 0.004 * age * age, d.vz * age]} material={basic(i % 3 ? "#bfe3ff" : "#ffe7a0", fade)}>
          <sphereGeometry args={[d.s, 8, 6]} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * A yellow height staff standing at (x, 0, z): a striped pole up to `poleH`, a marker arm at height `h` (it slides
 * when `h` changes) and a board on the marker showing `text` under `label` (both props). `k` 0..1 draws it up.
 */
export const HeightStaff: React.FC<{ x: number; z: number; h: number; label: string; text: string; k?: number; poleH?: number; yaw?: number; boardSide?: number; color?: string; board?: number }> = ({
  x, z, h, label, text, k = 1, poleH = 8.2, yaw = 0, boardSide = 1, color = "#ffcf3a", board = 1,
}) => {
  const ph = poleH * clamp01(k);
  const tex = useMemo(() => canvasTex(`hstaff-${label}-${text}-${color}`, 1024, 512, (g) => {
    g.fillStyle = "#14181d"; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = color; g.fillRect(0, 0, 1024, 150);
    g.fillStyle = "#14181d"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 96px Poppins, Arial, sans-serif"; g.fillText(label, 512, 78);
    g.fillStyle = "#ffffff";
    g.font = "bold 280px Poppins, Arial, sans-serif";
    const tw = g.measureText(text).width;
    const fs = Math.min(280, Math.floor((280 * 940) / Math.max(1, tw)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(text, 512, 340);
  }), [label, text, color]);
  const bw = 3.0, bh = 1.5;
  const stripe = mat("hstripe", std(color, 0.5));
  const dark = mat("hdark", std("#1d1f22", 0.5));
  const bands = Math.max(1, Math.floor(ph / 0.5));
  return (
    <group position={[x, 0, z]} rotation-y={yaw}>
      {Array.from({ length: bands }, (_, i) => (
        <mesh key={i} position={[0, i * 0.5 + 0.25, 0]} material={i % 2 ? dark : stripe} castShadow><BevelGeometry args={[0.16, 0.5, 0.16]} /></mesh>
      ))}
      {k > 0.95 && (
        <group position={[0, Math.min(h, ph), 0]}>
          <mesh position={[0, 0, 0]} material={mat("hmark", std("#e8e2d0", 0.5))} castShadow><BevelGeometry args={[0.9, 0.08, 0.5]} /></mesh>
          <group position={[boardSide * (bw / 2 + 0.25), 0.1, 0]} scale={[1, Math.max(0.01, clamp01(board)), 1]}>
            <mesh position={[0, 0, -0.06]} material={mat("hboard", std("#2a2d31", 0.5, 0.5))} castShadow><BevelGeometry args={[bw + 0.18, bh + 0.18, 0.1]} /></mesh>
            <mesh><planeGeometry args={[bw, bh]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
          </group>
        </group>
      )}
    </group>
  );
};

/** a translucent yellow bar between two heights at (x, z): the gap two things leave */
export const GapBar: React.FC<{ x: number; z: number; y0: number; y1: number; k?: number; w?: number }> = ({ x, z, y0, y1, k = 1, w = 0.5 }) => {
  if (k < 0.02 || Math.abs(y1 - y0) < 0.02) return null;
  const h = (y1 - y0) * clamp01(k);
  return (
    <group>
      <mesh position={[x, y0 + h / 2, z]} material={basic("#ffd54a", 0.55)}><boxGeometry args={[w, Math.abs(h), w]} /></mesh>
      {[y0, y0 + h].map((y, i) => <mesh key={i} position={[x, y, z]} material={basic("#ffd54a")}><boxGeometry args={[w * 2.2, 0.06, w * 1.6]} /></mesh>)}
    </group>
  );
};

/** a yellow question mark standing at `at` (a painted cut-out facing +z), `k` 0..1 how present, `bob` frames of idle */
export const QuestionMark: React.FC<{ at: V3; k: number; s?: number; t?: number }> = ({ at, k, s = 0.8, t = 0 }) => {
  const tex = useMemo(() => canvasTex("qmark", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = "#ffcf3a"; g.strokeStyle = "#1b1d20"; g.lineWidth = 14;
    g.font = "bold 220px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.strokeText("?", 128, 136); g.fillText("?", 128, 136);
  }), []);
  if (k < 0.02) return null;
  const sc = s * (0.4 + 0.6 * clamp01(k));
  return (
    <mesh position={[at[0], at[1] + Math.sin(t * 0.12) * 0.05, at[2]]} scale={[sc, sc, sc]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} transparent opacity={clamp01(k)} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

/**
 * A contact wire through `pts` (x, y pairs along the track at z): for a wire that ramps, kinks or is pushed. `hot`
 * 0..1 glows the run within `hotR` metres of `hotX` orange (a wire being dragged or arcing); `thick` its gauge.
 */
export const WirePath: React.FC<{ pts: [number, number][]; z?: number; thick?: number; hot?: number; hotX?: number; hotR?: number }> = ({
  pts, z = 0, thick = 0.05, hot = 0, hotX = 0, hotR = 3,
}) => {
  const wmat = mat("lwire", std("#4a3b2a", 0.45, 0.8));
  return (
    <group>
      {pts.slice(1).map((q, i) => {
        const p = pts[i]!;
        const dx = q[0] - p[0], dy = q[1] - p[1];
        const L = Math.hypot(dx, dy);
        if (L < 0.01) return null;
        const mid = (p[0] + q[0]) / 2;
        const d = (p[0] - hotX) * (q[0] - hotX) <= 0 ? 0 : Math.min(Math.abs(p[0] - hotX), Math.abs(q[0] - hotX));
        const near = hot > 0.03 ? clamp01(1 - d / Math.max(0.1, hotR)) : 0;
        const m = near > 0.05 ? glowMat("#4a3b2a", "#ff7a1a", hot * near) : wmat;
        return (
          <mesh key={i} position={[mid, (p[1] + q[1]) / 2, z]} rotation-z={Math.atan2(dy, dx)} material={m}>
            <boxGeometry args={[L + thick * 0.5, thick, thick]} />
          </mesh>
        );
      })}
    </group>
  );
};

export default {};
