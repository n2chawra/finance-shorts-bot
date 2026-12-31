// Brake: "So he turns its whole side into the wind, and that flank brakes like a wall: it sinks without speeding up."
// Beside the jet's long white flank: on "side" it yaws so the flank faces the oncoming air, the camera wide along it;
// on "flank" air streaks pile up against the side and swirl off behind, lit orange; on "brakes" (medium) they thicken
// into a churning wake; on "sinks" (wide) the jet drops steeply toward the runway; on "speeding" its streaks stay short.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { A, camKeys, IllTag, Jet, k01, PrairieStage, RUNWAY_X, Streaks } from "./props";
import type { CamAnchor } from "../../three/index";
import { B767 } from "../../three/daylight/b767";

const Brake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const side = m.at("side", 12);
  const flank = m.at("flank", 40);
  const brakes = m.at("brakes", 52);
  const sinks = m.at("sinks", 80);
  const speeding = m.at("speeding", 94);
  const slip = 0.3 + 0.7 * k01(f, side, 24);
  const alt = 300 - f * 0.9 - 60 * k01(f, sinks, 40);
  // the whole flank in frame, nose to tail
  const B: Record<string, CamAnchor> = { ...A, flank: { look: [0, B767.bodyY - 3, -2], dir: [0.12, 0.3, -0.95], d: 114 }, jet: { look: [0, B767.bodyY - 3, 0], dir: [0.6, 0.35, -0.72], d: 92 } };
  return (
    <PrairieStage f={f} alt={alt} slide={RUNWAY_X - 60 + f * 1.4} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, B)} seed="v102-brake" />
      <Focus at={[0, 4.7, 0]} range={50} />
      <Jet f={f + 700} slip={slip} hit={[side, flank, sinks]} />
      <Streaks f={f * (1 - 0.4 * k01(f, speeding, 20))} k={0.5 + 0.5 * k01(f, flank, 12)} pile={k01(f, flank, 16) + 0.4 * k01(f, brakes, 16)} lit={k01(f, flank, 10)} n={70} w={0.32} />
    </PrairieStage>
  );
};
export default Brake;
