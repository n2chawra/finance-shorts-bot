// Nozzles: "It's held up by {fact1} swivelled nozzles blowing straight down, yet that same stick still flies it."
// Low under the hovering jet. "held": the camera drops under the belly; "swivelled": the four nozzles swing from aft to
// straight down, one pair after the other; "nozzles" (close): the count lands on a tag at the front nozzle; "blowing":
// four columns of air shoot down; "down" (medium): the sand under the jet blasts out in a ring; "stick": an inset stick
// rocks and the jet answers with a small roll, a '?' over its wingtip. The source line of the count prints at the top.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Label3D, TECH } from "../../three/index";
import type { WordCam } from "../../three/index";
import { at, camKeys, Desert3D, DESERT, IllTag, k01, pt, StickInset } from "./props";

type Params = { fig?: { nozzles?: string } };

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "medium", on: "belly"}, {at: "nozzles", size: "close", on: "under"}, {at: "stick", size: "medium", on: "front"}];

const Nozzles: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const n = (p.beat.params as Params).fig?.nozzles ?? "";
  const held = m.at("held", 2);
  const sw = m.at("swivelled", 14);
  const noz = m.at("nozzles", 26);
  const blow = m.at("blowing", 36);
  const down = m.at("down", 48);
  const stick = m.at("stick", 70);
  const nozzle = 0.15 + 0.85 * k01(f, sw, 18);
  const rock = Math.sin(Math.max(0, f - stick) / 7) * k01(f, stick, 8);
  return (
    <Desert3D f={f} hit={[held, noz, down]} overlay={<><IllTag top={300} /><SourceLine p={p} /><StickInset k={k01(f, stick - 4, 8)} roll={rock} /></>} sand={0.2 + 0.8 * k01(f, down, 10)}
      att={{ roll: -0.1 * rock }}
      jet={{ nozzle, jets: k01(f, blow, 10), nozzleLit: 0.8 * k01(f, noz, 8) * (1 - k01(f, down, 12)), spin: f * 0.4 }}>
      <Camera3D keys={camKeys(p, DESERT, CAM)} seed="v2421-noz" />
      <Focus at={pt("nozzleFR")} range={10} />
      <FigLabel3D at={at([1.6, -0.5, 2.0])} fig={n} caption="NOZZLES" start={noz} count={0} px={110} color={TECH.cyan} />
      <Label3D at={pt("wingR")} offset={[0.3, 1.2, 0.5]} text="?" start={stick + 6} px={130} color={TECH.amber} />
    </Desert3D>
  );
};
export default Nozzles;
