// The set of v-20261226-71, in metres: one broad-gauge line along x (centre line z = 0, ground y = 0, rail top KT.railTop),
// winter fields either side, the overhead line on the +z side. The near train (A: a WAP-7 and its sleeper coaches) runs
// toward +x from the west, the far train (B) toward -x from the east. Between them: A's red signal at SIG_A, the
// wayside station at x = 0 (platform, Kavach room and radio tower on the -z side), the points at POINTS_X, B's red
// signal at SIG_B. Kavach stops each train at the end of its own green band, short of its red signal (STOP_A, STOP_B).
// The tag spot A reads is at TAG_X. A train is placed by its NOSE (the coupler face of its leading end).
// When the camera is inside A's cab, `cab` draws the cab model in its place (the engine's own windscreens are dark).
import React from "react";
import type { V3 } from "../../three/daylight/stage";
import {
  Catenary, COACH_LEN, coachX, Fields, FogLamp, HEADLIGHT_AT, KavachCab, KavachStation, KavachTrack, KL, KS, KT, POINTS,
  Points, ROOF_ANTENNA_AT, READER_AT, SignalMast, SleeperCoach, TrackBand, Wap7, type KavachCabProps, type PathKey,
} from "./props";

/** the trains' models stand on a 0.2 m rail top: lift them onto the Kavach track */
export const DY = KT.railTop - KL.railTop;
/** the cab model inside the WAP-7's No. 1 end: its origin in the engine's frame (centre at x, floor height) */
export const CAB = { dx: 8.18, dy: 1.62 };
export const SIG_A = -60, SIG_B = 60;
export const STOP_A = -68, STOP_B = 68;
export const POINTS_X = 22;
export const TAG_X = -150;
/** the sleeper the first tag of the spot sits on (the track's sleepers lie every 0.6 m from x = -290) */
export const TAG_AT = -149.9;
/** the contact wire's height */
export const WIRE_Y = DY + KL.wire;

/** a camera key (plain metres) */
export const K = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos, look, fov, ...(glide !== undefined ? { glide } : {}) });
/** a point relative to a nose position along x */
export const rel = (x: number, p: V3): V3 => [x + p[0], p[1], p[2]];
/** A's engine centre from its nose, B's from its nose */
export const centreA = (nose: number) => nose - KL.coupler;
export const centreB = (nose: number) => nose + KL.coupler;
/** a point of A's cab (cab-model coordinates) in the world */
export const cabPt = (noseA: number, p: V3): V3 => [centreA(noseA) + CAB.dx + p[0], DY + CAB.dy + p[1], p[2]];
/** a point of A's engine (engine coordinates) in the world */
export const locoA = (noseA: number, p: V3): V3 => [centreA(noseA) + p[0], p[1] + DY, p[2]];
/** a point of B's engine (engine coordinates, B turned round) in the world */
export const locoB = (noseB: number, p: V3): V3 => [centreB(noseB) - p[0], p[1] + DY, -p[2]];
export const headA = (noseA: number) => locoA(noseA, HEADLIGHT_AT);
/** the rail contacts of every wheel of A's engine (both bogies), and of B's */
const WHEELS: V3[] = [-1, 1].flatMap((bs) => [-1.9, 0, 1.9].flatMap((ax) => [-1, 1].map((sd) => [bs * 5.15 + ax, 0.22, sd * 0.84] as V3)));
export const wheelsA = (noseA: number) => WHEELS.map((w) => locoA(noseA, w));
export const wheelsB = (noseB: number) => WHEELS.map((w) => locoB(noseB, w));
export const headB = (noseB: number) => locoB(noseB, HEADLIGHT_AT);
export const roofA = (noseA: number) => locoA(noseA, ROOF_ANTENNA_AT);
export const readerA = (noseA: number) => locoA(noseA, READER_AT);
/** station-model coordinates in the world (its own track line lies on ours) */
export const stPt = (p: V3): V3 => [p[0], p[1], p[2] - KS.trackZ];
/** the red lamp of a signal (the lamp unit on its post) */
export const sigLamp = (x: number, z: number, face: number): V3 => [x + face * 0.2, 4.93, z];

/** distance covered at `v0` metres a frame, braking from frame `brakeAt` to rest `len` frames later (even deceleration) */
export function braking(f: number, v0: number, brakeAt: number, len: number): number {
  if (f <= brakeAt) return v0 * f;
  const u = Math.min(1, (f - brakeAt) / len);
  return v0 * brakeAt + v0 * len * (u - (u * u) / 2);
}
/** the position at the end of `braking` */
export const brakingEnd = (v0: number, brakeAt: number, len: number) => v0 * brakeAt + (v0 * len) / 2;

