// Teeth: "Those rails are lined with teeth, like a saw. So why don't they catch it on every ride?"
// From the bottom of the shaft (close on one rail): "rails": the camera rises along it; "lined": a light runs up tooth
// by tooth; "teeth": they light amber; "saw" (wide): the camera tilts up the whole rail; "why": the car glides down
// past the teeth; "catch": its side slides by them, not touching; "ride": it keeps riding down.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, ELEV, Label3D, Stage3D, TECH } from "../../three/index";
import { NIGHT, Rig, k01, PIT, TOP } from "./props";

const Teeth: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lined = m.at("lined", 10);
  const teeth = m.at("teeth", 22);
  const saw = m.at("saw", 36);
  const why = m.at("why", 52);
  const ride = m.at("ride", 84);
  const end = Math.max(m.end, ride + 16);
  // a light sweep climbing the rail from the pit
  const sweep = PIT + (TOP - PIT) * k01(f, lined, Math.max(12, saw + 10 - lined), (t) => t);
  const carY = 11 - 7 * k01(f, why - 10, Math.max(20, end - why + 10), (t) => t);
  const keys = direct({}, [
    { at: 0, move: "crane", look: [ELEV.railX, 2.2, 0], base: [ELEV.railX - 1.6, 0, 1.9], from: 0.2, to: 1.2, dur: Math.max(10, saw), fov: 44 },
    { at: saw, move: "push", look: [0, 6.5, 0], dir: [0.45, -0.35, 0.82], from: 9, to: 11, dur: Math.max(10, why - saw) },
    { at: why, move: "push", look: [0.4, carY + 1, 0], dir: [0.55, 0.05, 0.83], to: 8, dur: Math.max(10, end - why) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={{ color: "#03060d", near: 6, far: 28 }}>
        <Camera3D keys={keys} seed="v120321-teeth" />
        <Rig carY={carY} squeeze={1} teethLit={f >= teeth ? 0.4 + 0.3 * k01(f, teeth, 8) : k01(f, lined, 6) * 0.6} teethAt={sweep} />
        <Label3D at={[ELEV.railX - 0.05, 2.6, 0.1]} offset={[-0.75, 0.3, 0.3]} text="teeth" start={teeth + 2} end={why} px={64} color={TECH.amber} align="center" />
        <Label3D at={[ELEV.railX - 0.05, carY + ELEV.h + 0.2, 0.1]} offset={[0.45, 0.45, 0.3]} text="no contact" start={m.at("catch", 68)} end={end + 10} px={56} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Teeth;
