// Turn: "But a parachute still needs time to come out and fill, so how does he get one open with almost no time left?"
// At the top of the seat's climb, close: on "parachute" the pack behind his head lights orange; on "come" close on the
// pack as a pale illustration streamer runs the long way out of it; on "fill" (medium) a pale illustration canopy
// starts to fill, slowly; on "get" the seat hangs at the top of its climb, tipping back; on "open" it is still only half full, sagging; on "time" the seat starts to fall back; on
// "left" the camera tips down past his boots: the grass close below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { Chute } from "../../three/daylight/ejection";
import { add3, EJECT_ALT, FieldStage, FreeSeat, IllTag, k01, seatAt, shot } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chute = m.at("parachute", 6);
  const come = m.at("come", 24);
  const fill = m.at("fill", 36);
  const time = m.at("time", 80);
  const get = m.at("get", 50);
  const top = seatAt(18);
  const fall = 0.004 * Math.max(0, f - time) ** 2;
  const at: [number, number, number] = [top[0], top[1] - fall, top[2]];
  const streamer = k01(f, come, 30);
  const left = m.at("left", 144);
  // all from the same side, following the seat: close on the pack as it lights; on "come" back and up so the pale
  // streamer runs up out of it in frame; on "fill" wider, the pale canopy above, half full; on "left" the camera rises
  // over him and tips down past his boots to the grass below
  const side: [number, number, number] = [0.5, 0.2, 0.84];
  const keys = [
    shot(0, add3(at, [-0.2, 1.0, 0]), side, 6.5),
    shot(come, add3(at, [-0.2, 1.0, 0]), side, 6.5),
    shot(come + 14, add3(at, [-0.3, 2.6, 0]), side, 11),
    shot(fill + 20, add3(at, [-0.4, 3.6, 0]), side, 17),
    shot(left, add3(at, [-0.4, 3.6, 0]), side, 17),
    shot(left + 22, add3(at, [0, -5, 0]), [0.32, 0.86, 0.4], 14, 40),
  ];
  const half = 0.45 * k01(f, fill, 70, (x) => x);
  return (
    <FieldStage f={f} alt={EJECT_ALT - 2} slide={-150 + f * 0.3} crowd={false} overlay={<IllTag />} dof={0.04}>
      <Camera3D keys={keys} seed="v101-turn" />
      <Focus at={at} range={30} />
      <FreeSeat f={f + 470} hit={[chute, get, time]} at={at} tip={0.8 + 0.25 * k01(f, get, 20) - 0.5 * k01(f, time, 30)} lit={k01(f, chute, 10)} />
      {streamer > 0.02 && (
        <group position={[at[0] - 0.6, at[1] + 1.4 + 5 * streamer, at[2]]}>
          <Chute open={half} r={3.6} to={[0.4, -1.4 - 5 * streamer + 1.2, 0]} a="#e7eef4" b="#c9d6e2" f={f} />
        </group>
      )}
    </FieldStage>
  );
};
export default Turn;
