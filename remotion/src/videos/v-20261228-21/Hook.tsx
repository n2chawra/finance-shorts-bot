// Hook: "Plain circuit breakers have no chip and no battery,"
// Frame 0 (the flash-forward from the Snap beat): the cut-open breaker fills the frame in the dark hallway panel, its
// two-metal strip already curling and glowing, the lever snapping down to OFF and the contacts flying apart, the coil
// side dark under a "?". "circuit": a white flash and the hook's own shot: the same breaker back ON, contacts closed.
// "breakers": the CIRCUIT BREAKER tag writes on. "chip": the camera pushes in on the empty lower back of the case, a
// dashed chip outline flashes up there and is struck out (NO CHIP). "battery": a dashed battery outline beside it is
// struck out (NO BATTERY), while the strip keeps a faint warm glow and the coil stays dark under its "?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type WordCam } from "../../three/index";
import { anchors, Ask, Breaker, camKeys, Flash, HallStage, IllTag, k01, mcbPoint, NoBattery, NoChip, pulse } from "./props";

const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "hook0" }, { at: "chip", size: "medium", on: "board" }];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const circuit = m.at("Circuit", 28);
  const breakers = m.at("breakers", 39);
  const chip = m.at("chip", 72);
  const battery = m.at("battery", 97);
  const flash = f < circuit;
  // "have": the front case half slides away so the empty back (where a chip or a battery would sit) is in plain view
  const open = 0.8 + 0.2 * k01(f, chip - 16, 14);
  // the flash-forward: the strip curls on from frame 0, trips the latch at ~frame 8, the lever and contacts snap
  const bend = flash ? 0.82 + 0.2 * k01(f, 0, 8) : 0.12 + 0.05 * Math.sin(f / 9);
  const snap = flash ? k01(f, 8, 6) : 0;
  const A = anchors({ bend });
  return (
    <HallStage f={f} hall={{ lights: 1, work: 1 }} overlay={<><IllTag /><Flash k={0.75 * pulse(f, circuit, 5)} /></>}>
      <Camera3D keys={camKeys(p, A, CAMS)} seed="v2821-hook" />
      <Focus at={f < chip ? A.hook0!.look : A.board!.look} range={f < chip ? 2.2 : 1.2} />
      <Breaker f={f} open={open} lever={flash ? 1 - snap : 1} contacts={snap} bend={bend} heat={flash ? 0.8 : 0.3} trip={flash ? snap : 0}
        arc={flash ? k01(f, 9, 16) : 0} current={flash ? 0.6 * (1 - snap) : 0.35} hotPath={flash ? 1 : 0} coilDim={1} stripLit={0.2} hit={[circuit, breakers]} />
      <Ask at={mcbPoint("coil")} start={-30} />
      <Label3D at={mcbPoint("front")} offset={[0.05, 1.15, 0.2]} text="CIRCUIT BREAKER" sub="cut open" start={breakers} end={chip + 4} px={58} color={TECH.white} align="right" dot={0.02} />
      <NoChip k={Math.max(0.4, k01(f, chip - 2, 6) * (0.75 + 0.25 * Math.sin(f / 3)))} strike={k01(f, chip + 8, 8)} label={chip + 8} />
      <NoBattery k={Math.max(0.4, k01(f, battery - 2, 6))} strike={k01(f, battery + 6, 8)} label={battery + 6} />
    </HallStage>
  );
};
export default Hook;
