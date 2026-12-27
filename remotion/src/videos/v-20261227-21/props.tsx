// Shared bits for v-20261227-21 (how one steel arresting wire on a US Navy carrier stops a landing F/A-18 Hornet):
// the landing deck at sea with the jet held at the origin while the deck runs back under it (so the camera anchors
// ride with the jet), the engine room below deck round the arresting engine, the word camera, the tags and small
// helpers. Geometry only: no figures here; every figure comes from params.fig in the beat files.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  BevelGeometry, cue, glow, mat, Motes, paintedMetal, punch, Stage3D, steel, wordCamera,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";
import {
  ArrestingEngine, CarrierDeck, DeckApron, DECK, deckCablePath, ENG, engPoint, Hornet, hornetPoint, Sea,
  type ArrestingEngineProps, type CarrierDeckProps, type HornetProps,
} from "../../three/Carrier";

type Mat = ReturnType<typeof mat>;

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** The jet's origin height over the deck (its wheels on the deck top). */
export const JET_Y = 2.0;
/** The wire the jet takes (the third of four, as most landings aim for). */
export const WIRE = 2;
export const WIRE_X = DECK.wires[WIRE];
/** The hook's point in the world (the jet at the origin, hook down on the deck). */
export const HOOK_W: V3 = add(hornetPoint("hookTip", { hook: 1 }), [0, JET_Y, 0]);
/** The jet's deck x when its hook has pulled the wire `pull` metres (the deck moves by minus this). */
export const jetX = (pull: number) => WIRE_X + pull - HOOK_W[0];

/** The arrest across the hook and the grab: metres of pull at a story frame `g` from the hook's frame 0 (slowed for
 * the picture: the real stop takes about two seconds). */
export const HOOK_LEN = 169;
export function arrestPull(g: number): number {
  return 7 + 0.075 * g + 6 * (1 - Math.exp(-g / 90));
}

/** A bevelled box. */
export const Box: React.FC<{ args: V3; radius?: number; position?: V3; rotY?: number; rotX?: number; rotZ?: number; material: Mat; castShadow?: boolean; receiveShadow?: boolean }> = ({
  args, radius = 0.02, position, rotY = 0, rotX = 0, rotZ = 0, material, castShadow, receiveShadow,
}) => (
  <mesh position={position} rotation={[rotX, rotY, rotZ]} material={material} castShadow={castShadow} receiveShadow={receiveShadow}>
    <BevelGeometry args={args} radius={Math.max(0.008, radius)} />
  </mesh>
);

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks). */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor>, cams?: WordCam[], fov = 38): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  const keys = wordCamera(p.beat.events, list, anchors, 30, fov);
  for (let i = 2; i < keys.length; i += 2) {
    const start = keys[i - 1]!, land = keys[i]!;
    if (land.cut || start.f >= land.f) continue;
    const next = keys[i + 1]?.f;
    land.f = Math.max(land.f, Math.min(start.f + 30, next !== undefined ? next - 4 : start.f + 30));
    if (next === undefined) land.f = Math.max(start.f + 6, Math.min(land.f, p.beat.frames - 3));
  }
  return keys;
}

/** The "ILLUSTRATION" tag, top right under the corner logo's row. */
export const IllTag: React.FC<{ text?: string }> = ({ text = "ILLUSTRATION" }) => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    {text}
  </div>
);

