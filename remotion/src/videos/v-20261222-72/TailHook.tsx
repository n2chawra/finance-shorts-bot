// TailHook: "जेट की पूँछ के नीचे, लोहे का एक काँटा लटकता है।"
// On the approach over the sea: "पूँछ": the camera slides under the jet's tail; "लोहे": the steel arm unlatches
// from the belly; "काँटा": the hook swings down; "लटकता": it hangs low and bounces, the stern coming up below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { Cam, CV, flight, Jet, k01, ride, World } from "./props";

const TailHookBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tail = m.at("पूँछ", 6);
  const lohe = m.at("लोहे", 30);
  const kanta = m.at("काँटा", 52);
  const latak = m.at("लटकता", 78);
  // on short final: it crosses the stern just as the line ends, so the carrier's deck grows ahead all through the beat
  const fl = flight(f, m.end + 36, 1);
  const down = 0.25 * k01(f, lohe, 10) + 0.75 * k01(f, kanta, 14);
  const bounce = f > latak ? 0.25 * Math.abs(Math.sin((f - latak) * 0.35)) * Math.exp(-(f - latak) / 30) : 0;
  // behind and a little above the jet, looking past it at the carrier ahead; on "पूँछ" down under the tail, on
  // "काँटा" close on the hook with the stern and its deck lines beyond it
  const pose = ride(f, [
    { at: 0, pos: [-22, 4.0, 6.5], look: [10, -1.8, -1], fov: 40 },
    { at: tail, pos: [-15, 0.9, 4.2], look: [2, -1.6, -0.5], fov: 40 },
    { at: kanta, pos: [-13.5, 1.6, 3.0], look: [-2, -1.9, -0.4], fov: 38 },
  ], [fl.x, fl.y, CV.laneZ], 18);
  return (
    <World f={f + 420} look={pose.look} eye={pose.pos}>
      <Cam pose={pose} />
      <Punch f={f} hit={kanta} at={[fl.x - 7, fl.y, CV.laneZ]} amt={0.02}>
        <Jet fl={fl} f={f} hook={down} bounce={bounce} burner={0.4} />
      </Punch>
      {CV.wires.map((x, i) => <ArrestWire key={i} x={x} />)}
    </World>
  );
};
export default TailHookBeat;
