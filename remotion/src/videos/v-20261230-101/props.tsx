// Shared bits for v-20261230-101 (why the Blackbird leaked fuel on the ground): the jet in metres (the kit's Blackbird,
// ~2.4 m a unit, scaled up), a desert ramp at dawn with the jet on its gear, the high sky over a cloud deck for the
// climb, the speed run and the tanker, one belly seam seen close in the sky, and a museum hall open to daylight.
// Geometry and timing only: every figure comes from params.fig.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, PuffDeck, Stage3D, StarDome, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";
import { Blackbird } from "../../three/Blackbird";
import {
  BBR, BellyJoint, VaporPlume, BlackbirdGear, boomTip, Tanker, DesertRamp, Drips, FuelTrail, HeatSkin, MuseumHall, Puddle, SkinSeam, SkinStreaks, TankGlass,
} from "../../three/daylight/blackbirdramp";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** metres per Blackbird unit */
export const S = 2.4;
/** the jet's wing height above the ramp when parked (m) */
export const PARK_Y = -BBR.groundY * S;
/** a jet-frame point in metres on the ramp */
export const onRamp = (p: V3): V3 => [p[0] * S, p[1] * S + PARK_Y, p[2] * S];
/** a jet-frame point in metres in flight (jet at the origin) */
export const inAir = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];

export type JetLook = {
  gear?: boolean; see?: number; fuel?: number; lit?: number; cold?: number; heat?: number; streaks?: number;
  trail?: number; trailLen?: number; burn?: number; drips?: number; rate?: number; puddle?: number; trailDot?: number; heatGlow?: number; wall?: number; hit?: number | number[];
};
/** The Blackbird in metres with what this story adds to it. `f` the frame. */
export const Jet: React.FC<JetLook & { f: number; at?: V3; pitch?: number; roll?: number; yaw?: number; children?: React.ReactNode }> = ({
  f, at = [0, 0, 0], pitch = 0, roll = 0, yaw = 0, gear = false, see = 0, fuel = 0.85, lit = 1, cold = 0, heat = 0, streaks = 0,
  trail = 0, trailLen = 40, burn = 0, drips = 0, rate = 1.2, puddle = 0, trailDot = 1, heatGlow, wall = 0, hit, children,
}) => (
  <group position={at} rotation={[roll, yaw, pitch]}>
    <group scale={S}>
      <Blackbird f={f} burn={burn} hit={hit} />
      {gear && <BlackbirdGear />}
      <TankGlass see={see} fuel={fuel} lit={lit} cold={cold} wall={wall} />
      <HeatSkin heat={heat} intensity={heatGlow} />
      <SkinStreaks f={f} k={streaks} />
      <FuelTrail f={f} k={trail} len={trailLen} dot={trailDot} />
      <VaporPlume f={f} k={trail} len={trailLen} r1={0.2 + 1.3 * trail} opacity={0.32 + 0.35 * trail} />
      {drips > 0.02 && <Drips f={f} k={drips} rate={rate} />}
      {puddle > 0.01 && <Puddle k={puddle} />}
    </group>
    {children}
  </group>
);

/** The belly seam (jet frame) the close shots of the ramp look at. */
export const SEAM: V3 = BBR.seams[1]!;

/** Ramp anchors (metres, ramp at y = 0, jet parked nose +x at the origin). Front-quarter views from low on the ramp so
 * the long black jet foreshortens and fills the tall frame. */
