// An aircraft carrier's landing deck and its arresting gear (first made for v-20261222-72, how INS Vikrant stops a
// landing jet with no brakes): a grey carrier on a blue sea (hull, flight deck with its landing-lane markings, a
// ski-jump bow, the island on the starboard side with a mast and a board whose figure is a prop), steel arresting
// cables stretched across the landing lane on bow springs (one can be caught and drawn into a V by a hook point),
// the deck cut see-through so a cable's end shows running over sheaves down to the arresting engine below (a long
// cylinder whose ram pushes into oil, the oil squeezing out through a small control valve), and for the jet a
// tail hook and landing gear to go inside `Fighter` (ejection.tsx). Units: metres; x along the ship (bow toward +x),
// y up (the deck at CV.deck), z across (port +z). Pure functions of their props; no figure is typed here.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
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

/** the hull's side plating, mapped in metres (ExtrudeGeometry's side UVs: u along the wall, v down from the deck
 * edge): 40 m a repeat along, the whole 17 m height once. Grey plates with seams and weld lines, the dark
 * gallery-deck band and its openings just under the flight deck, a sponson shadow line, rust streaks, a darker band
 * toward the waterline. */
function hullTex(): THREE.CanvasTexture {
  const t = canvasTex("cv-hull", 1024, 512, (g) => {
    const W = 1024, H = 512;
    g.fillStyle = "#7d858c"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(${random(`hp${i}`) > 0.5 ? "255,255,255" : "0,0,0"},${0.03 + random(`hq${i}`) * 0.05})`;
      g.fillRect(random(`hx${i}`) * W, random(`hy${i}`) * H, 40 + random(`hw${i}`) * 140, 20 + random(`hh${i}`) * 60);
    }
    // plate seams: frames every ~2.5 m, strakes every ~2 m
    g.strokeStyle = "rgba(40,44,48,0.45)"; g.lineWidth = 2;
    for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 64, 60); g.lineTo(i * 64, H); g.stroke(); }
    for (let j = 1; j < 9; j++) { g.beginPath(); g.moveTo(0, 60 + j * 52); g.lineTo(W, 60 + j * 52); g.stroke(); }
    // the gallery band under the deck edge and its openings
    g.fillStyle = "#3d4247"; g.fillRect(0, 0, W, 58);
    g.fillStyle = "#1b1f23";
    for (let i = 0; i < 12; i++) g.fillRect(30 + i * 84, 16, 46, 26);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 58, W, 4);
    // a few portholes and a hatch
    g.fillStyle = "#24292e";
    for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(70 + i * 110, 120, 7, 0, Math.PI * 2); g.fill(); }
    g.fillRect(610, 150, 60, 80);
    // rust streaks under the openings
    for (let i = 0; i < 30; i++) {
      const x = random(`rs${i}`) * W, y = 60 + random(`ry${i}`) * 120;
      const gr = g.createLinearGradient(x, y, x, y + 90);
      gr.addColorStop(0, "rgba(120,72,40,0.35)"); gr.addColorStop(1, "rgba(120,72,40,0)");
      g.fillStyle = gr; g.fillRect(x, y, 3 + random(`rw${i}`) * 4, 90);
    }
    // darker and grimier toward the waterline
    const lo = g.createLinearGradient(0, H * 0.6, 0, H);
    lo.addColorStop(0, "rgba(30,34,38,0)"); lo.addColorStop(1, "rgba(30,34,38,0.35)");
    g.fillStyle = lo; g.fillRect(0, H * 0.6, W, H * 0.4);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / 40, 1 / (CV.deck - 1));
  t.offset.set(0, 1 - 1 / (CV.deck - 1));
  return t;
}

/** sea-haze sky for the open ocean: blue overhead to pale haze at the horizon, the sea's own blue below it */
function farSkyTex(): THREE.CanvasTexture {
  return canvasTex("cv-farsky", 16, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, "#2c69b0"); grd.addColorStop(0.3, "#5d95cf"); grd.addColorStop(0.45, "#a8c8e4");
    grd.addColorStop(0.5, "#d6e4ec"); grd.addColorStop(0.508, "#8fb3c7"); grd.addColorStop(0.56, "#2f6a8c"); grd.addColorStop(1, "#174a68");
    g.fillStyle = grd; g.fillRect(0, 0, 16, 512);
  });
}

/** a sky and far sea that travel with the camera (put it at the eye): the ship can be shot from anywhere round it
 * without the stage's sky dome (300 m round the origin) or the camera's far plane cutting the horizon; clouds put
 * inside it (Clouds r < 260) stay at the horizon like real far clouds */
export const FarSky: React.FC<{ r?: number }> = ({ r = 280 }) => {
  // it stands in for the stage's own sky dome, which would hide everything more than 300 m from the origin
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.traverse((o) => { if (o.userData?.sky) o.visible = false; });
  });
  return (
    <mesh scale={r} renderOrder={-1}>
      <sphereGeometry args={[1, 48, 32]} />
      <meshBasicMaterial map={farSkyTex()} side={THREE.BackSide} fog={false} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

/** the wake: a long soft streak of foam behind the stern, brightest at the stern and fraying out */
function wakeTex(): THREE.CanvasTexture {
  return canvasTex("cv-wake2", 1024, 256, (g) => {
    g.clearRect(0, 0, 1024, 256);
    g.filter = "blur(2px)";
    for (let i = 0; i < 2400; i++) {
      const x = random(`wu${i}`) * 1024, u = 1 - x / 1024; // u: 0 at the stern (the canvas's right edge)
      const spread = 14 + u * 90;
      const y = 128 + (random(`wv${i}`) - 0.5) * 2 * spread * (0.4 + 0.6 * random(`wz${i}`));
      g.fillStyle = `rgba(240,248,250,${(0.34 - u * 0.3) * (0.4 + random(`wa${i}`) * 0.6)})`;
      g.beginPath(); g.ellipse(x, y, 6 + random(`ww${i}`) * 16, 1.2 + random(`wh${i}`) * 2.2, 0, 0, Math.PI * 2); g.fill();
    }
    g.filter = "none";
  });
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
      {/* the wake: one soft foam streak from the stern, drifting with t */}
      <mesh rotation-x={-Math.PI / 2} position={[CV.stern - 180, 0.06, 0]}>
        <planeGeometry args={[360, 90]} />
        <meshBasicMaterial map={wakeTex()} transparent depthWrite={false} toneMapped={false} opacity={0.9} />
      </mesh>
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
export const Carrier: React.FC<{ see?: number; boardLabel?: string; boardText?: string; boardK?: number; cutZ?: number }> = ({ see = 0, boardLabel = "", boardText = "", boardK = 0, cutZ }) => {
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
  // the hull's sides wear painted plating (hullTex): seams, the dark gallery band under the flight deck, openings
  const hullSee = mat("cvhullskin", () => finish(new THREE.MeshStandardMaterial({ map: hullTex(), color: "#ffffff", roughness: 0.62, metalness: 0.25 })), see * 0.8);
  const red = mat("cvred", std("#7a2a22", 0.7, 0.1));
  const deck = mat("cvdeck", () => new THREE.MeshStandardMaterial({ map: deckTex(), roughness: 0.85, metalness: 0.1 }), see);
  const { x0, x1, z, h } = CV.island;
  // `cutZ`: a section cut, everything starboard of it removed (see EngineRoom), the island too as the cut passes it
  const cut = cutZ !== undefined;
  const isl = (m: THREE.Material) => (cut && cutZ! > CV.island.z - 6 ? clipped(m, cutZ!) : m);
  const hullM = cut ? clipped(hullSee, cutZ) : hullSee;
  const redM = cut ? clipped(red, cutZ) : red;
  const deckM = cut ? clipped(deck, cutZ) : deck;
  const jumpM = cut ? clipped(mat("cvjump", std("#5f6368", 0.85, 0.1)), cutZ) : mat("cvjump", std("#5f6368", 0.85, 0.1));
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
      <mesh geometry={hullGeo} material={hullM} castShadow={see < 0.5} receiveShadow />
      {/* the boot-topping red at the waterline */}
      <mesh position={[0, 1.2, 0]} material={redM}><BevelGeometry args={[CV.bow - CV.stern - 30, 2.4, CV.half * 1.55]} /></mesh>
      <mesh geometry={deckGeo} position={[0, CV.deck + 0.02, 0]} material={deckM} receiveShadow />
      {/* the ski-jump: a ramp in steps along the bow */}
      {Array.from({ length: 12 }, (_, i) => {
        const xa = CV.jumpFrom + (i / 12) * (CV.bow - 8 - CV.jumpFrom), xb = CV.jumpFrom + ((i + 1) / 12) * (CV.bow - 8 - CV.jumpFrom);
        const ya = deckY(xa), yb = deckY(xb);
        const w = CV.half * 0.8 * (1 - i / 18);
        return (
          <mesh key={i} position={[(xa + xb) / 2, (ya + yb) / 2 - 0.4, -2]} rotation-z={Math.atan2(yb - ya, xb - xa)} material={jumpM} castShadow receiveShadow>
            <BevelGeometry args={[xb - xa + 0.3, 0.8 + (ya - CV.deck), w]} />
          </mesh>
        );
      })}
      {/* the island: two blocks, windows, a mast with radar panels */}
      <mesh position={[(x0 + x1) / 2, CV.deck + h * 0.35, z]} material={isl(hull)} castShadow receiveShadow><BevelGeometry args={[x1 - x0, h * 0.7, 10]} /></mesh>
      <mesh position={[(x0 + x1) / 2 + 6, CV.deck + h * 0.82, z]} material={isl(hull)} castShadow><BevelGeometry args={[(x1 - x0) * 0.55, h * 0.28, 8]} /></mesh>
      <mesh position={[(x0 + x1) / 2 + 6, CV.deck + h * 0.83, z + 4.05]} material={isl(mat("cvwin", std("#1b2733", 0.1, 0.8)))}><BevelGeometry args={[(x1 - x0) * 0.5, 1.6, 0.1]} /></mesh>
      <mesh position={[(x0 + x1) / 2 + 6, CV.deck + h + 4, z]} material={isl(hull)} castShadow><BevelGeometry args={[1.2, 10, 1.2]} /></mesh>
      <mesh position={[(x0 + x1) / 2 + 6, CV.deck + h + 6, z]} rotation-y={0.4} material={isl(mat("cvradar", std("#d8dcdf", 0.5, 0.3)))}><BevelGeometry args={[4.5, 2.2, 0.3]} /></mesh>
      {boardLabel !== "" && (
        <group position={[(x0 + x1) / 2 - 6, CV.deck + h * 0.45, z + 5.06]}>
          <mesh position={[0, 0, -0.05]} material={isl(mat("cvboardbox", std("#22262a", 0.5, 0.5)))}><BevelGeometry args={[14.6, 8.2, 0.1]} /></mesh>
          <mesh><planeGeometry args={[14, 7.65]} /><meshBasicMaterial map={board} toneMapped={false} color={new THREE.Color().setScalar(0.25 + 0.75 * clamp01(boardK))} /></mesh>
        </group>
      )}
    </group>
  );
};

/** a copy of `m` cut away on the starboard side of z = cutZ, both faces drawn so the cut shows the inside */
const clipCache = new Map<string, THREE.Material>();
function clipped(m: THREE.Material, cutZ: number): THREE.Material {
  const k = `${m.uuid}|${Math.round(cutZ * 4) / 4}`;
  const hit = clipCache.get(k);
  if (hit) return hit;
  const c = m.clone();
  c.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, 1), -Math.round(cutZ * 4) / 4)];
  c.clipShadows = true;
  c.side = THREE.DoubleSide;
  clipCache.set(k, c);
  return c;
}

/** the cut face's paint: a warm section colour with fine diagonal hatching, as on a cutaway drawing */
function sectionTex(): THREE.CanvasTexture {
  return canvasTex("cv-section", 256, 256, (g) => {
    g.fillStyle = "#9c3f30"; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(255,214,190,0.22)"; g.lineWidth = 3;
    for (let i = -256; i < 512; i += 18) { g.beginPath(); g.moveTo(i, 256); g.lineTo(i + 256, 0); g.stroke(); }
  }, [1, 1]);
}

/**
 * The machine room under the landing area, opened by a section cut (pass the same `cutZ` to Carrier): a lit room
 * between x0 and x1 from the room floor to the underside of the flight deck, back to `backZ`, with deck beams,
 * lamps, pipes and a walkway line; the cut face round the opening painted and hatched like a cutaway drawing, its
 * top edge the flight deck's own thickness. `t` flickers nothing; the lamps are steady. No figure is typed here.
 */
export const EngineRoom: React.FC<{ x0: number; x1: number; cutZ: number; backZ: number; lamps?: number }> = ({ x0, x1, cutZ, backZ, lamps = 1 }) => {
  const yF = CV.engineY - 1.45, yC = CV.deck - 0.6;
  const cx = (x0 + x1) / 2, len = x1 - x0, depth = backZ - cutZ, cz = (cutZ + backZ) / 2;
  const wall = mat("cvrwall", std("#a3b5ad", 0.75, 0.1));
  const band = mat("cvrband", std("#5f7a6e", 0.7, 0.1));
  const floor = mat("cvrfloor", std("#5b6168", 0.85, 0.2));
  const ceil = mat("cvrceil", std("#b3bcbf", 0.7, 0.2));
  const beam = mat("cvrbeam", std("#8d979c", 0.6, 0.4));
  const tex = sectionTex();
  const secM = (w: number, h: number) => {
    const key = `cvsec${Math.round(w)}x${Math.round(h)}`;
    return mat(key, () => {
      const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 6, h / 6); t.needsUpdate = true;
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, metalness: 0.05 });
    });
  };
  const yellow = basic("#f2c230");
  const lampM = basic("#fff3d6");
  // the cut face round the opening: under the room down to the waterline, both sides of it, and the deck plate
  const faces: [number, number, number, number][] = [
    [x0, x1, 0.6, yF - 0.3],
    [CV.stern + 0.3, x0, 0.6, CV.deck],
    [x1, 96, 0.6, CV.deck],
    [x0, x1, yC, CV.deck],
  ];
  return (
    <group>
      {cutZ > -CV.half * 0.8 && faces.map(([a, b, lo, hi], i) => (
        <mesh key={i} position={[(a + b) / 2, (lo + hi) / 2, cutZ - 0.12]} material={i === 3 ? mat("cvdeckedge", std("#3f4448", 0.6, 0.4)) : secM(b - a, hi - lo)}>
          <boxGeometry args={[b - a, hi - lo, 0.22]} />
        </mesh>
      ))}
      {/* a yellow safety edge along the cut deck plate */}
      {cutZ > -CV.half * 0.8 && <mesh position={[cx, CV.deck - 0.08, cutZ - 0.25]} material={yellow}><boxGeometry args={[len, 0.14, 0.04]} /></mesh>}
      {/* floor, ceiling, back and end walls */}
      <mesh position={[cx, yF - 0.15, cz]} material={floor} receiveShadow><boxGeometry args={[len, 0.3, depth]} /></mesh>
      <mesh position={[cx, yF + 0.01, cutZ + 1.4]} material={yellow}><boxGeometry args={[len - 1, 0.02, 0.18]} /></mesh>
      <mesh position={[cx, yC + 0.15, cz]} material={ceil}><boxGeometry args={[len, 0.3, depth]} /></mesh>
      {Array.from({ length: Math.floor(len / 4) }, (_, i) => (
        <mesh key={`b${i}`} position={[x0 + 2 + i * 4, yC - 0.3, cz]} material={beam} castShadow><boxGeometry args={[0.35, 0.6, depth]} /></mesh>
      ))}
      <mesh position={[cx, (yF + yC) / 2, backZ]} material={wall} receiveShadow><boxGeometry args={[len, yC - yF, 0.3]} /></mesh>
      <mesh position={[cx, yF + 1.0, backZ - 0.18]} material={band}><boxGeometry args={[len, 0.5, 0.05]} /></mesh>
      {[x0, x1].map((x) => <mesh key={x} position={[x, (yF + yC) / 2, cz]} material={wall}><boxGeometry args={[0.3, yC - yF, depth]} /></mesh>)}
      {/* pipes along the back wall */}
      {([[yC - 1.0, "#c9a227", 0.22], [yC - 1.6, "#3d6fb0", 0.16], [yF + 2.4, "#7d858c", 0.3]] as [number, string, number][]).map(([y, c, r], i) => (
        <mesh key={`p${i}`} position={[cx, y, backZ - 0.5 - r]} rotation-z={Math.PI / 2} material={mat(`cvpipe${c}`, std(c, 0.4, 0.5))} castShadow>
          <cylinderGeometry args={[r, r, len - 0.6, 14]} />
        </mesh>
      ))}
      {/* lamps on the ceiling and their light */}
      {Array.from({ length: Math.floor(len / 8) }, (_, i) => (
        <mesh key={`l${i}`} position={[x0 + 4 + i * 8, yC - 0.05, cz + 0.5]} material={lampM}><boxGeometry args={[1.6, 0.08, 0.35]} /></mesh>
      ))}
      {lamps > 0 && [0.2, 0.5, 0.8].map((u) => (
        <pointLight key={u} position={[x0 + len * u, yC - 0.8, cutZ + depth * 0.45]} intensity={26 * lamps} distance={28} decay={1.4} color="#ffe9c8" />
      ))}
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
export const ArrestEngine: React.FC<{ x0: number; x1: number; z: number; ram: number; oil?: number; squirt?: number; spin?: number; see?: number; cableX: number; t?: number; runK?: number; topZ?: number; wireR?: number; detail?: boolean; radius?: number }> = ({
  x0, x1, z, ram, oil = 1, squirt = 0, spin = 0, see = 1, cableX, t = 0, runK = 0, topZ, wireR = 0.05, detail = false, radius = 0.9,
}) => {
  const y = CV.engineY;
  const len = x1 - x0;
  const r = radius;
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
    <group key={`${sx}${i}`} position={[sx, y + Math.max(1.6, r + 0.7), z + (i - 1) * 0.5]} rotation-z={spin * (sx > x0 + len / 2 ? 1 : -1)}>
      <mesh rotation-x={Math.PI / 2} material={mat("cvbigsheave", std("#3a3d41", 0.5, 0.7))} castShadow><cylinderGeometry args={[0.95, 0.95, 0.35, 24]} /></mesh>
      {[0, 1, 2].map((k) => [-0.19, 0.19].map((zz) => <mesh key={`${k}${zz}`} position={[0, 0, zz]} rotation-z={(k * Math.PI) / 3} material={basic("#f2c230")}><boxGeometry args={[1.8, 0.2, 0.02]} /></mesh>))}
    </group>
  );
  // the cable: from the deck sheave down to the near sheave stack, then along to the far stack, a few turns
  // (`topZ`: where the cable comes down through the deck, e.g. the deck sheave at the lane's edge)
  const cy = y + Math.max(2.6, r + 1.7);
  const path: V3[] = [[cableX, CV.deck, topZ ?? z + 9], [cableX, cy, z + 1], [x0 - 1, cy, z], [x1 + 1, cy, z]];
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
      {/* the control valve at the far end and its oil jet (`detail`: a valve body, hand-wheel, gauge and sump) */}
      {detail ? <ControlValve at={[x1 + 0.2, y, z]} squirt={squirt} t={t} /> : <mesh position={[x1 + 0.6, y - 0.4, z]} material={mat("cvvalve", std("#b23b2b", 0.5, 0.4))} castShadow><BevelGeometry args={[0.8, 0.8, 0.8]} /></mesh>}
      {!detail && squirt > 0.02 && Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[x1 + 1.1 + i * 0.35 * squirt, y - 0.4 - i * i * 0.012, z]} material={basic(i < 3 ? "#ffd37a" : "#e3922b", 0.9 - i * 0.07)}>
          <sphereGeometry args={[0.09 + 0.02 * i, 10, 8]} />
        </mesh>
      ))}
      {[x0 - 2.2, x1 + 2.2].map((sx) => [0, 1, 2].map((i) => sheaveAt(sx, i)))}
      {path.slice(0, -1).map((p, i) => <Rod key={i} a={p} b={path[i + 1]!} r={wireR} m={wireR > 0.05 ? glow("#c9a227", "#ffcf3a", 0.45 + 0.4 * runK) : wire} />)}
      {runK > 0.02 && dots.map((d, i) => <mesh key={`d${i}`} position={d} material={basic("#ffcf3a", runK)}><sphereGeometry args={[0.11, 8, 6]} /></mesh>)}
    </group>
  );
};

/**
 * The arresting engine's control valve (ArrestEngine `detail`), at `at` on the cylinder's far end facing +x: a red
 * valve body on a flange, a hand-wheel on top, a pressure gauge whose needle swings up with the flow, and the small
 * orifice: oil leaves it as a hot, fast, narrow jet (stretched drops on a falling arc, `squirt` 0..1) into a sump
 * tank with its surface rippling.
 */
export const ControlValve: React.FC<{ at: V3; squirt: number; t?: number }> = ({ at, squirt, t = 0 }) => {
  const red = mat("cvvalvebody", std("#b8352a", 0.45, 0.35));
  const iron = mat("cvvalveiron", std("#3b3f44", 0.5, 0.7));
  const brass = mat("cvbrass", std("#c9a227", 0.35, 0.8));
  const k = clamp01(squirt);
  const needle = -1.1 + 2.0 * k + Math.sin(t * 0.9) * 0.04 * k;
  return (
    <group position={at}>
      {/* flange and pipe out of the cylinder's end */}
      <mesh position={[0.25, 0, 0]} rotation-z={Math.PI / 2} material={iron}><cylinderGeometry args={[1.05, 1.05, 0.22, 28]} /></mesh>
      <mesh position={[0.75, -0.25, 0]} rotation-z={Math.PI / 2} material={iron}><cylinderGeometry args={[0.32, 0.32, 0.9, 18]} /></mesh>
      {/* the valve body, its bonnet and hand-wheel */}
      <mesh position={[1.45, -0.25, 0]} material={red} castShadow><sphereGeometry args={[0.55, 24, 16]} /></mesh>
      <mesh position={[1.45, 0.45, 0]} material={red}><cylinderGeometry args={[0.18, 0.24, 0.8, 16]} /></mesh>
      <mesh position={[1.45, 0.92, 0]} rotation-x={Math.PI / 2} material={iron}><torusGeometry args={[0.42, 0.05, 8, 28]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[1.45, 0.92, 0]} rotation-y={(i * Math.PI) / 3} material={iron}><boxGeometry args={[0.84, 0.05, 0.05]} /></mesh>)}
      {/* the orifice nozzle: the small hole */}
      <mesh position={[2.1, -0.25, 0]} rotation-z={-Math.PI / 2} material={brass}><cylinderGeometry args={[0.08, 0.2, 0.35, 16]} /></mesh>
      <mesh position={[2.28, -0.25, 0]} rotation-z={Math.PI / 2} material={basic("#0b0b0b")}><circleGeometry args={[0.06, 12]} /></mesh>
      {/* the pressure gauge on a stalk, its needle on the flow */}
      <group position={[0.75, 0.75, -0.45]}>
        <mesh position={[0, -0.35, 0]} material={iron}><cylinderGeometry args={[0.04, 0.04, 0.7, 8]} /></mesh>
        <mesh rotation-x={Math.PI / 2} material={iron}><cylinderGeometry args={[0.3, 0.3, 0.1, 24]} /></mesh>
        <mesh position={[0, 0, -0.06]} rotation-y={Math.PI} material={basic("#f4f1e6")}><circleGeometry args={[0.26, 24]} /></mesh>
        <mesh position={[0, 0, -0.07]} rotation-y={Math.PI} rotation-z={0} material={basic("#d33a2a")}><ringGeometry args={[0.19, 0.24, 24, 1, -0.6, 1.0]} /></mesh>
        <group position={[0, 0, -0.08]} rotation-z={-needle}>
          <mesh position={[0, 0.09, 0]} material={basic("#111111")}><boxGeometry args={[0.025, 0.2, 0.01]} /></mesh>
        </group>
      </group>
      {/* the jet: stretched hot drops on a falling arc into the sump */}
      {k > 0.02 && Array.from({ length: 16 }, (_, i) => {
        const u = ((i / 16) + t * 0.11) % 1;
        const vx = 3.6 * k + 0.6, dx = u * vx, dy = -u * u * 2.6;
        const slope = Math.atan2(-2 * u * 2.6, vx);
        return (
          <mesh key={i} position={[2.3 + dx, -0.25 + dy, Math.sin(i * 1.7) * 0.04]} rotation-z={slope - Math.PI / 2} material={basic(u < 0.3 ? "#ffd98a" : "#e8952e", 0.95 - u * 0.4)}>
            <capsuleGeometry args={[0.045 + 0.03 * u, 0.25 + 0.35 * k * (1 - u), 4, 8]} />
          </mesh>
        );
      })}
      {k > 0.02 && <Glow0 at={[2.35, -0.25, 0]} s={0.5 + 0.4 * k} color="#ffb347" o={0.6 * k} />}
      {/* the sump tank, its oil surface rippling where the jet lands */}
      <mesh position={[3.4, -1.0, 0]} material={iron} castShadow><boxGeometry args={[2.2, 0.9, 1.6]} /></mesh>
      <mesh position={[3.4, -0.54, 0]} rotation-x={-Math.PI / 2} material={mat("cvsumpoil", () => new THREE.MeshStandardMaterial({ color: "#b8731f", roughness: 0.15, metalness: 0.1, emissive: "#6b3608", emissiveIntensity: 0.3 }))}><planeGeometry args={[2.0, 1.4]} /></mesh>
      {k > 0.05 && [0, 1, 2].map((i) => {
        const a = ((t * 0.06 + i / 3) % 1);
        return <mesh key={`r${i}`} position={[2.3 + 3.6 * k + 0.6 - 0.4, -0.52, 0]} rotation-x={-Math.PI / 2} material={basic("#ffd98a", 0.5 * (1 - a) * k)}><ringGeometry args={[0.1 + a * 0.5, 0.14 + a * 0.5, 24]} /></mesh>;
      })}
    </group>
  );
};

/** a soft additive glow sprite */
const Glow0: React.FC<{ at: V3; s: number; color: string; o: number }> = ({ at, s, color, o }) => (
  <mesh position={at}>
    <sphereGeometry args={[s * 0.5, 12, 10]} />
    <meshBasicMaterial color={color} transparent opacity={o * 0.5} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
  </mesh>
);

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

/** a bright steel cable along a polyline (`pts`), `r` thick, with round tracers running along it (`t` frames, `k` 0..1) */
export const CableRun: React.FC<{ pts: V3[]; r?: number; t?: number; k?: number }> = ({ pts, r = 0.3, t = 0, k = 1 }) => {
  const m = glow("#d9b13a", "#ffcf3a", 0.6);
  const segs = pts.slice(0, -1).map((a, i) => [a, pts[i + 1]!] as [V3, V3]);
  const lens = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const total = lens.reduce((s, l) => s + l, 0);
  const at = (u: number): V3 => {
    let d = u * total;
    for (let i = 0; i < segs.length; i++) {
      if (d <= lens[i]! || i === segs.length - 1) {
        const w = lens[i]! > 0 ? Math.min(1, d / lens[i]!) : 0;
        const [a, b] = segs[i]!;
        return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
      }
      d -= lens[i]!;
    }
    return pts[pts.length - 1]!;
  };
  return (
    <group>
      {segs.map(([a, b], i) => <Rod key={i} a={a} b={b} r={r} m={m} />)}
      {k > 0.02 && Array.from({ length: 14 }, (_, i) => (
        <mesh key={`d${i}`} position={at(((i / 14) + t * 0.01) % 1)} material={basic("#fff1a8", k)}><sphereGeometry args={[r * 1.5, 10, 8]} /></mesh>
      ))}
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
