// Hours: "Again and again, part after part, shift after shift, on the line."
// The body shop from high and wide. "Again": the humanoid turns from the rack with the next panel; "and": it steps
// off toward the fixture; "part": the welding robots swing in; "after": a car shell glides past; "shift" (medium on
// the cell): the hall's lights dim to night and come back; "line": another shell glides past behind.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FIX, Focus, Humanoid, PartsRack, SheetPart, Stage3D, type V3 } from "../../three/index";
import { CARRY, Cell, glide, gripAt, k01, Punch, SEAT_Y, WeldFixture, RecTag } from "./props";

const Hours: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const again = m.at("again", 2);
  const andW = m.at("and", 8);
  const part = m.at("part", 20);
  const after = m.at("after", 28);
  const shift = m.at("shift", 44);
  const lineW = m.at("line", 70);
  const dim = f >= shift ? 1 - 0.75 * Math.sin(Math.PI * Math.min(1, (f - shift) / 40)) : 1;
  const go = k01(f, andW, 50);
  const pos: V3 = [-1.75 + 1.75 * go, 0, 0.2 + 0.35 * go];
  const yaw = -Math.PI / 2 - (Math.PI / 2 + 0.03) * k01(f, again, 12);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.5 + 0.3 * dim} overlay={<RecTag />}>
        {/* high and wide on the cell (rack, humanoid, fixture, robots, the line behind); on "shift" one slow eased
            push to the whole cell, which holds while the hall goes to night and back */}
        <Camera3D keys={glide([
          { at: 0, look: [-0.6, 1.0, -0.4], dir: [0.4, 1, 1], d: 8.8 },
          { at: shift - 2, look: [-0.15, 0.95, -0.3], dir: [0.4, 0.85, 1], d: 6.4, dur: 44 },
        ])} seed="v1121-hours" />
        <Focus at={f >= shift ? [0, 1, 0] : [-0.6, 1, 0.2]} range={3} />
        <Cell f={f} reach={k01(f, part, 14) * (1 - k01(f, shift + 10, 14))} lights={dim} cellLight={0.6 * dim} lineShift={4 + 3.2 * k01(f, after, 30) + 3.2 * k01(f, lineW, 24)} />
        <Punch f={f} hit={[part, shift]} at={[0, SEAT_Y, 0]} amount={0.05}>
          <WeldFixture showPins={false} showClamps={false} />
          <SheetPart position={[0, SEAT_Y, 0]} welds={k01(f, part + 10, 20)} />
        </Punch>
        <PartsRack position={FIX.rack} rotation-y={Math.PI / 2} taken={1} rise={1} />
        <Humanoid position={pos} rotation-y={yaw} hands={gripAt(CARRY)} walk={f >= andW && f < andW + 50 ? (f - andW) / 3.6 : 0} visor={0.7} look={0.2} grip={0.85}>
          <SheetPart position={CARRY} />
        </Humanoid>
      </Stage3D>
    </Freeze>
  );
};
export default Hours;
