// Heat: "And in a bigger can? The strip gets longer, so the trip gets longer, and the cell heats up."
// A heat-test chamber: a cell on a stand under a thermal camera (medium). "And": the cell grows; "bigger": the can
// stretches; "strip": more turns inside; "longer" (wide): the strip spills out behind it; "trip": dots crawl the long
// way to the one tab; "cell": the roll glows orange; "heats" (close): it glows hot.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Cell, direct, Dots3D, glow, HEAT, JellyStrip, Label3D, mat, Stage3D, TECH } from "../../three/index";
import { FOG, k01, stripDots, WARM, Lab } from "./props";

const Heat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const and = m.at("and", 2);
  const strip = m.at("strip", 30);
  const longer = m.at("longer", 40);
  const trip = m.at("trip", 60);
  const cell = m.at("cell", 80);
  const heats = m.at("heats", 90);
  const end = Math.max(m.end, heats + 24);
  const grow = k01(f, and + 4, 24);
  const len = 6.5 * k01(f, longer - 6, 22);
  const hot = k01(f, cell - 4, 20);
  const dots = f >= trip ? stripDots((f - trip) * 0.6, 70, 0.4, 6.0, 0.03, 1.3, 0.48, "tab", 0.03, "heat") : [];
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.2, 0], dir: [0.4, 0.3, 0.87], from: 5.6, to: 5.2, dur: Math.max(10, longer), fov: 40 },
    { at: longer, move: "pullback", look: [0.3, 1.1, -2.4], dir: [0.75, 0.45, 0.48], to: 7.6, dur: Math.max(12, cell - longer) },
    { at: cell, move: "push", look: [0, 1.3, 0], dir: [0.35, 0.3, 0.89], to: 4.4, dur: Math.max(12, end - cell) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor="reflect" bloom={1.3} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v120324-heat" />
        <Lab f={f} seed="heat" />
        {/* the stand and the thermal camera over it */}
        <mesh position={[0, 0.06, 0]} material={mat("brushed", "#3b3330")}><cylinderGeometry args={[1.0, 1.1, 0.12, 40]} /></mesh>
        <group position={[-1.3, 3.0, 0.4]} rotation-z={-0.6}>
          <mesh material={mat("glossy", "#20232b")}><boxGeometry args={[0.7, 0.45, 0.45]} /></mesh>
          <mesh position={[0.38, 0, 0]} rotation-z={Math.PI / 2} material={glow(f >= cell ? HEAT : "#7a2a14", f >= cell ? 0.9 : 0.5)}><cylinderGeometry args={[0.16, 0.16, 0.08, 24]} /></mesh>
        </group>
        <group position={[0, 0.12, 0]} scale={[0.6 + 0.4 * grow, 0.65 + 0.35 * grow, 0.6 + 0.4 * grow]}>
          <Cell open={1} hot={hot} tab={f >= trip ? 0.6 : 0} />
        </group>
        {/* the longer strip spilling out behind the cell, away from the camera */}
        <group position={[0.2, 0.12, -0.9]} rotation-y={Math.PI / 2}>
          <JellyStrip len={len} h={1.3} roll={0.42} hot={hot * 0.8} />
          {dots.length > 0 && <Dots3D points={dots} color={TECH.cyan} size={0.08} />}
          <Label3D at={[3.0, 1.4, 0.42]} offset={[0, 0.6, 0.3]} text="a longer trip" start={trip} end={heats} px={58} color={TECH.amber} align="center" />
        </group>
        <Label3D at={[0, 1.6, 0.3]} offset={[-0.6, 0.8, 0.3]} text="heat" start={heats} px={64} color={HEAT} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Heat;
