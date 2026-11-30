// Loop: "Then it runs down the wires, right into" (into the hook's first line).
// Night: power lines across dark country (wide), pulses of current running along them; "wires" (medium): the
// camera follows them to a house's lit windows; "into": cut to the living-room wall, the lamp lit by its socket:
// the hook's first framing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, mat, PowerLine, Stage3D } from "../../three/index";
import { camAt, k01, NIGHT, OPEN_LOOK, OPEN_POS, q, WallSet } from "./Parts";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wires = m.at("wires", 16);
  const into = m.at("into", 34);
  const inside = f >= into;
  const c = inside
    ? camAt(f, [{ at: into, pos: OPEN_POS, look: OPEN_LOOK, fov: 40 }])
    : camAt(f, [
      { at: 0, pos: [-8, 6, 14], look: [0, 3, 0], fov: 42 },
      { at: wires, pos: [10, 4.5, 9], look: [16, 2.5, 0], fov: 42, blend: Math.max(10, into - wires) },
    ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const head = (f * 0.02) % 1;
  const pulse = (u: number) => {
    const d = Math.abs(u - head);
    return Math.max(0, 1 - Math.min(d, 1 - d) / 0.08) * k01(f, 0, 6);
  };
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1.2} dof={0} blur={0.8} shadowBox={10}>
        <Camera3D keys={keys} seed="v3022-loop" />
        {inside ? <WallSet lit={0.6 + 0.4 * Math.sin(f * 0.3) ** 2} f={f} /> : (
          <group>
            <mesh position={[0, -0.01, 0]} rotation-x={-Math.PI / 2} material={glow("#0a1020", 1)}><planeGeometry args={[120, 80]} /></mesh>
            <PowerLine x0={-24} x1={16} span={8} h={5} pulse={pulse} />
            <group position={[19, 0, 0]}>
              <mesh position={[0, 1.2, 0]} material={mat("clay", "#2b3344")}><boxGeometry args={[4, 2.4, 3]} /></mesh>
              <mesh position={[0, 2.9, 0]} rotation-z={Math.PI / 4} material={mat("clay", "#3a2a2a")}><boxGeometry args={[2.6, 2.6, 3.1]} /></mesh>
              {[-1, 0.2, 1.2].map((x) => <mesh key={x} position={[x, 1.3, 1.51]} material={glow("#ffd59a", q(0.6 + 0.4 * k01(f, wires, 10)))}><boxGeometry args={[0.6, 0.6, 0.02]} /></mesh>)}
            </group>
            <ambientLight intensity={0.3} color="#8fa6d6" />
            <directionalLight position={[-6, 10, 6]} intensity={0.5} color="#a8c0ff" />
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
