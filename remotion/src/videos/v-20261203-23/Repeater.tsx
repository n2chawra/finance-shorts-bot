// Repeater: "So how do they make it across? Repeaters on the seabed: each one catches the faint flashes and fires
// them on, bright again." The seabed beside a steel repeater spliced into the cable (wide). "repeaters": it is labelled; "way":
// the camera pans along the cable to it; "each": its side opens on the board; "catches" (close): a faint flash
// arrives at the receiver; "faint": it dims into it; "fires": the middle box glows, the far laser fires; "bright"
// (medium): a bright flash leaves along the cable; "again": bright flashes stream on.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, Repeater as RepeaterBox, SeaFloor, Stage3D, SubseaCable, TECH } from "../../three/index";
import { Flecks, SEA_BACK, SEA_FOG, k01 } from "./props";

const Repeater: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const reps = m.at("repeaters", 8);
  const way = m.at("across", 30);
  const each = m.at("each", 54);
  const catches = m.at("catches", 64);
  const fires = m.at("fires", 92);
  const bright = m.at("bright", 110);
  const end = Math.max(m.end, bright + 30);
  const open = f >= each ? 1 : 0;
  const boost = f >= fires ? 0.6 + 0.4 * ((f - fires) % 10 < 4 ? 1 : 0) : f >= catches ? 0.25 : 0;
  const keys = direct({}, [
    { at: 0, move: "push", look: [-1.2, 0.6, 0], dir: [0.2, 0.35, 0.92], from: 7, to: 6.4, dur: Math.max(10, way), fov: 40 },
    { at: way, move: "push", look: [0, 0.6, 0], dir: [0.25, 0.4, 0.88], to: 6.0, dur: Math.max(10, catches - way) },
    { at: catches, move: "push", look: [-0.4, 0.7, 0], dir: [0.15, 0.45, 0.88], to: 4.0, dur: Math.max(10, bright - catches) },
    { at: bright, move: "pullback", look: [1.5, 0.5, 0], dir: [0.3, 0.4, 0.87], to: 6.4, dur: Math.max(12, end - bright) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SEA_BACK} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={8} fog={SEA_FOG}>
        <Camera3D keys={keys} seed="v120323-rep" />
        <SeaFloor seed="rep" />
        {/* faint flashes coming in from the left, bright ones leaving on the right */}
        <SubseaCable x0={-20} x1={-1.55} f={f} speed={0.14} pulse={0.35} />
        <SubseaCable x0={1.55} x1={20} f={f} speed={0.14} pulse={f >= fires ? 1 : 0.35} />
        <RepeaterBox see={open} boost={boost} />
        <Flecks f={f} seed="rep" />
        <Label3D at={[0, 1.2, 0]} offset={[-0.3, 0.8, 0.3]} text="repeater" start={-20} end={bright} px={60} color={TECH.white} align="center" />
        <Label3D at={[-0.6, 0.7, 0]} offset={[-0.5, 0.7, 0.3]} text="faint in" start={catches} end={bright + 10} px={56} color={TECH.cyan} align="center" />
        <Label3D at={[0.6, 0.7, 0]} offset={[0.5, 0.7, 0.3]} text="bright out" start={bright} px={56} color={TECH.pink} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Repeater;