export const RAMP: Record<string, CamAnchor> = {
  ramp: { look: [1, 2.6, 0], dir: [0.78, 0.16, 0.62], d: 30 },
  drip: { look: onRamp([SEAM[0], -0.62, SEAM[2]]), dir: [0.45, 0.12, 0.88], d: 12 },
  crew: { look: [-2, 1.6, 4.5], dir: [0.55, 0.16, 0.82], d: 16 },
  seam: { look: onRamp([SEAM[0], SEAM[1] - 0.05, SEAM[2]]), dir: [0.9, -0.1, 0.42], d: 8 },
  belly: { look: [1, 1.3, 0], dir: [0.92, -0.04, 0.38], d: 15 },
  /** low under the forward belly from in front of the near intake: the drop's whole fall and the puddle, nothing in the way */
  drip2: { look: onRamp([BBR.seams[0]![0], -0.6, BBR.seams[0]![2]]), dir: [0.82, 0.08, 0.56], d: 13 },
  /** the crew at the ladder beside the nose, seen from out on the ramp */
  crew2: { look: [7.4, 1.5, 3.0], dir: [0.3, 0.12, 0.95], d: 14 },
  /** the ground crewman by the forward puddle */
  wrench: { look: [5.2, 0.9, 2.2], dir: [0.55, 0.12, 0.83], d: 10 },
  /** under the belly from out beside the nose: the glass belly, the fuel inside and the gear, whole */
  belly2: { look: onRamp([0.2, -0.3, 0]), dir: [0.98, -0.06, 0.16], d: 13 },
  /** one forward belly seam from low in front of it: the crack in the belly skin and the drop leaving it */
  seam2: { look: onRamp([BBR.seams[0]![0], -0.38, BBR.seams[0]![2]]), dir: [0.72, -0.16, 0.68], d: 8 },
};
/** Air anchors (jet at the origin, flying +x). */
export const AIR: Record<string, CamAnchor> = {
  jet: { look: [0, 0, 0], dir: [0.42, 0.32, 0.85], d: 52 },
  climb: { look: [-3, 0, 0], dir: [-0.35, 0.22, 0.9], d: 56 },
  airliner: { look: [-14, -26, -8], dir: [0.2, 0.62, 0.9], d: 72 },
  wing: { look: [-5, 0.5, 4], dir: [0.25, 0.7, 0.75], d: 26 },
  edge: { look: inAir([-0.4, 0.05, 1.3]), dir: [0.5, 0.65, 0.65], d: 17 },
  gauge: { look: inAir([3.9, 0.35, 0]), dir: [0.5, 0.45, 0.75], d: 11 },
  cockpit: { look: inAir([3.9, 0.3, 0]), dir: [0.55, 0.35, 0.8], d: 10 },
  belly: { look: inAir([0, -0.3, 0]), dir: [0.3, -0.25, 0.92], d: 26 },
};
/** The seam's own close stage (SkinSeam in its frame, seam along z, outer face +y). */
export const SEAMCAM: Record<string, CamAnchor> = {
  seam: { look: [0, 0.1, 0], dir: [0.25, 1, 0.75], d: 12 },
  wing: { look: [0, 0, 0], dir: [0.25, 1, 0.75], d: 20 },
  /** low and along the seam: the crack runs away into depth between two riveted panels, the sky beyond */
  along: { look: [0, 0.05, -0.6], dir: [0.32, 0.42, 0.85], d: 8 },
  /** further back along it: both whole panels and their edges against the sky */
  along2: { look: [0, 0, -0.4], dir: [0.3, 0.55, 0.78], d: 13 },
};
/** The museum hall (jet parked at the origin, the open doors on +z). */
export const HALL: Record<string, CamAnchor> = {
  hall: { look: [-1, 3, 1], dir: [0.5, 0.12, 0.86], d: 28 },
  belly: { look: [0, 2.2, 1.5], dir: [0.4, -0.02, 0.92], d: 16 },
  seam: { look: onRamp([SEAM[0], SEAM[1] - 0.05, SEAM[2]]), dir: [0.3, -0.1, 0.95], d: 10 },
  /** low in front of the uncle and the child, the black jet over them */
  under: { look: [-4.4, 2.0, 6.6], dir: [0.6, 0.04, 0.8], d: 10 },
  /** the forward belly seam above them, from low in front of the near intake */
  seam0: { look: onRamp([BBR.seams[0]![0], -0.32, BBR.seams[0]![2]]), dir: [0.75, -0.2, 0.63], d: 9 },
};

