// An aircraft carrier's landing deck and its arresting gear (first made for v-20261222-72, how INS Vikrant stops a
// landing jet with no brakes): a grey carrier on a blue sea (hull, flight deck with its landing-lane markings, a
// ski-jump bow, the island on the starboard side with a mast and a board whose figure is a prop), steel arresting
// cables stretched across the landing lane on bow springs (one can be caught and drawn into a V by a hook point),
// the deck cut see-through so a cable's end shows running over sheaves down to the arresting engine below (a long
// cylinder whose ram pushes into oil, the oil squeezing out through a small control valve), and for the jet a
// tail hook and landing gear to go inside `Fighter` (ejection.tsx). Units: metres; x along the ship (bow toward +x),
// y up (the deck at CV.deck), z across (port +z). Pure functions of their props; no figure is typed here.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export const CV = {
  /** deck height above the sea, stern and bow x, half-width of the deck */
  deck: 18,
  stern: -131,
  bow: 131,
  half: 30,
  /** the landing lane's centre line (z) and half-width */
  laneZ: 5,
  laneHalf: 13,
  /** the three cables' x positions and the deck sheaves' z (both edges of the lane) */
  wires: [-104, -94, -84],
  /** where the ski-jump starts and how high it rises */
  jumpFrom: 96,
  jumpRise: 6,
  /** the island (starboard, -z) */
  island: { x0: -10, x1: 32, z: -22, h: 24 },
  /** the arresting engine under the deck */
  engineY: 18 - 5.5,
};

// ---- materials --------------------------------------------------------------------------------------------

