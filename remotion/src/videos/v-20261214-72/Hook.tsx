// Hook: "ज़मीन पर खड़े तेजस से पायलट कैसे बचता है?"
// The desert runway: "ज़मीन": the camera glides low along the runway toward the parked jet; "तेजस": the jet fills the
// frame side-on; "पायलट": the camera rises to the helmet under the canopy; "बचता": a cord flashes across the canopy, the glass
// shatters clear and the seat shoots up out of the cockpit on a flash.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { EjectSeat, Fighter, Glow, Puff } from "../../three/daylight/ejection";
import { Base, camFlow, FIRST, JET_AT, SEAT0, jw, k01 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ground = m.at("ज़मीन", 12);
  const tejas = m.at("तेजस", 42);
  const out = m.at("बचता", 84);
  // the seat leaves on "बचता": the catapult flash, then the rocket carries it up, accelerating, never stopping
  const up = f > out ? Math.min(11, Math.pow((f - out) / 10, 2) * 0.75) : 0;
  // one flowing move: low along the runway, the whole jet on "तेजस", a slow push to the cockpit that lands as the
  // pilot is named, then on "बचता" an eased pull-back that tilts up with the seat, the jet still in the frame
  const pose = camFlow(f, [
    { at: 0, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov ?? 44 },
    { at: ground, pos: [15.5, 7.2, 19.5], look: [1.6, 1.5, 9], fov: 44 },
    { at: tejas, pos: [10.5, 3.8, 15], look: jw([3.2, 2.4, 0]), fov: 38 },
    { at: out, pos: [15, 4.0, 21], look: jw([3.2, 1.8 + up * 0.55, 0]), fov: 50 },
  ], 30, 0.12);
  return (
    <Base f={f} pose={pose}>
      <group position={JET_AT}>
        <Punch f={f} hit={tejas} at={[0, 1.4, 0]} amt={0.02}>
          <Fighter f={f} cord={k01(f, out - 9, 7)} shatter={k01(f, out - 2, 26)} />
        </Punch>
        <group position={[SEAT0[0], SEAT0[1] + up, 0]} rotation-z={-0.06 * k01(f, out + 6, 20)}>
          <EjectSeat f={f} pull={1} gun={f > out && f < out + 6 ? 1 : 0} rocket={k01(f, out + 3, 4)} />
        </group>
        {f > out - 1 && f < out + 10 && <Glow at={[SEAT0[0], SEAT0[1] + 0.4, 0]} s={5} color="#ffd890" o={1 - (f - out + 1) / 11} />}
        <Puff at={[SEAT0[0] - 0.2, SEAT0[1] + 0.6, 0]} k={f - out} color="#ece6da" s={0.7} seed="hk-out" />
        {[6, 12, 18, 24].map((d) => <Puff key={d} at={[SEAT0[0] - 0.1, SEAT0[1] + Math.min(11, Math.pow(d / 10, 2) * 0.75) - 0.4, 0]} k={f - out - d} color="#efe9df" s={0.45} seed={`hk${d}`} />)}
      </group>
    </Base>
  );
};
export default Hook;
