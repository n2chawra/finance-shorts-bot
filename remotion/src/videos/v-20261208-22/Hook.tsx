// Hook: "This truck's gear stick has {fact3} forward slots."
// The cut-open cab, the stick in its gate on top of the cut-open gearbox, everything already turning (medium on the
// stick). "truck's": the stick swings across the gate; "stick": the knob lights; "slots" (close): the five forward
// slots light in turn, the count on the gate; "forward": the stick drops into the first slot.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Label3D, ShiftGate, Stage3D, TruckGearbox, TruckStick, stickTilt, TECH } from "../../three/index";
import { BACK, camKeys, FOG, GATE_Y, k01, SHAFT, STICK_BASE } from "./props";

type Params = { fig?: { slots?: string } };
export const SWING = [1, 2, 3, 4, 5];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const truck = m.at("truck's", 4);
  const stick = m.at("stick", 14);
  const slots = m.at("slots", 40);
  const fwd = m.at("forward", 30);
  const box = Math.max(m.end, slots + 40);
  // the stick visits the five forward slots in turn from "truck's" to "gearbox"
  const span = Math.max(20, box - truck);
  const step = Math.min(4, Math.floor(((f - truck) / span) * 5));
  const slot = f < truck ? 1 : f < fwd ? -1 : SWING[Math.max(0, step)]!;
  const lit = [0, 1, 2, 3, 4, 5].map((i) => (i === 0 ? 0 : f >= slots + (i - 1) * 4 ? 1 : 0));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG} overlay={<SourceLine p={p} />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0822-hook" />
        <ShiftGate position={[STICK_BASE[0], GATE_Y, 0]} lit={lit} />
        <TruckStick position={STICK_BASE} tilt={stickTilt(slot)} knobLit={k01(f, stick, 6) * (1 - k01(f, slots, 10))} />
        <TruckGearbox f={f} hit={[fwd]} shaft={f * SHAFT} engaged={slot - 1} frontLit={0.3} collarLit={0.5} />
        <Label3D at={[-1.1, 2.85, 0]} offset={[0.7, 0.4, 0.2]} text="gear stick" start={stick} end={slots + 2} px={58} color={TECH.white} />
        {f >= slots && <FigLabel3D fig={fig.slots ?? ""} caption="forward slots" at={[-2.2, 1.9, 0.6]} start={slots} count={14} px={92} />}
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
