// Shared bits for v-20261229-22 (SpaceX's Starship SN15 belly flop): the two places (high above the cloud deck in
// daylight, and the landing pad at Boca Chica), the word camera with gentle glides, the ship's world points for a pose,
// and small pieces (the "?", air streaks, the illustration tag). Geometry only: no figures typed here.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  cue, Label3D, SkyBall, SN, snPoint, snWorld, Stage3D, Starship, StarshipPose, TECH, TestPad, wordCamera,
  type CamAnchor, type CamKey, type StarshipProps, type V3, type WordCam,
} from "../../three/index";
import { CloudDeck } from "../../three/daylight/rocket";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const c01 = (x: number) => Math.min(1, Math.max(0, x));
/** A value through keyframes [frame, value], eased between them and held outside. */
export function keys(f: number, ks: [number, number][], e = Easing.inOut(Easing.cubic)): number {
  if (f <= ks[0]![0]) return ks[0]![1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1] = ks[i]!, [f0, v0] = ks[i - 1]!;
    if (f <= f1) return v0 + (v1 - v0) * e((f - f0) / Math.max(1, f1 - f0));
  }
  return ks[ks.length - 1]![1];
}

// ---- camera ----------------------------------------------------------------------------------------------------

/** A camera key on an anchor at a size factor (1 = the anchor's own distance). */
export function shot(a: CamAnchor, f: number, s = 1, fov = 38): CamKey {
  const l = Math.hypot(a.dir[0], a.dir[1], a.dir[2]) || 1;
  const d = a.d * s;
  return { f, pos: [a.look[0] + (a.dir[0] / l) * d, a.look[1] + (a.dir[1] / l) * d, a.look[2] + (a.dir[2] / l) * d], look: a.look, fov };
}

/** A world point placed in screen terms for an anchor: `rx` metres to screen right, `uy` metres to screen up,
 * `toward` metres toward the camera, from the anchor's look point. Keeps a second thing beside the hero in frame. */
export function beside(a: CamAnchor, rx: number, uy: number, toward = 0): V3 {
  const l = Math.hypot(a.dir[0], a.dir[1], a.dir[2]) || 1;
  const d: V3 = [a.dir[0] / l, a.dir[1] / l, a.dir[2] / l];
  const fw: V3 = [-d[0], -d[1], -d[2]];
  // right = fw x Y, up = right x fw
  let r: V3 = [-fw[2], 0, fw[0]];
  const rl = Math.hypot(r[0], r[2]) || 1; r = [r[0] / rl, 0, r[2] / rl];
  const u: V3 = [r[1] * fw[2] - r[2] * fw[1], r[2] * fw[0] - r[0] * fw[2], r[0] * fw[1] - r[1] * fw[0]];
  return [a.look[0] + r[0] * rx + u[0] * uy + d[0] * toward, a.look[1] + r[1] * rx + u[1] * uy + d[1] * toward, a.look[2] + r[2] * rx + u[2] * uy + d[2] * toward];
}

/** Frames a framing change glides over. */
export const GLIDE = 30;
/** params.camera → Camera3D keys: the kit's word camera, each glide given room to land. */
export function camKeys(p: SceneProps, A: Record<string, CamAnchor>, fov = 38): CamKey[] {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ks = wordCamera(p.beat.events, cams, A, 30, fov);
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!, prev = ks[i - 1]!;
    if (k.cut || !k.ease || prev.f >= k.f) continue;
    const nextF = ks[i + 1]?.f ?? p.beat.frames;
    k.f = Math.max(k.f, Math.min(prev.f + GLIDE, nextF - 2, p.beat.frames - 3));
  }
  return ks;
}

/** Turn the camera glide that starts on frame `f` into a hard cut there (for a jump across the scene, where a glide
 * would sweep through other things). */
export function cutAt(ks: CamKey[], f: number): CamKey[] {
  const i = ks.findIndex((k, j) => j > 0 && k.f === f && !k.cut && ks[j + 1] && !ks[j + 1]!.cut);
  if (i < 0) return ks;
  const land = { ...ks[i + 1]!, f, cut: true, ease: undefined };
  return [...ks.slice(0, i), land, ...ks.slice(i + 2)];
}

/** The flat falling ship's anchors (its centre of mass at the origin, belly down, nose toward +x). */
export const FLAT = {
  /** the whole ship from above and ahead of the nose, three-quarters, so it runs corner to corner over the clouds */
  ship: { look: [8, -2, 0] as V3, dir: [0.85, 0.75, 0.4] as V3, d: 90 },
  /** the engine bay from behind, a little above */
  bay: { look: snWorld(snPoint("engines")), dir: [-1, 0.25, 0.7] as V3, d: 26 },
  /** below the belly, looking up along it */
  belly: { look: [8, -5, 0] as V3, dir: [0.85, -0.7, 0.42] as V3, d: 80 },
};

// ---- the places ---------------------------------------------------------------------------------------------------

const DAY = { top: "#1f5fae", bottom: "#a9cdef", glow: "rgba(255,255,255,0)" };
const GREY = { top: "#56677d", bottom: "#c7cfd6", glow: "rgba(255,255,255,0.06)" };

