// Promise: "At Zweisimmen, it rolls over a ramp, and its wheels slide apart beneath it."
// The gauge-change ramp in its shed, low from the side (medium): the coach rolls onto it; "ramp": the side rails
// glow; "wheels" (close): down to the front bogie seen from the front quarter; "slide"/"apart": its two half-frames
// slide away from each other; "beneath" (medium): back to the coach on the ramp.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ChangeRamp, direct, GAUGE, gaugeAt, Label3D, PanoramaCoach, Stage3D, TECH } from "../../three/index";
import { FOG, k01, Over, SHED } from "./props";

const Ramp: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const zw = m.at("zweisimmen", 2);
  const ramp = m.at("ramp", 24);
  const wheels = m.at("wheels", 34);
  const slide = m.at("slide", 42);
  const beneath = m.at("beneath", 64);
  const end = Math.max(m.end, beneath + 20);
  // the front bogie crosses the slide zone between "slide" and just after "apart"
  const fx = -GAUGE.slide + (f - slide) * 0.06;
  const cx = fx - GAUGE.bogieX;
  const keys = direct({}, [
    { at: 0, move: "push", look: [-GAUGE.slide - slide * 0.06 - 1.5, 1.6, 0], dir: [0.35, 0.18, 0.92], from: 15, to: 14, dur: 20, fov: 40 },
    { at: wheels, move: "push", look: [-1.0, 0.55, 0.3], dir: [0.72, 0.1, 0.68], from: 14, to: 5.4, dur: 18 },
    { at: beneath, move: "pullback", look: [-1.5, 1.4, 0], dir: [0.45, 0.2, 0.87], from: 5.4, to: 15, dur: Math.min(22, end - beneath) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SHED} floor={false} bloom={1} dof={0} blur={1} shadowBox={12} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0721-ramp" />
        <ChangeRamp shed={false} f={f} hit={[ramp]} support={k01(f, ramp, 10)} guide={k01(f, slide, 8) * 0.7} />
        <PanoramaCoach f={f} hit={[m.at("rolls", 12), slide]} position={[cx, 0, 0]} spin={cx * 2.6} widenFront={gaugeAt(fx)} widenRear={gaugeAt(fx - 2 * GAUGE.bogieX)}
          wheelLit={f >= slide ? 0.6 : 0} carried={fx > -GAUGE.rampL / 2 + 1 ? 1 : 0} />
        <Label3D at={[-GAUGE.slide - slide * 0.06 - 0.5, 0.2, 2.2]} offset={[0, 1.2, 0.3]} text="Zweisimmen" start={zw} end={wheels + 4} px={58} color={TECH.white} align="center" />
        <Label3D at={[fx + 0.3, 0.4, GAUGE.wide]} offset={[0.6, 0.9, 0.6]} text="sliding apart" start={slide + 4} end={beneath + 4} px={52} color={GAUGE.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Ramp;
