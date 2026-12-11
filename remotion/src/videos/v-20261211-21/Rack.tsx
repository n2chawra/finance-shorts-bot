// Rack: "So where does the part come from? The robot lifts a sheet of steel off a rack and turns to the fixture."
// The parts rack beside the cell (medium). "where": the humanoid walks up to the rack; "part": the top part lights;
// "lifts": its hands close on it and lift it out; "sheet": it levels in its hands; "rack": the next part slides
// up; "turns" (wide on the cell): it turns on its feet toward the fixture.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FIX, Focus, Humanoid, PartsRack, SheetPart, Stage3D, type V3 } from "../../three/index";
import { CARRY, Cell, glide, gripAt, k01, Punch, WeldFixture, RecTag } from "./props";

const Rack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const where = m.at("where", 2);
  const part = m.at("part", 16);
  const lifts = m.at("lifts", 40);
  const sheet = m.at("steel", 52);
  const rack = m.at("rack", 66);
  const turns = m.at("turns", 80);
  const arrive = k01(f, where, 24);
  const x = -1.05 - 0.7 * arrive;
  const walking = f >= where && f < where + 24 ? (f - where) / 3.8 : 0;
  const yaw = -Math.PI / 2 - 3.03 * k01(f, turns, 30);
  const turnStep = f >= turns && f < turns + 30 ? (f - turns) / 4 : 0;
  const inRack: V3 = [0, 1.1, 0.55];
  const lift = k01(f, lifts, 16);
  const c: V3 = [0, inRack[1] + (CARRY[1] - inRack[1]) * lift + 0.08 * Math.sin(Math.PI * lift), inRack[2] + (CARRY[2] - inRack[2]) * lift];
  const reach = k01(f, part, 14);
  const holding = f >= lifts;
  const hands: [V3, V3] | undefined = reach > 0.02 ? gripAt(c).map((h, i) => [h[0] * reach + (i === 0 ? -0.27 : 0.27) * (1 - reach), h[1] * reach + 0.86 * (1 - reach), h[2] * reach + 0.08 * (1 - reach)]) as [V3, V3] : undefined;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.7} overlay={<RecTag />}>
        {/* three-quarter from the fixture side: the rack's face, the humanoid beside it, nothing in between; on
            "turns" one eased pull back that brings the fixture in on the right */}
        <Camera3D keys={glide([
          { at: 0, look: [-2.0, 1.05, 0.25], dir: [0.75, 0.35, 0.85], d: 4.4 },
          { at: turns - 2, look: [-1.0, 1.0, 0.2], dir: [0.55, 0.4, 1], d: 6.0, dur: 40 },
        ])} seed="v1121-rack" />
        <Focus at={f >= turns ? [-1.4, 1.0, 0.2] : [-1.9, 1.0, 0.2]} range={2.4} />
        <Cell f={f} cellLight={0.6} />
        <WeldFixture showPins={false} showClamps={false} />
        <Punch f={f} hit={[part, rack]} at={[FIX.rack[0], 1.0, FIX.rack[2]]}><PartsRack position={FIX.rack} rotation-y={Math.PI / 2} taken={holding ? 1 : 0} rise={k01(f, rack, 14)} lit={f >= part ? (holding ? k01(f, rack, 10) : 1) : 0} /></Punch>
        <Humanoid position={[x, 0, 0.2]} rotation-y={yaw} hands={hands} grip={holding ? 0.85 : 0.3 + 0.4 * reach} walk={walking + turnStep} visor={0.8} look={0.25} crouch={0.3 * reach * (1 - lift)}>
          {holding && <SheetPart position={c} rotation-x={0.25 * (1 - k01(f, sheet, 12))} />}
        </Humanoid>
      </Stage3D>
    </Freeze>
  );
};
export default Rack;
