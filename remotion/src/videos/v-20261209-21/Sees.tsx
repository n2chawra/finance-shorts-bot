// Sees: "To you, the yard is still dark. To the sensor, it's lit up."
// The dark yard at night (medium on the cat). "you": the cat walks the path, near black; "dark": its eyes catch the
// light; "sensor": the phone rises with the camera's view; "lit": its picture turns bright, black and white; "up":
// the cat crosses the phone's picture.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BackYard, Camera3D, Cat3D, IRBeam, SecurityCamera, Stage3D } from "../../three/index";
import { camKeys, catAt, k01, PhoneFeed, SKY } from "./props";

const Sees: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dark = m.at("dark", 24);
  const sensor = m.at("sensor", 40);
  const lit = m.at("lit", 58);
  const up = m.at("up", 66);
  const u = Math.min(1, f / Math.max(60, m.end));
  const c = catAt(u);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY.night} floor={false} light={0.25} bloom={1.1} dof={0} blur={1} shadowBox={10}
        overlay={<><PhoneFeed k={k01(f, sensor, 12)} ir={k01(f, lit, 10)} dark={1} cat={f >= up - 30 ? u : -1} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0921-sees" />
        <BackYard sun={0} light={0.12} />
        <SecurityCamera f={f} hit={[sensor]} leds={0.5} filter={1} />
        <IRBeam opacity={0.08} />
        <Cat3D scale={2} position={c} rotation={[0, 0.25, 0]} walk={f * 0.35} eyes={f >= dark ? 1 - k01(f, dark + 14, 16) * 0.5 : 0} bright={0.35} />
      </Stage3D>
    </Freeze>
  );
};
export default Sees;
