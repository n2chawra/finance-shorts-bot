// Loop: "And each one began like this: one steel part, one fixture, and Figure's humanoid robot."
// Back at the fixture (medium). "began": the humanoid steps up with a new part; "part": the part's outline lights;
// "fixture": the target outline draws on; "Figure's": the visor lights as the head tips down; "humanoid": the
// hands come to the hover pose of the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Stage3D, TECH } from "../../three/index";
import { CARRY_Y, camKeys, Cell, HOVER_Y, k01, Loader, Punch, S, WeldFixture, RecTag } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const began = m.at("began", 4);
  const part = m.at("part", 30);
  const fixture = m.at("fixture", 44);
  const fig = m.at("figures", 56);
  const humanoid = m.at("humanoid", 64);
  const like = m.at("like", 10);
  const robotW = m.at("robot", 76);
  const step = k01(f, began, 22);
  const reach = k01(f, humanoid, Math.max(8, robotW - humanoid + 6));
  const y = CARRY_Y + (HOVER_Y + 0.14 - CARRY_Y) * reach;
  const z = 0.42 + (S[2] - 0.42) * reach;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.7} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1121-loop" />
        <Focus at={[0, 1.0, 0.05]} range={1.6} />
        <Cell f={f} reach={1 - k01(f, like, 16)} cellLight={k01(f, began, 12)} lineShift={9 + f * 0.012} />
        <Punch f={f} hit={[part, fixture]} at={[0, 0.92, 0]}><WeldFixture showPins={false} showClamps={false} target={k01(f, fixture, 14) * (1 - k01(f, m.end - 10, 8))} tighten={0} /></Punch>
        {f >= part && <mesh position={[0, y + 0.02, z - S[2]]} rotation-x={-Math.PI / 2}><planeGeometry args={[1.0, 0.5]} /><meshBasicMaterial color={TECH.amber} transparent opacity={0.16 * k01(f, part, 8) * (1 - reach)} depthWrite={false} /></mesh>}
        <Loader c={[0, y, z]} pos={[S[0], 0, S[2] + 0.4 * (1 - step)]} walk={f >= began && f < began + 22 ? (f - began) / 3.6 : 0} visor={0.3 + 0.7 * k01(f, fig, 8)} look={0.15 + 0.2 * k01(f, fig, 12)} crouch={0} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
