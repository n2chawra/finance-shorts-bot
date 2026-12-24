// Doctor: "Most bouts stop on their own; one lasting past {fact2} hours is worth a doctor's look."
// One glass figure, the diaphragm's kicks slowing; "stop": they stop, the dome rests in a calm breath; "lasting" (medium
// on the clock panel beside the chest): its hand sweeps round; "past": the hours counter lands; "doctor's": a calm plus.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, type CamAnchor } from "../../three/index";
import { BODYA, BlueStage, BodyInside, camKeys, ClockPanel, IllTag, k01, kickAt } from "./props";

type Params = { fig?: { hours?: string } };
const CLOCK: [number, number, number] = [0.33, 1.28, 0.05];
const Doctor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hours = (p.beat.params as Params).fig?.hours ?? "";
  const worth = m.at("worth", 70), most = m.at("most", 4), stop = m.at("stop", 22), lasting = m.at("lasting", 40), past = m.at("past", 52), doc = m.at("doctor's", 80);
  const kicks = [most - 10, most + 10, stop - 4].filter((a) => a > -20);
  const kick = f < stop + 6 ? Math.max(0, ...kicks.map((a, i) => kickAt(f, a) * (1 - 0.3 * i))) : 0;
  const anchors: Record<string, CamAnchor> = { ...BODYA, clock: { look: [0.25, 1.26, 0.03], dir: [0.15, 0.05, 1], d: 0.85 } };
  return (
    <BlueStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, anchors, [{ sec: 0, size: "medium", on: "torso" }, { at: "lasting", size: "medium", on: "clock" }])} seed="doctor" drift={0.003} />
      <Focus at={f < lasting ? [0, 1.15, 0] : CLOCK} range={0.5} />
      <BodyInside f={f} hit={stop} s={{ body: 0.8, kick, jolt: kick, breath: 0.5 * k01(f, stop, 20), lungFill: 0.3 * k01(f, stop, 20), brain: false }} />
      <ClockPanel at={CLOCK} k={k01(f, lasting - 4, 10)} turns={2 * k01(f, lasting, Math.max(10, worth - lasting), (x) => x)} plus={k01(f, doc, 10)} />
      <FigLabel3D fig={hours} caption="hours" at={[CLOCK[0], CLOCK[1] - 0.05, CLOCK[2] + 0.02]} start={past} count={14} px={110} />
    </BlueStage>
  );
};
export default Doctor;
