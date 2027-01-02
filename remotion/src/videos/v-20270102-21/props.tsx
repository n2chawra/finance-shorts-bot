// Shared bits for v-20270102-21 (how Titanic's middle propeller ran on steam its two engines had already used): the
// engine room (both triple-expansion engines, the boilers forward, the bulkhead and the low-pressure turbine aft),
// the water under the stern, the gliding word camera, the camera anchors and the overlay tag. Geometry only: no figures.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  BoilerFace, cue, PipeRun, shine, SHOT_SIZE, Stage3D, SteamFlow, TitanicStern, TITANIC, tripleCyl, TripleEngine, TurbineLP, UnderSea,
  glow, xray, paintedMetal, steel, BevelGeometry,
  type CamAnchor, type CamKey, type TitanicSternProps, type TripleEngineProps, type TurbineLPProps, type V3, type WordCam,
} from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

/** params.camera → Camera3D keys: each move a glide that lands before the next word, then parks; "cut" jumps. */
export function glideKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor>, end: number, glide = 24, fov = 40, minGlide = 18): CamKey[] {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const list = cams.map((c, i) => ({ ...c, f: c.at ? at(c.at, 20 + i * 30) : Math.round((c.sec ?? 0) * 30) })).sort((a, b) => a.f - b.f);
  const names = Object.keys(anchors);
  const pose = (on: string, size: keyof typeof SHOT_SIZE): { pos: V3; look: V3 } => {
    const a = anchors[on] ?? anchors[names[0]!]!;
    const l = Math.hypot(...a.dir) || 1, d = a.d * SHOT_SIZE[size];
    return { pos: [a.look[0] + (a.dir[0] / l) * d, a.look[1] + (a.dir[1] / l) * d, a.look[2] + (a.dir[2] / l) * d], look: a.look };
  };
  const keys: CamKey[] = [];
  let on = names[0]!;
  list.forEach((c, i) => {
    on = c.on && anchors[c.on] ? c.on : on;
    const q = pose(on, c.size);
    if (i === 0) { keys.push({ f: 0, ...q, fov }); return; }
    const prev = keys[keys.length - 1]!;
    if (c.move === "cut") { const fc = Math.max(c.f, prev.f + 2); keys.push({ f: fc - 1, pos: prev.pos, look: prev.look, fov }); keys.push({ f: fc, ...q, fov }); return; }
    const f0 = Math.max(c.f - 2, prev.f + 1);
    const next = list[i + 1]?.f ?? end;
    const land = Math.max(f0 + minGlide, Math.min(f0 + Math.max(glide, 26), next - 4, end - 6));
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov });
    keys.push({ f: land, ...q, fov, ease: Easing.inOut(Easing.sin) });
  });
  return keys;
}

/** the camera list of one half of a beat that cuts: only the keys at or after (or before) a word */
export function splitCams(p: SceneProps, word: string, after: boolean): SceneProps {
  const own = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const i = own.findIndex((c) => c.at === word);
  const part = after ? own.slice(i).map((c, j) => (j === 0 ? { ...c, move: undefined } : c)) : own.slice(0, i);
  return { ...p, beat: { ...p.beat, params: { ...p.beat.params, camera: part } } } as SceneProps;
}

export const IllTag: React.FC<{ top?: number }> = ({ top = 200 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.55)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#eef2f8" }}>
      3D RECREATION
    </div>
  </div>
);

/** The open question, on screen from frame 0 until beat 3: a glowing "?" badge for the middle propeller's missing steam. */
export const AskChip: React.FC<{ f: number; k?: number }> = ({ f, k = 1 }) => (
  <div style={{ position: "absolute", top: 300, right: 180, display: "flex", alignItems: "center", gap: 14, opacity: k }}>
    <div style={{ width: 112, height: 112, borderRadius: 56, background: "rgba(255,179,64,0.18)", border: "4px solid #ffb340", boxShadow: `0 0 ${18 + 8 * Math.sin(f / 6)}px rgba(255,179,64,0.75)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Poppins, sans-serif", fontSize: 84, fontWeight: 800, color: "#ffcf5a" }}>?</div>
  </div>
);

export const Flash: React.FC<{ f: number; at: number; k?: number }> = ({ f, at, k = 0.55 }) => (
  <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${k * pulse(f, at, 4)})` }} />
);

