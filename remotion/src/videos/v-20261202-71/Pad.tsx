// Pad: "श्रीहरिकोटा से उठते वक़्त, इसका वज़न {fact1} टन होता है।"
// Frame 0 (wide): over the casuarina trees to the white rocket by its tower on the coastal pad; "उठते": the two
// boosters light, white cloud bursts from the trench and it lifts off; "वज़न" (close): down to the pad's board with the
// lift-off mass; "टन" (medium): the board shakes in the roar as the rocket climbs out of frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { LaunchPad, PAD_Y, PadBoard, PadCloud, Rocket, RKT_SUN, Smoke } from "../../three/daylight/rocket";
import { Cam, camAt, drift, k01 } from "./props";

type Params = { fig?: { mass?: string } };

const Pad: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mass = (p.beat.params as Params).fig?.mass ?? "";
  const rise = m.at("उठते", 20);
  const wt = m.at("वज़न", 50);
  const ton = m.at("टन", 80);
  const t = f - rise;
  const lift = t > 6 ? 0.012 * (t - 6) * (t - 6) : 0;
  const shake = t > 0 ? Math.sin(f * 2.7) * Math.min(1, t / 10) : 0;
  const pose = drift(camAt(f, [
    { at: 0, pos: [70, 26, 105], look: [0, 26, 0], fov: 40 },
    { at: rise, pos: [60, 18, 92], look: [0, 22 + lift * 0.4, 0], fov: 40 },
    { at: wt, pos: [26, 6.5, 52], look: [20, 6, 34], fov: 38 },
    { at: ton, pos: [34, 10, 66], look: [14, 12 + lift * 0.3, 20], fov: 42 },
  ], 18), f);
  return (
    <Freeze frame={f}>
      <DayStage sun={RKT_SUN} fog={{ near: 120, far: 520 }} fogColor="#d8e0e4" shadowBox={60} shadowAt={[0, 10, 10]}>
        <Cam pose={pose} />
        <LaunchPad />
        <group position={[0, PAD_Y + lift, 0]}>
          <Rocket f={f} boost={k01(f, rise, 6)} core={0} />
          <Smoke f={f} k={k01(f, rise + 10, 20) * 0.6} at={[0, -2, 0]} speed={0.5} n={20} len={Math.max(4, lift)} />
        </group>
        <PadCloud t={t} />
        <PadBoard at={[20, 4, 34]} text={mass} k={1} shake={shake} yaw={0.55} />
      </DayStage>
    </Freeze>
  );
};
export default Pad;
