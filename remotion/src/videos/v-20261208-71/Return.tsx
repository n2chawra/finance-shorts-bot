// Return (payoff): "फिर हर सीढ़ी, फ़र्श के नीचे उलटी होकर, वापस लौटती है।"
// A lit step slides under the comb at the top ("फिर") and follows the rails round the big wheel ("सीढ़ी"); the floor
// turns to glass and the whole loop shows ("फ़र्श"); the steps run back under the slope ("नीचे"), close on them upside
// down ("उलटी"), round the bottom wheel ("वापस"), and up out of the floor at the comb again ("लौटती"): the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Cam, camAt, ESC, FIRST, k01, Station } from "./props";

const Return: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const seedhi = m.at("सीढ़ी", 14);
  const farsh = m.at("फ़र्श", 26);
  const neeche = m.at("नीचे", 38);
  const ulti = m.at("उलटी", 48);
  const wapas = m.at("वापस", 66);
  const lautti = m.at("लौटती", 78);
  const T = ESC.xb;
  const loop = Math.max(lautti + 6, m.end - 24);
  const see = 1 - k01(f, loop - 10, 12);
  const pose = camAt(f, [
    { at: 0, pos: [T + 2.2, 4.6, 4.4], look: [T + 2.4, 4.05, 0], fov: 44 },
    { at: seedhi, pos: [ESC.x1 - 0.4, 3.6, 4.6], look: [ESC.x1 - 0.2, 3.3, 0], fov: 44 },
    { at: farsh, pos: [3.4, 1.8, 17], look: [3.4, 1.4, 0], fov: 50 },
    { at: ulti, pos: [2.0, 1.0, 2.6], look: [2.8, 0.15, 0], fov: 42 },
    { at: wapas, pos: [-3.6, -0.2, 3.6], look: [-4.2, -0.6, 0], fov: 44 },
    { at: lautti, pos: [-4.4, 1.2, 1.8], look: [-1.8, 0.5, 0], fov: 44 },
    { ...FIRST, at: loop },
  ], 16);
  return (
    <Station g={g} look={pose.look} f={f} hit={m.at("लौटती", 78)} glass={see} floor={see} railsOn={see > 0.05 ? 1 : 0} blue={see} orange={see}>
      <Cam pose={pose} />
    </Station>
  );
};
export default Return;
