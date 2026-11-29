// Sink: "So every push was counted too small, and for months its path sank toward the planet."
// Far out beside Mars, the whole approach seen from the side: the planned path (dashes) and the real one start
// together ("every"); each thruster puff along the real path leaves a short amber arrow, too short ("small");
// a row of week ticks fills as the real path bends lower ("months"); it turns red and dives under the survival
// limit ring ("sank").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, glow, Orbiter } from "../../three/index";
import { AMBER, CREAM, curve, MarsScene, MONO, onReal, PathDots, PathTube, PLANNED, REAL, RED, Shot3D, LimitLine, Tag } from "./World";

const Sink: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const every = m.at("every", 2), small = m.at("small", 25), months = m.at("months", 45), sank = m.at("sank", 70);
  const k = m.lerp([every, sank + 14], [0.08, 0.98]);
  const head = onReal(k);
  const c = curve(REAL);
  const arrows = Array.from({ length: 9 }, (_, i) => 0.1 + i * 0.065).filter((u) => u < k && f >= small);
  const ticks = Math.floor(14 * m.lerp([months, m.end], [0, 1]));
  const keys = direct({}, [
    { at: 0, move: "push", look: [-2, -0.6, -0.4], dir: [0.05, 0.25, 1], from: 16, to: 14.5, dur: Math.max(10, small), fov: 42 },
    { at: small, move: "push", look: [-6, 0.8, 0.8], dir: [0.1, 0.25, 1], from: 10.5, to: 9.5, dur: Math.max(10, months - small) },
    { at: months, move: "pullback", look: [1, -1.5, -0.8], dir: [0.05, 0.22, 1], from: 12, to: 15, dur: Math.max(10, m.end - months) },
  ]);
  return (
    <Shot3D f={f}
      overlay={
        <>
          <Tag t={f} at={every + 2} text="PLANNED" x={540} y={360} align="center" color={CREAM} size={46} />
          <Tag t={f} at={sank} text="REAL: SINKING" x={540} y={1160} align="center" color={RED} size={48} />
          {f >= months ? (
            <div style={{ position: "absolute", left: 0, right: 150, top: 470, textAlign: "center" }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 46, letterSpacing: 4, color: AMBER, background: "rgba(8,8,10,0.76)", padding: "8px 22px" }}>
                {"WEEKS " + "▮".repeat(Math.max(1, ticks))}
              </span>
            </div>
          ) : null}
        </>
      }>
      <Camera3D keys={keys} seed="mco-sink" drift={0.01} />
      <Focus at={[0, 0, 0]} range={20} />
      <MarsScene t={f + 260} haze={0.6} />
      <LimitLine k={m.lerp([months, sank], [0, 1])} />
      <PathDots pts={PLANNED} k={m.lerp([every, every + 30], [0.1, 1])} color="#f0e4c8" r={0.07} />
      <PathTube pts={REAL} k={k} color={f >= sank ? "#ff3b30" : "#ffb23e"} r={0.07} />
      {arrows.map((u, i) => {
        const pt = c.getPoint(u), tg = c.getTangent(u);
        return (
          <mesh key={i} position={[pt.x + tg.x * 0.25, pt.y + tg.y * 0.25 + 0.25, pt.z]} rotation-z={Math.atan2(tg.y, tg.x) - Math.PI / 2} material={glow("#ffb23e", 0.9)}>
            <coneGeometry args={[0.09, 0.32, 8]} />
          </mesh>
        );
      })}
      <group position={head} scale={0.9} rotation={[0.2, -0.4, -0.2 - k * 0.3]}>
        <Orbiter wingTurn={0.2} engine={0.1} />
      </group>
    </Shot3D>
  );
};
export default Sink;
