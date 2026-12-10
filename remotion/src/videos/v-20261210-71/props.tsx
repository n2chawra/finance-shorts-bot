// Shared sets for v-20261210-71 (how a dialysis machine cleans blood): a bright dialysis ward with the patient in a
// blue recliner and the machine beside the chair (World), and the magnified inside of the dialyzer (Macro).
// Cameras are eased keys on spoken words (camAt).
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import {
  ART_PATH, DialysisChair, Dialyzer, DRAIN_PATH, FRESH_PATH, Line, MACH, MachineBody, MachineScreen, Patient, RollerPump,
  VEN_PATH, Ward, WARD_FOG, WARD_FOG_COLOR, WARD_SUN, WallBoard, WallClock, WeekCalendar,
} from "../../three/daylight/dialysis";

export { Cam, camAt, k01 };
export type { CamKey };

/** the hook's first view: the whole station from the foot of the chair, the window light behind */
export const FIRST: CamKey = { at: 0, pos: [1.75, 1.7, 3.75], look: [-0.4, 0.88, 0.2], fov: 46 };
export const ARM_CLOSE: Omit<CamKey, "at"> = { pos: [0.62, 1.12, 1.3], look: [0.02, 0.8, 0.42], fov: 40 };
export const MACHINE_MED: Omit<CamKey, "at"> = { pos: [-0.15, 1.4, 2.15], look: [-0.92, 0.98, 0.3], fov: 42 };
export const PUMP_CLOSE: Omit<CamKey, "at"> = { pos: [-0.9, 1.05, 1.05], look: [-1.02, 0.98, 0.36], fov: 36 };
export const FILTER_CLOSE: Omit<CamKey, "at"> = { pos: [-0.55, 1.08, 1.2], look: [-0.82, 0.96, 0.43], fov: 38 };
export const BODY_MED: Omit<CamKey, "at"> = { pos: [0.35, 1.55, 2.3], look: [-0.3, 0.86, 0.0], fov: 42 };

export const ART = "#6e0d14";
export const VEN = "#e3252f";

/** the station as it runs: pump turning, blood out along the arterial line, back along the venous line */
export const Station: React.FC<{
  f: number; art?: number; ven?: number; drain?: number; fresh?: number; see?: number; kidney?: number; filterSee?: number; filterFill?: number;
  gauge?: number; screenOn?: number; pumpSpeed?: number; rot?: number; screenLabel?: string; children?: React.ReactNode;
}> = ({ f, art = 1, ven = 1, drain = 1, fresh = 1, see = 0, kidney = 1, filterSee = 0, filterFill = 1, gauge = 0.3, screenOn = 1, pumpSpeed = 0.12, rot, screenLabel, children }) => (
  <group>
    <DialysisChair />
    <Patient see={see} kidney={kidney} f={f} />
    <group position={[MACH.x, 0, MACH.z]}>
      <MachineBody screen={<MachineScreen gauge={gauge} on={screenOn} f={f} label={screenLabel} />} />
    </group>
    <RollerPump rot={-(rot ?? f * pumpSpeed)} glowK={art} />
    <Dialyzer see={filterSee} fill={filterFill} f={f} />
    <Line pts={ART_PATH} t={f} color={ART} fill={art} speed={0.012 * (pumpSpeed / 0.12)} n={46} seed="art" />
    <Line pts={VEN_PATH} t={f} color={VEN} fill={ven} speed={0.014 * (pumpSpeed / 0.12)} n={30} seed="ven" />
    <Line pts={DRAIN_PATH} t={f} color="#d9bf4a" tint="#f6f1d8" fill={drain} speed={0.012} n={16} r={0.005} seed="drn" />
    <Line pts={FRESH_PATH} t={f} color="#6cc0ea" tint="#e6f3fb" fill={fresh} speed={0.012} n={8} r={0.005} seed="frs" />
    {children}
  </group>
);

/** the wall behind the chair: the week's calendar, the clock and two boards whose figures come from params */
export const WallSet: React.FC<{ ticks: number; hours: number; times: string; hrs: string; kTimes: number; kHours: number; clockGlow?: number }> = ({ ticks, hours, times, hrs, kTimes, kHours, clockGlow = 0 }) => (
  <group>
    <WeekCalendar at={[-0.35, 2.3, -1.84]} ticks={ticks} />
    <WallBoard at={[-0.35, 1.8, -1.84]} label="DIALYSIS · EVERY WEEK" text={`${times} TIMES`} k={kTimes} color="#c8303a" />
    <WallClock at={[0.45, 2.33, -1.83]} hours={hours} glowK={clockGlow} />
    <WallBoard at={[0.45, 1.8, -1.84]} label="EACH SESSION" text={`${hrs} HOURS`} k={kHours} />
  </group>
);

export const World: React.FC<{ f: number; look: V3; focus?: V3 | null; children: React.ReactNode }> = ({ f, look, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={WARD_SUN} fog={WARD_FOG} fogColor={WARD_FOG_COLOR} shadowBox={4} shadowAt={[look[0] * 0.5, 0, 0]} focus={focus}>
      <Ward />
      {children}
    </DayStage>
  </Freeze>
);

/** the magnified inside of the dialyzer: soft clinical light, pale haze */
export const Macro: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[-6, 12, 10]} fog={{ near: 35, far: 140 }} fogColor="#cfe6ee" shadowBox={10} shadowAt={[0, 0, 0]} ao={0.8}>
      {children}
    </DayStage>
  </Freeze>
);

export const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export default {};
