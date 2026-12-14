// Zero: "इसीलिए इसे ज़ीरो ज़ीरो सीट कहते हैं: ज़मीन पर, बिना रफ़्तार।"
// The empty cockpit: "इसीलिए": the camera pushes across the empty rails to the panel; "सीट": the rails glow where the seat
// left; "ज़मीन": the height dial's needle swings down onto its stop; "रफ़्तार।": the speed dial's needle drops beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Dials, Fighter, Glow, JET, Panel, SeatRails } from "../../three/daylight/ejection";
import { Base, camFlow, JET_AT, jw, k01 } from "./props";

const Zero: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const so = m.at("इसीलिए", 2);
  const seat = m.at("सीट", 18);
  const gr = m.at("ज़मीन", 40);
  const sp = m.at("रफ़्तार।", 60);
  const dial = jw([JET.cockpit + 0.86, JET.hip + 0.55, 0]);
  // needles: a little life (a flicker) then they swing down onto their stops on their words, with a small overshoot
  const settle = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k + Math.sin(k * Math.PI) * 0.08);
  const a = (0.35 + 0.02 * Math.sin(f * 0.4)) * (1 - settle(k01(f, gr, 14)));
  const b = (0.5 + 0.02 * Math.sin(f * 0.37 + 1)) * (1 - settle(k01(f, sp, 14)));
  // one calm move: from behind where the seat sat, looking forward between the bare rails to the panel, held while the
  // name is said; on "सीट" the rails
  // light from the floor up and the camera eases down into the pilot's place, landing on the two dials before
  // "ज़मीन" and holding on them while both needles fall
  const pose = camFlow(f, [
    { at: 0, pos: jw([1.0, 3.7, 0]), look: jw([3.8, 2.15, 0]), fov: 44 },
    { at: so, pos: jw([1.3, 3.5, 0.02]), look: jw([3.85, 2.2, 0]), fov: 44 },
    { at: seat, pos: jw([2.15, 2.6, 0.05]), look: dial, fov: 38 },
  ], 34, 0.08);
  const run = k01(f, seat, 16);
  const zero = m.at("ज़ीरो", 40);
  // the two dials light up as the name "zero zero" is said
  const lit = 1 + 3 * k01(f, zero, 6) * (1 - k01(f, zero + 24, 16));
  return (
    <Base f={f} pose={pose} focus={dial}>
      <group position={JET_AT}>
        <Fighter f={f} cut={1} shatter={1} ghost={0.06} />
        <SeatRails glow={run * (1 - k01(f, gr, 30) * 0.5)} />
        {/* the light runs up the bare rails where the seat rode out */}
        {f > seat && f < seat + 22 && [0.24, -0.24].map((z) => <Glow key={z} at={[JET.cockpit - 0.36, JET.hip - 0.4 + run * 2.0, z]} s={0.5} color="#bff0ff" o={1 - k01(f, seat + 14, 8)} />)}
        <Panel f={f} />
        <group position={[JET.cockpit + 0.86, JET.hip + 0.55, 0]} rotation-y={Math.PI}>
          <Punch f={f} hit={sp} amt={0.06}><Dials a={a} b={b} glow={lit} labels={["ALT", "SPEED"]} /></Punch>
        </group>
      </group>
    </Base>
  );
};
export default Zero;