/** High above a white cloud deck in daylight; the ship (or anything) at the origin, the deck `deck` metres below,
 * sliding up with `rise` (the fall seen from beside the ship). `dark` 0..1 deepens the sky at the top. */
export const Sky3D: React.FC<{
  f: number; deck?: number; rise?: number; dark?: number; children?: React.ReactNode; overlay?: React.ReactNode; dof?: number;
  /** false: no cloud deck (a cut inside the beat to the pad: put <TestPad/> in the children) */
  clouds?: boolean;
}> = ({ f, deck = 48, rise = 0, dark = 0, children, overlay, dof = 0.06, clouds = true }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={DAY} floor={false} bloom={0.45} dof={dof} blur={0.6} light={0.8} threshold={1} exposure={1.0}
      grade={{ base: "day", contrast: 0.45, saturation: 1.1 }} vignette={0.25} fog={{ color: "#cfe0f0", near: 220, far: 900 }} overlay={overlay} shadowBox={40}>
      <directionalLight position={[60, 90, 50]} intensity={2.4} color="#fff3e2" castShadow />
      <directionalLight position={[-50, -30, -40]} intensity={0.7} color="#cfe3ff" />
      <hemisphereLight args={["#bcd6f5", "#ffffff", 0.55]} />
      <SkyBall kind={clouds ? "above" : "ground"} />
      {clouds && <CloudDeck y={-deck + rise} f={f} n={120} spread={300} />}
      {clouds && <CloudDeck y={-deck - 22 + rise} f={f} n={40} spread={340} />}
      {children}
    </Stage3D>
  </Freeze>
);

/** The landing pad at Boca Chica in daylight (or `grey` overcast): pad at y = 0, the sea behind. */
export const Pad3D: React.FC<{
  f: number; children?: React.ReactNode; overlay?: React.ReactNode; dof?: number; grey?: boolean; padGlow?: number;
}> = ({ f, children, overlay, dof = 0.06, grey = false, padGlow = 0 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={grey ? GREY : DAY} floor={false} bloom={0.45} dof={dof} blur={0.6} light={0.8} threshold={1} exposure={1.0}
      grade={{ base: "day", contrast: 0.45, saturation: grey ? 0.85 : 1.1 }} vignette={0.25} fog={{ color: grey ? "#c3cad1" : "#d6e4ee", near: 160, far: 700 }} overlay={overlay} shadowBox={50}>
      <directionalLight position={[70, 80, 60]} intensity={grey ? 1.4 : 2.4} color="#fff1dc" castShadow />
      <directionalLight position={[-60, 20, -50]} intensity={0.6} color="#cfe3ff" />
      <hemisphereLight args={["#bcd6f5", "#d9c79c", 0.55]} />
      <SkyBall kind="ground" />
      <TestPad f={f} glow={padGlow} />
      {children}
    </Stage3D>
  </Freeze>
);

/** A ship in a pose (`up` 0 flat, 1 upright) with its centre of mass at `at`. */
export const Ship: React.FC<{ at?: V3; up?: number; yaw?: number; ship?: StarshipProps; scale?: number; hit?: number | number[] }> = ({ at = [0, 0, 0], up = 0, yaw = 0, ship = {}, scale = 1, hit }) => (
  <group position={at} scale={scale}>
    <StarshipPose up={up} yaw={yaw}><Starship hit={hit} {...ship} /></StarshipPose>
  </group>
);

/** The ship's centre-of-mass height over the pad when it stands on its legs. */
export const STAND_Y = SN.cg + 1.0;

// ---- small pieces ------------------------------------------------------------------------------------------------

/** The big "?" over a point. */
export const Ask: React.FC<{ at: V3; start?: number; end?: number; px?: number; color?: string }> = ({ at, start = 0, end, px = 130, color = TECH.amber }) => (
  <Label3D at={at} offset={[0, 0.02, 0]} text="?" start={start} end={end} px={px} color={color} align="center" dot={0.001} />
);

/** White air streaks rushing past (upward when the ship falls): `n` thin lines round the origin within `r`, moving
 * up at `speed` m/frame, `k` how many show. Pure in f. */
export const Streaks: React.FC<{ f: number; speed: number; k?: number; r?: number; n?: number; h?: number; seed?: string; along?: number }> = ({ f, speed, k = 1, r = 40, n = 40, h = 120, seed = "st", along = 0 }) => {
  if (k < 0.02) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = ((i * 2.399) % (Math.PI * 2)), rr = r * (0.35 + 0.65 * (((i * 0.618) % 1)));
        const y = (((i * 37.1 + f * speed) % h) + h) % h - h / 2;
        const len = 6 + 8 * (((i * 0.37) % 1));
        return (
          <mesh key={`${seed}${i}`} position={[Math.cos(a) * rr + along * y, y, Math.sin(a) * rr]}>
            <boxGeometry args={[0.12, len, 0.12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={Math.round(0.55 * k * 10) / 10} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const FONT = "Poppins, sans-serif";
/** "ILLUSTRATION" pill at the top. */
export const IllTag: React.FC<{ top?: number; text?: string }> = ({ top = 250, text = "ILLUSTRATION" }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.55)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: FONT, fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      {text}
    </div>
  </div>
);

export default {};