export type Train = {
  /** nose position */
  x: number;
  brake?: number;
  sparks?: number;
  beam?: number;
  /** the headlight's fog halo 0..1 and its size */
  lamp?: number;
  lampS?: number;
  glowRoof?: number;
  glowReader?: number;
  coaches?: number;
  /** A's first coach see-through (the berths show) and its night lamps */
  see?: number;
  night?: number;
  /** draw the engine (false when the camera is in the cab) */
  engine?: boolean;
  /** the frame the headlight flares on (a spoken word) */
  hit?: number;
};

/** where a world point lands on the 1080 x 1920 frame for a camera pose (null when it is behind the camera) */
export function onScreen(pose: { pos: V3; look: V3; fov: number }, p: V3, W = 1080, H = 1920): { x: number; y: number; z: number } | null {
  const sub = (u: V3, v: V3): V3 => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
  const dot = (u: V3, v: V3) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const cross = (u: V3, v: V3): V3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const norm = (u: V3): V3 => { const l = Math.hypot(u[0], u[1], u[2]) || 1; return [u[0] / l, u[1] / l, u[2] / l]; };
  const fw = norm(sub(pose.look, pose.pos));
  const rt = norm(cross(fw, [0, 1, 0]));
  const up = cross(rt, fw);
  const v = sub(p, pose.pos);
  const z = dot(v, fw);
  if (z <= 0.05) return null;
  const t = Math.tan((pose.fov * Math.PI) / 360);
  return { x: (dot(v, rt) / (z * t * (W / H)) + 1) * 0.5 * W, y: (1 - dot(v, up) / (z * t)) * 0.5 * H, z };
}

/** A lamp's glare drawn over the finished picture (after the tone mapping, which flattens glows in the 3D pass): a
 * white-hot core in a warm halo `r` px across at a frame point, `k` 0..1 how strong. */
export const Glare: React.FC<{ at: { x: number; y: number } | null; r: number; k: number; color?: string; flare?: boolean; tint?: boolean }> = ({ at, r, k, color = "255,236,190", flare = true, tint = false }) => {
  // `tint`: normal blending in a warm colour, so the glare still reads on white (a fogged windscreen)
  const blend = tint ? "normal" : "screen";
  const hot = tint ? `rgba(255,248,225,${Math.min(1, k)})` : `rgba(255,255,255,${Math.min(1, k)})`;
  if (!at || k < 0.01) return null;
  const a = Math.min(1, k);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: at.x - r, top: at.y - r, width: 2 * r, height: 2 * r, borderRadius: "50%",
        background: `radial-gradient(circle, ${hot} 0%, rgba(${color},${0.85 * a}) 14%, rgba(${color},${0.38 * a}) 38%, rgba(${color},0) 70%)`, mixBlendMode: blend }} />
      {flare && <div style={{ position: "absolute", left: at.x - 2.2 * r, top: at.y - r * 0.05, width: 4.4 * r, height: r * 0.1, borderRadius: "50%",
        background: `radial-gradient(ellipse, ${hot} 0%, rgba(${color},0) 70%)`, mixBlendMode: blend, opacity: 0.7 }} />}
    </div>
  );
};

