// Share: "जो दोस्त कहता है ये एलियंस ने बनाया, उसका जवाब यही मिट्टी है।"  The loop.
// The court today, low on the lawn behind two young friends with the tower filling the sky behind them. "दोस्त": one
// points up at the tower, laughing, the other laughs with him. "एलियंस": the first throws his arms wide (the aliens).
// "जवाब": the second crouches and scoops a handful of earth from the lawn's edge. "मिट्टी": close on his hand as the earth
// runs through his fingers onto the ground, and the camera rushes up the tower to the stone at the top, close from the
// side and a little above, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import { addV, camPath, CK, EarthFall, k01, Person, Plain, Puff, restHands, SiteWorld, Vimana, Visitors } from "./siteset";

const A: V3 = [13, 0, 56];
const B: V3 = [14.7, 0, 57.1];
// both stand three-quarters to the camera, the tower behind them: A points back over his shoulder at it
const YAW = -1.05;
// their forward and sideways directions on the ground (forward is (cos yaw, -sin yaw))
const FW: V3 = [Math.cos(YAW), 0, -Math.sin(YAW)];
const SD: V3 = [Math.sin(YAW), 0, Math.cos(YAW)];
const off = (fw: number, up: number, sd: number): V3 => [FW[0] * fw + SD[0] * sd, up, FW[2] * fw + SD[2] * sd];

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const dost = m.at("दोस्त", 17);
  const ali = Math.max(m.at("एलियंस", 45), dost + 12);
  const jav = Math.max(m.at("जवाब", 75), ali + 12);
  const mit = Math.max(m.at("मिट्टी", 97), jav + 10);
  const point = k01(f, dost, 8) * (1 - k01(f, ali - 2, 6));
  const wide = k01(f, ali, 6);
  const laugh = k01(f, dost + 2, 8);
  const crouch = k01(f, jav, 10) * (1 - k01(f, mit - 8, 10));
  const hand: V3 = addV(B, off(0.5, 1.05 + 0.1 * k01(f, mit - 8, 10), 0.1));
  const run = 1 - k01(f, mit - 8, 22);
  const ap: [V3, V3] = point > 0.05
    ? [addV(A, [-0.16 - 0.1 * point, 1.45 + 0.45 * point, -0.4 - 0.25 * point]), restHands(A, YAW)[1]]
    : wide > 0.05
      ? [addV(A, off(0.25, 1.3 + 0.55 * wide, -0.75 * wide)), addV(A, off(0.25, 1.3 + 0.55 * wide, 0.75 * wide))]
      : restHands(A, YAW);
  const bp: [V3, V3] = crouch > 0.05
    ? [addV(B, off(0.5, 0.95 - 0.75 * crouch, -0.12)), addV(B, off(0.45, 0.95 - 0.7 * crouch, 0.14))]
    : f >= mit - 8 ? [hand, restHands(B, YAW)[1]] : restHands(B, YAW, 0.15 * laugh);
  const cam = camPath(f, [
    CK(0, [16.2, 1.5, 63.4], [7, 20, 20], 55),
    CK(jav - 4, addV(hand, [1.6, 0.5, 2.6]), addV(hand, [0, -0.25, 0]), 44, Math.max(14, mit - jav + 2)),
    CK(mit + 4, [3, 64, 24], [0, 57.6, 0], 40, Math.max(12, end - mit - 6)),
  ], 16, 0, end);
  return (
    <SiteWorld f={f} pose={cam} evening focus={f >= jav + 6 && f < mit + 6 ? [hand[0] * 0.2, hand[1] * 0.2, hand[2] * 0.2] : null}>
      <Plain today />
      <Vimana built={1} court />
      <Visitors t={f} />
      <Person feet={A} yaw={YAW} hands={ap} lean={0.05 - 0.08 * laugh * Math.abs(Math.sin(f * 0.33))} shirt="#e0533a" />
      <Person feet={B} yaw={YAW} hands={bp} lean={0.06 + 0.45 * crouch + 0.08 * laugh * Math.abs(Math.sin(f * 0.37 + 1))} crouch={0.9 * crouch} shirt="#2f6fb0" />
      {f >= mit - 10 && <EarthFall at={addV(hand, [0, -0.05, 0])} ground={0} t={f} k={run} n={60} spread={0.06} grain={0.01} seed="shf" />}
      <Puff at={[hand[0], 0, hand[2]]} f={f} hit={mit + 3} r={0.25} seed="shp" len={22} />
    </SiteWorld>
  );
};
export default Share;