// ------------------------------------------------------------------ the world (metres, +x forward)
/** where the stern group stands, so its shafts meet the engines' and the turbine's */
export const STERN_AT: V3 = [-62, -3.0, 0];
export const TURB_AT: V3 = [TITANIC.turbineX, 2.9, 0];
export const BOILERS_X = 16.5;
const Z = TITANIC.engineZ;
const cylWorld = (i: number, side: 1 | -1 = 1, y = 0.5): V3 => { const c = tripleCyl(i); return [c.x, c.y0 + TITANIC.cylH * y, side * Z]; };

/** the exhaust route of one engine: out of its aft LP, aft over the bulkhead, down into the turbine's inlet */
export const exhaustPath = (side: 1 | -1): V3[] => {
  const d = tripleCyl(3);
  const z = side * (Z - 1.9);
  return [[d.x - 0.2, d.y0 + 0.6, z], [TITANIC.bulkheadX + 0.6, d.y0 + 0.6, z], [TITANIC.bulkheadX - 1.6, d.y0 + 0.6, side * 1.0], [TURB_AT[0] + 2.66, d.y0 + 0.6, 0], [TURB_AT[0] + 2.66, TURB_AT[1] + 2.6, 0]];
};
/** the main steam pipe: from the boilers aft over the engine into the HP, then on to the IP and both LPs */
export const steamPath = (side: 1 | -1, upTo: "hp" | "ip" | "lp" = "lp"): V3[] => {
  const h = tripleCyl(1), ip = tripleCyl(2), a = tripleCyl(0), d = tripleCyl(3);
  const y = a.y1 + 0.95, z = side * (Z - 0.9);
  const p: V3[] = [[BOILERS_X - 2, 5.2, side * 2], [h.x + 7, y + 0.7, z], [h.x, y + 0.7, z], [h.x, h.y1 - 0.2, side * Z]];
  if (upTo === "hp") return p;
  p.push([h.x, h.y1 + 0.95, z], [ip.x, y, z], [ip.x, ip.y1 - 0.2, side * Z]);
  if (upTo === "ip") return p;
  p.push([ip.x, y, z], [d.x, y, z], [d.x, d.y1 - 0.2, side * Z]);
  return p;
};

