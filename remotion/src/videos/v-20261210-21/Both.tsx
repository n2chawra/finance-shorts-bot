// Both: "Each trigger has its own, so the left can feel like a car's brake while the right stays light."
// The pad from above and behind (medium). "each": both grips turn see-through; "own": both arms light; "left" (close
// left): the left trigger stops early; "brake": its label; "right" (close right): the right runs all the way; "light".
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ClickRing, DualSensePad, Focus, Label3D, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, padUnit, PAD_Y } from "./props";

const Both: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const each = m.at("each", 3);
  const own = m.at("own", 18);
  const left = m.at("left", 35);
  const brake = m.at("brake", 50);
  const feel = m.at("feel", 42);
  const whileW = m.at("while", 62);
  const right = m.at("right", 70);
  const light = m.at("light", 85);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1021-both" />
        <Focus at={f >= right ? padUnit("pad", 0, 1) : padUnit("pad", 0.85, 1, -1)} range={2} />
        <DualSensePad position={[0, PAD_Y, 0]} f={f} hit={[left, right]} ghost={k01(f, each, 10)} ghostL={k01(f, each, 10)} rArmLit={f >= own ? 0.6 : 0} lArmLit={f >= own ? 0.6 : 0}
          lPull={0.05 + 0.95 * k01(f, left, 12)} lBlock={0.85} rPull={0.05 + 1.0 * k01(f, right, 14)} rBlock={0.6 - 0.6 * k01(f, whileW, 10)} lFinger rFinger lContact={f >= feel ? 0.9 : 0} />
        <ClickRing f={f} at={feel} position={padUnit("tail", 0.85, 1, -1)} r={0.15} color={TECH.amber} />
        <Label3D at={padUnit("pad", 0.85, 1, -1)} offset={[-0.1, 0.55, -0.2]} text="brake: stiff" start={brake} px={58} color={TECH.amber} />
        <Label3D at={padUnit("pad", 0, 1)} offset={[0.1, 0.55, -0.2]} text="light" start={light} px={58} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Both;
