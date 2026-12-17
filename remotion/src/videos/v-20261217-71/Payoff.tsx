// Payoff: "रोज़ {fact1} किसानों का दूध, फिर भी हर पैकेट एक जैसा।"
// "रोज़": at the dairy's gate at sunrise a line of milk tankers rolls out; "किसानों": cut back to the village society, the
// farmers' figure painting onto the board as the next morning's queue comes up; "दूध": a farmer tips his can into the
// grille; "पैकेट": the camera pushes in on the two pouches standing level on the counter, the hook's first frame (loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DairyGate, kick, MilkTanker, Pouch } from "../../three/daylight/dairy";
import { camAt, CutFlash, figOf, k01, PCH, POUCH_WORD, Pourer, Queue, RoadWorld, SocietyWorld } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const daily = m.at("रोज़", 2);
  const farmers = m.at("किसानों", 50);
  const milk = m.at("दूध", 66);
  const pack = m.at("पैकेट", 90);
  const raw = figOf(p, "farmers");
  // the board reads Indian grouping like the voice: a figure in millions is shown in lakh (one million = ten lakh)
  const mm = raw.match(/^([\d.]+)M$/);
  const fig = mm ? `${Math.round(parseFloat(mm[1]!) * 100) / 10} लाख` : raw;
  if (f < farmers) {
    const g = f - daily;
    return (
      <RoadWorld f={f} pose={{ pos: [6, 3.4, 15], look: [-2, 2.0, -1.5], fov: 42 }}>
        <DairyGate at={[-10, 0, -1.8]} label="DAIRY" open={1} />
        {[0, 1, 2].map((i) => <MilkTanker key={i} at={[-12 + Math.max(0, g) * 0.2 - i * 10, 0, -1.8]} roll={Math.max(0, g) * 0.2} label="MILK" text="दूध" />)}
      </RoadWorld>
    );
  }
  const pose = camAt(f, [
    { at: farmers, pos: [1.2, 2.05, 4.3], look: [-0.75, 1.95, -0.4], fov: 44 },
    { at: milk, pos: [1.3, 1.95, 4.0], look: [-0.8, 1.85, -0.3], fov: 44 },
    { at: pack, pos: [1.0, 1.7, 2.8], look: [0.35, 1.25, 0.12], fov: 40 },
    // the hook's first view: the herd under the neem (loop)
    { at: pack + 24, pos: [-1.6, 2.3, 13.4], look: [-7.4, 0.9, 3.4], fov: 46 },
  ], 22);
  return (
    <>
      <SocietyWorld f={f} pose={pose} boardText={`${fig} किसान`} boardK={k01(f, farmers + 2, 12)} boardHit={kick(f, farmers + 2, 16)} focus={null}>
        <Queue move={k01(f, farmers, 30)} />
        <Pourer tip={k01(f, milk, 12)} />
        <Pouch at={[PCH[0] - 0.12, PCH[1], PCH[2]]} word={POUCH_WORD} hit={kick(f, pack, 16)} />
        <Pouch at={[PCH[0] + 0.12, PCH[1], PCH[2]]} word={POUCH_WORD} hit={kick(f, pack, 16)} />
      </SocietyWorld>
      <CutFlash f={f} at={farmers} />
    </>
  );
};
export default Payoff;