export const Line: React.FC<{
  f: number;
  a?: Train | null;
  b?: Train | null;
  /** A's cab, drawn in the engine's place (camera inside) */
  cab?: KavachCabProps | null;
  track?: { x0: number; x1: number; stones?: number; tagSee?: number };
  bandA?: number;
  bandB?: number;
  /** the occupied stretch under B glowing red, 0..1 */
  busy?: number;
  /** the signals as seen through fog, and their lamps' fog halos (flaring on `sigHit`) */
  sigFog?: number;
  sigHalo?: number;
  sigHit?: number;
  throwK?: number;
  station?: { roomOpen?: number; racks?: number; waves?: number } | null;
  dry?: boolean;
  wires?: boolean;
  children?: React.ReactNode;
}> = ({ f, a, b, cab, track = { x0: -290, x1: 290, stones: 6 }, bandA = 0, bandB = 0, busy = 0, sigFog = 0.6, sigHalo = 0.6, sigHit, throwK = 0, station = {}, dry = false, wires = true, children }) => {
  // the track's ends snap to a 30 m grid, so its sleepers and stones stay put while a beat's trains move
  const x0 = -290 + Math.floor((track.x0 + 290) / 30) * 30, x1 = Math.min(290, -290 + Math.ceil((track.x1 + 290) / 30) * 30), st = track.stones ?? 6;
  const pEnd = POINTS_X + POINTS.len;
  const tags = TAG_X > x0 && TAG_X < Math.min(x1, POINTS_X) ? [TAG_X] : [];
  return (
    <group>
      <Fields dry={dry} />
      {/* the line: plain track, the points and the loop road beyond them, plain track */}
      {x0 < POINTS_X && <KavachTrack x0={x0} length={Math.min(x1, POINTS_X) - x0} tags={tags} tagSee={track.tagSee ?? 0} tagLabel="" seed="ka" stones={st} />}
      {x0 < pEnd && x1 > POINTS_X && (
        <group>
          <group position={[POINTS_X, 0, 0]}><Points throw={throwK} stones={st} /></group>
          <group position={[pEnd, 0, POINTS.divZ(POINTS.len)]} rotation-y={POINTS.theta}><KavachTrack x0={0} length={30} seed="kd" stones={st} /></group>
        </group>
      )}
      {x1 > pEnd && <KavachTrack x0={Math.max(x0, pEnd)} length={x1 - Math.max(x0, pEnd)} seed="kb" stones={st} />}
      {bandA > 0 && a && <TrackBand band={{ from: a.x, to: STOP_A + 2, k: bandA }} />}
      {bandB > 0 && b && <TrackBand band={{ from: b.x, to: STOP_B - 2, k: bandB }} />}
      {busy > 0 && b && <TrackBand band={{ from: SIG_B, to: b.x + 60, k: busy }} color="#ff4a32" />}
      {/* the two red signals guarding the station section, each facing its train */}
      {!dry && <SignalMast aspect="red" fogDim={sigFog} position={[SIG_A, 0, 2.7]} yaw={Math.PI} />}
      {!dry && <SignalMast aspect="red" fogDim={sigFog} position={[SIG_B, 0, -2.7]} yaw={0} />}
      {!dry && sigHalo > 0 && <FogLamp id="sa" at={sigLamp(SIG_A, 2.7, -1)} k={sigHalo} s={2.2} color="#ff3a22" flare={0} f={f} hit={sigHit} />}
      {!dry && sigHalo > 0 && <FogLamp id="sb" at={sigLamp(SIG_B, -2.7, 1)} k={sigHalo} s={2.2} color="#ff3a22" flare={0} />}
      {wires && <Catenary x0={-290} x1={290} wireY={WIRE_Y} />}
      {station && !dry && (
        <group position={[0, 0, -KS.trackZ]}>
          <KavachStation name="" track={false} roomOpen={station.roomOpen ?? 0} racks={station.racks ?? 0} waves={station.waves ?? 0} t={f} />
        </group>
      )}
      {a && <TrainA f={f} tr={a} cab={cab} />}
      {b && <TrainB f={f} tr={b} />}
      {children}
    </group>
  );
};

const TrainA: React.FC<{ f: number; tr: Train; cab?: KavachCabProps | null }> = ({ f, tr, cab }) => {
  const c = centreA(tr.x);
  const n = tr.coaches ?? 2;
  return (
    <group>
      {tr.engine !== false && (
        <group position={[0, DY, 0]}>
          <Wap7 x={c} roll={tr.x} brake={tr.brake ?? 0} sparks={tr.sparks} beam={tr.beam ?? 0.6} glowRoof={tr.glowRoof ?? 0} glowReader={tr.glowReader ?? 0} panto={[0, 1]} t={f} />
        </group>
      )}
      {cab && (
        <group position={[c + CAB.dx, DY + CAB.dy, 0]}>
          <KavachCab {...cab} f={f} />
          <pointLight position={[0, 2.05, 0]} intensity={2.2} distance={5} decay={1.6} color="#ffe9c8" />
        </group>
      )}
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[0, DY, 0]}>
          <SleeperCoach x={coachX(c - KL.coupler, i)} roll={tr.x} see={i === 0 ? tr.see ?? 0 : 0} night={i === 0 ? tr.night ?? 0 : 0} number="" inside={i === 0} />
        </group>
      ))}
      {(tr.lamp ?? 1) > 0 && <FogLamp id="ha" at={headA(tr.x)} k={tr.lamp ?? 1} s={tr.lampS ?? 4} f={f} hit={tr.hit} />}
    </group>
  );
};

const TrainB: React.FC<{ f: number; tr: Train }> = ({ f, tr }) => {
  const c = centreB(tr.x);
  const n = tr.coaches ?? 2;
  return (
    <group>
      <group position={[0, DY, 0]}>
        <Wap7 x={c} heading={Math.PI} roll={-tr.x} brake={tr.brake ?? 0} sparks={tr.sparks} beam={tr.beam ?? 0.6} panto={[0, 1]} t={f} />
      </group>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[c + KL.coupler + COACH_LEN / 2 + i * COACH_LEN, DY, 0]} rotation-y={Math.PI}>
          <SleeperCoach x={0} roll={tr.x} number="" inside={false} />
        </group>
      ))}
      {(tr.lamp ?? 1) > 0 && <FogLamp id="hb" at={headB(tr.x)} k={tr.lamp ?? 1} s={tr.lampS ?? 4} f={f} hit={tr.hit} />}
    </group>
  );
};

export default {};
