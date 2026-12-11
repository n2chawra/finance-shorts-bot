// "Russia's balance point sits {bal_offset_russia} from Moscow."
// Close on Russia: the fallen plate is lifted back level on "Russia's", the sign drops on "balance" and hops on
// "point" the gold ring lands on its balance point far to the east with the dashed line back to Moscow, the camera
// pulls back on "sits", and the sign's distance rolls up (countText) as it hops on "Moscow".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Backdrop, Bench, Scene, trackOf } from "./props";

type Params = { fig?: { off?: string } };

const RussiaPoint: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const track = trackOf(p);
  if (!track) return null;
  const off = (p.beat.params as Params).fig?.off ?? "";
  const ru = m.at("russias", 0), ba = m.at("balance", 10), mo = m.at("moscow", 34);
  return (
    <Scene p={p} zoom={1.22 - 0.14 * m.lerp([m.at("sits", 30) - 2, m.at("sits", 30) + 14], [0, 1])} cy={900}>
      <Backdrop name="Russia" scale={700} o={0.5} colors={{ "Russia": { fill: "#0039a6", k: 1, flag: "Russia" } }} />
      <Bench m={m} track={track} c={{ name: "Russia", drop: -10, tipAt: 1e9, reverse: ru - 30, com: m.at("point", 22), sign: countText(off, m.lerp([m.at("sits", 24), m.at("sits", 24) + 12], [0, 1])), signAt: ba }} hit={mo} />
    </Scene>
  );
};
export default RussiaPoint;
