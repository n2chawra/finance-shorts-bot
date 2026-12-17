// Payoff: "इसका पंखा इसकी अपनी रफ़्तार है, आवाज़ से लगभग {fact1} गुना।"
// Close on the cut-open intake high over the sea: deep-blue air packed where a fan would be. "रफ़्तार": the skin closes
// and the camera pulls out to the whole missile streaking along, its ramjet flame long, the sea racing below. "आवाज़":
// cut to the destroyer: the speed board on the mast lights up with the figure. "लगभग": the camera sinks over the deck to
// the open launch cell, smoke still drifting from it: the hook's opening view (loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { BrahMos, DESTROYER, Plume, SpeedBoard } from "../../three/daylight/brahmos";
import { aim, CELL, figOf, follow, k01, SeaWorld, SkyWorld } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fan = m.at("पंखा", 18);
  const speed = m.at("रफ़्तार", 50);
  const sound = m.at("आवाज़", 67);
  const about = m.at("लगभग", 81);
  const mach = figOf(p, "mach");
  if (f < sound) {
    const pose = follow(f, [
      { at: 0, pose: aim([5.6, 0, 0], 4.2, [0.6, 0.5, 0.62], 38) },
      { at: speed - 4, pose: aim([2.4, 0, 0], 13.5, [0.72, 0.6, 0.36], 42) },
    ], 26);
    return (
      <SkyWorld f={f} pose={pose} speed={2.4} focus={f < speed - 4 ? [5.6, 0, 0] : null}>
        <BrahMos t={f} booster={false} open={1 - k01(f, speed, 14)} air={1.6} pack={1} fire={1} ram={1.2} beads={1 - 0.6 * k01(f, speed, 14)} beadSize={1.6 + 0.6 * k01(f, fan, 10)} hit={fan} />
      </SkyWorld>
    );
  }
  const [bx, by, bz] = DESTROYER.board;
  const pose = follow(f, [
    { at: 0, pose: aim([bx + 0.8, by + 0.6, bz], 14.5, [0.84, 0.12, 0.54], 40) },
    { at: about - 4, pose: aim([CELL[0] - 0.4, CELL[1] + 3.8, CELL[2]], 15.5, [0.55, 0.22, 0.8], 42) },
  ], 30);
  return (
    <SeaWorld f={f} pose={pose} hatch={1} overlay={<SourceLine p={p} />} focus={f < about ? [bx, by + 1.9, bz] : null}>
      <SpeedBoard at={[bx, by + 1.9, bz]} yaw={1.0} s={1.3} label="आवाज़ की रफ़्तार से" text={`${mach} गुना`} k={k01(f, sound + 4, 14)} />
      <Plume f={f} k={1} emit={() => [CELL[0], CELL[1] + 0.4, CELL[2]]} n={24} life={80} r0={0.8} grow={0.06} drift={[-0.05, 0.03, 0.02]} seed="pyd" o={0.6} />
    </SeaWorld>
  );
};
export default Payoff;