/** A white flash over the frame (a cut on a word). */
export const Flash: React.FC<{ k: number }> = ({ k }) => (k > 0.01 ? <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${Math.min(0.85, k)})` }} /> : null);

// ---- the deck at sea -------------------------------------------------------------------------------------------------

/** Camera anchors on the deck, the jet at the origin (world). The jet points +x; the port slots are at z = -16. */
export const DECK_A: Record<string, CamAnchor> = {
  /** the hook on the wire, the near (port) leg of the V and its slot behind, from high behind the port side */
  hook: { look: [-6.0, 0.9, -1.6], dir: [-0.62, 0.66, -0.5], d: 40 },
  /** the whole jet with the V behind it */
  jet: { look: [-3, 0.8, -2.5], dir: [-0.55, 0.72, -0.55], d: 42 },
}

/** The landing deck at sea in daylight. `X` is the jet's deck x (the deck, sea and sky run back by it so the jet stays
 * at the origin; `Y` lowers it under a jet still in the air); `deck` the deck's props (its `hookAt` in the deck's frame); `under` is drawn in the deck's frame,
 * children in the world (the jet's frame). */
/* The deck stage runs without bloom: with the Hornet seen from about 30 m or more, the bloom pass blacked out most
 * of the frame (a non-finite pixel spreading through its blur chain; bloom 0 or post off cleared it, 2026-12-27). */
export const DeckWorld: React.FC<{
  f: number; X: number; Y?: number; deck?: CarrierDeckProps; hit?: number[]; under?: React.ReactNode; overlay?: React.ReactNode; children?: React.ReactNode;
  dof?: number; light?: number; apron?: number;
}> = ({ f, X, Y = 0, deck = {}, hit, under, overlay, children, dof = 0.1, light = 0.5, apron = 90 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#3d6ea8", bottom: "#b8d0e2", glow: "rgba(255,255,255,0.06)" }} floor={false} bloom={0} dof={dof} blur={0.6}
      light={light} keyFrom={[14, 26, 10]} shadowBox={18} threshold={0.97} fog={{ color: "#a3bfd3", near: 140, far: 390 }} overlay={overlay}>
      <directionalLight position={[30, 50, 20]} intensity={0.9} color="#fff1dc" />
      <directionalLight position={[-25, 30, -45]} intensity={0.7} color="#dfe9f5" />
      <hemisphereLight args={["#b1cdea", "#2a4256", 0.55]} />
      <group position={[-X, -Y, 0]}>
        <group position={[0, -18, 0]}><Sea t={f * 10} speed={1} /></group>
        {/* (no cloud cards: they blacked out the frame from the deck cameras) */}
        <CarrierDeck f={f} thick={2.6} {...deck} hit={hit ?? deck.hit} />
        <DeckApron len={apron} />
        {under}
      </group>
      {children}
    </Stage3D>
  </Freeze>
);

/** The Hornet at the origin over the deck: `dy` squashes it onto its legs, `pitch` (radians, + nose up) about the
 * main wheels. */
export const Jet: React.FC<HornetProps & { dy?: number; pitch?: number; x?: number; children?: React.ReactNode }> = ({ dy = 0, pitch = 0, x = 0, children, ...h }) => (
  <group position={[x - 1.5, JET_Y + dy - 1.6, 0]} rotation-z={pitch}>
    <group position={[1.5, 1.6, 0]}><Hornet {...h} />{children}</group>
  </group>
);

/** Glowing dots running along a polyline from `pts[0]` toward the end, `speed` lengths a frame: cable moving. */
export function flowDots(pts: V3[], f: number, n: number, speed: number, seed = 0): V3[] {
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!, b = pts[i]!;
    seg.push(seg[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  }
  const L = seg[seg.length - 1]! || 1;
  const out: V3[] = [];
  for (let k = 0; k < n; k++) {
    const s = ((((k + seed * 0.37) / n + f * speed) % 1) + 1) % 1 * L;
    let i = 1;
    while (i < seg.length - 1 && seg[i]! < s) i++;
    const a = pts[i - 1]!, b = pts[i]!;
    const u = (s - seg[i - 1]!) / ((seg[i]! - seg[i - 1]!) || 1);
    out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]);
  }
  return out;
}

/** The purchase cable's path from a slot down under the deck (deck frame), slot end first. */
export const cablePath = (side: 1 | -1 = -1): V3[] => deckCablePath(WIRE, side);

// ---- the engine room below deck --------------------------------------------------------------------------------------

/** Camera anchors in the engine room (the engine's frame: floor y = 0, the cylinder along x, the crosshead at +x; the
 * camera mostly looks down the engine's length from its crosshead end so it runs up the tall frame). */
export const ENG_A: Record<string, CamAnchor> = {
  /** the whole room and the engine, from high over the crosshead end */
  room: { look: [-0.5, 1.2, -0.4], dir: [0.95, 0.75, 0.55], d: 9.5 },
  /** the engine, cylinder to crosshead */
  engine: { look: [0.5, 1.2, 0], dir: [0.9, 0.85, 0.75], d: 12 },
  /** the crosshead and its sheave banks */
  sheaves: { look: [4.6, 1.3, 0.2], dir: [0.55, 0.55, 1], d: 9 },
  /** the cylinder and ram */
  cylinder: { look: [-1.6, 1.3, 0], dir: [0.35, 0.6, 1], d: 14 },
  /** the control valve and the accumulator at the cylinder's far end */
  valve: { look: [-6.6, 1.3, -0.8], dir: [-0.15, 0.55, 1], d: 8 },
  /** the meter on its post by the crosshead rails */
  meter: { look: [3.2, 2.1, 2.4], dir: [0.35, 0.3, 1], d: 5 },
};

/** The pull meter's post by the guide rails (engine frame) and its face's centre. */
export const METER_AT: V3 = [3.2, 0, 2.4];
export const METER_FACE: V3 = [3.2, 2.1, 2.47];

/** The engine room: a steel floor with plates and a walkway line, the back bulkhead with frames, stiffeners and pipe
 * runs, an end bulkhead, the deckhead with beams and lamps (the cable from the engine goes up through it), dust in the
 * light. The engine itself goes in as a child (engine frame). */
export const EngineRoom: React.FC<{ f: number; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number; light?: number; lamps?: number; bloom?: number }> = ({
  f, overlay, children, dof = 0.14, light = 0.55, lamps = 1, bloom = 0.6,
}) => {
  const wall = paintedMetal("#8d9a92");
  const wallD = paintedMetal("#6f7d75");
  const band = paintedMetal("#4f6a5d");
  const floorM = steel("#4e5459");
  const beam = paintedMetal("#9aa3a6");
  const lampM = glow("#fff1d2", 0.9 * lamps);
  const H = 5.6, BZ = -5.2;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#1b2128", bottom: "#0b0e12", glow: "rgba(255,220,170,0.06)" }} floor={false} bloom={bloom} dof={dof} blur={0.6}
        light={light} keyFrom={[8, 14, 10]} shadowBox={11} threshold={0.95} fog={{ color: "#20262c", near: 18, far: 60 }} overlay={overlay}>
        <hemisphereLight args={["#c9d6e0", "#2a2622", 0.5]} />
        {[-6, 0, 6].map((x) => <pointLight key={x} position={[x, H - 0.6, 0.5]} intensity={22 * lamps} distance={16} decay={1.5} color="#ffe6c4" />)}
        <Motes f={f} spec={{ c: [0, 2.5, 0], r0: 2, r1: 9, size: 0.02, n: 1400, color: "#ffe6c4" }} opacity={0.6} />
        {/* floor plates with seams and a yellow walkway line */}
        <mesh position={[0, -0.03, 0]} rotation-x={-Math.PI / 2} material={floorM} receiveShadow><planeGeometry args={[34, 14]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <mesh key={`fs${i}`} position={[-16.5 + i * 3, -0.025, 0]} rotation-x={-Math.PI / 2} material={paintedMetal("#33373b")}><planeGeometry args={[0.03, 14]} /></mesh>)}
        <mesh position={[0, -0.02, 4.4]} rotation-x={-Math.PI / 2} material={paintedMetal("#d6b12a")}><planeGeometry args={[34, 0.16]} /></mesh>
        {/* the back bulkhead: plating, frames every 1.5 m, a painted band, pipe runs, a valve wheel, a hatch */}
        <mesh position={[0, H / 2, BZ]} material={wall} receiveShadow><planeGeometry args={[34, H]} /></mesh>
        <mesh position={[0, 1.0, BZ + 0.02]} material={band}><planeGeometry args={[34, 0.6]} /></mesh>
        {Array.from({ length: 23 }, (_, i) => <Box key={`fr${i}`} args={[0.14, H, 0.24]} radius={0.02} position={[-16.5 + i * 1.5, H / 2, BZ + 0.12]} material={wallD} castShadow />)}
        {([[H - 0.9, "#c9a227", 0.16], [H - 1.4, "#3d6fb0", 0.12], [3.0, "#7d858c", 0.2], [2.4, "#b0463c", 0.09]] as [number, string, number][]).map(([y, c, r], i) => (
          <mesh key={`p${i}`} position={[0, y, BZ + 0.45 + r]} rotation-z={Math.PI / 2} material={paintedMetal(c)} castShadow><cylinderGeometry args={[r, r, 34, 16]} /></mesh>
        ))}
        {[-9, -3, 3, 9].map((x) => (
          <group key={`cl${x}`}>
            {[H - 0.9, H - 1.4, 3.0].map((y) => <mesh key={y} position={[x, y, BZ + 0.5]} rotation-z={Math.PI / 2} material={steel("#a1a7ad")}><cylinderGeometry args={[0.24, 0.24, 0.08, 16]} /></mesh>)}
          </group>
        ))}
        <group position={[-10.5, 1.7, BZ + 0.08]}>
          <Box args={[1.1, 1.9, 0.08]} radius={0.04} material={paintedMetal("#56646b")} />
          <mesh position={[0.35, 0, 0.06]} rotation-x={Math.PI / 2} material={steel("#b0b6bc")}><torusGeometry args={[0.12, 0.025, 8, 18]} /></mesh>
        </group>
        <group position={[10.2, 2.4, BZ + 0.08]}>
          <Box args={[1.2, 0.8, 0.06]} radius={0.02} material={paintedMetal("#d6b12a")} />
          <Box args={[1.0, 0.6, 0.02]} radius={0.01} position={[0, 0, 0.04]} material={paintedMetal("#1c1f22")} />
        </group>
        {/* the end bulkhead behind the valve end */}
        <mesh position={[-15, H / 2, 0]} rotation-y={Math.PI / 2} material={wall}><planeGeometry args={[14, H]} /></mesh>
        {/* the deckhead: plating, beams, lamps (the flight deck is above it) */}
        {/* deckhead beams and lamps along the back bulkhead's top only: the room is cut open above for the camera */}
        {Array.from({ length: 9 }, (_, i) => <Box key={`bm${i}`} args={[0.3, 0.5, 1.2]} radius={0.03} position={[-16 + i * 4, H - 0.25, BZ + 0.6]} material={beam} castShadow />)}
        {[-6, 0, 6].map((x) => <Box key={`lp${x}`} args={[1.6, 0.08, 0.35]} radius={0.02} position={[x, H - 0.55, BZ + 0.8]} material={lampM} />)}
        {children}
      </Stage3D>
    </Freeze>
  );
};

/** The arresting engine in the room, with its pull meter post (`meter` 0..1 needle, `meterLit`). */
export const Engine: React.FC<ArrestingEngineProps & { meter?: number; meterLit?: number; meterOn?: boolean; children?: React.ReactNode }> = ({
  meter = 0, meterLit = 0, meterOn = true, children, ...e
}) => (
  <group>
    <ArrestingEngine {...e} />
    {meterOn && (
      <group position={METER_AT}>
        <Box args={[0.16, 1.8, 0.16]} radius={0.02} position={[0, 0.9, 0]} material={paintedMetal("#56646b")} castShadow />
        <Box args={[0.5, 0.06, 0.5]} radius={0.02} position={[0, 0.03, 0]} material={paintedMetal("#4d5860")} />
        <PullMeter at={[0, 2.1, 0.07]} needle={meter} lit={meterLit} />
      </group>
    )}
    {children}
  </group>
);

/** A round gauge facing +z: chrome bezel, a pale face with a scale arc, a red needle at `needle` 0..1, an amber arc on
 * the scale from 0 to the needle when `lit`. */
export const PullMeter: React.FC<{ at: V3; needle: number; lit?: number; r?: number; mark?: number }> = ({ at, needle, lit = 0, r = 0.42, mark }) => {
  const a0 = Math.PI * 1.25, sweep = Math.PI * 1.5;
  const n = Math.max(0, Math.min(1, needle));
  const ang = a0 - sweep * n;
  const ticks = Array.from({ length: 11 }, (_, i) => a0 - (sweep * i) / 10);
  return (
    <group position={at}>
      <mesh rotation-x={Math.PI / 2} material={steel("#c5cbd1")} castShadow><cylinderGeometry args={[r * 1.08, r * 1.08, 0.1, 40]} /></mesh>
      <mesh position={[0, 0, 0.052]} material={mat("white", "#efece3", { roughness: 0.6 })}><circleGeometry args={[r, 40]} /></mesh>
      {ticks.map((t, i) => (
        <mesh key={i} position={[Math.cos(t) * r * 0.82, Math.sin(t) * r * 0.82, 0.056]} rotation-z={t} material={paintedMetal("#1b1d20")}>
          <boxGeometry args={[i % 5 ? 0.06 : 0.1, 0.014, 0.004]} />
        </mesh>
      ))}
      {lit > 0.02 && <mesh position={[0, 0, 0.055]} rotation-z={ang} material={glow("#ffb340", 0.5 + 0.5 * lit)}><ringGeometry args={[r * 0.6, r * 0.7, 40, 1, 0, Math.max(0.01, a0 - ang)]} /></mesh>}
      {mark !== undefined && (
        <mesh position={[Math.cos(a0 - sweep * mark) * r * 0.92, Math.sin(a0 - sweep * mark) * r * 0.92, 0.058]} rotation-z={a0 - sweep * mark} material={glow("#38e1ff", 0.9)}>
          <boxGeometry args={[0.12, 0.04, 0.004]} />
        </mesh>
      )}
      <group position={[0, 0, 0.065]} rotation-z={ang - Math.PI / 2}>
        <mesh position={[0, r * 0.38, 0]} material={paintedMetal("#c2372d")}><boxGeometry args={[0.024, r * 0.8, 0.006]} /></mesh>
      </group>
      <mesh position={[0, 0, 0.07]} rotation-x={Math.PI / 2} material={steel("#3a3f45")}><cylinderGeometry args={[0.035, 0.035, 0.02, 16]} /></mesh>
    </group>
  );
};

/** The engine's setting dial on its post by the control valve (engine frame), facing the room (+z). */
export const DIAL_POST: V3 = [-5.6, 0, 1.7];
export const DIAL_FACE: V3 = [-5.6, 1.95, 1.77];
/** The jet's setting on the dial (the needle's mark, 0..1). */
export const SET_MARK = 0.62;
export const SetDial: React.FC<{ needle: number; lit?: number; mark?: boolean; wheel?: number; f?: number; hit?: number[] }> = ({ needle, lit = 0, mark = true, wheel = 0, f = 0, hit }) => (
  <group position={DIAL_POST} scale={1 + 0.04 * punch(f, hit)}>
    <Box args={[0.9, 1.55, 0.3]} radius={0.04} position={[0, 0.78, -0.05]} material={paintedMetal("#56646b")} castShadow />
    <Box args={[1.0, 0.06, 0.45]} radius={0.02} position={[0, 0.03, 0]} material={paintedMetal("#4d5860")} />
    <Box args={[0.95, 0.95, 0.12]} radius={0.04} position={[0, 1.95, 0]} material={paintedMetal("#6a777f")} castShadow />
    <PullMeter at={[0, 1.95, 0.08]} needle={needle} lit={lit} mark={mark ? SET_MARK : undefined} />
    {/* the setting wheel on the post's side, turned by `wheel` (radians) */}
    <group position={[0.5, 1.05, 0.05]} rotation-x={wheel}>
      <mesh rotation-y={Math.PI / 2} material={paintedMetal("#c2372d")}><torusGeometry args={[0.26, 0.03, 8, 28]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} rotation-x={(i * Math.PI) / 3} material={paintedMetal("#c2372d")}><boxGeometry args={[0.03, 0.52, 0.025]} /></mesh>)}
      <mesh rotation-z={Math.PI / 2} material={steel("#b0b6bc")}><cylinderGeometry args={[0.05, 0.05, 0.12, 12]} /></mesh>
    </group>
  </group>
);

export { DECK, ENG, engPoint, hornetPoint, deckCablePath };
export default IllTag;