/** Anchors in the world (look point, direction the camera sits in, medium distance). */
export const A = {
  // the stern: the middle propeller at STERN_AT + (-1.2, 4.6, 0); seen from behind (-x), below and a little to starboard
  mid: { look: [STERN_AT[0] - 1.2, 1.6, 0], dir: [-0.25, -0.18, 1], d: 17 } as CamAnchor,
  midShaft: { look: [STERN_AT[0] + 4, 1.8, 0], dir: [-0.6, -0.3, 1], d: 12 } as CamAnchor,
  stern: { look: [STERN_AT[0] + 6, 3.5, 0], dir: [-0.4, -0.15, 1], d: 22 } as CamAnchor,
  wing: { look: [STERN_AT[0] + 9.5, 2, 6.6], dir: [-0.6, -0.2, 1], d: 18 } as CamAnchor,
  // the engine room
  engine: { look: [0, 6.4, Z], dir: [0.3, 0.18, 1], d: 17 } as CamAnchor,
  cranks: { look: [0, 3.0, Z], dir: [0.35, 0.02, 1], d: 12 } as CamAnchor,
  gauge: { look: [6.8, 12.8, Z + 2.7], dir: [0.15, 0.15, 1], d: 9 } as CamAnchor,
  boilers: { look: [BOILERS_X - 1.5, 3.0, 0], dir: [-1, 0.3, 0.12], d: 6.5 } as CamAnchor,
  hp: { look: cylWorld(1, 1, 0.55), dir: [0.18, 0.12, 1], d: 13 } as CamAnchor,
  ip: { look: cylWorld(2, 1, 0.55), dir: [0.12, 0.12, 1], d: 14 } as CamAnchor,
  lp: { look: cylWorld(3, 1, 0.7), dir: [-0.15, 0.18, 1], d: 14 } as CamAnchor,
  row: { look: [0, 9.8, Z], dir: [0.08, 0.2, 1], d: 15 } as CamAnchor,
  exhaust: { look: [tripleCyl(3).x - 1.2, tripleCyl(3).y0 + 0.6, Z - 1.9], dir: [0.25, 1, -0.2], d: 12 } as CamAnchor,
  pipe: { look: [TITANIC.bulkheadX + 3, 8.6, Z - 1.9], dir: [0.3, 0.9, -0.3], d: 14 } as CamAnchor,
  bulkhead: { look: [TITANIC.bulkheadX - 2, 6, 0], dir: [0.55, 0.45, 1], d: 16 } as CamAnchor,
  both: { look: [-4, 5, 0], dir: [0.55, 0.9, 0.35], d: 22 } as CamAnchor,
  casing: { look: [TURB_AT[0] + 1, TURB_AT[1] + 0.8, 0], dir: [0.5, 0.4, 1], d: 13 } as CamAnchor,
  rotor: { look: [TURB_AT[0], TURB_AT[1] + 0.3, 0], dir: [0.3, 0.45, 1], d: 14 } as CamAnchor,
  rings: { look: [TURB_AT[0] - 1.2, TURB_AT[1] + 0.6, 0], dir: [0.25, 0.4, 1], d: 11 } as CamAnchor,
  shaft: { look: [TURB_AT[0] - 4.5, TURB_AT[1], 0], dir: [0.3, 0.35, 1], d: 13 } as CamAnchor,
  plate: { look: [TURB_AT[0], TURB_AT[1] + 0.6, 1.5], dir: [0.2, 0.3, 1], d: 14 } as CamAnchor,
  // the stern from its aft quarter, below: the middle propeller nearest, the starboard wing one beyond, the port one under the keel
  stern3q: { look: [STERN_AT[0] + 1.5, 1.4, 0.3], dir: [-1, -0.7, 0.15], d: 34 } as CamAnchor,
  // the middle propeller and the "?" on the plating ahead of it, where its own engine's shaft would come out
  askView: { look: [STERN_AT[0] + 0.6, 2.0, 1.0], dir: [-0.6, -0.25, 1], d: 15 } as CamAnchor,
  // the see-through stern from starboard, below: the middle propeller at one end of its gold shaft, the shaft's empty end
  shaftRun: { look: [STERN_AT[0] + 5, 1.8, 0], dir: [-0.85, -0.35, 0.55], d: 22 } as CamAnchor,
  // the aft low-pressure cylinder in front, the turbine beyond the see-through bulkhead
  lpTurb: { look: [-9.5, 7.5, 2.5], dir: [0.6, 0.35, 1], d: 24 } as CamAnchor,
  // the starboard engine with its revolution counter: the cylinders, the cranks and the dial all in frame
  gaugeWide: { look: [5.2, 10.6, Z + 2.0], dir: [0.2, 0.1, 1], d: 15 } as CamAnchor,
  // the boiler fronts seen from the gap between the two engines, a little above: the furnace doors glowing
  // the aft low-pressure cylinder cut open, from outboard and above: its spent steam dropping into the fat exhaust pipe
  lpOut: { look: [tripleCyl(3).x - 1.0, tripleCyl(3).y0 + 0.4, Z - 0.6], dir: [0.25, 0.45, 1], d: 12 } as CamAnchor,
  // both exhaust pipes running aft to the steel bulkhead between the engine room and the turbine room
  pipeWall: { look: [TITANIC.bulkheadX + 0.4, 8.6, 0.5], dir: [1, 0.8, 0.15], d: 17 } as CamAnchor,
  boilersWide: { look: [BOILERS_X - 1.5, 3.0, 0], dir: [-0.77, 0.63, 0], d: 12 } as CamAnchor,
  // the high-pressure cylinder with its piston rod, crosshead and crank below it: the whole stroke in frame
  hpWhole: { look: [tripleCyl(1).x, 6.2, Z], dir: [0.2, 0.1, 1], d: 16 } as CamAnchor,
};

