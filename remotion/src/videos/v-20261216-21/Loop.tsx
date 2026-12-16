// Loop: "At the bottom it flips back, slides out from under the comb, and climbs to the top again."
// The bottom turnaround cut open, seen from the front corner, the near truss see-through (medium on "bottom"): the lit step comes back
// upside down on the return run; "flips": it swings round the return wheel the right way up; "slides": it comes out
// from under the bottom comb (the comb flashes); "climbs": the camera rises behind the landing to look up the whole
// climb as the lit step rides away up it toward the top landing, where the video began.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, type CamAnchor } from "../../three/index";
import { anc, BOT_COMB, EscScene, G, glideKeys, IllTag, k01, poseOf, stepAt } from "./props";

const SPEED = 0.03;

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bottom = m.at("bottom", 16);
  const flips = m.at("flips", 30);
  const slides = m.at("rises", 58);
  const climbs = m.at("climbs", 105);
  const run = 30 + f * SPEED;
  // the followed step comes out past the bottom comb on "slides"
  const lit = stepAt(G.sAtTop(BOT_COMB + 0.15), 30 + slides * SPEED);
  const litK = 0.95 * k01(f, bottom - 8, 8);
  const lp = poseOf(lit, run);
  const ghost = 1 - 0.6 * k01(f, climbs, 30);
  const A: Record<string, CamAnchor> = {
    bottom: anc([G.xa - 3.5, 0.9, 4.8], [G.xa + 0.9, -0.2, 0.2]),
    slope: anc([G.xa - 12, 1.2, 2], [10.4, 3.2, 0], "wide"),
  };
  return (
    <Freeze frame={f}>
      <EscScene f={f} shaft={false} hit={[bottom, flips, slides]} esc={{ run, ghost, rails: false, lit: [[lit, litK]], combLit: 0.7 * k01(f, slides - 4, 6) * (1 - k01(f, slides + 20, 10)) }} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 40)} seed="v1621-loop" />
        <Focus at={f < climbs ? [G.xa + 1, -0.3, 0.3] : [lp.x, lp.y, 0]} range={f < climbs ? 4 : 14} />
        <pointLight position={[G.xa - 1.5, 0.8, 2.6]} intensity={14} distance={7} color="#dbe8ff" />
        <Label3D at={[BOT_COMB, 0.25, 0.4]} offset={[0.3, 0.8, 0.3]} text="COMB" start={slides - 2} end={climbs} px={56} color="#f2c230" />
      </EscScene>
    </Freeze>
  );
};
export default Loop;