/** Stretch each move of a word camera to land over `dur` frames (never past the next word's move), so long moves
 * glide in and settle instead of snapping in 0.8 s. */
export function slow(keys: CamKey[], dur = 40): CamKey[] {
  const out = keys.map((k) => ({ ...k }));
  for (let i = 1; i < out.length; i++) {
    const k = out[i]!, prev = out[i - 1]!;
    if (!k.ease || k.cut) continue;
    const next = out[i + 1]?.f ?? Infinity;
    k.f = Math.max(k.f, Math.min(prev.f + dur, next - 2));
  }
  return out;
}

/** params.camera → Camera3D keys (the kit's word camera: moves on the word, lands, parks). */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor>, cams?: WordCam[], fov = 38): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  return wordCamera(p.beat.events, list, anchors, 30, fov);
}

// ---- stages ------------------------------------------------------------------------------------------------------

/** The desert ramp at dawn: a warm low sun from the left-front, the sky blue overhead and peach at the horizon. */
export const RampStage: React.FC<{ f: number; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number }> = ({ f, overlay, children, dof = 0.1 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#4f84bd", bottom: "#f2c79a", glow: "rgba(255,190,130,0.12)" }} floor={false} bloom={0.4} dof={dof} blur={0.6} light={0.5}
      threshold={0.95} fog={{ color: "#e9c7a4", near: 140, far: 520 }} shadowBox={30} overlay={overlay}>
      <directionalLight position={[40, 26, 30]} intensity={1.35} color="#ffd9ae" castShadow />
      <hemisphereLight args={["#a8c6ea", "#6b5240", 0.55]} />
      <DesertRamp />
      {children}
    </Stage3D>
  </Freeze>
);

/** The high sky over a bright cloud deck streaming back by `speed` a frame; `y` the deck's height under the jet. */
export const SkyStage: React.FC<{ f: number; speed?: number; deck?: number; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number; high?: number }> = ({
  f, speed = 1.2, deck = -40, overlay, children, dof = 0.1, high = 0,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: high > 0.5 ? "#0c2f6a" : "#2f66ad", bottom: "#a8c9ec", glow: "rgba(200,225,255,0.08)" }} floor={false} bloom={0.5} dof={dof} blur={0.8} light={0.5}
      threshold={0.95} fog={{ color: "#a9c6e6", near: 90, far: 330 }} shadowBox={40} overlay={overlay}>
      <directionalLight position={[30, 40, 20]} intensity={1.25} color="#fff2df" castShadow />
      <hemisphereLight args={["#a9c8ee", "#56647a", 0.6]} />
      {high > 0.5 && <StarDome n={30} r={260} bright={0.15} f={f} />}
      <PuffDeck f={f} speed={speed} y={deck} z0={-150} zSpan={300} span={380} n={170} size={1.4} opacity={1} stretch={1.5} tint="#f6f8fb" shade="#9fb0c6" />
      <PuffDeck f={f} speed={speed * 1.4} y={deck - 26} z0={-180} zSpan={340} span={420} n={80} size={2.2} opacity={1} stretch={1.7} tint="#e9eef6" shade="#8e9fb6" />
      {children}
    </Stage3D>
  </Freeze>
);

/** The museum hall: daylight through the open doors on +z, the jet parked on its gear. */
export const HallStage: React.FC<{ f: number; overlay?: React.ReactNode; children?: React.ReactNode }> = ({ f, overlay, children }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#cfdbe8", bottom: "#f3e7d6", glow: "rgba(255,240,215,0.1)" }} floor={false} bloom={0.35} dof={0.08} blur={0.5} light={0.6}
      threshold={0.95} fog={{ color: "#e7e1d8", near: 80, far: 260 }} shadowBox={30} overlay={overlay}>
      <directionalLight position={[20, 22, 60]} intensity={1.2} color="#fff0d8" castShadow />
      <hemisphereLight args={["#e9eef5", "#8a8070", 0.7]} />
      <MuseumHall />
      {children}
    </Stage3D>
  </Freeze>
);