/** the pose `k` times an anchor's medium distance away (wide 2.1, close 0.5) */
export const poseAt = (a: CamAnchor, k = 1): { pos: V3; look: V3 } => {
  const l = Math.hypot(...a.dir) || 1, d = a.d * k;
  return { pos: [a.look[0] + (a.dir[0] / l) * d, a.look[1] + (a.dir[1] / l) * d, a.look[2] + (a.dir[2] / l) * d], look: a.look };
};
/** "?" on the plating just ahead of the middle propeller, over its shaft (stern-local) */
export const ASK_AT: [number, number] = [3, 6.2];
/** the forward end of the middle propeller's shaft inside the hull (world), where its own engine would be */
export const SHAFT_END: V3 = [STERN_AT[0] + 13, STERN_AT[1] + 4.6, 0];

const ROOM = { top: "#131a24", bottom: "#05070b", glow: "rgba(255,190,120,0.06)" };
const SEA = { top: "#0f4c5c", bottom: "#02141c", glow: "rgba(120,220,255,0.08)" };

export type RoomProps = {
  f: number; children?: React.ReactNode; overlay?: React.ReactNode;
  /** both engines' crank angle */
  crank?: number;
  starboard?: Partial<TripleEngineProps>;
  port?: Partial<TripleEngineProps>;
  turbine?: Partial<TurbineLPProps>;
  /** the bulkhead see-through (0 solid steel, 1 glass-like), a glowing ? on it */
  bulkhead?: number; ask?: number;
  /** the furnace glow */
  fire?: number;
  /** steam along the main pipe to the starboard HP / IP / LPs, and along both exhausts to the turbine (0..1 each) */
  main?: number; mainTo?: "hp" | "ip" | "lp"; exhaust?: number;
  dof?: number;
  /** words the engines and the turbine punch on */
  hit?: number[];
};

