// Spring: "Above the car, the rope hangs from the middle of a curved steel spring."
// The car's roof (wide): "above": the camera rises over it; "car": the frame's edges light; "rope": the rope glows from
// the top of the shaft down; "hangs": the car sways on it; "middle" (medium): the tie eye lights; "curved": a light
// traces the spring end to end; "spring" (close): it glows cyan, labelled.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, ELEV, glow, Label3D, ropeTie, springShape, Stage3D, TECH } from "../../three/index";
import { NIGHT, Rig, k01 } from "./props";

const Spring: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const car = m.at("car", 10);
  const rope = m.at("rope", 20);
  const hangs = m.at("hung", 28);
  const middle = m.at("middle", 44);
  const curved = m.at("curved", 56);
  const spring = m.at("spring", 66);
  const end = Math.max(m.end, spring + 16);
  const carY = 5 + (f >= hangs ? 0.04 * Math.sin((f - hangs) / 6) * Math.max(0, 1 - (f - hangs) / 40) : 0);
  const tie = ropeTie(1);
  const top = carY + ELEV.h + 0.2;
  const keys = direct({}, [
    { at: 0, move: "crane", look: [0, top - 0.6, 0], base: [3.2, 0, 4.6], from: carY + 1, to: carY + 4.2, dur: Math.max(10, middle), fov: 40 },
    { at: middle, move: "push", look: [0, top + 0.2, 0], dir: [0.4, 0.55, 0.73], to: 3.4, dur: Math.max(10, spring - middle) },
    { at: spring, move: "push", look: [0, top + 0.15, 0], dir: [0.3, 0.45, 0.84], to: 2.4, dur: Math.max(10, end - spring) },
  ]);
  const { span, rise } = springShape(1);
  // the tracing light along the spring's curve
  const u = k01(f, curved, Math.max(8, spring - curved), (t) => t);
  const tx = -span + 2 * span * u, ty = top + 2 * rise * 2 * u * (1 - u);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#03060d", near: 4, far: 20 }}>
        <Camera3D keys={keys} seed="v120321-spring" />
        <Rig carY={carY} squeeze={1} lit={k01(f, spring, 8)} taut={f >= rope ? 0.6 * k01(f, rope, 8) : 0} />
        {/* the frame's edge light */}
        {f >= car && (
          <mesh position={[0, carY + ELEV.h + 0.08, 0]} material={glow(TECH.cyan, 0.35 * k01(f, car, 8) * (1 - k01(f, middle, 10)))}>
            <boxGeometry args={[ELEV.w + 0.34, 0.02, 0.24]} />
          </mesh>
        )}
        {f >= middle && (
          <mesh position={[0, carY + tie[1] - 0.08, 0]} material={glow(TECH.amber, k01(f, middle, 6))}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
        )}
        {f >= curved && f < spring + 6 && <mesh position={[tx, ty, 0.05]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.05, 10, 8]} /></mesh>}
        <Label3D at={[0, carY + tie[1], 0]} offset={[0.7, 0.45, 0.2]} text="rope ties on here" start={middle + 2} end={spring} px={54} color={TECH.amber} align="center" />
        <Label3D at={[-span * 0.6, top + rise, 0]} offset={[-0.4, 0.5, 0.2]} text="wagon spring" start={spring + 2} end={end + 10} px={62} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Spring;
