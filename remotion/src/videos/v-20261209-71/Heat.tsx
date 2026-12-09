// Heat: "इसलिए शीशे के अंदर ही, हीटिंग एलिमेंट लगे हैं।"
// The same cab at the frosted glass; "इसलिए": the driver flips the heater lever and current runs up the pillar;
// "शीशे": the camera pushes to the glass; "अंदर": thin heating lines show inside it; "हीटिंग": they glow orange
// and the frost melts back from each; "लगे": the camera eases back, the glass clear, the track rushing at it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { Cab, VandeBharat, VBX } from "../../three/daylight/vandebharat";
import { Beads, CAB_PANE, FrostGlass, SCREEN_H, SCREEN_W, CabPane } from "../../three/daylight/kashmir";
import { Cam, k01, ride, World } from "./props";
import { CAB_V, CAB_X } from "./Frost";

type Params = { fig?: { cold?: string } };

const Heat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const cold = (p.beat.params as Params).fig?.cold ?? "";
  const f = m.t;
  const so = m.at("इसलिए", 4);
  const glass = m.at("शीशे", 20);
  const inside = m.at("अंदर", 36);
  const heating = m.at("हीटिंग", 52);
  const fixed = m.at("लगे", 76);
  // carries on from the frost beat's last frames
  const head = CAB_X + CAB_V * (f + 110);
  const z = VBX.vbZ;
  const pose = ride(f, [
    { at: 0, pos: [-4.5, 3.35, z + 0.2], look: [-2.35, 3.3, z], fov: 58 },
    { at: so, pos: [-4.7, 3.35, z + 0.4], look: [-2.6, 3.2, z - 0.4], fov: 58 },
    { at: glass, pos: [-3.55, 3.35, z + 0.15], look: [-2.35, 3.35, z - 0.1], fov: 56 },
    { at: fixed, pos: [-5.1, 3.4, z + 0.45], look: [10, 2.9, z], fov: 58 },
  ], head, 14);
  const x0 = head - VBX.noseLen;
  return (
    <World f={f} look={pose.look} cam={pose.pos} flakes={500}>
      <Cam pose={pose} />
      <VandeBharat head={head} roll={head} n={6} t={f} noFrontBody />
      <Cab head={head} speed={0.45} lever={0.4 + 0.35 * k01(f, so, 8)} screen={1} label="OUTSIDE" text={`−${cold} °C`} lean={0.34 - 0.2 * k01(f, fixed, 20)} />
      {/* current from the desk up the right-hand pillar to the glass */}
      <Beads pts={[[x0 + 1.9, 2.4, z - 1.1], [x0 + 2.4, 2.65, z - 1.32], [x0 + 3.1, 3.4, z - 1.32]]} t={f} k={k01(f, so, 12) * (1 - k01(f, fixed + 10, 16))} n={12} speed={0.03} r={0.02} color="#ff8a1e" seed="pillar" />
      <Punch f={f} hit={heating} at={[head + CAB_PANE.dx, CAB_PANE.y, z]} amt={0.03}>
      <CabPane head={head}>
        <FrostGlass w={SCREEN_W} h={SCREEN_H} frost={1} melt={k01(f, heating, 34)} wires={k01(f, inside, 10)} heat={k01(f, heating - 4, 12) * (1 - 0.5 * k01(f, fixed + 8, 20))} />
      </CabPane>
      </Punch>
    </World>
  );
};
export default Heat;
