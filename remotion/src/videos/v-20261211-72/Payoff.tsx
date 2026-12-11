// Payoff: "इसीलिए हादसे में, सबसे मोटी कैनुला पहले लगती है।"
// "इसीलिए": the gloved hand picks the orange cannula off the tray; "मोटी": it is taped onto the model arm and the
// drip's drops fall fast in the chamber; "पहले": the camera pulls back to the first view of the bed and the drip.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CANNULA, Cannula, ER, Tape } from "../../three/daylight/cannula";
import { Glove } from "./glove";
import { ARM_CLOSE, Bay, Cam, camAt, FIRST, k01, TRAY } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const so = m.at("इसीलिए", 2);
  const crash = m.at("हादसे", 14);
  const thick = m.at("मोटी", 26);
  const first = m.at("पहले", 46);
  const lift = k01(f, so, 14);
  const place = k01(f, thick - 10, 14);
  const site = ER.site;
  const from: [number, number, number] = [TRAY[0] + 0.12, TRAY[1] + 0.01, TRAY[2]];
  const at: [number, number, number] = [
    from[0] + (site[0] - from[0]) * place, from[1] + lift * 0.15 * (1 - place) + (site[1] - from[1]) * place, from[2] + (site[2] - from[2]) * place,
  ];
  const pose = camAt(f, [
    { at: 0, pos: [1.05, 1.15, 0.75], look: [0.6, 0.85, 0.1], fov: 44 },
    { at: thick, ...ARM_CLOSE },
    { at: first, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
  ], Math.max(18, m.end - first - 4));
  return (
    <Bay f={f} look={pose.look} alarm={k01(f, crash, 6) * (1 - k01(f, first, 12))} rate={0.5 + 4 * k01(f, thick, 10)}>
      <Cam pose={pose} />
      <Tape at={[site[0] + 0.01, site[1] + 0.006, site[2]]} k={k01(f, thick, 8)} />
      <Punch f={f} hit={thick} at={at} amt={0.1}>
        <Cannula at={at} color={CANNULA.orange} needle={place < 0.95} s={1.6} pitch={-0.05} />
      </Punch>
      <Glove at={[at[0] + 0.05, at[1] + 0.03, at[2] + 0.02]} />
    </Bay>
  );
};
export default Payoff;
