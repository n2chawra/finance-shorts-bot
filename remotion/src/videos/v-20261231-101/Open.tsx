// Open: "and the canopy is opening above him as the seat falls away."
// Over the airfield: on "canopy" the striped canopy snaps open above him; on "opening" (wide) it fills round, lines
// straightening; on "seat" the empty seat drops away from under him; on "falls" the camera follows it tumbling toward
// the grass, the pilot swinging above.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { EJECT_ALT, FieldStage, FreeSeat, Hanging, IllTag, k01, shot } from "./props";

const Open: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const canopy = m.at("canopy", 4);
  const seatW = m.at("seat", 30);
  const open = k01(f, canopy, 22, (x) => 1 - Math.pow(1 - x, 3));
  const t = Math.max(0, f - seatW) / 30;
  const drop = 4.9 * t * t;
  const sway = 0.18 * Math.sin(f / 14) * open;
  const opening = m.at("opening", 20);
  const seatPos: [number, number, number] = [0.4 - t, 11.6 - drop, 0.3];
  // medium on him as the canopy snaps open; on "opening" back so the whole round canopy and him hang in frame; on
  // "seat" down with the empty seat as it tumbles away, him still swinging high in the frame
  const side: [number, number, number] = [0.5, 0.12, 0.86];
  const keys = [
    shot(0, [0, 13.2, 0], side, 9),
    shot(opening, [0, 13.2, 0], side, 9),
    shot(opening + 22, [0, 15.6, 0], side, 21),
    shot(seatW, [0, 15.6, 0], side, 21),
    shot(m.end, [0.2, (12 + seatPos[1]) / 2 + 1, 0.2], [0.5, 0.2, 0.84], 22),
  ];
  return (
    <FieldStage f={f} alt={EJECT_ALT + 12 - f * 0.12} slide={-150 + f * 0.2} overlay={<IllTag />}>
      <Camera3D keys={keys} seed="v101-open" />
      <Focus at={[0, 12, 0]} range={40} />
      <Hanging f={f} hit={canopy} at={[0, 12, 0]} open={open} sway={sway} seat={f < seatW} />
      {f >= seatW && <FreeSeat f={f} hit={seatW} at={seatPos} tip={0.4 + t * 2.2} pilot={false} />}
    </FieldStage>
  );
};
export default Open;
