// Curl: "a strip of two metals that curls when it's hot, and a coil."
// Close on the strip in the cut breaker. "strip": it lights. "metals": its two layers flash apart and back, a bright
// seam on the bond between the copper-coloured and the steel one. "curls": it warms red and bends in a slow arc, its tip
// rising toward the trip bar. "coil": the camera eases back to the whole inside as the coil's "?"
// lifts away, its windings light top to bottom and a COIL tag writes on beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { anchors, Ask, Breaker, camKeys, HallStage, IllTag, k01, mcbPoint, pulse } from "./props";

const Curl: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const strip = m.at("strip", 3);
  const metals = m.at("metals", 25);
  const curls = m.at("curls", 45);
  const coil = m.at("coil", 70);
  const A = anchors();
  const bend = 0.72 * k01(f, curls - 2, 40, (t) => t);
  const heat = 0.15 + 0.7 * k01(f, curls - 4, 30);
  const st = mcbPoint("strip");
  return (
    <HallStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v2821-curl" />
      <Focus at={f < coil ? st : A.inside!.look} range={f < coil ? 1.0 : 2.2} />
      <Breaker f={f} open={1} lever={1} bend={bend} heat={heat} stripLit={0.3 + 0.5 * k01(f, strip, 8)} stripApart={0.6 * pulse(f, metals + 6, 9)}
        coilDim={0.8 * (1 - k01(f, coil, 10))} coilLit={k01(f, coil, 22)} current={0.25} hotPath={1} hit={[strip, curls, coil]} />
      <Label3D at={st} offset={[0.42, 0.2, 0.1]} text="STRIP" sub="two metals" start={-30} end={coil + 6} px={54} color={TECH.amber} dot={0.012} />
      <Ask at={mcbPoint("coil")} start={-30} end={coil} />
      <Label3D at={mcbPoint("coilTop")} offset={[-0.45, 0.42, 0.1]} text="COIL" start={coil + 3} px={56} color={TECH.cyan} dot={0.012} />
    </HallStage>
  );
};
export default Curl;
