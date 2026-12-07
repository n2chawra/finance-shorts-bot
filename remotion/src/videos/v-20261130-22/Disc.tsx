// Disc: "Spin it between a magnet's poles, and a current flows out through two sliding contacts."
// The bench, closer: "Spin": the disc spins up (medium); "between": the camera slides along the magnet's arm;
// "magnet's": the poles light, north and south; "poles" (close): field lines run across the gap; "current": the
// copper glows; "flows": current runs out along a wire; "sliding" (medium): the rim contact sparks; "contacts":
// the axle contact lights.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, DYNAMO, GlowLine, Label3D, Stage3D, TECH } from "../../three/index";
import { Bench, camAt, CY, k01, LIFT, POLE_X, PoleField, WARM } from "./Parts";

const Disc: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const spin = m.at("spin", 2);
  const between = m.at("between", 10);
  const magnets = m.at("magnets", 18);
  const poles = m.at("poles", 26);
  const current = m.at("current", 36);
  const flows = m.at("flows", 44);
  const sliding = m.at("sliding", 58);
  const contacts = m.at("contacts", 68);
  const sp = 0.05 + 0.15 * k01(f, spin, 20);
  const angle = -(f * sp);
  const c = camAt(f, [
    { at: 0, pos: [2.4, CY + 1.2, 5.2], look: [0.6, CY - 0.2, 0], fov: 40 },
    { at: between, pos: [3.6, CY + 1.0, 3.6], look: [POLE_X + 0.3, CY, 0], fov: 40, blend: 20 },
    { at: poles, pos: [POLE_X + 1.4, CY + 0.6, 2.0], look: [POLE_X - 0.1, CY, 0], fov: 40 },
    { at: sliding, pos: [1.4, LIFT + 1.4, 4.0], look: [0.2, LIFT + 0.6, 0], fov: 40 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={1.15} dof={0} blur={0.8} shadowBox={5}>
        <Camera3D keys={keys} seed="v3022-disc" />
        <Bench angle={angle} rim={0.2 + 0.7 * k01(f, current, 10)} poles={k01(f, magnets, 8)} contacts={k01(f, sliding, 6)} f={f} />
        <PoleField k={k01(f, poles, 12)} f={f} />
        <GlowLine points={[[0.2, LIFT - 0.02, 0.1], [0.8, 0.05, 0.6], [1.8, 0.05, 1.0], [2.6, 0.05, 1.0]]} color={TECH.amber} width={5} k={k01(f, flows, 14)} />
        {f >= magnets && f < sliding && <Label3D at={[POLE_X, CY + 0.15, 0.3]} offset={[0.5, 0.5, 0.3]} text="north" start={magnets} px={50} color={DYNAMO.north} align="center" />}
        {f >= magnets + 4 && f < sliding && <Label3D at={[POLE_X, CY + 0.15, -0.3]} offset={[0.5, 0.85, -0.2]} text="south" start={magnets + 4} px={50} color={DYNAMO.south} align="center" />}
        {f >= sliding && <Label3D at={[0.2, LIFT, 0.1]} offset={[0.4, 0.55, 0.3]} text="sliding contact" start={sliding + 2} px={50} color={TECH.amber} align="center" />}
      </Stage3D>
    </Freeze>
  );
};
export default Disc;
