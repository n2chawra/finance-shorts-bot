// Shared places for v-20261201-73: the tailor's table (Hook, Old, Loop), Hunt's bench (Debt, Coil, Fold, Sold)
// and the brass stand (Press, Hold).
import React from "react";
import type { CamKey } from "../../three/daylight/rack";
import type { V3 } from "../../three/daylight/stage";
import { Cam, k01 } from "../../three/daylight/rack";
import { ClothFold, ClothSheet, Finger, HuntRoom, NamePlate, OPEN, PIN, PIN_FOG, PIN_SUN_AFTERNOON, PIN_SUN_DUSK, PIN_SUN_MORNING, PIN_SUN_STUDIO, SHUT, SafetyPin, Spool, StandSet, TailorShop } from "../../three/daylight/pin";
import { DayStage } from "../../three/daylight/stage";
// The tailor's table shared by Hook, Old and Loop: the shop, the red cloth and the safety pin lying on it.

export { k01 };
export type { CamKey };
/** the pin lies on the cloth at the origin, scaled up 3× (not to scale), its plane flat on the table */
export const PS = 3;
export const pinW = (x: number, y: number): V3 => [x * PS, 0.35 + 0.1, -y * PS];
/** the hook's opening view (the loop ends on it) */
export const HOOK0: CamKey = { at: 0, pos: [-4.5, 11, 0.6], look: [3.0, 0.3, 0], fov: 38 };
/** the pin's frame (x along the pin, away from the window side) into the world: the pin points into the shop */
export const pf = (a: V3): V3 => [a[2], a[1], -a[0]];

/** a quick spring open and shut: up over `up` frames from `from`, back over `down` */
export const bump = (f: number, from: number, up = 8, down = 7) =>
  f < from ? 0 : f < from + up ? k01(f, from, up) : 1 - k01(f, from + up, down);

/** `pose` is in the pin's frame (see `pf`); the pin, the fold and `children` are drawn in it too */
export const TailorTable: React.FC<{ pose: { pos: V3; look: V3; fov: number }; pin?: { open: number; press?: number } | null; children?: React.ReactNode }> = ({ pose, pin, children }) => (
  <DayStage sun={PIN_SUN_MORNING} fog={PIN_FOG} shadowBox={14} shadowAt={[0, 0, -3]}>
    <Cam pose={{ pos: pf(pose.pos), look: pf(pose.look), fov: pose.fov }} />
    <TailorShop />
    <group position={[0, 0.3, -2]}><ClothSheet /></group>
    <Spool at={[7, 0.3, -9]} />
    <group rotation-y={Math.PI / 2}>
      <group position={[0, 0.6, 0]} rotation-x={-Math.PI / 2} scale={PS}>
        <ClothFold x={1.0} />
        {pin && <SafetyPin open={pin.open} press={pin.press ?? 0} />}
      </group>
      {children}
    </group>
  </DayStage>
);

// Walter Hunt's bench, shared by Debt, Coil, Fold and Sold: the room with the lamp, and the light of the hour.

/** where the wire is built on the bench (scaled up 3×, lying flat) */
export const BUILD: V3 = [2, 0.15, 10];
export const BS = 3;

/** Walter Hunt's portrait (public domain, Wikimedia Commons), hung framed on his wall */
export const HUNT = { file: "walter-hunt-cut.png", aspect: 0.732 };

export const Bench: React.FC<{ f: number; year: string; pose: { pos: V3; look: V3; fov: number }; dusk?: number; lit?: number; children?: React.ReactNode }> = ({ f, year, pose, dusk = 0, lit = 0, children }) => (
  <DayStage sun={dusk > 0.5 ? PIN_SUN_DUSK : PIN_SUN_AFTERNOON} fog={PIN_FOG} shadowBox={40} shadowAt={[0, 0, 0]}>
    <Cam pose={pose} />
    <HuntRoom f={f} year={year} lamp={1} dusk={dusk} portrait={{ ...HUNT, k: lit }} />
    <NamePlate at={[-6, 0, 22]} name="WALTER HUNT" />
    {children}
  </DayStage>
);

// The close look shared by Press and Hold: the pin upright on its brass stand in a studio sweep, a thumb on its arm.

/** the pin's coil sits on the stand's rod; the pin stands in the XY plane facing the camera, scaled 4× */
export const SS = 4;
export const COIL: V3 = [0, 4.4, 0];
/** the thumb presses the arm this far (pin units) from the coil */
export const THUMB_D = 0.75;
/** a point on the pointed arm (local distance `d` from the coil), in the world */
export function armAt(d: number, open: number, press: number): V3 {
  const a = SHUT + (OPEN - SHUT) * open - 0.14 * press;
  return [COIL[0] + SS * d * Math.cos(a), COIL[1] + SS * (PIN.r + d * Math.sin(a)), COIL[2] - SS * 0.05];
}

export const StandStage: React.FC<{ f: number; pose: { pos: V3; look: V3; fov: number }; open: number; press: number; thumb: number; yaw?: number }> = ({ pose, open, press, thumb, yaw = 0 }) => {
  const t = armAt(THUMB_D, open, press);
  return (
    <DayStage sun={PIN_SUN_STUDIO} fog={PIN_FOG} shadowBox={16} shadowAt={[0, 0, 0]}>
      <Cam pose={pose} />
      <StandSet />
      <group position={[0, 0, 0]} rotation-y={yaw}>
        <group position={COIL} scale={SS}>
          <SafetyPin open={open} press={press} />
        </group>
        {/* the thumb: down on the arm while pressing, lifting off when it lets go */}
        <Finger at={[t[0], t[1] + 0.1 + 0.55 * 1.3 * 0.82 + (1 - thumb) * 6, t[2]]} rot={[0, 0, 0.35]} s={1.3} press={thumb} />
      </group>
    </DayStage>
  );
};
export default TailorTable;