/** The engine room: both engines on the tank top, the boilers forward, the bulkhead aft and the turbine beyond it. */
export const Room: React.FC<RoomProps> = ({ f, children, overlay, crank = 0, starboard = {}, port = {}, turbine = {}, bulkhead = 0, ask = 0, fire = 0.5, main = 0, mainTo = "lp", exhaust = 0, dof = 0.02, hit = [] }) => {
  const see = Math.round(Math.min(1, Math.max(0, bulkhead)) * 10) / 10;
  return (
    <Stage3D backdrop={ROOM} floor="reflect" bloom={0.5} dof={dof} blur={0.8} light={1.0} threshold={0.96} fog={{ color: "#0b1016", near: 30, far: 120 }} overlay={overlay}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[12, 30, 24]} intensity={1.9} color="#fff1dc" castShadow />
      <pointLight position={[BOILERS_X - 3, 4, 0]} intensity={60 * (0.5 + fire)} distance={30} color="#ff8a3a" />
      <pointLight position={[0, 14, 10]} intensity={80} distance={40} color="#ffe2b8" />
      <pointLight position={[-14, 9, 6]} intensity={50} distance={30} color="#9fd4ff" />
      {/* the tank-top floor plates */}
      <mesh position={[-4, -0.01, 0]} material={steel("#3a4046")} receiveShadow><boxGeometry args={[60, 0.02, 24]} /></mesh>
      <TripleEngine f={f} crank={crank} side={1} position={[0, 0, Z]} {...starboard} hit={[...hit, ...([] as number[]).concat(starboard.hit ?? [])]} />
      <TripleEngine f={f} crank={crank + 0.9} side={-1} position={[0, 0, -Z]} {...port} />
      <BoilerFace n={3} fire={fire} f={f} position={[BOILERS_X, 0, 0]} rotation-y={Math.PI} />
      {/* the exhaust pipes from both engines aft to the turbine, the main steam pipes forward to the boilers */}
      {([1, -1] as const).map((sd) => {
        const p = exhaustPath(sd);
        return <PipeRun key={`ex${sd}`} points={p} r={0.62} material={exhaust > 0.03 ? shine("#5f9fd0", exhaust) : paintedMetal("#56605f")} />;
      })}
      {/* the watertight bulkhead: plates with vertical stiffeners, the pipes' glands through it */}
      <group position={[TITANIC.bulkheadX, 0, 0]}>
        <mesh position={[0, 7, 0]} material={see > 0.05 ? xray("#9fd4ff", 0.25 + 0.5 * (1 - see)) : paintedMetal("#434b50")} receiveShadow><boxGeometry args={[0.12, 14, 24]} /></mesh>
        {see < 0.6 && Array.from({ length: 11 }, (_, i) => (
          <mesh key={`sf${i}`} position={[0.25, 7, -10 + i * 2]} material={paintedMetal("#3b4246")}><boxGeometry args={[0.4, 14, 0.12]} /></mesh>
        ))}
        {ask > 0.03 && (
          <group position={[0.5, 10.5, 0]} rotation-y={Math.PI / 2}>
            <mesh rotation-z={-0.3 * Math.PI} material={glow(TITANIC.colors.warm, 0.85 * ask)}><torusGeometry args={[0.8, 0.18, 10, 28, Math.PI * 1.3]} /></mesh>
            <mesh position={[0.07, -1.15, 0]} material={glow(TITANIC.colors.warm, 0.85 * ask)}><cylinderGeometry args={[0.18, 0.18, 0.7, 10]} /></mesh>
            <mesh position={[0.07, -1.9, 0]} material={glow(TITANIC.colors.warm, 0.85 * ask)}><sphereGeometry args={[0.22, 12, 10]} /></mesh>
          </group>
        )}
      </group>
      <TurbineLP f={f} position={TURB_AT} {...turbine} hit={[...hit, ...([] as number[]).concat(turbine.hit ?? [])]} />
      {/* a maker's plate on the turbine's casing side */}
      <mesh position={[TURB_AT[0] + 2.2, TURB_AT[1] - 1.3, TITANIC.turbineR1 + 0.35]} rotation-x={0.35}><BevelGeometry args={[1.4, 0.55, 0.05]} radius={0.03} /><meshStandardMaterial color="#c9a24a" metalness={0.9} roughness={0.3} /></mesh>
      {main > 0.01 && <SteamFlow path={steamPath(1, mainTo)} f={f} k={main} n={220} speed={0.016} size={0.22} spread={0.22} color={TITANIC.colors.hot} seed="main" />}
      {exhaust > 0.01 && ([1, -1] as const).map((sd) => (
        <SteamFlow key={`xf${sd}`} path={exhaustPath(sd)} f={f} k={exhaust} n={160} speed={0.012} size={0.24} spread={0.3} color={TITANIC.colors.pale} opacity={0.75} seed={`xf${sd}`} />
      ))}
      {children}
    </Stage3D>
  );
};

export type SeaProps = { f: number; children?: React.ReactNode; overlay?: React.ReactNode; stern?: Partial<TitanicSternProps>; dof?: number; hit?: number[] };

/** Under Titanic's stern in the dark green sea. */
export const Sea: React.FC<SeaProps> = ({ f, children, overlay, stern = {}, dof = 0.02, hit = [] }) => (
  <Stage3D backdrop={SEA} floor={false} bloom={0.6} dof={dof} blur={0.8} light={1.0} threshold={0.92} fog={{ color: "#0b3a47", near: 18, far: 95 }} overlay={overlay}>
    <ambientLight intensity={0.55} color="#8fd6e6" />
    <directionalLight position={[-20, 40, 18]} intensity={1.8} color="#d6f4ff" castShadow />
    <pointLight position={[STERN_AT[0] - 10, 0, 10]} intensity={70} distance={40} color="#9fe8ff" />
    <pointLight position={[STERN_AT[0] + 2, -2, -8]} intensity={40} distance={30} color="#ffd9a0" />
    <group position={STERN_AT}><TitanicStern f={f} {...stern} hit={[...hit, ...([] as number[]).concat(stern.hit ?? [])]} /></group>
    <group position={[STERN_AT[0], 0, 0]}><UnderSea f={f} /></group>
    {children}
  </Stage3D>
);

/** propeller angles at frame f: the wing propellers at 75 rpm and the middle at 165 look slow and fast on screen */
export const props = (f: number, midFast = 1) => ({ wing: f * 0.09, mid: f * (0.09 + 0.16 * midFast) });
export const crankAt = (f: number, speed = 0.09) => f * speed;
export default IllTag;
