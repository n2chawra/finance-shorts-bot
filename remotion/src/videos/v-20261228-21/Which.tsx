// Which: "So which one fires for the heater?"
// The hallway at night, wide: the panel on the wall under the ceiling light, a lit doorway down the hall. "which": the
// camera moves in to the panel and two tags pop over the cut breaker, STRIP ? and COIL ?. "fires": the current coming in
// splits into two glowing beads inside the breaker, one running to the strip, one to the coil. "heater": the ceiling
// light and the doorway go dark at once, the lever drops to OFF and the camera pushes in on the breaker, both tags still
// open.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type WordCam } from "../../three/index";
import { anchors, Breaker, camKeys, HallStage, IllTag, k01, mcbPoint, PathBead } from "./props";

/** wide on the panel in its hallway (the panel in frame, not the bare wall), in to the cut breaker on "which" so the
 * tags and the splitting current are seen, close inside on "heater" */
const CAMS: WordCam[] = [{ sec: 0, size: "wide", on: "panel" }, { at: "which", size: "medium", on: "breaker" }, { at: "heater", size: "close", on: "inside" }];

const Which: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const which = m.at("which", 3);
  const fires = m.at("fires", 20);
  const heater = m.at("heater", 40);
  const A = anchors();
  const dark = k01(f, heater, 4);
  const off = k01(f, heater + 2, 6);
  const split = k01(f, fires - 2, 18, (t) => t);
  return (
    <HallStage f={f} light={0.75 - 0.35 * dark} dof={0.2} hall={{ lights: 1 - dark, door: 1 - dark, work: 1, clock: null }} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A, CAMS)} seed="v2821-which" />
      <Focus at={f < which ? A.panel!.look : [0, 0, 0]} range={f < which ? 12 : 3} />
      <Breaker f={f} open={1} lever={1 - off} contacts={off} bend={0.3} heat={0.3} current={0.35 * (1 - off)} coilDim={0.3} hit={[which, heater]} />
      {/* the current splits: one bead up into the coil from the top, one down the strip toward the bottom */}
      {f < heater + 4 && <PathBead u={split} from={0} to={0.22} size={0.09} />}
      {f < heater + 4 && <PathBead u={split} from={0.68} to={0.86} size={0.09} />}
      <Label3D at={mcbPoint("stripTip")} offset={[0.55, -0.15, 0.2]} text="STRIP ?" start={Math.max(0, which - 6)} px={56} color={TECH.amber} dot={0.015} />
      <Label3D at={mcbPoint("coilTop")} offset={[-0.4, 0.5, 0.2]} text="COIL ?" start={Math.max(0, which - 4)} px={56} color={TECH.cyan} dot={0.015} />
    </HallStage>
  );
};
export default Which;
