// Puffs: "pull back, and the nose puffs down and rises. Push sideways, and one wingtip puffs down, rolling it. Pedals swing the tail."
// Back over the desert pad, the jet three-quarter on, a stick inset top left. "pull": the inset stick tips back; "nose"
// (close): a white jet blasts down from under the nose; "rises": the nose lifts; "sideways": the stick tips sideways;
// "wingtip" (medium): the right wingtip valve puffs down hard; "rolling": that wing rises and the jet rolls; "Pedals": the
// inset swaps to the pedals, one in; "swing": the tail valve puffs sideways and the tail swings round.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import type { WordCam } from "../../three/index";
import { camKeys, Desert3D, DESERT, IllTag, k01, pt, StickInset } from "./props";

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "medium", on: "hero"}, {at: "nose", size: "medium", on: "nose"}, {at: "wingtip", size: "medium", on: "front"}, {at: "pedals", size: "wide", on: "pad"}];

const Puffs: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pull = m.at("pull", 4);
  const nose = m.at("nose", 14);
  const rises = m.at("rises", 30);
  const side = m.at("sideways", 50);
  const tip = m.at("wingtip", 64);
  const roll = m.at("rolling", 80);
  const ped = m.at("pedals", 104);
  const sw = m.at("swing", 116);
  const pitchK = k01(f, rises - 6, 16) * (1 - k01(f, side, 16));
  const rollK = k01(f, roll - 6, 16) * (1 - k01(f, ped, 16));
  const yawK = k01(f, sw - 4, 20);
  const stickP = k01(f, pull, 8) * (1 - k01(f, side - 4, 8));
  const stickR = k01(f, side, 8);
  const showPedals = f >= ped;
  return (
    <Desert3D f={f} hit={[nose, tip, sw]}
      overlay={<><IllTag /><StickInset k={1} pitch={stickP} roll={stickR} pedal={showPedals ? k01(f, ped, 8) : 0} show={showPedals ? "pedals" : "stick"} /></>}
      att={{ pitch: 0.09 * pitchK, roll: -0.11 * rollK, yaw: 0.14 * yawK }}
      jet={{ jets: 1, puffSize: 2.4, spin: f * 0.4, puff: { nose: k01(f, nose, 4) * (1 - k01(f, side, 12)), wingR: k01(f, tip, 4) * (1 - k01(f, ped, 12)), yawR: k01(f, sw, 4) },
        valveRing: { nose: k01(f, nose, 4) * (1 - k01(f, side, 12)), wingR: k01(f, tip, 4) * (1 - k01(f, ped, 12)), tail: k01(f, sw, 4) } }}>
      <Camera3D keys={camKeys(p, DESERT, CAM)} seed="v2421-puffs" />
      <Focus at={pt("centre")} range={16} />
    </Desert3D>
  );
};
export default Puffs;
