// Limit: "Below {fact5}, the air of Mars would tear it apart. So how did it sink so low?"
// Side-on at the edge of Mars's atmosphere, the orange haze layer under the orbiter: a red SURVIVAL LIMIT line
// draws across the haze with its height ("Below"), the haze thickens and the camera dips toward it ("air"),
// the wing's edge heats amber ("tear"), pull up: the real path dips under the line ("apart"), then the camera
// tilts up the path toward the dark it came from ("sink").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, Orbiter } from "../../three/index";
import { MarsScene, onReal, PathTube, REAL, RED, Shot3D, LimitLine, Tag } from "./World";

type Params = { fig?: { limit?: string } };

const Limit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const below = m.at("below", 2), air = m.at("air", 22), tear = m.at("tear", 36), apart = m.at("apart", 48), sink = m.at("sink", 70);
  const pos = onReal(0.66);
  const keys = direct({}, [
    { at: 0, move: "push", look: [pos[0] + 1, pos[1] - 0.8, pos[2]], dir: [0.05, 0.12, 1], from: 11, to: 10, dur: Math.max(10, air), fov: 42 },
    { at: air, move: "push", look: [pos[0] + 0.6, pos[1] - 0.4, pos[2]], dir: [0.12, 0.1, 1], from: 10, to: 8, dur: 22 },
    { at: apart, move: "pullback", look: [pos[0] + 2.5, pos[1] - 1.6, pos[2] - 1], dir: [0.05, 0.15, 1], from: 10, to: 14, dur: 20 },
    { at: sink, move: "crane", look: [-4, 0.8, 0.8], base: [2, 0, 12], from: 0, to: 3, dur: Math.max(10, m.end - sink) },
  ]);
  const lineK = m.lerp([below, below + 18], [0, 1]);
  return (
    <Shot3D f={f}
      overlay={
        <>
          <Tag t={f} at={below + 4} text={`▲ SURVIVAL LIMIT · ${fig.limit ?? ""}`} x={60} y={1040} color={RED} size={48} w={900} />
          {f >= apart ? <Tag t={f} at={apart} text="REAL PATH: UNDER IT" x={540} y={1170} align="center" color={RED} size={46} w={900} /> : null}
        </>
      }>
      <Camera3D keys={keys} seed="mco-limit" drift={0.012} />
      <Focus at={pos} range={4} />
      <MarsScene t={f + 180} haze={0.55 + m.lerp([air, air + 20], [0, 0.4])} />
      <LimitLine k={lineK} />
      <PathTube pts={REAL} k={m.lerp([apart, apart + 20], [0.7, 1])} color={f >= apart ? "#ff3b30" : "#ffb23e"} r={0.04} />
      <group position={pos} rotation={[0.2, -0.4, -0.3]}>
        <Orbiter heat={m.lerp([tear, tear + 20], [0, 0.45])} engine={0.15} wingTurn={0.3} />
      </group>
    </Shot3D>
  );
};
export default Limit;
