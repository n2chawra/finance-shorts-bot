// Rails: "It drops a few inches, then locks onto the steel rails on either side of it."
// Beside the car in the shaft (medium): "drops": the car slides down a hand's width beside the rail; "inches": a short
// drop marker glows on the rail; "locks" (close): the hooked iron end jams against the rail, the car jolts and halts;
// "steel": the camera drifts along the rail; "rails": both rails light cyan; "side": the camera eases round.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, ELEV, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { NIGHT, Rig, Sparks, k01, pawlY } from "./props";

const Rails: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const drops = m.at("dropped", 2);
  const inches = m.at("inches", 18);
  const locks = m.at("locked", 34);
  const steel = m.at("then", 26);
  const rails = m.at("rails", 60);
  const side = m.at("beside", 80);
  const end = Math.max(m.end, side + 16);
  const y0 = 4;
  const carY = y0 - 0.45 * k01(f, drops, Math.max(8, locks - drops), (t) => t * t) - (f >= locks ? 0.02 * Math.max(0, Math.sin(((f - locks) / 4) * Math.PI)) * Math.max(0, 1 - (f - locks) / 12) : 0);
  const squeeze = 1 - k01(f, locks - 5, 5);
  const py = pawlY(carY);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.6, py - 0.6, 0], dir: [0.6, 0.15, 0.79], from: 6, to: 5.4, dur: Math.max(10, locks), fov: 40 },
    { at: locks, move: "push", look: [ELEV.railX - 0.05, py, 0], dir: [0.3, 0.2, 0.93], to: 2.6, dur: 14 },
    { at: steel, move: "orbit", center: [ELEV.railX - 0.05, py - 0.2, 0], radius: 2.7, height: 0.4, from: 0.06, to: 0.1, dur: Math.max(10, side - steel) },
    { at: side, move: "orbit", center: [0, py - 0.4, 0], radius: 4, height: 0.9, from: 0.1, to: 0.04, dur: Math.max(10, end - side) },
  ]);
  const marker = k01(f, inches, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={{ color: "#03060d", near: 5, far: 22 }}>
        <Camera3D keys={keys} seed="v120321-rails" />
        <Rig carY={carY} squeeze={squeeze} cut={1} railsLit={k01(f, rails, 8)} teethLit={k01(f, locks, 6)} teethAt={py} />
        {/* the drop marker: from where the pawl was to where it is */}
        {marker > 0 && (
          <mesh position={[ELEV.railX - 0.2, pawlY(y0) - (pawlY(y0) - py) / 2, 0.16]} material={glow(TECH.amber, 0.9 * marker)}>
            <boxGeometry args={[0.03, Math.max(0.02, pawlY(y0) - py), 0.03]} />
          </mesh>
        )}
        <Sparks at={[ELEV.railX - 0.1, py, 0]} f={f} start={locks - 1} />
        <Label3D at={[ELEV.railX - 0.2, py + 0.1, 0.1]} offset={[-0.7, 0.55, 0.2]} text="a few inches" start={inches + 2} end={locks + 10} px={56} color={TECH.amber} align="center" />
        <Label3D at={[ELEV.railX + 0.1, py + 0.9, 0]} offset={[0.25, 0.45, 0.3]} text="steel rail" start={steel} end={end + 10} px={58} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Rails;
