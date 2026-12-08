// Front: "Each slot slides a collar in the front box and locks one gear to the shaft."
// Inside the front section (medium on the box, the hook's framing). "slot": the stick drops into a slot; "slides": a
// collar slides along the shaft; "collar" (close): pushes in on it, labelled; "locks": its teeth bite into the gear,
// which flashes; "gear": that gear turns with the shaft, the others freewheel; "shaft" (medium): the shaft lights.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Label3D, ShiftGate, Stage3D, TRUCKBOX, TruckGearbox, TruckStick, stickTilt, TECH } from "../../three/index";
import { BACK, camKeys, FOG, GATE_Y, k01, SHAFT, STICK_BASE } from "./props";

const Front: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const slot = m.at("slot", 6);
  const slides = m.at("slides", 18);
  const collar = m.at("collar", 30);
  const locks = m.at("locks", 50);
  const gear = m.at("gear", 64);
  const shaftW = m.at("shaft", 80);
  const frontW = m.at("front", 40);
  const one = m.at("one", 56);
  const lock = k01(f, slides, Math.max(8, locks - slides));
  const g0 = TRUCKBOX.front[0]!;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG} overlay={<SourceLine p={p} />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0822-front" />
        <ShiftGate position={[STICK_BASE[0], GATE_Y, 0]} lit={[0, f >= slot ? 1 : 0, 0, 0, 0, 0]} />
        <TruckStick position={STICK_BASE} tilt={stickTilt(f >= slot ? 1 : -1)} knobLit={k01(f, slot, 6) * (1 - k01(f, slides, 8))} />
        <TruckGearbox f={f} hitPart="front" shaft={f * SHAFT} engaged={0} lock={lock} rearShow={0}
          collarLit={f >= slides ? 0.8 : 0} frontLit={f >= locks ? 0.9 - 0.4 * k01(f, gear, 10) : f >= frontW ? 0.35 : 0} hit={[frontW, locks, one, gear]} shaftLit={k01(f, shaftW, 8)} />
        <Label3D at={[g0.x + 0.2, 0.35, 0.2]} offset={[0.5, 0.9, 0.3]} text="sliding collar" start={collar} end={gear + 4} px={58} color={TECH.cyan} />
        <Label3D at={[g0.x, -0.9, 0.4]} offset={[0.6, -0.5, 0.3]} text="locked gear" start={gear} px={58} color={TECH.amber} />
        <Label3D at={[-1.25, 1.05, 0.2]} offset={[-0.6, 0.6, 0.3]} text="front box" start={frontW} end={locks + 4} px={56} color={TECH.white} />
        <Label3D at={[-2.6, 0, 0.2]} offset={[-0.2, 0.9, 0.3]} text="main shaft" start={shaftW} px={56} color={TECH.white} />
      </Stage3D>
    </Freeze>
  );
};
export default Front;
