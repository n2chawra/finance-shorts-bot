// Again (the turn): "Then it fires again, and again, a reflex left over from before you were born. What for? Nobody is sure."
// The torso side on, the whole loop lit: stomach, vagus, brainstem, phrenic, diaphragm. A spark runs round it on
// "fires", "again" and the second "again" (faster), the diaphragm kicking each time; "reflex"/"born": a tag writes on;
// "what": a "?" lights; "nobody": it holds; "sure": the loop dims round it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { BODY, BODYA, BlueStage, BodyInside, camKeys, IllTag, k01, kickAt } from "./props";
import { Ask } from "./props";

const LAP = 18;
const Again: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fires = m.at("fires", 4), again = m.at("again", 20), again2 = m.at("again2", 34), reflex = m.at("reflex", 48), born = m.at("born", 70);
  const left = m.at("left", 56), what = m.at("what", 84), nobody = m.at("nobody", 96), sure = m.at("sure", 110);
  const laps = [fires, again, again2];
  // each lap: up the vagus (u 1 → 0) over LAP frames, then down the phrenic (0 → 1) over LAP, then a kick
  const lap = laps.filter((a) => f >= a).pop();
  const t = lap === undefined ? -1 : f - lap;
  const fast = lap === again2 ? 0.6 : 1;
  const up = t >= 0 && t < LAP * fast ? 1 - t / (LAP * fast) : -1;
  const dn = t >= LAP * fast && t < 2 * LAP * fast ? (t - LAP * fast) / (LAP * fast) : -1;
  const kick = Math.max(0.6 * kickAt(f, left), ...laps.map((a) => kickAt(f, a + 2 * LAP * (a === again2 ? 0.6 : 1))), 0);
  const dim = k01(f, sure, 14);
  return (
    <BlueStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, BODYA, [{ sec: 0, size: "medium", on: "torso" }, { at: "reflex", size: "wide", on: "body" }, { at: "nobody", size: "medium", on: "head" }])} seed="again" drift={0.003} />
      <Focus at={BODY.torso} range={0.6} />
      <BodyInside f={f} hit={fires} s={{ body: 0.7, stomach: 0.7, stomachLit: 0.5 * (1 - dim), vagus: 1, vagusLit: 0.9 * (1 - 0.8 * dim), vagusSpark: up, phrenic: 1, phrenicLit: 0.9 * (1 - 0.8 * dim), phrenicSpark: dn,
        spot: 0.9 * (1 - 0.7 * dim), kick, jolt: kick, lungFill: 0.6 * kick, diaHit: lap }} />
      <Label3D at={[0.07, 1.3, 0.03]} offset={[0.1, 0.05, 0.05]} text={f < born ? "REFLEX" : "REFLEX"} sub={f < born ? undefined : "since before birth"} start={reflex} end={what + 20} px={64} color="#ffd36b" />
      <Ask at={[0.0, 1.3, 0.06]} start={what} px={150} />
      <Label3D at={[0, 1.22, 0.06]} offset={[-0.08, -0.09, 0.05]} text="NOBODY IS SURE" start={nobody} px={54} color="#dfe5f2" align="right" />
    </BlueStage>
  );
};
export default Again;
