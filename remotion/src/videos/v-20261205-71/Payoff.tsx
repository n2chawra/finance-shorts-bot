// Payoff: "पूरे देश के गन्ने का {up_pct}, अकेले यूपी के खेतों में उगता है।"
// Cut to a sugar mill gate at evening, full trolleys lined up on the road ("देश"); "गन्ने": a trolley in the yard
// tips its load onto the heap; "अकेले": the camera glides along the line to the mill's board; "यूपी": close as the
// share paints on; "उगता": up over the yard, the heaps and the line of trolleys.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ShareBoard, SugarMill, TractorTrolley } from "../../three/daylight/harvester";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, k01 } from "./props";

type Params = { fig?: { share?: string } };
const SUN: [number, number, number] = [-26, 8, 12];
const BOARD: [number, number, number] = [3, 3.6, 6.6];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const share = (p.beat.params as Params).fig?.share ?? "";
  const land = m.at("देश", 4);
  const cane = m.at("गन्ने", 18);
  const alone = m.at("अकेले", 40);
  const up = m.at("यूपी", 56);
  const grow = m.at("उगता", 84);
  const pose = camAt(f, [
    { at: 0, pos: [-24, 5.5, 20], look: [-6, 1.6, 8], fov: 44 },
    { at: land, pos: [-22, 5.2, 19], look: [-5, 1.6, 8], fov: 44 },
    { at: cane, pos: [-6, 6, 18], look: [14, 1.5, -4], fov: 44 },
    { at: alone, pos: [-1, 3.8, 15.5], look: [BOARD[0], 3.0, BOARD[2]], fov: 44 },
    { at: up, pos: [BOARD[0] + 0.3, BOARD[1] - 0.2, 13.4], look: [BOARD[0], BOARD[1], BOARD[2]], fov: 40 },
    { at: grow, pos: [-6, 22, 38], look: [10, 1, -4], fov: 46 },
  ], 16);
  const crawl = f * 0.02;
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} fog={{ near: 80, far: 360 }} fogColor="#e8dcc8" shadowBox={26} shadowAt={[pose.look[0], 0, 0]}>
        <Cam pose={pose} />
        <SugarMill t={f} heap={1} />
        {Array.from({ length: 6 }, (_, i) => (
          <TractorTrolley key={i} x={4 - i * 10.5 + crawl} z={9} fill={1} roll={crawl} tint={i % 2 ? "#2f7d3a" : "#b3261e"} />
        ))}
        <TractorTrolley x={22} z={-2} fill={1 - 0.6 * k01(f, cane, 30)} roll={0} tip={k01(f, cane, 14)} t={f} hit={cane + 14} />
        <ShareBoard at={BOARD} label="UTTAR PRADESH" text={share} sub="OF INDIA'S SUGARCANE" k={k01(f, up - 4, 10)} w={5.2} t={f} hit={up + 2} />
      </DayStage>
    </Freeze>
  );
};
export default Payoff;
