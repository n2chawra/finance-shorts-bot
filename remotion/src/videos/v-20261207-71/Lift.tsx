// Lift: "ऊपर नया हिस्सा ढलता है, और कुआँ फिर धँसता है।"
// The whole section from above the water down into the sand: "ऊपर": rise to the well's top; "नया": a new ring of
// formwork stands on it; "ढलता": concrete fills it, the well grows taller; "फिर": the grab drops in again;
// "धँसता": the taller well sinks another step, its lifts stacking down into the sand.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Grab, NM, Section, Well } from "../../three/daylight/narmada";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, Cutaway, k01 } from "./props";
import { W0 } from "./Grab";

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const upar = m.at("ऊपर", 4);
  const naya = m.at("नया", 22);
  const dhalta = m.at("ढलता", 40);
  const phir = m.at("फिर", 70);
  const dhasta = m.at("धँसता", 92);
  const pose = camAt(f, [
    { at: 0, pos: [2, -9, 40], look: [0, -13, 0], fov: 46 },
    { at: upar, pos: [8, -6, 50], look: [0, -9, 0], fov: 46 },
    { at: naya, pos: [8, 6, 52], look: [0, 1, 0], fov: 46 },
    { at: dhasta, pos: [-5, -10, 50], look: [0, -13, 0], fov: 46 },
  ], 18);
  const start = 3.2; // where Sink left it
  const sink = 5 * k01(f, dhasta - 2, 22);
  const bottom = W0.bottom - start - sink;
  const formK = k01(f, naya - 2, 10);
  const cast = formK < 0.01 ? 1 : k01(f, dhalta - 2, 26);
  const top = W0.top - start + (formK > 0.01 ? NM.lift * formK : 0) - sink;
  const gy = 12 - 20 * k01(f, phir - 2, 22) - sink;
  return (
    <Cutaway f={f} look={pose.look}>
      <Cam pose={pose} />
      <Section f={f} wellX={0} wellBottom={bottom} />
      <Punch f={f} hit={dhasta} at={[0, bottom, 0]} amt={0.035}><Well top={top} bottom={bottom} cut water={0} sand={bottom + 3.2} crater={1.2 + 1.2 * k01(f, phir + 10, 16)} cast={formK < 0.01 ? 1 : Math.max(0.001, cast)} /></Punch>
      <Grab at={[0, gy, 0]} open={f > phir ? 1 - k01(f, phir + 18, 8) * 0.8 : 0.15} load={f > phir + 18 ? 1 : 0} />
    </Cutaway>
  );
};
export default Lift;