const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material, ghost = 0): THREE.Material {
  const s = Math.round(clamp01(ghost) * 10) / 10;
  const k = `${key}|${s}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = make() as THREE.MeshStandardMaterial;
  if (s > 0) { m.transparent = true; m.opacity = 1 - 0.85 * s; m.depthWrite = s < 0.5; }
  matCache.set(k, m);
  return m;
}
const std = (color: string, rough = 0.5, metal = 0.1) => () => finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
const basic = (color: string, opacity = 1) =>
  mat(`cvbasic${color}${opacity}`, () => {
    const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    if (opacity < 1) { m.transparent = true; m.opacity = opacity; m.depthWrite = false; }
    return m as unknown as THREE.MeshStandardMaterial;
  });
function glow(base: string, color: string, k: number): THREE.Material {
  const s = Math.round(clamp01(k) * 8) / 8;
  return mat(`cvglow${base}${color}${s}`, () => new THREE.MeshStandardMaterial({ color: base, roughness: 0.4, metalness: 0.5, emissive: color, emissiveIntensity: s * 2 }));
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
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  texCache.set(key, t);
  return t;
}

/** the flight deck seen from above: non-skid grey, the landing lane's edge lines, the dashed centre line, the
 * touchdown box, tyre marks, a yellow line to the bow; drawn on a canvas that maps the whole deck */
function deckTex(): THREE.CanvasTexture {
  const W = 2048, H = 512; // x across W (stern 0 .. bow W), z across H (+z at the top)
  return canvasTex("cv-deck", W, H, (g) => {
    g.fillStyle = "#5d6166"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = `rgba(${random(`dk${i}`) > 0.5 ? "255,255,255" : "0,0,0"},${0.03 + random(`da${i}`) * 0.05})`;
      g.fillRect(random(`dx${i}`) * W, random(`dy${i}`) * H, 2 + random(`dw${i}`) * 8, 1 + random(`dh${i}`) * 3);
    }
    // fine non-skid grit and scuffs, strong enough to read at any distance
    for (let i = 0; i < 26000; i++) {
      const v = random(`gr${i}`);
      g.fillStyle = v > 0.5 ? `rgba(200,204,208,${0.18 + random(`ga${i}`) * 0.2})` : `rgba(18,20,24,${0.2 + random(`gb${i}`) * 0.25})`;
      g.fillRect(random(`gx${i}`) * W, random(`gy${i}`) * H, 1 + random(`gw${i}`) * 4, 1 + random(`gh${i}`) * 3);
    }
    for (let i = 0; i < 400; i++) {
      g.strokeStyle = `rgba(25,25,28,${0.25 + random(`sk${i}`) * 0.3})`; g.lineWidth = 1 + random(`sl${i}`) * 2;
      const x = random(`sx${i}`) * W, y = random(`sy${i}`) * H;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + random(`sd${i}`) * 40, y + (random(`se${i}`) - 0.5) * 6); g.stroke();
    }
    // deck plate seams and darker patches
    g.strokeStyle = "rgba(30,32,35,0.35)"; g.lineWidth = 2;
    for (let i = 0; i < 64; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, H); g.stroke(); }
    for (let j = 0; j < 16; j++) { g.beginPath(); g.moveTo(0, j * 32); g.lineTo(W, j * 32); g.stroke(); }
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(${random(`pk${i}`) > 0.5 ? "40,42,46" : "120,124,128"},${0.12 + random(`pa${i}`) * 0.12})`;
      g.fillRect(random(`px${i}`) * W, random(`py${i}`) * H, 30 + random(`pw${i}`) * 90, 20 + random(`ph${i}`) * 50);
    }
    const X = (x: number) => ((x - CV.stern) / (CV.bow - CV.stern)) * W;
    const Z = (z: number) => H / 2 - (z / (CV.half * 2)) * H;
    // tyre marks in the touchdown zone
    for (let i = 0; i < 60; i++) {
      const x0 = X(-112 + random(`tm${i}`) * 40), z0 = Z(CV.laneZ + (random(`tz${i}`) - 0.5) * 8);
      g.fillStyle = `rgba(20,20,22,${0.1 + random(`to${i}`) * 0.2})`; g.fillRect(x0, z0, 30 + random(`tl${i}`) * 80, 3);
    }
    g.strokeStyle = "#f2f2ee"; g.lineWidth = 5;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(CV.stern + 2), Z(CV.laneZ + s * CV.laneHalf)); g.lineTo(X(40), Z(CV.laneZ + s * CV.laneHalf)); g.stroke(); }
    g.setLineDash([30, 22]); g.beginPath(); g.moveTo(X(CV.stern + 4), Z(CV.laneZ)); g.lineTo(X(40), Z(CV.laneZ)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#f2c230"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(X(-60), Z(-8)); g.lineTo(X(CV.bow - 4), Z(-8)); g.stroke();
    g.fillStyle = "rgba(242,242,238,0.9)";
    for (let i = 0; i < 6; i++) g.fillRect(X(-120) + i * 22, Z(CV.laneZ + CV.laneHalf - 1), 12, Z(CV.laneZ - CV.laneHalf + 1) - Z(CV.laneZ + CV.laneHalf - 1));
  });
}

function seaTex(): THREE.CanvasTexture {
  return canvasTex("cv-sea", 512, 512, (g) => {
    g.fillStyle = "#1d5677"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const x = random(`sx${i}`) * 512, y = random(`sy${i}`) * 512;
      g.fillStyle = random(`sc${i}`) > 0.6 ? "rgba(220,240,250,0.16)" : "rgba(8,30,48,0.22)";
      g.fillRect(x, y, 6 + random(`sw${i}`) * 22, 1 + random(`sh${i}`) * 2);
    }
  }, [60, 60]);
}

// ---- the sea and the ship ---------------------------------------------------------------------------------

/** an open sea round the ship, its wave pattern drifting with `t`, a white wake behind the stern */
export const Sea: React.FC<{ t: number; speed?: number }> = ({ t, speed = 0.06 }) => {
  const tex = seaTex();
  tex.offset.set((t * speed * 0.002) % 1, (t * 0.0004) % 1);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[3000, 3000]} />
        <meshStandardMaterial map={tex} roughness={0.22} metalness={0.15} color="#9fc4d6" />
      </mesh>
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[CV.stern - 20 - i * 26, 0.05, (random(`wk${i}`) - 0.5) * 4]} material={basic("#e6f2f6", 0.5 - i * 0.03)}>
          <planeGeometry args={[30, 14 + i * 2.4]} />
        </mesh>
      ))}
    </group>
  );
};

