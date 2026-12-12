// Shared sets for v-20261212-71 (how a stolen phone is found by its IMEI after the SIM is thrown away): the wet night
// lane with the drain (Lane), the police station desk (Desk), the server room with the block list (Servers), the
// rooftop tower over the night city (Roof), the thief's room (Room), the owner's table (Home) and the property room
// (Property). Each set is its own DayStage frozen on the story frame, with the beat's camera inside.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Person } from "../../three/daylight/models";
import { HomeTable } from "../../three/daylight/expressway";
import { DESK_FOG, DESK_FOG_COLOR, DESK_SUN, LANE, LANE_FOG, LANE_FOG_COLOR, LANE_SUN, NightLane, NightRoofs, PoliceDesk, PropertyRoom, ServerRoom, ThiefRoom, Tower } from "../../three/daylight/imei";

export { Cam, camAt, k01 };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

/** the hook's first view: from the lane's side, the thief whole from the knees up under the lamp, the phone in his
 * hands, its side (where the SIM tray is) toward us */
export const FIRST: CamKey = { at: 0, pos: [1.25, 1.35, 1.25], look: [0.1, 1.25, 0.25], fov: 40 };
/** where the thrown SIM lands in the drain: close to the thief so the throw and the splash share his shot */
export const SPLASH: V3 = [0.3, LANE.splash[1], LANE.drainZ];
/** the phone close in the lane */
export const PHONE_AT: V3 = LANE.hand;

/** the thief standing in the lane facing the camera, both hands on a point (the phone) */
export const Thief: React.FC<{ hold: V3; feet?: V3; yaw?: number; lean?: number; right?: V3 }> = ({ hold, feet = [0.02, 0, -0.18], yaw = -Math.PI / 2, lean = 0.12, right }) => (
  <Person feet={feet} yaw={yaw} lean={lean} shirt="#2b2f3a" hands={[[hold[0] - 0.075, hold[1] - 0.11, hold[2] - 0.03], right ?? [hold[0] + 0.075, hold[1] - 0.11, hold[2] - 0.03]]} />
);

export const Lane: React.FC<{ f: number; pose: Pose; ripple?: number; splash?: V3; focus?: V3 | null; children?: React.ReactNode }> = ({ f, pose, ripple = -1, splash = SPLASH, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={LANE_SUN} fog={LANE_FOG} fogColor={LANE_FOG_COLOR} shadowBox={3} shadowAt={[0, 0.5, 0]} focus={focus} exposure={1.2} grade="night">
      <Cam pose={pose} />
      <NightLane t={f} ripple={ripple} at={splash} />
      {children}
    </DayStage>
  </Freeze>
);

export const Desk: React.FC<{ f: number; pose: Pose; stamp?: number; stamped?: number; typed?: number; alert?: number; focus?: V3 | null; children?: React.ReactNode }> = ({
  f, pose, stamp = 0, stamped = 0, typed = 0, alert = 0, focus = null, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={DESK_SUN} fog={DESK_FOG} fogColor={DESK_FOG_COLOR} shadowBox={2.5} shadowAt={[0, 0.7, 0]} focus={focus}>
      <Cam pose={pose} />
      <PoliceDesk stamp={stamp} stamped={stamped} typed={typed} alert={alert} t={f} />
      {children}
    </DayStage>
  </Freeze>
);

export const Servers: React.FC<{ f: number; pose: Pose; scroll: number; lock: number; children?: React.ReactNode }> = ({ f, pose, scroll, lock, children }) => (
  <Freeze frame={f}>
    <DayStage under fog={{ near: 6, far: 20 }} fogColor="#141c26" shadowBox={4} exposure={1.1} grade="night">
      <Cam pose={pose} />
      <ServerRoom t={f} scroll={scroll} lock={lock} />
      {children}
    </DayStage>
  </Freeze>
);

export const Roof: React.FC<{ f: number; pose: Pose; pulse?: number; children?: React.ReactNode }> = ({ f, pose, pulse = -1, children }) => (
  <Freeze frame={f}>
    <DayStage sun={LANE_SUN} fog={{ near: 20, far: 70 }} fogColor="#1a2336" shadowBox={8} shadowAt={[0, 3, -2]} exposure={1.25} grade="night">
      <Cam pose={pose} />
      <NightRoofs />
      <Tower t={f} pulse={pulse} />
      {children}
    </DayStage>
  </Freeze>
);

export const Room: React.FC<{ f: number; pose: Pose; tear?: number; focus?: V3 | null; children?: React.ReactNode }> = ({ f, pose, tear = 0, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={LANE_SUN} fog={{ near: 6, far: 24 }} fogColor="#2a2420" shadowBox={2.5} shadowAt={[0, 0.7, 0]} focus={focus} exposure={1.15} grade="night">
      <Cam pose={pose} />
      <ThiefRoom tear={tear} t={f} />
      {children}
    </DayStage>
  </Freeze>
);

export const Home: React.FC<{ f: number; pose: Pose; msg: number; buzz: number; focus?: V3 | null }> = ({ f, pose, msg, buzz, focus = null }) => (
  <Freeze frame={f}>
    <DayStage sun={DESK_SUN} fog={DESK_FOG} fogColor={DESK_FOG_COLOR} shadowBox={2} shadowAt={[0, 0.7, 0]} focus={focus}>
      <Cam pose={pose} />
      <HomeTable msg={msg} buzz={buzz} t={f} title="ALERT" body="BLOCKED PHONE IN USE" />
    </DayStage>
  </Freeze>
);

export const Property: React.FC<{ f: number; pose: Pose; fill: number; lift?: number; focus?: V3 | null; children?: React.ReactNode }> = ({ f, pose, fill, lift = 0, focus = null, children }) => (
  <Freeze frame={f}>
    <DayStage sun={DESK_SUN} fog={DESK_FOG} fogColor={DESK_FOG_COLOR} shadowBox={3} shadowAt={[0, 1, 0]} focus={focus}>
      <Cam pose={pose} />
      <PropertyRoom fill={fill} t={f} lift={lift} />
      {children}
    </DayStage>
  </Freeze>
);

/** a point along a throw from a to b with an arc of height h, at k 0..1 */
export function arc(a: V3, b: V3, k: number, h: number): V3 {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 4 * h * k * (1 - k), a[2] + (b[2] - a[2]) * k];
}
export const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export default {};
