// Snap: "Cut the rope, and that pull is gone. The spring jumps back, and both ends shoot into the teeth."
// Close on the spring and the right rail in the dark shaft: "cut": a blade flashes across the rope; "rope": it parts,
// the end flies up; "pull": the glow drains from it; "gone": the slack end flops onto the spring; "spring" (medium):
// the spring flattens out; "jumps": the car starts to fall; "ends": both ends shoot out; "shoot" (extreme): an end
// bites a tooth with sparks; "teeth": the car hangs on the teeth, still.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, ELEV, glow, Label3D, springShape, Stage3D, TECH } from "../../three/index";
import { NIGHT, Rig, Sparks, k01, pawlY } from "./props";

const Snap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cut = m.at("cut", 2);
  const rope = m.at("rope", 10);
  const pull = m.at("pull", 22);
  const gone = m.at("gone", 30);
  const spring = m.at("spring", 44);
  const jumps = m.at("jumped", 52);
  const ends = m.at("ends", 64);
  const shoot = m.at("shot", 74);
  const teeth = m.at("teeth", 86);
  const end = Math.max(m.end, teeth + 16);
  const carY = 6 - 0.5 * k01(f, jumps, Math.max(8, shoot - jumps), (t) => t * t);
  const sq = 1 - 0.55 * k01(f, spring, 8) - 0.45 * k01(f, ends, Math.max(4, shoot - ends - 2));
  const py = pawlY(carY);
  const { span } = springShape(sq);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.2, py + 0.8, 0], dir: [0.35, 0.15, 0.92], from: 3.6, to: 3.2, dur: Math.max(10, spring), fov: 40 },
    { at: spring, move: "pullback", look: [0.3, py, 0], dir: [0.3, 0.25, 0.92], to: 4.4, dur: Math.max(10, shoot - spring - 4) },
    { at: shoot, move: "push", look: [ELEV.railX - 0.05, py, 0], dir: [0.2, 0.15, 0.97], to: 1.5, dur: 10 },
    { at: teeth, move: "orbit", center: [ELEV.railX - 0.05, py, 0], radius: 1.5, height: 0.2, from: 0.04, to: 0.08, dur: Math.max(10, end - teeth) },
  ]);
  const blade = f >= cut && f < cut + 10 ? 1 - (f - cut) / 10 : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={4} fog={{ color: "#03060d", near: 3, far: 16 }}>
        <Camera3D keys={keys} seed="v120321-snap" />
        <Rig carY={carY} squeeze={sq} cut={f >= rope ? k01(f, rope, 10) : 0} taut={f < pull ? 0.8 : 0.8 * (1 - k01(f, pull, 8))} teethLit={k01(f, shoot, 4)} teethAt={py} />
        {blade > 0 && (
          <mesh position={[0, py + 1.5 + 0.6 * (1 - blade), 0.2]} rotation-z={0.5} material={glow("#e8f6ff", blade)}>
            <boxGeometry args={[1.2 * (1 - blade) + 0.2, 0.03, 0.03]} />
          </mesh>
        )}
        <Sparks at={[ELEV.railX - 0.08, py, 0.05]} f={f} start={shoot - 1} />
        <Sparks at={[-ELEV.railX + 0.08, py, 0.05]} f={f} start={shoot - 1} side={-1} />
        <Label3D at={[0, py + 1.2, 0]} offset={[-0.6, 0.4, 0.2]} text="rope cut" start={rope + 2} end={spring} px={58} color={TECH.amber} align="center" />
        <Label3D at={[span + 0.15, py, 0]} offset={[-0.5, 0.5, 0.2]} text="into the teeth" start={shoot + 2} end={end + 10} px={58} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Snap;