/** the deck outline (plan view, x along, z across): a square stern, straight sides, a pointed bow */
function deckShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(CV.stern, -CV.half * 0.82);
  s.lineTo(CV.stern, CV.half * 0.9);
  s.lineTo(CV.bow - 50, CV.half);
  s.lineTo(CV.bow - 6, CV.half * 0.42);
  s.lineTo(CV.bow, 0);
  s.lineTo(CV.bow - 6, -CV.half * 0.42);
  s.lineTo(CV.bow - 50, -CV.half * 0.86);
  s.closePath();
  return s;
}

/** the deck surface height at x (flat, then the ski-jump's curve at the bow) */
export function deckY(x: number): number {
  if (x <= CV.jumpFrom) return CV.deck;
  const u = clamp01((x - CV.jumpFrom) / (CV.bow - CV.jumpFrom));
  return CV.deck + CV.jumpRise * u * u;
}

/**
 * The carrier: hull, flight deck (its markings), ski-jump and the island with its mast. `see` 0..1 turns the deck
 * plate over the landing area see-through so what is under it shows; `boardLabel`/`boardText` print on the board
 * on the island's side (`boardK` lights it).
 */
export const Carrier: React.FC<{ see?: number; boardLabel?: string; boardText?: string; boardK?: number }> = ({ see = 0, boardLabel = "", boardText = "", boardK = 0 }) => {
  const hullGeo = useMemo(() => new THREE.ExtrudeGeometry(deckShape(), { depth: CV.deck - 1, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, CV.deck - 0.5, 0), []);
  const deckGeo = useMemo(() => {
    const g = new THREE.ShapeGeometry(deckShape(), 8).rotateX(-Math.PI / 2);
    const pos = g.attributes.position!;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      uv[i * 2] = (x - CV.stern) / (CV.bow - CV.stern);
      uv[i * 2 + 1] = 0.5 + z / (CV.half * 2);
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return g;
  }, []);
  const hull = mat("cvhull", std("#7a8188", 0.6, 0.3));
  const hullSee = mat("cvhull", std("#7a8188", 0.6, 0.3), see * 0.8);
  const red = mat("cvred", std("#7a2a22", 0.7, 0.1));
  const deck = mat("cvdeck", () => new THREE.MeshStandardMaterial({ map: deckTex(), roughness: 0.85, metalness: 0.1 }), see);
  const { x0, x1, z, h } = CV.island;
  const board = useMemo(() => canvasTex(`cv-board-${boardLabel}-${boardText}`, 1024, 560, (g) => {
    g.fillStyle = "#0f1419"; g.fillRect(0, 0, 1024, 560);
    g.fillStyle = "#f2c230"; g.fillRect(0, 0, 1024, 160);
    g.fillStyle = "#0f1419"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 90px Poppins, Arial, sans-serif"; g.fillText(boardLabel, 512, 84);
    g.fillStyle = "#ffffff";
    g.font = "bold 290px Poppins, Arial, sans-serif";
    const tw = g.measureText(boardText).width;
    g.font = `bold ${Math.min(290, Math.floor((290 * 920) / Math.max(1, tw)))}px Poppins, Arial, sans-serif`;
    g.fillText(boardText, 512, 370);
  }), [boardLabel, boardText]);
  return (
    <group>
      <mesh geometry={hullGeo} material={hullSee} castShadow={see < 0.5} receiveShadow />
      {/* the boot-topping red at the waterline */}
      <mesh position={[0, 1.2, 0]} material={red}><BevelGeometry args={[CV.bow - CV.stern - 30, 2.4, CV.half * 1.55]} /></mesh>
      <mesh geometry={deckGeo} position={[0, CV.deck + 0.02, 0]} material={deck} receiveShadow />
      {/* the ski-jump: a ramp in steps along the bow */}
      {Array.from({ length: 12 }, (_, i) => {
        const xa = CV.jumpFrom + (i / 12) * (CV.bow - 8 - CV.jumpFrom), xb = CV.jumpFrom + ((i + 1) / 12) * (CV.bow - 8 - CV.jumpFrom);
        const ya = deckY(xa), yb = deckY(xb);
        const w = CV.half * 0.8 * (1 - i / 18);
        return (
          <mesh key={i} position={[(xa + xb) / 2, (ya + yb) / 2 - 0.4, -2]} rotation-z={Math.atan2(yb - ya, xb - xa)} material={mat("cvjump", std("#5f6368", 0.85, 0.1))} castShadow receiveShadow>
            <BevelGeometry args={[xb - xa + 0.3, 0.8 + (ya - CV.deck), w]} />
          </mesh>
        );
      })}
      {/* the island: two blocks, windows, a mast with radar panels */}
      <mesh position={[(x0 + x1) / 2, CV.deck + h * 0.35, z]} material={hull} castShadow receiveShadow><BevelGeometry args={[x1 - x0, h * 0.7, 10]} /></mesh>
      <mesh position={[(x0 + x1) / 2 + 6, CV.deck + h * 0.82, z]} material={hull} castShadow><BevelGeometry args={[(x1 - x0) * 0.55, h * 0.28, 8]} /></mesh>
      <mesh position={[(x0 + x1) / 2 + 6, CV.deck + h * 0.83, z + 4.05]} material={mat("cvwin", std("#1b2733", 0.1, 0.8))}><BevelGeometry args={[(x1 - x0) * 0.5, 1.6, 0.1]} /></mesh>
      <mesh position={[(x0 + x1) / 2 + 6, CV.deck + h + 4, z]} material={hull} castShadow><BevelGeometry args={[1.2, 10, 1.2]} /></mesh>
      <mesh position={[(x0 + x1) / 2 + 6, CV.deck + h + 6, z]} rotation-y={0.4} material={mat("cvradar", std("#d8dcdf", 0.5, 0.3))}><BevelGeometry args={[4.5, 2.2, 0.3]} /></mesh>
      {boardLabel !== "" && (
        <group position={[(x0 + x1) / 2 - 6, CV.deck + h * 0.45, z + 5.06]}>
          <mesh position={[0, 0, -0.05]} material={mat("cvboardbox", std("#22262a", 0.5, 0.5))}><BevelGeometry args={[14.6, 8.2, 0.1]} /></mesh>
          <mesh><planeGeometry args={[14, 7.65]} /><meshBasicMaterial map={board} toneMapped={false} color={new THREE.Color().setScalar(0.25 + 0.75 * clamp01(boardK))} /></mesh>
        </group>
      )}
    </group>
  );
};

// ---- the cables ------------------------------------------------------------------------------------------

/** a steel rod between two points */
export const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  if (len < 1e-4) return null;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return <mesh position={va.clone().add(vb).multiplyScalar(0.5).toArray() as V3} quaternion={quat} material={m} castShadow><cylinderGeometry args={[r, r, len, 8]} /></mesh>;
};

