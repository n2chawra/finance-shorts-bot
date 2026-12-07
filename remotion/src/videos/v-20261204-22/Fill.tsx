// Fill: "Instead, the lake's own water just falls through tunnels under the floor, into the chamber."
// The lock cut open lengthwise (medium). "lift": the near wall slides away; "lake": the upper pool glints past the gate;
// "falls": water drops from the upper pool into the wall; "tunnels" (close): the culvert lights as water rushes along it;
// "floor": water wells up through the floor ports; "chamber" (medium): the chamber's water starts to rise.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, LOCK, Stage3D, TECH } from "../../three/index";
import { DAWN, FOG, Flight, k01, Ship } from "./props";

const Fill: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lift = m.at("instead", 4);
  const falls = m.at("falls", 26);
  const tunnels = m.at("tunnels", 36);
  const floor = m.at("floor", 50);
  const chamber = m.at("chamber", 64);
  const end = Math.max(m.end, chamber + 24);
  const level = 0.3 + 0.3 * k01(f, floor, Math.max(20, end - floor));
  const keys = direct({}, [
    { at: 0, move: "push", look: [6, -0.5, 0], dir: [-0.55, 0.14, 0.82], from: 9, to: 8.4, dur: Math.max(10, tunnels), fov: 42 },
    { at: tunnels, move: "push", look: [7, -1.2, 0.3], dir: [-0.45, 0.06, 0.89], to: 5.6, dur: Math.max(10, chamber - tunnels) },
    { at: chamber, move: "pullback", look: [5.5, -0.4, 0], dir: [-0.55, 0.16, 0.82], to: 8.6, dur: Math.max(12, end - chamber) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DAWN} floor={false} bloom={1.15} dof={0} blur={1} shadowBox={20} fog={FOG}>
        <Camera3D keys={keys} seed="v120422-fill" />
        <Flight levels={[level, 0.0, 1]} gates={[0, 0, 0, 0]} flow={[k01(f, falls, 10), 0, 0]} culvert={[Math.max(0.5 * k01(f, falls, 8), k01(f, tunnels, 8)), 0, 0]} open={k01(f, lift, 14)} f={f} hills={false} />
        <Ship x={4.6} level={level * LOCK.H} f={f} hit={[falls, chamber]} />
        <Label3D at={[6, -LOCK.depth - 0.45, 0]} offset={[0.4, -1.0, 0.8]} text="tunnel" sub="under the floor" start={tunnels + 2} px={58} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Fill;
