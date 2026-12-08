// High: "Now the same slots, all but the lowest, give a new set of taller gears."
// The gate from above with the stick, the step staircase behind (medium on the gate). "same": the stick runs through
// the slots again; "slots": each lights amber as it passes; "lowest" (close): the lowest slot stays dark; "new": a new
// row of amber steps rises on the staircase; "taller" (medium on the steps): they rise above the cyan ones; "gears":
// the last one lands.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Label3D, ShiftGate, Stage3D, TruckStick, stickTilt, TECH } from "../../three/index";
import { BACK, camKeys, FOG, GATE_Y, k01, Stairs, STICK_BASE } from "./props";

const ORDER = [2, 3, 4, 5];
const High: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const same = m.at("same", 4);
  const slots = m.at("slots", 16);
  const lowest = m.at("lowest", 34);
  const nw = m.at("new", 50);
  const taller = m.at("taller", 62);
  const gears = m.at("gears", 74);
  const span = Math.max(16, lowest - same);
  const i = Math.min(3, Math.max(0, Math.floor(((f - same) / span) * 4)));
  const slot = f < same ? 1 : f < lowest ? ORDER[i]! : 1;
  const lit = [0, 1, 2, 3, 4, 5].map((k) => (k >= 2 && f >= slots + (k - 2) * 4 ? 1 : 0));
  const amber = [TECH.amber, TECH.amber, TECH.amber, TECH.amber, TECH.amber, TECH.amber];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0822-high" />
        <ShiftGate position={[STICK_BASE[0], GATE_Y, 0]} lit={lit} litColors={amber} dim={[0, f >= lowest ? 1 : 0, 0, 0, 0, 0]} />
        <TruckStick position={STICK_BASE} tilt={stickTilt(slot)} range={1} rangeLit={0.6} />
        <Stairs f={f} hit={[slots, nw, taller, gears]} show={(j) => (j % 2 === 1 ? 0 : j < 10 ? 1 : k01(f, nw + (j - 10) * 3, 10))} lit={(j) => (j >= 10 && f >= taller ? 0.9 : 0.5)} />
        <Label3D at={[-1.42, GATE_Y + 0.05, 0.24]} offset={[-0.4, -0.5, 0.3]} text="not used in high" start={lowest} end={nw + 6} px={52} color={TECH.white} />
        <Label3D at={[1.3, 4.0, -1.2]} offset={[0.2, 0.5, 0.2]} text="taller gears" start={taller} px={58} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default High;