/**
 * One arresting cable across the landing lane at x: held `lift` 0..1 up off the deck on bow springs (0 lies flat),
 * `caught` the point the hook drags it to (a V from the two deck sheaves; null = straight); `hot` 0..1 lights it.
 */
export const ArrestWire: React.FC<{ x: number; lift?: number; caught?: V3 | null; hot?: number }> = ({ x, lift = 1, caught = null, hot = 0 }) => {
  const zA = CV.laneZ - CV.laneHalf, zB = CV.laneZ + CV.laneHalf;
  const y = CV.deck + 0.05 + 0.13 * clamp01(lift);
  const steel = hot > 0.05 ? glow("#b9bec4", "#ffcf3a", hot) : mat("cvwire", std("#c3c8cd", 0.3, 0.9));
  const spring = mat("cvspring", std("#c9a227", 0.5, 0.3));
  const a: V3 = [x, CV.deck + 0.1, zA], b: V3 = [x, CV.deck + 0.1, zB];
  return (
    <group>
      {/* deck sheaves at both ends */}
      {[a, b].map((p, i) => <mesh key={i} position={p} material={mat("cvsheave", std("#3a3d41", 0.5, 0.7))}><cylinderGeometry args={[0.45, 0.45, 0.3, 18]} /></mesh>)}
      {caught ? (
        <>
          <Rod a={a} b={caught} r={0.08} m={steel} />
          <Rod a={b} b={caught} r={0.08} m={steel} />
        </>
      ) : (
        <>
          <Rod a={[x, y, zA]} b={[x, y, zB]} r={0.08} m={steel} />
          {[-0.6, -0.2, 0.2, 0.6].map((u) => (
            <mesh key={u} position={[x, CV.deck + 0.06 * clamp01(lift) + 0.02, CV.laneZ + u * CV.laneHalf * 1.6]} rotation-x={Math.PI / 2} material={spring}><torusGeometry args={[0.09 + 0.06 * clamp01(lift), 0.025, 6, 12, Math.PI]} /></mesh>
          ))}
        </>
      )}
    </group>
  );
};

