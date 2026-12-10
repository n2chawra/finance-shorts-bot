// Gauge change (2026-12-07, for v-20261207-21): a variable-gauge passenger coach (GoldenPass Express style: dark
// blue body, gold band, big panoramic windows), its gauge-changing bogie and the gauge-change ramp it rolls over.
// The bogie has no axles: two half-frames, each carrying its own wheels, slide sideways under a fixed transom. On the
// ramp the transom's rollers ride onto raised support rails that take the weight off the wheels, an unlock rail lifts
// the latch pins out of their notches, angled guide rails push the free half-frames apart, and the pins drop into the
// outer notches. Illustrations, not to scale.
// Pure functions of their props (no clocks, no randomness). Units: metres. GaugeTrack along x (travel toward +x), across
// is z, the rail tops at y = 0.
import React from "react";
import type { ThreeElements } from "@react-three/fiber";
import { glow, mat, xray } from "./Proc";
import { clamp01, lerp } from "./core";
import { punch } from "./Turbofan";
import { BevelGeometry } from "./Bevel";

type Group = ThreeElements["group"];

export const GAUGE = {
  /** half the distance between the rails: metre gauge and standard gauge */
  narrow: 0.5,
  wide: 0.7175,
  /** wheel radius and wheelbase */
  wheelR: 0.38,
  wheelbase: 2.0,
  /** the bogie side frames' z (outside the wheels at either gauge) and their skids' underside height */
  frameZ: 1.02,
  skidY: 0.3,
  /** the coach: length, width, body height, the floor's height above the rails, how far `raise` lifts it */
  coachL: 14,
  coachW: 2.7,
  coachH: 2.6,
  floor: 1.05,
  rise: 0.2,
  bogieX: 4.9,
  /** the ramp: its length; guide rails turn the wheels out between -slide and +slide */
  rampL: 12,
  slide: 1.6,
  blue: "#17275a",
  gold: "#c9a24a",
  steel: "#8d96a6",
  rail: "#b8bec9",
  amber: "#ffb23e",
  cyan: "#45d4ff",
  green: "#4cff9a",
} as const;

/** 0..1: how far the wheels have moved from narrow (0) to wide (1) at position x along a ramp centred on 0. */
export const gaugeAt = (x: number) => clamp01((x + GAUGE.slide) / (2 * GAUGE.slide));
/** the half-gauge for a 0..1 widen */
export const halfGauge = (k: number) => lerp(GAUGE.narrow, GAUGE.wide, clamp01(k));

/** A plain track: two rails `half` apart on sleepers, from x0 to x1. `lit` glows the rails. */
export const GaugeTrack: React.FC<Group & { half: number; x0: number; x1: number; lit?: number; color?: string; ballast?: boolean; f?: number; hit?: number | number[] }> = ({ half, x0, x1, lit: lit0 = 0, color = GAUGE.amber, ballast = true, f = 0, hit, ...g }) => {
  const lit = Math.min(1, lit0 + Math.max(0, punch(f, hit)) * 0.6);
  const len = x1 - x0;
  const n = Math.max(1, Math.floor(len / 0.65));
  const railMat = lit > 0.03 ? glow(color, Math.round(Math.min(1, 0.35 + lit) * 10) / 10) : mat("brushed", GAUGE.rail);
  return (
    <group {...g}>
      {ballast && (
        <mesh position={[x0 + len / 2, -0.26, 0]} material={mat("clay", "#3a3631")} receiveShadow>
          <BevelGeometry args={[len, 0.14, half * 2 + 1.3]} />
        </mesh>
      )}
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[x0 + (i + 0.5) * (len / n), -0.17, 0]} material={mat("clay", "#5b4a3a")} receiveShadow castShadow>
          <BevelGeometry args={[0.24, 0.1, half * 2 + 0.6]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[x0 + len / 2, -0.07, s * half]} material={railMat} castShadow>
          <BevelGeometry args={[len, 0.14, 0.07]} />
        </mesh>
      ))}
    </group>
  );
};

