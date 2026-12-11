// Loop: "Then the fan spins up again, and Hovertravel's hovercraft lifts off for the sea."
// Animator (2026-12-11): the whole craft settled on the pad at Ryde, the beach and sea round it (medium on
// "padWide"). "fan": the lift fan spins up; "again": the skirt swells; "Hovertravel's": the craft lifts on its
// cushion; "lifts" (medium on "outbound", the camera gliding out over the water ahead of it): sand blows out round
// the skirt, it swings round and slides down the beach onto the waves; "sea": it skims at us over the sea, the whole
// craft 3/4 from the front, as in the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Beach, Camera3D, Focus, HOVER, Sea, Stage3D } from "../../three/index";
import { camKeys, Craft, k01, SKY, RecTag } from "./props";

const SLOPE = 0.06;
const groundY = (x: number) => Math.max(0, (x - HOVER.shore) * SLOPE + 0.05);

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fan = m.at("fan", 4);
  const again = m.at("again", 14);
  const hv = m.at("hovertravels", 24);
  const lifts = m.at("lifts", 34);
  const sea = m.at("sea", 46);
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 1.1 * k01(x, fan, 14);
  const lift = 0.25 * k01(f, again, 10) + 0.75 * k01(f, hv, 14);
  const turn = k01(f, lifts + 2, 26);
  const go = k01(f, lifts + 8, Math.max(24, m.end - lifts - 8), (t) => t * t * (3 - 2 * t));
  const x = 8.6 - 7.4 * go;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={0.7} dof={0.5} blur={1} light={0.9} threshold={0.92} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1122-loop" />
        <Focus at={[x, 0.6, 0]} range={6} />
        <directionalLight position={[5, 9, 6]} intensity={1.4} color="#fff6e6" />
        <Sea t={f} chop={0.5} gloss={0.35} />
        <Beach lights={0.6} />
        <Craft f={f} hit={[again, lifts, sea]} pos={[x, groundY(x), 0]} yaw={Math.PI * turn} lift={lift} skirt={0.4 + 0.6 * k01(f, again, 10)} fan={spin} props={f >= lifts ? (f - lifts) * 0.9 : 0} spray={k01(f, lifts, 8)} air={k01(f, fan, 10)} bob={false} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