// ---- below deck: the arresting engine --------------------------------------------------------------------

/**
 * The arresting engine under the deck between x0 and x1 at y = CV.engineY, z: a long steel cylinder cut open
 * (`see` 0..1), its ram in by `ram` 0..1 (pushed by the cable paying out), amber oil filling it (`oil`), the oil
 * squeezing out of the small control valve at the far end as a hot jet (`squirt` 0..1), and sheave stacks at both
 * ends that turn by `spin`. A cable path runs from the deck sheave at (cableX, deck) down to the engine.
 */
export const ArrestEngine: React.FC<{ x0: number; x1: number; z: number; ram: number; oil?: number; squirt?: number; spin?: number; see?: number; cableX: number; t?: number; runK?: number }> = ({
  x0, x1, z, ram, oil = 1, squirt = 0, spin = 0, see = 1, cableX, t = 0, runK = 0,
}) => {
  const y = CV.engineY;
  const len = x1 - x0;
  const r = 0.9;
  const ramX = x0 + 2 + (len - 6) * clamp01(ram);
  const shell = mat("cveng", std("#6b7279", 0.4, 0.8), see * 0.75);
  const steel = mat("cvram", std("#c7ccd1", 0.25, 0.95));
  const oilM = mat("cvoil", () => {
    const m = new THREE.MeshStandardMaterial({ color: "#d9902a", roughness: 0.2, metalness: 0, emissive: "#a5520f", emissiveIntensity: 0.25 });
    m.transparent = true; m.opacity = 0.8;
    return m;
  });
  const wire = mat("cvwire2", std("#8d9298", 0.35, 0.9));
  const sheaveAt = (sx: number, i: number) => (
    <group key={`${sx}${i}`} position={[sx, y + 1.6, z + (i - 1) * 0.5]} rotation-z={spin * (sx > x0 + len / 2 ? 1 : -1)}>
      <mesh rotation-x={Math.PI / 2} material={mat("cvbigsheave", std("#3a3d41", 0.5, 0.7))} castShadow><cylinderGeometry args={[0.95, 0.95, 0.35, 24]} /></mesh>
      <mesh position={[0.6, 0, 0.18]} material={basic("#f2c230")}><boxGeometry args={[0.5, 0.12, 0.02]} /></mesh>
    </group>
  );
  // the cable: from the deck sheave down to the near sheave stack, then along to the far stack, a few turns
  const path: V3[] = [[cableX, CV.deck, z + 9], [cableX, y + 2.6, z + 1], [x0 - 1, y + 2.6, z], [x1 + 1, y + 2.6, z]];
  const dots = Array.from({ length: 16 }, (_, i) => {
    const u = ((i / 16 + t * 0.01) % 1);
    const seg = u * (path.length - 1), k = Math.floor(seg), w = seg - k;
    const a = path[k]!, b = path[Math.min(k + 1, path.length - 1)]!;
    return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w] as V3;
  });
  return (
    <group>
      {/* the machine room floor and back wall */}
      <mesh position={[(x0 + x1) / 2, y - 1.6, z]} material={mat("cvroom", std("#45494e", 0.8, 0.3))} receiveShadow><BevelGeometry args={[len + 14, 0.3, 10]} /></mesh>
      <mesh position={[(x0 + x1) / 2, y + 1.5, z + 4.5]} material={mat("cvwall", std("#5a5f64", 0.8, 0.3))} receiveShadow><BevelGeometry args={[len + 14, 6.5, 0.3]} /></mesh>
      {/* the cylinder shell, cut open on the near side when `see` */}
      <mesh position={[(x0 + x1) / 2, y, z]} rotation-z={Math.PI / 2} material={shell} castShadow>
        <cylinderGeometry args={[r, r, len, 32, 1, true]} />
      </mesh>
      {[x0, x1].map((x) => <mesh key={x} position={[x, y, z]} rotation-z={Math.PI / 2} material={mat("cvcap", std("#4b5157", 0.5, 0.7))}><cylinderGeometry args={[r + 0.12, r + 0.12, 0.4, 32]} /></mesh>)}
      {/* oil ahead of the ram's head */}
      {oil > 0.02 && ramX < x1 - 0.3 && (
        <mesh position={[(ramX + x1) / 2, y, z]} rotation-z={Math.PI / 2} material={oilM}><cylinderGeometry args={[r * 0.92, r * 0.92, x1 - ramX - 0.2, 28]} /></mesh>
      )}
      {/* the ram: a piston head and its rod back out of the near end */}
      <mesh position={[ramX, y, z]} rotation-z={Math.PI / 2} material={steel} castShadow><cylinderGeometry args={[r * 0.9, r * 0.9, 0.4, 28]} /></mesh>
      <mesh position={[(x0 - 3 + ramX) / 2, y, z]} rotation-z={Math.PI / 2} material={steel}><cylinderGeometry args={[0.28, 0.28, ramX - x0 + 3, 16]} /></mesh>
      {/* the control valve at the far end and its oil jet */}
      <mesh position={[x1 + 0.6, y - 0.4, z]} material={mat("cvvalve", std("#b23b2b", 0.5, 0.4))} castShadow><BevelGeometry args={[0.8, 0.8, 0.8]} /></mesh>
      {squirt > 0.02 && Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[x1 + 1.1 + i * 0.35 * squirt, y - 0.4 - i * i * 0.012, z]} material={basic(i < 3 ? "#ffd37a" : "#e3922b", 0.9 - i * 0.07)}>
          <sphereGeometry args={[0.09 + 0.02 * i, 10, 8]} />
        </mesh>
      ))}
      {[x0 - 2.2, x1 + 2.2].map((sx) => [0, 1, 2].map((i) => sheaveAt(sx, i)))}
      {path.slice(0, -1).map((p, i) => <Rod key={i} a={p} b={path[i + 1]!} r={0.05} m={wire} />)}
      {runK > 0.02 && dots.map((d, i) => <mesh key={`d${i}`} position={d} material={basic("#ffcf3a", runK)}><sphereGeometry args={[0.11, 8, 6]} /></mesh>)}
    </group>
  );
};