/** One seam close in the sky: the two panels big in frame, the cloud deck far below behind them. */
export const SeamStage: React.FC<{ f: number; gap: number; beads?: number; heat?: number; cold?: number; glassy?: number; overlay?: React.ReactNode; children?: React.ReactNode; speed?: number; hit?: number | number[] }> = ({
  f, gap, beads = 0, heat = 0, cold = 0, glassy = 0, overlay, children, speed = 1.4, hit,
}) => (
  <SkyStage f={f} speed={speed} deck={-30} overlay={overlay} high={1}>
    <group rotation-z={0.06 * Math.sin(f / 37)}>
      <SkinSeam f={f} gap={gap} beads={beads} heat={heat} cold={cold} glassy={glassy} hit={hit} />
    </group>
    {children}
  </SkyStage>
);

/** The "ILLUSTRATION" tag, top right under the logo's row. */
export const IllTag: React.FC = () => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(12,47,85,0.55)", border: "2px solid rgba(255,255,255,0.5)", fontFamily: "Anton, Poppins, sans-serif", fontSize: 44, letterSpacing: 3, color: "#f4f7fb" }}>
    ILLUSTRATION
  </div>
);

// ---- the tanker meeting ------------------------------------------------------------------------------------------

/** where the tanker flies (metres, the Blackbird at the origin) so its boom, fully out, meets the spine receptacle */
export function tankerAt(boom = 1): V3 {
  const r = inAir(BBR.receptacle), t = boomTip(boom);
  return [r[0] - t[0] * S, r[1] - t[1] * S, r[2] - t[2] * S];
}
export const TankerJet: React.FC<{ f: number; boom: number; pulse?: number; at?: V3 }> = ({ f, boom, pulse = 0, at }) => (
  <group position={at ?? tankerAt(1)}><group scale={S}><Tanker f={f} boom={boom} pulse={pulse} /></group></group>
);
/** anchors that frame the pair */
export const PAIR: Record<string, CamAnchor> = {
  pair: { look: [-2, 7, 0], dir: [0.55, 0.12, 0.83], d: 42 },
  boom: { look: [1, 5, 0], dir: [0.5, 0.15, 0.86], d: 30 },
  belly: { look: inAir([-0.5, -0.3, 0]), dir: [0.32, -0.22, 0.92], d: 30 },
  cockpit: { look: inAir([3.9, 0.3, 0]), dir: [0.55, 0.35, 0.8], d: 11 },
  jet: { look: [6, 2, 0], dir: [0.42, 0.3, 0.86], d: 55 },
  climb: { look: [30, 8, 0], dir: [-0.3, 0.2, 0.93], d: 60 },
  /** framed on the Blackbird itself (it stays at the origin; the tanker falls away behind it) */
  jet0: { look: [1, 1, 0], dir: [0.42, 0.28, 0.86], d: 34 },
  /** from a little below, so the vapour trail shows against the blue sky, not the white cloud deck */
  pairlow: { look: [-4, 4, 0], dir: [-0.8, -0.25, 0.55], d: 40 },
  boomlow: { look: [1, 4.5, 0], dir: [-0.6, -0.2, 0.77], d: 24 },
  climb0: { look: [-6, -1, 0], dir: [-0.28, 0.22, 0.93], d: 50 },
};

export default Jet;

/** A belly seam's x (jet frame) for the in-flight close shots, and the camera that looks up at it from below and in
 * front, the pod and the wing above it so the viewer always sees it is the Blackbird's own belly. */
export const AIRSEAM_X = 0.6;
export const AIRSEAM: Record<string, CamAnchor> = {
  seam: { look: inAir([AIRSEAM_X, -0.25, 0]), dir: [0.45, -0.5, 0.74], d: 20 },
  wing: { look: inAir([0, -0.1, 0.4]), dir: [0.45, -0.45, 0.77], d: 30 },
};
export { BellyJoint };