/** One wheel, axis along z, flange on its inner side (toward z = 0). */
const Wheel: React.FC<{ z: number; spin: number; lit?: number }> = ({ z, spin, lit = 0 }) => {
  const s = Math.sign(z) || 1;
  return (
    <group position={[0, GAUGE.wheelR, z]} rotation-z={-spin}>
      <mesh rotation-x={Math.PI / 2} material={lit > 0.03 ? glow(GAUGE.cyan, Math.round(Math.min(1, 0.3 + lit) * 10) / 10) : mat("brushed", "#9aa3b2")} castShadow>
        <cylinderGeometry args={[GAUGE.wheelR, GAUGE.wheelR, 0.13, 32]} />
      </mesh>
      <mesh position={[0, 0, -s * 0.075]} rotation-x={Math.PI / 2} material={mat("brushed", "#7d8594")}>
        <cylinderGeometry args={[GAUGE.wheelR + 0.035, GAUGE.wheelR + 0.035, 0.03, 32]} />
      </mesh>
      {/* spokes / web marks so the turning reads */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0, s * 0.07]} rotation-z={(i * Math.PI) / 3} material={mat("rubber", "#3a3f4a")}>
          <BevelGeometry args={[GAUGE.wheelR * 1.5, 0.06, 0.01]} />
        </mesh>
      ))}
    </group>
  );
};

export type GaugeBogieProps = Group & {
  /** 0 = wheels at metre gauge, 1 = at standard gauge */
  widen?: number;
  /** wheel angle (radians) */
  spin?: number;
  /** 0..1: the latch pins lifted out of their notches */
  unlock?: number;
  /** 0..1: the frame's weight on the ramp's support rails (lifts the frame a little; the skids glow) */
  carried?: number;
  /** glows: the wheels, the latches (`lockColor`), the skids */
  wheelLit?: number;
  lockLit?: number;
  lockColor?: string;
  /** 0..1: the frames turn to glass so the half-frames and latches show */
  ghost?: number;
  /** the frame and the word frames it punches on */
  f?: number;
  hit?: number | number[];
};

/** A gauge-changing bogie with no axles: a fixed transom (it carries the body, with lifting rollers at its ends that
 * ride onto the ramp's support rails) and two half-frames, one each side, each carrying its two wheels on short stub
 * axles. The half-frames slide sideways under the transom: in for metre gauge, out for standard gauge. A latch pin on
 * the transom drops into one of two notches in each half-frame's inner beam (inner = metre, outer = standard).
 * Its centre is at the origin, rail tops at y = 0. */
