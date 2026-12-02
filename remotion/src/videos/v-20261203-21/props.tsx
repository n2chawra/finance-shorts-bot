// Shared bits for v-20261203-21 (how an elevator's safety brake stops a fall): backdrops, an eased 0..1 cue, and the
// rig every shaft beat stands on: the shaft, the two toothed rails, the car on its rope.
import React from "react";
import { Easing } from "remotion";
import { cue, ElevatorCar, ELEV, HoistRope, ropeTie, Shaft, ToothRail, type V3 } from "../../three/index";

export const NIGHT = { top: "#0b1630", bottom: "#02040a", glow: "rgba(90,140,255,0.14)" };
export const STUDIO = { top: "#101a2e", bottom: "#03050b", glow: "rgba(95,212,255,0.12)" };
export const HALL = { top: "#2a2236", bottom: "#08070c", glow: "rgba(255,190,120,0.16)" };
export const DUSK = { top: "#2c2446", bottom: "#07070f", glow: "rgba(255,150,90,0.18)" };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
/** the shaft's top (where the rope comes from) and bottom */
export const TOP = 15, PIT = -1;

export type RigProps = {
  carY: number; squeeze: number; lit?: number; ghost?: number; cut?: number; taut?: number;
  teethLit?: number; teethAt?: number; shaft?: boolean; railsLit?: number; crate?: boolean;
};
/** The shaft, both rails, the car at carY and its rope. The spring's ends sit at y = carY + ELEV.h + 0.2. */
export const Rig: React.FC<RigProps> = ({ carY, squeeze, lit = 0, ghost = 0, cut = 0, taut = 0, teethLit = 0, teethAt, shaft = true, railsLit = 0, crate = true }) => {
  const tie = ropeTie(squeeze);
  const bottom: V3 = [0, carY + tie[1], 0];
  return (
    <group>
      {shaft && <Shaft y0={PIT} height={TOP - PIT} storey={3.2} glass={false} wall="#5a3426" brick />}
      <ToothRail side={-1} y0={PIT} height={TOP - PIT} lit={teethLit} litAt={teethAt} />
      <ToothRail side={1} y0={PIT} height={TOP - PIT} lit={teethLit} litAt={teethAt} />
      {railsLit > 0.02 && [-1, 1].map((s) => (
        <mesh key={s} position={[s * (ELEV.railX + 0.13), (TOP + PIT) / 2, 0]}>
          <boxGeometry args={[0.02, TOP - PIT, 0.24]} />
          <meshBasicMaterial color="#38e1ff" transparent opacity={0.5 * railsLit} toneMapped={false} />
        </mesh>
      ))}
      <ElevatorCar squeeze={squeeze} lit={lit} ghost={ghost} crate={crate} position={[0, carY, 0]} />
      <HoistRope top={[0, TOP, 0]} bottom={bottom} cut={cut} at={0.25} taut={taut} />
    </group>
  );
};
/** the y of the spring's ends for a car at carY */
export const pawlY = (carY: number) => carY + ELEV.h + 0.2;

/** Sparks where a pawl bites: short glowing streaks fanned out from `at`, fading over 12 frames. */
export const Sparks: React.FC<{ at: V3; f: number; start: number; side?: number }> = ({ at, f, start, side = 1 }) => {
  if (f < start || f > start + 14) return null;
  const k = (f - start) / 14;
  return (
    <group position={at}>
      {Array.from({ length: 9 }, (_, i) => {
        const a = -0.9 + (i / 8) * 1.8;
        const r = 0.08 + 0.5 * k;
        return (
          <mesh key={i} position={[side * Math.cos(a) * r * 0.6, Math.sin(a) * r - 0.2 * k * k, 0.05]}>
            <sphereGeometry args={[0.022, 6, 6]} />
            <meshBasicMaterial color="#ffd27a" transparent opacity={1 - k} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export default { NIGHT, STUDIO, HALL, DUSK, TOP, PIT };
