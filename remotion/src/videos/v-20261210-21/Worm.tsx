// Worm: "Its shaft spins a worm gear, a screw that turns a toothed wheel. Many motor turns make one small swing, so
// the arm holds firm." Close on the worm. "shaft": it spins; "worm": its thread lights; "screw": its label; "wheel":
// the wheel turns a notch and gets its label; "many" (close on the wheel): the worm spins on, the wheel creeps;
// "swing": the arm swings further; "holds" (medium): the finger presses, the trigger stops on the arm; "firm".
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, Stage3D, TECH, TriggerUnit } from "../../three/index";
import { benchPt, camKeys, k01, UNIT_Y } from "./props";

const Worm: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shaft = m.at("shaft", 4);
  const worm = m.at("worm", 14);
  const screw = m.at("screw", 30);
  const toothed = m.at("toothed", 44);
  const wheel = m.at("wheel", 50);
  const small = m.at("small", 100);
  const many = m.at("many", 80);
  const swing = m.at("swing", 110);
  const holds = m.at("holds", 130);
  const firm = m.at("firm", 140);
  const block = 0.15 + 0.35 * k01(f, wheel, 40) + 0.45 * k01(f, swing - 10, 24);
  const pull = 0.05 + 0.95 * k01(f, holds, 14);
  const buzz = f >= shaft ? Math.min(f, holds) * 0.0 + (Math.min(f, holds) - shaft) * 0.25 : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1021-worm" />
        <Focus at={benchPt("worm")} range={2} />
        <directionalLight position={[-6, 3, 4]} intensity={1.6} color="#cfd9ff" />
        <TriggerUnit position={[0, UNIT_Y, 0]} f={f} hit={[wheel, holds]} pull={pull} block={block} buzz={buzz} wormLit={f >= worm ? 0.7 : 0} armLit={f >= swing ? 0.6 : 0} contact={f >= holds ? 0.8 : 0} motorLit={f >= shaft && f < worm ? 0.4 : 0} />
        <Label3D at={benchPt("worm")} offset={[-0.5, 0.6, 0.3]} text="worm gear" start={screw} px={60} color={TECH.cyan} />
        <Label3D at={benchPt("wheel", block)} offset={[0.2, 0.75, 0.3]} text="toothed wheel" start={toothed} px={56} color={TECH.white} />
        <Label3D at={benchPt("arm", block)} offset={[0.4, 0.5, 0.3]} text="one small swing" start={small} end={holds} px={54} color={TECH.white} />
        <Label3D at={benchPt("arm", block)} offset={[0.35, -0.6, 0.3]} text="holds" start={firm} px={56} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Worm;
