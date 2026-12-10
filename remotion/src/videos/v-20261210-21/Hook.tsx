// Hook: "Sony's DualSense can stop your finger dead, halfway down the trigger."
// The pad three-quarters from the front (medium). "DualSense": the light bar flares; "stop": the finger squeezes R2;
// "dead": it jolts to a stop halfway, the pad kicks; "halfway" (close on the grip); "trigger": its label.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ClickRing, DualSensePad, GameScreen, Focus, Label3D, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, padUnit, PAD_Y } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ds = m.at("dualsense", 6);
  const stop = m.at("stop", 18);
  const dead = m.at("finger", 30);
  const trig = m.at("can", 12);
  const pull = 0.15 + 0.9 * k01(f, stop, Math.max(6, dead - stop));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1021-hook" />
        <Focus at={padUnit("pad")} range={2} />
        <GameScreen position={[-0.3, 3.4, -3.2]} scale={1.5} on={0.6} tint="#1d3f78" />
        <DualSensePad position={[0, PAD_Y, 0]} ghost={0.85 * k01(f, m.at("halfway", 50), 10)} f={f} hit={[dead]} rPull={pull} rBlock={0.55} rFinger bar={0.6 + 0.6 * k01(f, ds, 8)} rContact={f >= dead ? 0.6 : 0} />
        <Label3D at={padUnit("pad", 0.55, 1)} offset={[0.2, 0.55, -0.3]} text="R2 trigger" start={trig} px={58} color={TECH.cyan} />
        <ClickRing f={f} at={dead + 2} position={padUnit("tail", 0.55, 1)} r={0.14} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
