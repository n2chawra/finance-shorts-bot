// Lake: "अब नदी जाए कहाँ? पीछे पूरी घाटी झील बनने लगी।"
// "नदी": over the crest looking upstream, the river comes down the gorge and runs into the dam's upstream face, nowhere
// to go, foam where it hits; "पीछे": the camera swings out and up the valley behind the dam; "घाटी": the water spreads
// out and climbs the gorge walls; "झील": a lake fills the valley, slopes and pines going under its rising line.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Gorge, Inflow, K, k01, motion, Spray, TehriDam, TehriScale, TehriWorld, Water, damUpX } from "./props";
import { Portals } from "./shots";

const Lake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nadi = m.at("नदी", 15);
  const peeche = m.at("पीछे", 40);
  const ghati = m.at("घाटी", 55);
  const end = p.beat.frames;
  const level = 8 + 190 * k01(f, peeche - 6, Math.max(40, end - peeche + 10));
  const pose = camPath(f, [
    K(0, [-170, 340, 10], [-1050, 60, 0], 50),
    K(peeche - 4, [-420, 470, -90], [-1300, 140, 30], 52, 34),
  ], 22, 0, 104);
  return (
    <TehriWorld f={f} look={pose.look} shadowBox={40} sun={[6, 16, 30]} exposure={1.1}>
      <CamNow pose={pose} />
      <TehriScale>
        <Gorge />
        <TehriDam k={1} />
        <Portals gate={1} />
        <Water f={f} x0={-1700} x1={damUpX(level) + 3} level={level} flow={0.05 * (1 - k01(f, ghati, 30))} rapids={0.5 * (1 - k01(f, ghati - 6, 30))} />
        <Inflow f={f} from={[-1250, level + 0.3, 0]} bend={[-900, level + 0.3, 6]} to={[damUpX(level) - 4, level + 0.3, 0]} k={1 - k01(f, ghati, 20)} n={40} len={44} spread={22} size={2.2} />
        {[0, 1, 2].map((i) => <Spray key={i} f={f} at={[damUpX(level) - 2, level, (i - 1) * 22]} hit={nadi + i * 4} s={1.1} len={30} />)}
      </TehriScale>
    </TehriWorld>
  );
};
export default Lake;
