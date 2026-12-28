// Two: "yet yours tells an overloaded heater from a nail through a cable."
// The same cut breaker, the camera coming off the struck-out outlines. "yours": the front half slides right off and
// the camera moves into the breaker's inside, square on. "heater": the flat two-metal strip low on the right lights
// under a "?"; then the copper coil high on the left lights under its own "?". "nail": a dashed line draws down the case
// between them, one danger on each side. "cable": the camera pushes in on the closed contacts as the current glows along
// the whole copper path through both; the glow stops at the contacts and both "?" stay open.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor, type WordCam } from "../../three/index";
import { anchors, Ask, Breaker, camKeys, Dashed, HallStage, IllTag, k01, mcbPoint, NoBattery, NoChip, PathBead } from "./props";

/** picks up where the hook parked (medium on the empty back), into the inside on "yours", close on the contacts on "cable" */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "board" }, { at: "yours", size: "medium", on: "guards" }, { at: "cable", size: "medium", on: "contacts" }];

export const GUARDS: CamAnchor = { look: [0.15, -0.06, 0], dir: [0.06, 0.06, 1], d: 3.7 };

const Two: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const yours = m.at("yours", 6);
  const heater = m.at("heater", 50);
  const nail = m.at("nail", 66);
  const cable = m.at("cable", 90);
  const A: Record<string, CamAnchor> = { ...anchors(), guards: GUARDS };
  const stripOn = k01(f, heater - 2, 8);
  const coilOn = k01(f, heater + 9, 8);
  const split = k01(f, nail - 2, 12);
  const flow = k01(f, cable - 6, 26);
  return (
    <HallStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, { ...A }, CAMS)} seed="v2821-two" />
      <Focus at={f < cable ? GUARDS.look : A.contacts!.look} range={1.4} />
      <Breaker f={f} open={1} lever={1} bend={0.12} heat={0.25} coilDim={1 - coilOn * 0.8} stripLit={0.2 + 0.6 * stripOn}
        coilLit={coilOn * 0.35} current={0.2 + 0.6 * flow} contactLit={0.6 * k01(f, cable, 8)} hit={[heater, heater + 10, cable]} />
      <NoChip k={0.5 * (1 - k01(f, yours, 12))} strike={1 - k01(f, yours, 12)} />
      <NoBattery k={0.5 * (1 - k01(f, yours, 12))} strike={1 - k01(f, yours, 12)} />
      <Ask at={mcbPoint("coil")} start={-30} />
      <Ask at={mcbPoint("strip")} start={heater} offset={[0.18, 0.05, 0.1]} />
      {/* the dividing line between the two guards */}
      <Dashed k={split} z={0.3} pts={[[0.2, 1.3 - 2.6 * split], [0.2, 1.3]]} color="#ffe2a0" />
      {/* the current running in from the top terminal toward the contacts */}
      <PathBead u={k01(f, cable - 6, 24)} to={0.62} />
    </HallStage>
  );
};
export default Two;
