// Box: "The gearbox under it has {fact1} gears."
// From the knob (close) the camera drops down the stick to the cut-open gearbox under the cab floor (medium on the
// box). "gearbox": the drop; "under": the cab fades, the case lights as a see-through shell; "has": the countershaft
// gears light in a wave front to back; "gears": the gear count lands on a plate on the gearbox.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Label3D, ShiftGate, Stage3D, TruckGearbox, TruckStick, stickTilt, TECH } from "../../three/index";
import { BACK, camKeys, FOG, GATE_Y, k01, SHAFT, STICK_BASE } from "./props";

type Params = { fig?: { gears?: string } };

const Box: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const box = m.at("gearbox", 4);
  const under = m.at("under", 16);
  const has = m.at("has", 28);
  const gears = m.at("gears", 44);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG} overlay={<SourceLine p={p} />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0822-box" />
        <ShiftGate position={[STICK_BASE[0], GATE_Y, 0]} lit={[0, 0, 0, 0, 0, 1]} />
        <TruckStick position={STICK_BASE} tilt={stickTilt(5)} />
        <TruckGearbox f={f} hit={[box, has, gears]} shaft={f * SHAFT} engaged={4} cases={f >= under}
          frontLit={f >= has ? 0.8 : 0.3} collarLit={0.5} rangeLit={f >= has + 8 ? 0.5 : 0} splitLit={f >= has + 12 ? 0.5 : 0} shaftLit={f >= gears ? 0.6 : 0} />
        <Label3D at={[-0.4, -1.95, 0.4]} offset={[0.3, -0.5, 0.3]} text="truck gearbox" start={under} px={60} color={TECH.white} align="center" />
        {f >= gears && <FigLabel3D fig={fig.gears ?? ""} caption="gears" at={[1.4, 1.6, 1.0]} start={gears} count={16} px={110} />}
      </Stage3D>
    </Freeze>
  );
};
export default Box;
