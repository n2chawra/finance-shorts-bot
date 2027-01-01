// The Pamban set (first made for v-20270101-71): the stage, the light and the small pieces that live around the lift
// bridge (pamban.tsx) and its cut-open tower (pambantower.tsx): a morning sun over the Palk Strait, the Rameswaram
// passenger train (a WAP-7 and sleeper coaches from the Kavach set) on the bridge track, the signal at the bridge's
// mainland end, a fishing boat that passes under the raised span, a splash where a what-if coach meets the sea, and a
// jolt (Jolt, joltAt): the short damped shake of a thing that takes a load, starts or lands on a word.
// Pure functions of their props: no clocks, no randomness, no figures or words.
import React from "react";
import * as THREE from "three";
import { Freeze } from "remotion";
import { DayStage, type V3 } from "./stage";
import { Wap7, KL } from "./kavachloco";
import { SleeperCoach, COACH_LEN } from "./kavachcoach";
import { SignalMast, type Aspect } from "./kavachtrack";
import { RiverBoat } from "./metro";
import { WaterBurst } from "./nature";
import { PB } from "./pamban";

/** a morning sun low in the south-east, behind the camera's usual left */
export const PAMBAN_SUN: V3 = [-24, 26, 30];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** how long a jolt lasts, frames: zero before `hit`, settled by then */
export const JOLT_LEN = 12;
/** a jolt's shape at frame `f` for a hit at `hit`: 0 before, a kick up to about 0.8, a damped swing back, 0 from
 * JOLT_LEN frames on (times `amp`) */
export const joltAt = (f: number, hit: number, amp = 1, len = JOLT_LEN) => {
  const s = f - hit;
  if (s <= 0 || s >= len) return 0;
  return amp * 1.25 * Math.exp(-s / (len / 4)) * Math.sin((s * Math.PI * 2.5) / len) * (1 - s / len);
};

/**
 * A jolt of its children at frame `hit`: a short damped shake along `axis` (metres, `amp`) and a rock about z (`tilt`
 * radians, round `pivot`), zero before `hit` and settled JOLT_LEN frames after. Children may be a function of the jolt
 * (0 before, ±1 swinging, times `amp`), to feed it into a model's own prop (a span's lift, a drum's turn) instead.
 */
export const Jolt: React.FC<{
  f: number; hit: number; amp?: number; axis?: "x" | "y" | "z" | V3; tilt?: number; pivot?: V3; len?: number;
  children: React.ReactNode | ((j: number) => React.ReactNode);
}> = ({ f, hit, amp = 0.05, axis = "y", tilt = 0, pivot = [0, 0, 0], len = JOLT_LEN, children }) => {
  const j = joltAt(f, hit, 1, len);
  if (typeof children === "function") return <>{children(j * amp)}</>;
  const d: V3 = axis === "x" ? [1, 0, 0] : axis === "y" ? [0, 1, 0] : axis === "z" ? [0, 0, 1] : axis;
  return (
    <group position={[pivot[0] + d[0] * amp * j, pivot[1] + d[1] * amp * j, pivot[2] + d[2] * amp * j]} rotation-z={tilt * j}>
      <group position={[-pivot[0], -pivot[1], -pivot[2]]}>{children}</group>
    </group>
  );
};

