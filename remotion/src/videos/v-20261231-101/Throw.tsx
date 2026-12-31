// Throw: "So the rocket throws him up, seat and all, above the sinking jet."
// The frame-0 picture: on "rocket" the flame under the seat burns hard; on "throws" the seat shoots up out of the
// cockpit and the camera goes wide to follow the climb; on "up" it is a jet-length above the tail; on "seat" the seat
// pitches back as the rocket burns out, a smoke trail behind; on "sinking" the camera opens wide on the jet below,
// still sinking toward the runway.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { add3, EJECT_ALT, FieldStage, FreeSeat, IllTag, Jet, k01, lerp, seatAt, shot } from "./props";

const Throw: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const throws = m.at("throws", 10);
  const seatW = m.at("seat", 36);
  const sinking = m.at("sinking", 54);
  const up = lerp(2, 18, k01(f, throws - 6, 40, (x) => 1 - Math.pow(1 - x, 2)));
  const burn = 1 - k01(f, seatW, 12);
  // the jet sinks and drifts on ahead of the seat once he is out
  const jetY = -0.12 * Math.max(0, f - throws) - 4 * k01(f, sinking, 40);
  const jetX = 0.12 * Math.max(0, f - throws);
  const seat = seatAt(up);
  const jet: [number, number, number] = [jetX + 0.5, jetY + 1.4, 0];
  const mid: [number, number, number] = [seat[0] * 0.62 + jet[0] * 0.38, seat[1] * 0.62 + jet[1] * 0.38, 0];
  // close beside the seat as the rocket burns; on "throws" the camera pulls back and tilts up with the climb so the seat
  // and the jet share the frame; on "sinking" it settles lower, the jet below dropping toward the runway, the seat above
  const keys = [
    shot(0, add3(seat, [0, -0.4, 0]), [0.45, 0.12, 0.88], 9),
    shot(throws, add3(seat, [0, -0.4, 0]), [0.45, 0.12, 0.88], 9),
    shot(throws + 24, mid, [0.5, 0.1, 0.86], 46, 38, { ease: (x) => 1 - Math.pow(1 - x, 3) }),
    shot(sinking, mid, [0.5, 0.1, 0.86], 50),
    shot(m.end + 6, add3(mid, [0, -2, 0]), [0.5, 0.04, 0.87], 56),
  ];
  return (
    <FieldStage f={f} alt={EJECT_ALT - 2} slide={-150 + f * 0.5} overlay={<IllTag />} dof={0.03}>
      <Camera3D keys={keys} seed="v101-throw" />
      <Focus at={seat} range={60} />
      <Jet f={f + 420} at={[jetX, jetY, 0]} canopy={2.5} seat={false} burner={0.3} />
      <FreeSeat f={f + 420} hit={[throws, seatW]} at={seat} tip={0.3 + 0.5 * k01(f, seatW, 30)} rocket={burn} smoke={0.4 + 0.5 * k01(f, throws, 20)} />
    </FieldStage>
  );
};
export default Throw;
