// Build: "How do you slide a wheel that's carrying a coach? You don't: rails on the ramp lift the weight off it first."
// Beside the front bogie on the ramp, the coach body ghosted above it (medium). "slide": a red sideways arrow pushes
// on a wheel and stops; "carrying": the body's weight arrow bears down on the wheel; "don't": the red arrow fades;
// "rails" (close): the support rail lights under the transom's roller; "lift": the roller takes the load;
// "weight": the weight arrow moves from the wheel onto the support rail; "first" (medium): the wheels hang free.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ChangeRamp, direct, GAUGE, GaugeBogie, Label3D, Stage3D } from "../../three/index";
import { mat } from "../../three/index";
import { Arrow, FOG, k01, Over, SHED } from "./props";

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const slide = m.at("slide", 4);
  const carrying = m.at("carrying", 18);
  const dont = m.at("dont", 40);
  const rails = m.at("rails", 50);
  const lift = m.at("lift", 62);
  const weight = m.at("weight", 70);
  const first = m.at("first", 80);
  const bx = -3.6 + Math.min(f, first) * 0.012;
  const onRail = k01(f, lift, 12);
  const move = k01(f, weight, 14);
  const wz = GAUGE.narrow;
  const wheelTop: [number, number, number] = [bx + 1, 1.5, wz + 0.05];
  const railTop: [number, number, number] = [bx, 1.5, GAUGE.frameZ + 0.3];
  const top: [number, number, number] = [wheelTop[0] + (railTop[0] - wheelTop[0]) * move, 2.6, wheelTop[2] + (railTop[2] - wheelTop[2]) * move];
  const bottom: [number, number, number] = [top[0], 1.3, top[2]];
  const keys = direct({}, [
    { at: 0, move: "push", look: [bx + 0.3, 0.7, 0.6], dir: [0.5, 0.25, 0.83], from: 7.2, to: 6.8, dur: 20, fov: 40 },
    { at: rails, move: "push", look: [bx, 0.4, GAUGE.frameZ], dir: [0.45, 0.3, 0.84], from: 6.8, to: 3.4, dur: 18 },
    { at: first, move: "pullback", look: [bx + 0.3, 0.6, 0.6], dir: [0.55, 0.22, 0.8], from: 3.4, to: 6.8, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SHED} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0721-lift" />
        <ChangeRamp f={f} hit={[rails, lift]} support={0.2 + 0.8 * k01(f, rails, 10)} shed={false} />
        <GaugeBogie f={f} hit={[carrying, weight]} position={[bx, 0, 0]} spin={bx * 2.6} carried={onRail} />
        {/* the coach floor resting on the transom */}
        <mesh position={[bx, 1.08, 0]} material={mat("brushed", "#2a2f3a")}>
          <boxGeometry args={[3.4, 0.2, GAUGE.coachW]} />
        </mesh>
        <Arrow a={[bx + 1, 0.4, wz + 1.2]} b={[bx + 1, 0.4, wz + 0.15]} color="#ff3b30" k={k01(f, slide, 8) * (1 - k01(f, dont, 8))} />
        <Arrow a={top} b={bottom} color={GAUGE.amber} k={k01(f, carrying, 8)} r={0.07} />
        <Label3D at={[bx + 1, GAUGE.wheelR, wz]} offset={[0.5, -0.5, 0.6]} text="wheels free" start={first} px={54} color={GAUGE.cyan} />
        <Label3D at={[bx, GAUGE.skidY, GAUGE.frameZ]} offset={[-0.7, -0.6, 0.5]} text="support rail" start={rails + 2} end={first} px={54} color={GAUGE.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Lift;
