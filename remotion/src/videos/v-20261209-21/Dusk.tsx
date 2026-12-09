// Dusk: "At sunset the light runs out, and the yard on your phone goes black. So how does it see?"
// Over the camera's shoulder onto the yard (wide). "sunset": the sun sinks behind the fence, the yard dims; "runs":
// the rays of light coming back to the lens thin out; "yard": the phone rises with the live picture; "phone"
// (medium): it darkens; "black": it goes black, only noise; "see": a question mark over the camera.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BackYard, Camera3D, GlowLine, Label3D, SecurityCamera, Stage3D, TECH, type V3 } from "../../three/index";
import { camKeys, k01, PhoneFeed, RING, sky, SKY } from "./props";

const SPOTS: V3[] = [[-2, 0.2, 6], [1.5, 0.2, 7], [0.2, 1.2, 9.9], [-3.5, 1.0, 9.9], [3, 0.2, 4.5]];

const Dusk: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sunset = m.at("sunset", 4);
  const runs = m.at("runs", 24);
  const yard = m.at("yard", 48);
  const phone = m.at("phone", 60);
  const black = m.at("black", 76);
  const see = m.at("see", 110);
  const dim = k01(f, sunset, 50);
  const thin = k01(f, runs, 30);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={sky(SKY.sunset, SKY.dusk, dim)} floor={false} light={0.9 - 0.6 * dim} bloom={1} dof={0} blur={1} shadowBox={10}
        overlay={<><PhoneFeed k={k01(f, yard, 12)} dark={0.15 + 0.5 * k01(f, phone, 14) + 0.35 * k01(f, black, 10)} cat={-1} noise={f / 3} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0921-dusk" />
        <BackYard sun={1 - k01(f, sunset, 60)} light={1 - 0.8 * dim} />
        <SecurityCamera f={f} hit={[see]} leds={0} />
        {SPOTS.map((s, i) => (
          <GlowLine key={i} points={[s, [(s[0] + RING[0]) / 2, (s[1] + RING[1]) / 2, (s[2] + RING[2]) / 2], RING]} color="#ffd9a0" width={4}
            k={k01(f, 6 + i * 3, 16)} opacity={i < 2 ? 0.9 * (1 - 0.6 * thin) : 0.9 * (1 - thin)} dashed flow={f * 0.03} />
        ))}
        <Label3D at={[RING[0], RING[1] + 0.25, RING[2]]} offset={[0.2, 0.6, 0]} text="?" start={see} px={96} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Dusk;
