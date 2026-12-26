// Turntable: the LHB AC three-tier sleeper coach on a stretch of broad-gauge track. Whole from four sides (frames 0-3,
// near side solid), then two close-ups: inside the leading FIAT bogie from low between its axles, looking out at the outer
// axle (its two brake discs and calipers behind the wheel, the axle box, primary and secondary springs, dampers); and the middle bay
// with the near side turned to glass at night (the passenger asleep under his blanket on the lower side berth, his
// shoes and bag, the bay's three-tier berths, ladders, curtains, reading lamps and the blue night lamps).
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { Rails } from "../../three/daylight/vandebharat";
import { KC, SleeperCoach, SLEEPER_HEAD } from "../../three/daylight/kavachcoach";

const ModelCoach: React.FC = () => {
  const f = useCurrentFrame();
  const inside = f === 5;
  const bx = KC.bogieAt + KC.wheelBase / 2; // the bogie's outer axle
  const h = SLEEPER_HEAD;
  return (
    <ModelTurntable
      size={[KC.over, KC.roof + 0.4, KC.width]}
      ground="#8d8a80"
      close={[
        { look: [bx - 0.15, 0.66, 0.4], from: [KC.bogieAt - 1.0, 0.42, 3.3] },
        { look: [h[0] + 0.55, 2.85, 0.4], from: [h[0] + 1.6, 3.05, 5.6] },
      ]}
    >
      <Rails z={0} x0={-15} x1={15} />
      <SleeperCoach x={0} roll={f * 0.7} see={inside ? 1 : 0} night={inside ? 1 : 0} sleeper={0} number="B3" />
    </ModelTurntable>
  );
};
export default ModelCoach;