/** the stage: daylight over the strait, haze only far away */
export const PambanWorld: React.FC<{ f: number; look: V3; shadowBox?: number; exposure?: number; children: React.ReactNode }> = ({
  f, look, shadowBox = 70, exposure = 1.15, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={PAMBAN_SUN} fog={{ near: 420, far: 1300 }} fogColor="#cfdde2" shadowBox={shadowBox} shadowAt={look}
      quality="fast" softShadows={0} exposure={exposure} grade="day">
      {children}
    </DayStage>
  </Freeze>
);

/** rails on the bridge sit this much above the Kavach pieces' own rail top */
export const TRACK_Y = PB.railTop - KL.railTop;

/**
 * The Rameswaram train on the bridge track, running toward +x: its nose at `nose` (metres along x), `coaches` behind.
 * `tip` 0..1 tips the engine nose-down over an edge at `edge` (a what-if), `t` is the frame (for the engine's own details).
 * `hit` (a frame): the engine body rocks on its springs there (starting off, braking, its wheels dropping), settled
 * JOLT_LEN frames later.
 */
export const PambanTrain: React.FC<{ nose: number; coaches?: number; roll?: number; brake?: number; headlight?: number; tip?: number; edge?: number; t: number; hit?: number }> = ({
  nose, coaches = 3, roll = 0, brake = 0, headlight = 1, tip = 0, edge = 0, t, hit,
}) => {
  const engX = nose - KL.coupler;
  const k = clamp01(tip);
  // tip about the rail end: the engine pivots down round [edge, rail top], the first coach follows a little
  const pivot: V3 = [edge, TRACK_Y + KL.railTop, 0];
  const angle = -k * 0.75;
  const drop = k * k * 6;
  const rock = hit === undefined ? 0 : joltAt(t, hit);
  const Engine = (
    <group position={[engX, 0.05 * rock, 0]} rotation-z={0.006 * rock}>
      <Wap7 x={0} roll={roll} brake={brake} sparks={0} headlight={headlight} panto={[0, 0]} t={t} number="" />
    </group>
  );
  return (
    <group position={[0, TRACK_Y, 0]}>
      {k > 0 ? (
        <group position={[pivot[0], pivot[1] - TRACK_Y - drop, 0]}>
          <group rotation-z={angle}>
            <group position={[-pivot[0], -(pivot[1] - TRACK_Y), 0]}>{Engine}</group>
          </group>
        </group>
      ) : Engine}
      {Array.from({ length: coaches }, (_, i) => (
        <SleeperCoach key={i} x={engX - KL.coupler - COACH_LEN / 2 - 0.4 - i * (COACH_LEN + 0.8)} roll={roll} number="" />
      ))}
    </group>
  );
};

/** the home signal at the bridge's mainland end (south side of the track), facing a train coming from −x */
export const SIGNAL_AT: V3 = [-PB.approachPiers[2]! - 8, TRACK_Y, -3.2];
const LAMP_AT: Record<Aspect, { color: string; dy: number }> = {
  green: { color: "#3dff8a", dy: 0.42 }, yellow: { color: "#ffc23a", dy: 0 }, red: { color: "#ff2a1e", dy: -0.42 },
};
/** `hit` (a frame, with `f`): the lit lamp flares as it comes on or changes, back to its steady glow JOLT_LEN frames on */
export const BridgeSignal: React.FC<{ aspect?: Aspect; hit?: number; f?: number }> = ({ aspect = "red", hit, f = 0 }) => {
  const s = hit === undefined ? -1 : f - hit;
  const flare = s < 0 || s >= JOLT_LEN ? 0 : Math.sin((Math.PI * Math.min(s, 3)) / 6) * (1 - Math.max(0, s - 3) / (JOLT_LEN - 3));
  const L = LAMP_AT[aspect];
  return (
    <group>
      <SignalMast aspect={aspect} position={SIGNAL_AT} yaw={-Math.PI / 2} />
      {flare > 0.01 && (
        <group position={SIGNAL_AT} rotation-y={-Math.PI / 2}>
          <mesh position={[0.48, 5.35 + L.dy, 0]} scale={0.2 + 0.35 * flare}>
            <sphereGeometry args={[1, 20, 14]} />
            <meshBasicMaterial color={L.color} transparent opacity={0.35 * flare} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
          <pointLight position={[0.8, 5.35 + L.dy, 0]} color={L.color} intensity={4 * flare} distance={6} decay={2} />
        </group>
      )}
    </group>
  );
};

/** a fishing boat crossing the channel under the span along z: `k` 0..1 from the south side to the north */
export const ChannelBoat: React.FC<{ k: number; f: number }> = ({ k, f }) => (
  <group rotation-y={Math.PI / 2}>
    <RiverBoat x={-70 + clamp01(k) * 140} z={0} f={f} dir={1} />
  </group>
);

/** where the what-if engine meets the sea: a burst at the gap's foot, `s` seconds after it lands */
export const GapSplash: React.FC<{ x: number; s: number }> = ({ x, s }) => (s >= 0 ? (
  <WaterBurst at={[x + 4, 0.2, 0]} t={s} size={9} dir={[0.2, 1, 0]} seed={71} count={360} mist={0.25} />
) : null);
