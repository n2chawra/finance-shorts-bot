// Hook: "The Panama Canal lifts ships uphill with no pumps."
// Frame 0: a Gatun lock chamber at dawn, a container ship already rising as water fills it, the gate ahead closed
// (medium). "Panama": the label; "lifts"/"ships": the hull climbs the wet wall; "uphill" (wide): the camera rises to the
// chambers stepping up to the lake; "single": the water keeps rising; "pump" (medium): a crossed-out pump tag.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, LOCK, Stage3D, TECH } from "../../three/index";
import { DAWN, FOG, Flight, k01, Ship } from "./props";

export const OVER: [number, number, number] = [-0.75, 0.55, 0.37];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const panama = m.at("panama", 4);
  const lifts = m.at("lifts", 20);
  const uphill = m.at("uphill", 40);
  const single = m.at("uphill", 40) + 12;
  const pump = m.at("pumps", 60);
  const end = Math.max(m.end, pump + 20);
  const level = 0.05 + 0.25 * k01(f, 0, Math.max(30, end), (t) => t);
  const keys = direct({}, [
    { at: 0, move: "push", look: [6.5, 0.6, 0], dir: [-0.8, 0.48, 0.36], from: 11, to: 10, dur: Math.max(10, uphill), fov: 42 },
    { at: uphill, move: "pullback", look: [14, 1.6, 0], dir: [-0.78, 0.55, 0.3], to: 20, dur: Math.max(10, pump - uphill) },
    { at: pump, move: "push", look: [7, 0.8, 0], dir: OVER, to: 13, dur: Math.max(12, end - pump) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DAWN} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={30} fog={FOG}>
        <Camera3D keys={keys} seed="v120422-hook" />
        <Flight levels={[level, 0, 1]} gates={[0, 0, 0, 0]} flow={[0.6, 0, 0]} culvert={[0.6, 0, 0]} f={f} />
        <Ship x={4.6} level={level * LOCK.H} f={f} hit={[lifts, single]} />
        <Label3D at={[4.6, LOCK.H + 0.5, 0]} offset={[0, 1.5, 0]} text="Panama Canal" sub="Gatun Locks" start={panama} end={uphill + 30} px={62} color={TECH.white} align="center" />
        <Label3D at={[2.5, LOCK.H + 0.4, -LOCK.W / 2]} offset={[-0.2, 0.9, 0.3]} text="no pump" start={pump} px={60} color={TECH.pink} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
