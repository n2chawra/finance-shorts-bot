// Frost: "माइनस {fact1} डिग्री पर, सबसे पहले ड्राइवर का शीशा जमता है।"
// Cut inside the cab behind the driver, the snowy track rushing at the glass; "डिग्री": close on the desk screen
// with the outside temperature; "सबसे": back up to the windscreen, frost creeping in from its edges; "ड्राइवर":
// the driver leans in to see; "शीशा": the frost fills the glass; "जमता": the view is white.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { Cab, CAB_SCREEN, CAB_SCREEN_Z, VandeBharat, VBX } from "../../three/daylight/vandebharat";
import { CAB_PANE, FrostGlass, SCREEN_H, SCREEN_W, CabPane } from "../../three/daylight/kashmir";
import { Cam, k01, ride, World } from "./props";

type Params = { fig?: { cold?: string } };

export const CAB_X = 120;
export const CAB_V = 0.3;

const Frost: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cold = (p.beat.params as Params).fig?.cold ?? "";
  const deg = m.at("डिग्री", 20);
  const first = m.at("सबसे", 34);
  const driver = m.at("ड्राइवर", 52);
  const glass = m.at("शीशा", 70);
  const freezes = m.at("जमता", 84);
  const head = CAB_X + CAB_V * f;
  const z = VBX.vbZ;
  const pose = ride(f, [
    { at: 0, pos: [-5.0, 3.4, z + 0.5], look: [10, 2.8, z], fov: 58 },
    { at: deg, pos: [CAB_SCREEN.dx - 1.4, CAB_SCREEN.dy + 0.35, z + CAB_SCREEN_Z], look: [CAB_SCREEN.dx, CAB_SCREEN.dy, z + CAB_SCREEN_Z], fov: 58 },
    { at: first, pos: [-5.1, 3.45, z + 0.35], look: [-2.35, 3.3, z], fov: 58 },
    { at: glass, pos: [-4.5, 3.35, z + 0.2], look: [-2.35, 3.3, z], fov: 58 },
  ], head, 14);
  const frost = 0.08 * k01(f, 0, 30) + 0.92 * k01(f, first, freezes + 14 - first);
  return (
    <World f={f} look={pose.look} cam={pose.pos} flakes={500}>
      <Cam pose={pose} />
      <VandeBharat head={head} roll={head} n={6} t={f} noFrontBody />
      <Cab head={head} speed={0.45} lever={0.4} screen={k01(f, deg - 4, 10)} label="OUTSIDE" text={`−${cold} °C`} lean={0.12 + 0.22 * k01(f, driver, 16)} />
      <Punch f={f} hit={glass} at={[head + CAB_PANE.dx, CAB_PANE.y, z]} amt={0.03}>
      <CabPane head={head}>
        <FrostGlass w={SCREEN_W} h={SCREEN_H} frost={frost} melt={0} wires={0} heat={0} />
      </CabPane>
      </Punch>
    </World>
  );
};
export default Frost;
