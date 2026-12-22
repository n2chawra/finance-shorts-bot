// Engines: "Instead, both engines, {fact2} horsepower each, feed one combining gearbox at the back."
// From behind the tail, nearly level and under the rotor plane, so the blades pass high and edge-on: both engine pods
// either side of the aft pylon, the combining gearbox between them. "Instead": the skin turns see-through; "engines":
// both pods glow amber, one then the other; "power"/"horsepower": the power counts up beside the left engine; "feed"
// (close): power runs from each engine along its drive shaft into the gearbox, bright bands travelling inward;
// "gearbox": it flares and lights, ONE GEARBOX on it; "back": the light climbs the aft transmission to the rear rotor.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CHK, DriveFlow, FigLabel3D, Focus, Label3D, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, pulse, Valley3D } from "./props";

type Params = { fig?: { hp?: string } };

const Engines: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const instead = m.at("instead", 9);
  const engines = m.at("engines", 34);
  const power = m.at("power", 72);
  const feed = m.at("feed", 129);
  const gearbox = m.at("gearbox", 159);
  const back = m.at("back", 178);
  const flow = k01(f, feed, Math.max(12, gearbox - feed - 4));
  const climb = k01(f, back - 4, 12);
  const flare = pulse(f, gearbox + 4, 10);
  const c = CHK.comb;
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi: f * 0.04, blur: 0.3, see: k01(f, instead, 14), combSize: 1.25, engLit: k01(f, engines, 8) * (0.8 + 0.2 * Math.sin(f / 5)), combLit: 0.25 + 0.75 * k01(f, gearbox, 6) + 0.3 * flare, rearLit: 0.25 + 0.6 * k01(f, back + 6, 8) }} hit={[engines, feed, gearbox, back]}
        inHeli={<>
          {CHK.engines.map((e, i) => (
            <DriveFlow key={i} from={[e[0] - 0.1, e[1] + 0.12, e[2] * 0.74]} to={[c[0], c[1] - 0.02, Math.sign(e[2]) * 0.36]} k={flow} f={f - feed} color="#ffcf5a" r={0.12} bands={3} speed={0.07} />
          ))}
          <DriveFlow from={[c[0], c[1] + 0.4, 0]} to={[CHK.rear[0], CHK.rear[1] - 0.35, 0]} k={climb} f={f - back} color="#ffb340" r={0.1} bands={3} />
        </>}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 40)} seed="v2221-engines" />
        <Focus at={at(c)} range={8} />
        {fig.hp && <FigLabel3D fig={fig.hp} caption="horsepower each" at={at([CHK.engines[0]![0], CHK.engines[0]![1] - 0.55, CHK.engines[0]![2] + 0.3])} start={power} count={16} end={feed + 4} px={96} color={TECH.amber} />}
        <Label3D at={at([c[0], c[1] + 0.2, 0])} offset={[0, -1.1, 0]} text="ONE GEARBOX" start={gearbox} px={60} color={TECH.amber} />
      </Valley3D>
    </Freeze>
  );
};
export default Engines;