// ---- for the jet -----------------------------------------------------------------------------------------

/** where the hook's tip is in the jet's frame for a swing `down` 0 (stowed under the tail) .. 1 (on the deck) */
export function hookTip(down: number, bounce = 0): V3 {
  const piv: V3 = [-5.0, 0.95, 0];
  const L = 3.1;
  const a = -0.12 + (Math.asin(0.95 / L) + 0.12) * clamp01(down) - bounce * 0.12;
  return [piv[0] - Math.cos(a) * L, piv[1] - Math.sin(a) * L, 0];
}

/** a tail hook under the jet (goes inside `Fighter`): its arm swings down on `down`, `bounce` lifts it off the deck */
export const TailHook: React.FC<{ down: number; bounce?: number; hot?: number }> = ({ down, bounce = 0, hot = 0 }) => {
  const piv: V3 = [-5.0, 0.95, 0];
  const tip = hookTip(down, bounce);
  const arm = mat("cvhook", std("#2d3136", 0.45, 0.7));
  return (
    <group>
      <Rod a={piv} b={tip} r={0.07} m={arm} />
      <mesh position={[tip[0] - 0.12, tip[1] + 0.05, 0]} rotation-z={0.6} material={hot > 0.05 ? glow("#2d3136", "#ffcf3a", hot) : arm}><torusGeometry args={[0.18, 0.05, 8, 14, Math.PI * 1.2]} /></mesh>
      <mesh position={[tip[0] + 0.25, tip[1] + 0.12, 0]} material={basic("#f2c230")}><boxGeometry args={[0.5, 0.12, 0.12]} /></mesh>
    </group>
  );
};

