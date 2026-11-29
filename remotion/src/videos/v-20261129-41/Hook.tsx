// Hook: "Mars Climate Orbiter arrived on time, in the wrong place."
// Frame 0: the lit orbiter big in frame over the red limb of Mars, MARS CLIMATE ORBITER on screen; the dated
// caption types on ("time"); pull back on "wrong": the dashed PLANNED path glows high above, the orbiter far
// below it; the real path draws on in red down into the haze ("place").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, direct, Focus, Orbiter } from "../../three/index";
import { CREAM, DateCaption, MarsScene, onReal, PathDots, PathTube, PLANNED, REAL, RED, Shot3D, Tag } from "./World";

type Params = { fig?: { year?: string } };
export const U0 = 0.47, DU = 0.0006;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const time = m.at("time", 40), wrong = m.at("wrong", 55), place = m.at("place", 70);
  const pos = onReal(U0 + DU * f);
  const keys = direct({}, [
    { at: 0, move: "push", look: [pos[0], pos[1] + 0.1, pos[2]], dir: [0.45, 0.22, 1], from: 7.4, to: 6.6, dur: Math.max(10, wrong), fov: 40 },
    { at: wrong, move: "pullback", look: [1, -0.6, -0.5], dir: [0.25, 0.3, 1], from: 8, to: 18, dur: 26 },
  ]);
  return (
    <Shot3D f={f}
      overlay={
        <>
          <DateCaption t={f} title="MARS CLIMATE ORBITER" line={`SEP ${fig.year ?? ""} · ARRIVING AT MARS`} lineAt={time} top={250} />
          <Tag t={f} at={wrong + 8} text="PLANNED PATH" x={540} y={620} align="center" color={CREAM} />
          <Tag t={f} at={place + 4} text="REAL PATH" x={540} y={1180} align="center" color={RED} />
          <SourceLine p={p} y={1300} />
        </>
      }>
      <Camera3D keys={keys} seed="mco-hook" drift={0.01} />
      <Focus at={f < wrong ? pos : [1, -0.6, -0.5]} range={f < wrong ? 1.5 : 12} />
      <MarsScene t={f} haze={0.55} />
      <PathDots pts={PLANNED} k={m.lerp([wrong + 4, wrong + 24], [0, 1])} color="#f0e4c8" />
      <PathTube pts={REAL} k={m.lerp([0, 1], [0.42, 0.5]) + m.lerp([place, place + 22], [0, 0.5])} color={f >= place ? "#ff3b30" : "#ffb23e"} />
      <group position={pos} rotation={[0.1, -0.35, -0.08]}>
        <Orbiter engine={0.35 + 0.1 * Math.sin(f * 0.4)} wingTurn={0.2} />
      </group>
    </Shot3D>
  );
};
export default Hook;