export const GaugeBogie: React.FC<GaugeBogieProps> = ({ widen = 0, spin = 0, unlock = 0, carried = 0, wheelLit = 0, lockLit = 0, lockColor = GAUGE.cyan, ghost = 0, f = 0, hit, ...g }) => {
  const h = halfGauge(widen);
  const pk = 1 + 0.05 * punch(f, hit);
  const lift = 0.012 * clamp01(carried);
  const frameMat = ghost > 0.05 ? xray(GAUGE.cyan, 0.6 + 0.4 * ghost) : mat("brushed", "#4a5262");
  const halfMat = wheelLit > 0.03 ? glow(GAUGE.cyan, Math.round(Math.min(1, 0.25 + wheelLit * 0.5) * 10) / 10) : ghost > 0.05 ? xray(GAUGE.cyan, 0.7) : mat("brushed", "#5a6273");
  const lockMat = lockLit > 0.03 ? glow(lockColor, Math.round(Math.min(1, 0.35 + lockLit) * 10) / 10) : mat("brushed", "#c3a25a");
  const pinUp = 0.09 * clamp01(unlock);
  const shift = h - GAUGE.narrow;
  return (
    <group {...g}>
      <group position={[0, lift, 0]} scale={pk}>
        {/* the fixed transom across the bogie, with a lifting roller at each end */}
        <mesh position={[0, 0.86, 0]} material={frameMat} castShadow>
          <BevelGeometry args={[0.6, 0.2, GAUGE.frameZ * 2]} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0, s * GAUGE.frameZ]}>
            <mesh position={[0, 0.58, 0]} material={frameMat}>
              <BevelGeometry args={[0.24, 0.5, 0.16]} />
            </mesh>
            <mesh position={[0, GAUGE.skidY + 0.1, 0]} rotation-x={Math.PI / 2} material={carried > 0.05 ? glow(GAUGE.amber, Math.round(Math.min(1, 0.3 + carried * 0.6) * 10) / 10) : mat("rubber", "#3a3f4a")}>
              <cylinderGeometry args={[0.1, 0.1, 0.14, 18]} />
            </mesh>
            {/* the latch pin on the transom over the half-frame's inner beam, its lever out to a roller */}
            <group position={[0, pinUp, -s * (GAUGE.frameZ - (GAUGE.narrow - 0.24))]}>
              <mesh position={[0, 0.64, 0]} material={lockMat}>
                <cylinderGeometry args={[0.03, 0.03, 0.2, 14]} />
              </mesh>
              <mesh position={[0, 0.75, s * (GAUGE.frameZ + 0.18 - (GAUGE.narrow - 0.24)) / 2]} material={lockMat}>
                <BevelGeometry args={[0.06, 0.04, GAUGE.frameZ + 0.18 - (GAUGE.narrow - 0.24)]} />
              </mesh>
            </group>
            <mesh position={[0, 0.7 + pinUp, s * 0.18]} rotation-x={Math.PI / 2} material={mat("rubber", "#2d3038")}>
              <cylinderGeometry args={[0.05, 0.05, 0.06, 14]} />
            </mesh>
          </group>
        ))}
        {/* the two half-frames, each with its two wheels on stub axles, slid out by `shift` */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0, s * h]}>
            {/* outer side beam with axle boxes */}
            <mesh position={[0, GAUGE.wheelR + 0.06, s * 0.2]} material={halfMat} castShadow>
              <BevelGeometry args={[GAUGE.wheelbase + 0.8, 0.16, 0.12]} />
            </mesh>
            {/* inner beam, with the two notches the transom's pin drops into */}
            <mesh position={[0, GAUGE.wheelR + 0.14, -s * 0.24]} material={halfMat} castShadow>
              <BevelGeometry args={[GAUGE.wheelbase + 0.4, 0.12, 0.12]} />
            </mesh>
            {[0, GAUGE.wide - GAUGE.narrow].map((d) => (
              <mesh key={d} position={[0, GAUGE.wheelR + 0.201, -s * (0.24 + d)]} material={mat("rubber", "#0b0d12")}>
                <BevelGeometry args={[0.08, 0.005, 0.07]} />
              </mesh>
            ))}
            {/* the notch plate reaching inward under the pin */}
            <mesh position={[0, GAUGE.wheelR + 0.19, -s * (0.24 + (GAUGE.wide - GAUGE.narrow) / 2)]} material={halfMat}>
              <BevelGeometry args={[0.16, 0.02, GAUGE.wide - GAUGE.narrow + 0.12]} />
            </mesh>
            {[-1, 1].map((a) => (
              <group key={a} position={[a * GAUGE.wheelbase / 2, 0, 0]}>
                <Wheel z={0.0001 * s} spin={spin} lit={wheelLit} />
                <mesh position={[0, GAUGE.wheelR, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#a9b1bf")}>
                  <cylinderGeometry args={[0.07, 0.07, 0.6, 16]} />
                </mesh>
                <mesh position={[0, GAUGE.wheelR + 0.02, s * 0.2]} material={halfMat}>
                  <BevelGeometry args={[0.26, 0.24, 0.16]} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
        {shift < 0 && null}
      </group>
    </group>
  );
};

export type CoachProps = Group & {
  /** wheels' widen for the front and rear bogie (0 narrow, 1 wide) */
  widenFront?: number;
  widenRear?: number;
  spin?: number;
  unlock?: number;
  carried?: number;
  /** 0..1: the body rides higher by GAUGE.rise */
  raise?: number;
  /** 0..1: the body turns to an x-ray shell */
  ghost?: number;
  /** window light 0..1 */
  lit?: number;
  wheelLit?: number;
  lockLit?: number;
  lockColor?: string;
  bodyLit?: number;
  f?: number;
  hit?: number | number[];
};

/** A panoramic coach: dark blue body with a gold band, wide windows, rounded roof edge, its two gauge-changing bogies.
 * Centre at the origin, travelling toward +x, rail tops at y = 0. */
export const PanoramaCoach: React.FC<CoachProps> = ({ widenFront = 0, widenRear, spin = 0, unlock = 0, carried = 0, raise = 0, ghost = 0, lit = 0.8, wheelLit = 0, lockLit = 0, lockColor, bodyLit = 0, f = 0, hit, ...g }) => {
  const pk = 1 + 0.025 * punch(f, hit);
  const floor = GAUGE.floor + GAUGE.rise * clamp01(raise);
  const L = GAUGE.coachL, W = GAUGE.coachW, H = GAUGE.coachH;
  const see = ghost > 0.05;
  const body = see ? xray(GAUGE.cyan, 0.5 + 0.5 * ghost) : bodyLit > 0.05 ? glow("#3a63d8", Math.round(Math.min(1, 0.3 + bodyLit * 0.5) * 10) / 10) : mat("glossy", GAUGE.blue);
  const win = mat("screen", "#0a0c12", { emissive: "#ffd28a", emissiveIntensity: 0.25 + 0.6 * lit });
  const nWin = 7;
  return (
    <group {...g} scale={pk}>
      {[GAUGE.bogieX, -GAUGE.bogieX].map((x, i) => (
        <GaugeBogie key={x} position={[x, 0, 0]} widen={i === 0 ? widenFront : (widenRear ?? widenFront)} spin={spin} unlock={unlock}
          carried={carried} wheelLit={wheelLit} lockLit={lockLit} lockColor={lockColor} ghost={ghost} />
      ))}
      {/* body: underframe, sides, roof */}
      <group position={[0, floor, 0]}>
        <mesh position={[0, 0.12, 0]} material={see ? body : mat("brushed", "#2a2f3a")} castShadow>
          <BevelGeometry args={[L, 0.24, W - 0.1]} />
        </mesh>
        <mesh position={[0, 0.24 + H / 2, 0]} material={body} castShadow>
          <BevelGeometry args={[L, H, W]} />
        </mesh>
        <mesh position={[0, 0.24 + H + 0.12, 0]} material={see ? body : mat("white", "#d9dde6")}>
          <BevelGeometry args={[L - 0.2, 0.24, W - 0.3]} />
        </mesh>
        {/* the gold band and the windows on both sides */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0, s * (W / 2 + 0.006)]}>
            <mesh position={[0, 0.24 + H * 0.32, 0]} material={mat("gold", GAUGE.gold)}>
              <BevelGeometry args={[L, 0.12, 0.01]} />
            </mesh>
            {!see && Array.from({ length: nWin }, (_, i) => (
              <mesh key={i} position={[-L / 2 + (i + 0.5) * (L / nWin), 0.24 + H * 0.66, 0]} material={win}>
                <BevelGeometry args={[L / nWin - 0.35, H * 0.5, 0.012]} />
              </mesh>
            ))}
            {/* a door near each end */}
            {!see && [-1, 1].map((e) => (
              <mesh key={e} position={[e * (L / 2 - 0.9), 0.24 + H * 0.42, 0.004]} material={mat("glossy", "#0e1838")}>
                <BevelGeometry args={[0.85, H * 0.8, 0.012]} />
              </mesh>
            ))}
          </group>
        ))}
        {/* end walls with a gangway */}
        {[-1, 1].map((e) => (
          <mesh key={e} position={[e * (L / 2 + 0.05), 0.24 + H * 0.45, 0]} material={see ? body : mat("rubber", "#1c1f27")}>
            <BevelGeometry args={[0.12, H * 0.85, 1.2]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** The door sill's height above the rails for a raise 0..1 (for brackets and the platform match). */
export const sillY = (raise: number) => GAUGE.floor + GAUGE.rise * clamp01(raise) + 0.24;

export type ChangeRampProps = Group & {
  /** glows 0..1: support rails (amber), unlock rails (cyan), guide rails (amber) */
  support?: number;
  unlockRail?: number;
  guide?: number;
  /** a shed over it */
  shed?: boolean;
  f?: number;
  hit?: number | number[];
};

/** The gauge-change ramp, centred on x = 0: metre-gauge rails come in from -x and end, standard-gauge rails start
 * and go on to +x; between them raised support rails under the bogie skids carry the coach, unlock rails under the
 * latch rollers rise to lift the pins, and angled guide rails between the wheels push them out from narrow to wide.
 * The running rails overlap the ramp's ends; the middle, where the wheels are unloaded, has guide rails only. */
export const ChangeRamp: React.FC<ChangeRampProps> = ({ support = 0, unlockRail = 0, guide = 0, shed = true, f = 0, hit, ...g }) => {
  const pk = punch(f, hit);
  const R = GAUGE.rampL / 2;
  const q = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 10) / 10;
  const sMat = mat("brushed", "#8a6a3a", { emissive: GAUGE.amber, emissiveIntensity: 0.05 + 0.45 * q(support + Math.max(0, pk) * 0.5) });
  const uMat = mat("brushed", "#4f5866", { emissive: GAUGE.cyan, emissiveIntensity: 0.05 + 0.9 * q(unlockRail) });
  const gMat = mat("brushed", "#9097a3", { emissive: GAUGE.amber, emissiveIntensity: 0.05 + 0.9 * q(guide) });
  const ang = Math.atan2(GAUGE.wide - GAUGE.narrow, 2 * GAUGE.slide);
  const gLen = Math.hypot(2 * GAUGE.slide, GAUGE.wide - GAUGE.narrow);
  return (
    <group {...g}>
      {/* the pit floor */}
      <mesh position={[0, -0.32, 0]} material={mat("clay", "#2c2e33")} receiveShadow>
        <BevelGeometry args={[GAUGE.rampL + 6, 0.1, 4.2]} />
      </mesh>
      <GaugeTrack half={GAUGE.narrow} x0={-R - 14} x1={-GAUGE.slide - 0.2} ballast={false} />
      <GaugeTrack half={GAUGE.wide} x0={GAUGE.slide + 0.2} x1={R + 14} ballast={false} />
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* support rail under each side frame's skid, with sloped ends */}
          <mesh position={[0, GAUGE.skidY / 2 - 0.15, s * GAUGE.frameZ]} material={sMat} castShadow>
            <BevelGeometry args={[GAUGE.rampL - 2, GAUGE.skidY + 0.3, 0.24]} />
          </mesh>
          {[-1, 1].map((e) => (
            <mesh key={e} position={[e * (R - 0.6), GAUGE.skidY / 2 - 0.3, s * GAUGE.frameZ]} rotation-z={-e * 0.32} material={sMat}>
              <BevelGeometry args={[1.6, 0.12, 0.24]} />
            </mesh>
          ))}
          {/* the unlock rail under the latch rollers: low at the ends, raised through the middle */}
          <mesh position={[0, 0.62, s * (GAUGE.frameZ + 0.18)]} material={uMat}>
            <BevelGeometry args={[2 * GAUGE.slide + 1.0, 0.05, 0.08]} />
          </mesh>
          {/* the guide rail between the wheels, angled from narrow to wide */}
          <mesh position={[0, 0.12, s * ((GAUGE.narrow + GAUGE.wide) / 2 - 0.1)]} rotation-y={-s * ang} material={gMat}>
            <BevelGeometry args={[gLen, 0.12, 0.06]} />
          </mesh>
        </group>
      ))}
      {shed && <Shed />}
    </group>
  );
};

/** A steel shed over the ramp: columns, roof trusses and a lit roof band. */
export const Shed: React.FC<Group> = (g) => (
  <group {...g}>
    {Array.from({ length: 6 }, (_, i) => {
      const x = -GAUGE.rampL / 2 - 1 + i * ((GAUGE.rampL + 2) / 5);
      return (
        <group key={i} position={[x, 0, 0]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0, 2.8, s * 3.4]} material={mat("brushed", "#3a404c")} castShadow>
              <BevelGeometry args={[0.2, 6.2, 0.2]} />
            </mesh>
          ))}
          <mesh position={[0, 5.9, 0]} material={mat("brushed", "#3a404c")}>
            <BevelGeometry args={[0.2, 0.25, 7.0]} />
          </mesh>
        </group>
      );
    })}
    <mesh position={[0, 6.1, 0]} material={glow("#ffe2b0", 0.35)}>
      <BevelGeometry args={[GAUGE.rampL + 2, 0.05, 1.2]} />
    </mesh>
  </group>
);

