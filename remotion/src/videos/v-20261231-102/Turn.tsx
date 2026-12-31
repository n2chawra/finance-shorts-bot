// Turn: "But how does it land sideways, when part of that runway is now a drag strip full of people?"
// Low over the runway: on "land" a pale illustration of the main wheels touching down sideways (tagged) freezes; on
// "sideways" (medium on the gear) the real wheels hang crooked to the runway line; on "runway" the runway stretches
// ahead, the jet crooked to its centre line; on "strip" (wide) the drag strip
// ahead: cars, trailers, people; on "people" (medium) they look up and start to run.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { A, camKeys, IllTag, Jet, jetPt, k01, PrairieStage, RUNWAY_X } from "./props";
import { B767 } from "../../three/daylight/b767";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const land = m.at("land", 12);
  const strip = m.at("strip", 50);
  const runway = m.at("runway", 40);
  const people = m.at("people", 76);
  const slide = RUNWAY_X + 780 + f * 1.6;
  const ahead = RUNWAY_X + 1150 - slide;
  const T: Record<string, CamAnchor> = { ...A, gear: { look: jetPt([B767.mainX, 1.6, -2]), dir: [-0.5, 0.1, -0.86], d: 52 }, strip: { look: [ahead, -14, 0], dir: [-0.62, 0.3, -0.72], d: 80 }, people: { look: [ahead - 20, -13, 0], dir: [-0.8, 0.22, -0.55], d: 34 } };
  // the pale illustration of the touchdown shows on "land" and fades once the real wheels are framed
  const ghost = f >= land && f < strip ? k01(f, land, 10) * (1 - k01(f, land + 26, 12)) : 0;
  return (
    <PrairieStage f={f} alt={16 - f * 0.04} slide={slide} run={k01(f, people - 4, 40, (x) => x)} look={k01(f, strip, 12)} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, T)} seed="v102-turn" />
      <Focus at={[0, 1.5, 0]} range={60} />
      <Jet f={f + 820} slip={1} hit={[land, runway, strip, people]} />
      {ghost > 0 && <Jet f={f + 820} at={[0, -11.5 * ghost, 0]} slip={1} see={0.9} rat={0} cabin={false} />}
    </PrairieStage>
  );
};
export default Turn;
