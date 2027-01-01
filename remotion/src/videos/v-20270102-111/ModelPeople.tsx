// Turntable: Dave and Ray of "Pick a Lane" side by side. Dave scared (lifted brows, small pupils, teeth gritted,
// sweat running) with his hands pressed together praying; Ray calm with a half smile, holding the car keys out on a
// pinch. Close-ups: Dave's face, then Ray's face and the hand with the keys.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { Dave, Ray, Keys, bodyPoint, type FigureProps } from "../../three/daylight/folks";
import type { V3 } from "../../three/daylight/stage";

const DAVE: Omit<FigureProps, "who"> = {
  at: [-0.5, 0, 0], yaw: 0.22, turn: 0.18, nod: 0.05, tilt: -0.06, lean: 0.04,
  look: [0.32, 0.02], lids: 0, iris: 0.72, brow: 1, mouth: "clench", sweat: 1, pray: 1, pale: 0.6, blink: 3,
};
const RAY: Omit<FigureProps, "who"> = {
  at: [0.5, 0, 0], yaw: -0.3, turn: -0.12, nod: 0.12, tilt: 0.05,
  look: [-0.12, -0.22], lids: 0.38, brow: 0.1, mouth: "halfSmile", blink: 9,
  handR: [-0.1, 1.0, 0.42], palmR: [0, -1, 0.1], fingersR: [-0.2, 0, 1], poseR: "pinch", armL: "down",
};

const ModelPeople: React.FC = () => {
  const f = useCurrentFrame();
  const dave = { ...DAVE, f }, ray = { ...RAY, f };
  const keysAt = bodyPoint({ who: "ray", ...ray }, "pinchR");
  const dHead = bodyPoint({ who: "dave", ...dave }, "eyes");
  const rHead = bodyPoint({ who: "ray", ...ray }, "eyes");
  const from = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  const mid: V3 = [(rHead[0] + keysAt[0]) / 2, (rHead[1] + keysAt[1]) / 2, (rHead[2] + keysAt[2]) / 2];
  return (
    <ModelTurntable size={[2.2, 1.95, 0.9]} at={[0, 0, 0]} ground="#8f8a7c"
      close={[{ look: [dHead[0], dHead[1] - 0.06, dHead[2]], from: from(dHead, [0.25, 0.02, 0.95]) },
              { look: [mid[0], mid[1] - 0.05, mid[2]], from: from(mid, [-0.55, 0.12, 1.75]) }]}>
      <Dave {...dave} />
      <Ray {...ray} />
      <Keys at={keysAt} swing={0.12} spin={0.5} />
    </ModelTurntable>
  );
};
export default ModelPeople;
