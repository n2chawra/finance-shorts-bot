// Leds: "Then the lights around the lens switch on and flood the yard with infrared."
// The camera's face at night (close on the ring). "lights": the ring's label; "lens": the lens label; "switch": the
// lights come on one after another, faint red; "flood" (wide over the yard): the infrared cone pours out; "yard": it
// reaches the grass and fence; "infrared": the beam's label.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BackYard, BrickWall, Camera3D, IRBeam, Label3D, SecurityCamera, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, LED0, RING, SKY } from "./props";

const Leds: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lights = m.at("lights", 4);
  const lens = m.at("lens", 18);
  const sw = m.at("switch", 30);
  const flood = m.at("flood", 52);
  const yard = m.at("yard", 70);
  const ir = m.at("infrared", 84);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY.night} floor={false} light={0.35} bloom={1.3} dof={0} blur={1} shadowBox={10} >
        <Camera3D keys={camKeys(p, m.at)} seed="v0921-leds" />
        {f < flood && <BrickWall warm={0} />}
        <BackYard sun={0} light={0.12 + 0.12 * k01(f, yard, 14)} />
        <SecurityCamera f={f} hit={[sw, flood]} ledOn={(i) => k01(f, sw + i * 2, 6)} />
        <IRBeam k={k01(f, flood, 22)} opacity={0.16 + 0.06 * k01(f, yard, 12)} />
        <Label3D at={LED0} offset={[0.35, 0.35, 0.2]} text="infrared lights" start={lights} end={flood} px={58} color="#ff6a78" />
        <Label3D at={RING} offset={[-0.45, -0.35, 0.2]} text="lens" start={lens} end={flood} px={58} color={TECH.white} />
        <Label3D at={[0.3, 0.4, 5.5]} offset={[0.6, 1.2, 0]} text="infrared" sub="all over the yard" start={ir} px={62} color="#ff6a78" />
      </Stage3D>
    </Freeze>
  );
};
export default Leds;
