// Halves: "So the frame comes in two halves, with a hinge between the two sets of wheels."
// A dark roundhouse stall, the engine over the inspection pit. "So": the camera lowers to the frames under the boiler. "frame" (medium on the frames): the long frame lights amber end to end. "halves": it
// splits, the front frame blue and the rear orange, the front one sliding a hand's width forward and back. "hinge"
// (close): the pin drops into its socket between them and glows green. "wheels": both sets of driving wheels light on
// either side of it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, TECH } from "../../three/index";
import { BB, type BigBoyPart } from "../../three/BigBoy";
import { camKeys, IllTag, k01, stall, StallStage } from "./props";

const Halves: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const so = m.at("so", 4);
  const frame = m.at("frame", 20);
  const halves = m.at("halves", 40);
  const hinge = m.at("hinge", 70);
  const wheels = m.at("wheels", 95);
  // the two frames pull a clear gap apart on "halves" and come back together as the pin drops in on "hinge"
  const slide = k01(f, halves, 12) * (1 - k01(f, hinge - 6, 12));
  const lit: BigBoyPart[] = f >= wheels ? ["frontDrivers", "rearDrivers"] : f >= frame && f < halves ? ["frontFrame", "rearFrame"] : [];
  const drop = k01(f, hinge, 12, (x) => x * x);
  return (
    <StallStage hit={[halves, hinge]} f={f} overlay={<IllTag />}
      loco={{ xray: 0, split: k01(f, halves, 10), gap: 1.1 * slide, highlight: lit, hot: 0.25 * (f >= wheels ? k01(f, wheels, 8) : k01(f, frame, 8)), tender: true }}>
      <Camera3D keys={camKeys(p, { ...stall(), hinge: { look: [BB.hinge, 1.3, 0], dir: [0.55, 0.6, 1], d: 30 } })} seed="v2521-halves" />
      <Focus at={f < hinge ? [4, 1.1, 0] : [BB.hinge, 1.1, 0]} range={f < hinge ? 16 : 6} />
      {/* the hinge pin dropping in from above, glowing green once it is home */}
      {f >= hinge - 1 && (
        <mesh position={[BB.hinge + 1.1 * slide, 1.0 + 2.6 * (1 - drop), 0]} material={drop >= 1 ? glow("#39ff6a", 1) : glow("#bfffd0", 0.9)}>
          <cylinderGeometry args={[0.15, 0.15, 0.95, 24]} />
        </mesh>
      )}
      <Label3D at={[9, 1.2, 0.5]} offset={[0.5, 2.6, 2]} text="FRONT FRAME" start={halves + 4} px={52} color="#7fd8ff" />
      <Label3D at={[-1, 1.2, 0.5]} offset={[-1.5, 3.4, 2]} text="REAR FRAME" start={halves + 8} px={52} color="#ffad75" />
      <Label3D at={[BB.hinge, 1.1, 0]} offset={[0.6, 2.4, 2.4]} text="HINGE" start={hinge + 10} px={60} color="#39ff6a" />
    </StallStage>
  );
};
export default Halves;