/** A station platform along x on side z (its edge toward the track), top at `height`, with a yellow edge line. */
export const Platform: React.FC<Group & { len: number; height: number; z: number; depth?: number; lit?: number }> = ({ len, height, z, depth = 3, lit = 0, ...g }) => {
  const s = Math.sign(z) || 1;
  return (
    <group {...g}>
      <mesh position={[0, height / 2 - 0.3, z + s * depth / 2]} material={mat("clay", "#6c6a66")} receiveShadow castShadow>
        <BevelGeometry args={[len, height + 0.6, depth]} />
      </mesh>
      <mesh position={[0, height + 0.005, z + s * 0.2]} material={lit > 0.03 ? glow("#ffd400", Math.round(Math.min(1, 0.4 + lit * 0.6) * 10) / 10) : mat("clay", "#e3c21b")}>
        <BevelGeometry args={[len, 0.01, 0.12]} />
      </mesh>
    </group>
  );
};

/** A station lamp post with a warm glowing head. */
export const LampPost: React.FC<Group & { h?: number }> = ({ h = 4.2, ...g }) => (
  <group {...g}>
    <mesh position={[0, h / 2, 0]} material={mat("brushed", "#2f343e")}>
      <cylinderGeometry args={[0.06, 0.08, h, 10]} />
    </mesh>
    <mesh position={[0, h + 0.1, 0]} material={glow("#ffd9a0", 1)}>
      <sphereGeometry args={[0.16, 14, 10]} />
    </mesh>
  </group>
);

/** Snow-capped hills on the horizon (the Simmental at dusk). */
export const AlpHills: React.FC<Group & { cx?: number }> = ({ cx = 0, ...g }) => (
  <group {...g}>
    {[-38, -20, -4, 14, 30, 46].map((x, i) => {
      const hgt = 9 + ((i * 37) % 7);
      return (
        <group key={x} position={[cx + x, -0.3, -34 - (i % 2) * 6]}>
          <mesh position={[0, hgt / 2, 0]} material={mat("clay", "#1d2433")}>
            <coneGeometry args={[11 + (i % 3) * 2, hgt, 5]} />
          </mesh>
          <mesh position={[0, hgt * 0.82, 0]} material={mat("white", "#c9d2e2")}>
            <coneGeometry args={[(11 + (i % 3) * 2) * 0.2, hgt * 0.36, 5]} />
          </mesh>
        </group>
      );
    })}
  </group>
);
