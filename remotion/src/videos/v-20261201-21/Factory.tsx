// Factory: "Dyson's lines in Singapore have built {fact4} of these motors, one every {fact5} seconds."
// A clean production line, motors gliding along a conveyor (wide). "lines": the belt's edge strips light; "Singapore":
// a sign over the line writes on; "built": a counter board counts up to the total; "motors" (medium): the camera
// tracks along the row; "one" (close): a motor drops off the end into a tray; "seconds": the next one drops, a timer
// over the tray showing the gap.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Block, Camera3D, direct, FigLabel3D, glow, Label3D, mat, MotorLine, Stage3D, TECH } from "../../three/index";
import { BACK, k01 } from "./props";

type Params = { fig?: { built?: string; gap?: string } };
const GAP = 1.1;

const Factory: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const lines = m.at("lines", 8);
  const singapore = m.at("singapore", 20);
  const built = m.at("built", 34);
  const ofW = m.at("of", 56);
  const these = m.at("these", 62);
  const motors = m.at("motors", 70);
  const one = m.at("one", 84);
  const seconds = m.at("seconds", 110);
  const end = Math.max(m.end, seconds + 24);
  // the belt moves one gap every 20 frames (sped up for the picture); a motor drops at the end each time
  const shift = (f * GAP) / 20;
  const dropK = ((f % 20) / 20);
  const keys = direct({}, [
    { at: 0, move: "push", look: [-3, 1.2, 0], dir: [0.35, 0.4, 0.85], from: 12, to: 11, dur: Math.max(10, motors), fov: 40 },
    { at: motors, move: "fly", path: [[-4, 2.6, 5.5], [0, 2.4, 5.2], [2.6, 2.0, 4.6]], look: [3.6, 0.6, 0], dur: Math.max(10, one - motors) },
    { at: one, move: "push", look: [4.6, 0.4, 0], dir: [0.3, 0.3, 0.9], to: 4.2, dur: Math.max(14, end - one) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={10} fog={{ color: "#05070f", near: 12, far: 34 }}
        overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v120121-factory" />
        <MotorLine shift={shift} gap={GAP} x0={-14} x1={4} lit={Math.max(k01(f, lines, 10) * 0.6, k01(f, these, 8))} />
        {/* a second line behind, out of focus */}
        <MotorLine position={[0, 0, -3]} shift={shift * 0.9 + 0.4} gap={GAP} x0={-14} x1={4} lit={k01(f, lines + 6, 10) * 0.6} />
        {/* the tray at the end and the motor dropping into it */}
        <Block size={[1.4, 0.3, 1.2]} preset="brushed" color="#3d434d" position={[4.9, 0.15, 0]} />
        <group position={[4.0 + 0.7 * dropK, 0.78 - 0.45 * dropK * dropK, 0]}>
          <mesh material={mat("brushed", "#b8bfca")}><cylinderGeometry args={[0.26, 0.26, 0.42, 24]} /></mesh>
          <mesh position={[0, 0.26, 0]} material={mat("glossy", TECH.violet)}><cylinderGeometry args={[0.2, 0.26, 0.1, 24]} /></mesh>
        </group>
        {/* the sign over the line */}
        <Block size={[3.6, 0.9, 0.12]} preset="glossy" color="#151a2c" position={[-3, 3.6, -1.5]} />
        <mesh position={[-3, 3.18, -1.43]} material={glow(TECH.cyan, Number((0.2 + 0.8 * k01(f, singapore, 8)).toFixed(1)))}><boxGeometry args={[3.5, 0.05, 0.02]} /></mesh>
        <Label3D at={[-3, 3.6, -1.4]} offset={[0, 0.01, 0.01]} text="SINGAPORE" start={singapore} px={64} color={TECH.white} align="center" />
        {f >= built && <FigLabel3D fig={fig.built ?? ""} caption="motors built" at={[-1.0, 2.6, 0]} start={built + 2} count={Math.max(10, ofW - built)} px={110} end={one + 4} />}
        {f >= ofW && f < ofW + 8 && <mesh position={[-1.0, 2.6, -0.2]} material={glow(TECH.amber, 0.6)}><sphereGeometry args={[0.9, 20, 14]} /></mesh>}
        {f >= one && <FigLabel3D fig={fig.gap ?? ""} caption="seconds per motor" at={[4.9, 1.7, 0]} start={one + 2} count={0} px={100} />}
      </Stage3D>
    </Freeze>
  );
};
export default Factory;
