// Motor: "A tiny motor moves that arm. But a motor that small is weak. So how does it stop a finger?"
// The unit side-on on a bench (medium). "motor": it lights and spins; "moves": the arm swings up; "weak" (close on the
// motor); "stop": the finger presses; "finger" (medium): the trigger meets the arm and a ring pulses at the contact.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ClickRing, Focus, Label3D, Stage3D, TECH, TriggerUnit } from "../../three/index";
import { benchPt, camKeys, k01, UNIT_Y } from "./props";

const Motor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tiny = m.at("tiny", 2);
  const motor = m.at("motor", 8);
  const armW = m.at("arm", 30);
  const small = m.at("small", 44);
  const moves = m.at("moves", 16);
  const weak = m.at("weak", 50);
  const stop = m.at("stop", 75);
  const finger = m.at("finger", 85);
  const block = 0.1 + 0.85 * k01(f, moves, 20);
  const pull = 0.05 + 0.9 * k01(f, stop, Math.max(6, finger - stop));
  const buzz = f >= motor ? (f - motor) * 0.5 : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1021-motor" />
        <Focus at={benchPt("motor")} range={2} />
        <directionalLight position={[-6, 3, 4]} intensity={1.6} color="#cfd9ff" />
        <group position={[0, UNIT_Y - 0.6 * (1 - k01(f, tiny - 4, 10)), 0]}>
        <TriggerUnit f={f} hit={[motor, finger]} pull={pull} block={block} buzz={buzz} motorLit={f >= motor ? (f >= small && f < stop ? 0.25 : 0.6) : 0} position={[0, 0, 0]} armLit={f >= moves ? 0.5 : 0} contact={f >= finger ? 0.8 : 0} />
        </group>
        <ClickRing f={f} at={finger + 2} position={benchPt("tail", block, pull)} r={0.25} color={TECH.amber} />
        <Label3D at={benchPt("motor")} offset={[-0.4, -0.7, 0.3]} text="motor" start={motor + 4} px={60} color={TECH.violet} />
        <Label3D at={benchPt("arm", block)} offset={[0.3, 0.55, 0.2]} text="arm" start={armW} px={56} color={TECH.amber} />
        <Label3D at={benchPt("motor")} offset={[0.55, 0.45, 0.3]} text="small, weak" start={weak + 2} end={stop + 10} px={56} color={TECH.white} />
      </Stage3D>
    </Freeze>
  );
};
export default Motor;
