// Loop: "So when a trigger stops your finger dead halfway, that's a motor, a gear and an arm."
// Close on the right grip. "trigger": the finger squeezes; "stops": it stops halfway; "dead": the grip flashes
// see-through; "motor" (medium on the pad): its label; "gear": its label; "arm": its label, the grip closes to white.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DualSensePad, GameScreen, Focus, Label3D, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, padUnit, PAD_Y } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const trig = m.at("trigger", 6);
  const stops = m.at("stops", 16);
  const dead = m.at("halfway", 30);
  const motor = m.at("motor", 60);
  const gear = m.at("gear", 72);
  const arm = m.at("arm", 84);
  const pull = 0.1 + 0.95 * k01(f, trig, Math.max(6, stops - trig));
  const ghost = k01(f, dead, 8) * (1 - k01(f, arm + 6, 10));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1021-loop" />
        <Focus at={padUnit("pad")} range={2} />
        <GameScreen position={[-0.3, 3.4, -3.2]} scale={1.5} on={0.6} tint="#1d3f78" />
        <DualSensePad position={[0, PAD_Y, 0]} f={f} hit={[stops]} ghost={ghost} rPull={pull} rBlock={0.55} rFinger rMotorLit={f >= motor && ghost > 0.1 ? 0.6 : 0} rArmLit={f >= arm && ghost > 0.1 ? 0.6 : 0} />
        <Label3D at={padUnit("motor", 0.55)} offset={[0.2, -0.55, 0.4]} text="motor" start={motor} end={arm + 12} px={56} color={TECH.violet} />
        <Label3D at={padUnit("wheel", 0.55)} offset={[0.2, 0.5, 0.45]} text="gear" start={gear} end={arm + 12} px={56} color={TECH.cyan} />
        <Label3D at={padUnit("arm", 0.55)} offset={[0.2, 0.6, -0.3]} text="arm" start={arm} end={arm + 16} px={56} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