/** landing gear under the jet (goes inside `Fighter`): a nose wheel and two main wheels on legs; `rot` turns the
 * wheels; `smoke` 0..1 streams brake smoke back from the main wheels */
export const Gear: React.FC<{ rot?: number; smoke?: number; t?: number }> = ({ rot = 0, smoke = 0, t = 0 }) => {
  const leg = mat("cvleg", std("#b9bec3", 0.35, 0.8));
  const tyre = mat("cvtyre", std("#1c1c1e", 0.9, 0));
  const wheels: [number, number][] = [[4.2, 0], [-1.6, 1.4], [-1.6, -1.4]];
  return (
    <group>
      {wheels.map(([x, z], i) => (
        <group key={i}>
          <Rod a={[x, 1.05, z * 0.8]} b={[x, 0.38, z]} r={0.08} m={leg} />
          <group position={[x, 0.36, z]} rotation-z={-rot}>
            <mesh rotation-x={Math.PI / 2} material={tyre} castShadow><cylinderGeometry args={[0.36, 0.36, 0.24, 20]} /></mesh>
            <mesh position={[0.2, 0, z >= 0 ? 0.13 : -0.13]} material={basic("#c8ccd0")}><boxGeometry args={[0.18, 0.06, 0.01]} /></mesh>
          </group>
        </group>
      ))}
      {smoke > 0.02 && [1.4, -1.4].map((z) => Array.from({ length: 8 }, (_, i) => (
        <mesh key={`${z}${i}`} position={[-2.2 - i * 1.1, 0.4 + i * 0.12, z + Math.sin(t * 0.3 + i) * 0.15]} material={basic("#e8e8e6", smoke * (0.5 - i * 0.05))}>
          <sphereGeometry args={[0.35 + i * 0.18, 10, 8]} />
        </mesh>
      )))}
    </group>
  );
};

/** a splash rising from the sea at `at`: `age` frames since it started */
export const Splash: React.FC<{ at: V3; age: number }> = ({ at, age }) => {
  if (age < 0 || age > 45) return null;
  const k = clamp01(age / 18), fade = 1 - clamp01((age - 18) / 27);
  return (
    <group position={at}>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * 3 * k, 6 * k * (1 - k * 0.6) * (0.6 + random(`sp${i}`) * 0.6), Math.sin(a) * 3 * k]} material={basic("#eef6f8", 0.85 * fade)}><sphereGeometry args={[0.7 + random(`sr${i}`) * 0.6, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

function cloudTex(): THREE.CanvasTexture {
  return canvasTex("cv-cloud", 512, 256, (g) => {
    g.clearRect(0, 0, 512, 256);
    for (let i = 0; i < 70; i++) {
      const x = 60 + random(`cl${i}`) * 390, y = 90 + random(`cm${i}`) * 110 - (Math.abs(x - 256) < 120 ? 40 : 0), r = 26 + random(`cn${i}`) * 50;
      const gr = g.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.6, "rgba(236,241,246,0.7)"); gr.addColorStop(1, "rgba(200,212,224,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  });
}

/** fair-weather clouds round the ship: soft painted banks on a ring, each turned toward the middle */
export const Clouds: React.FC<{ t?: number; n?: number; r?: number }> = ({ t = 0, n = 30, r = 230 }) => {
  const tex = cloudTex();
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`ca${i}`) * 0.2 + t * 0.00005;
        const rr = r * (0.85 + random(`cr${i}`) * 0.4);
        const y = 25 + random(`cy${i}`) * 80;
        const s = 70 + random(`cs${i}`) * 80;
        return (
          <mesh key={i} position={[Math.cos(a) * rr, y, Math.sin(a) * rr]} rotation-y={-a - Math.PI / 2} scale={[s, s * 0.5, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={tex} transparent depthWrite={false} fog={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

export default {};
