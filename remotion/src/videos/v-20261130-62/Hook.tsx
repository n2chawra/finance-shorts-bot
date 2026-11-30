// Hook: "कर्क रेखा भारत के कितने स्टेट से गुज़रती है?" Frame 0: all of India, the Tropic of Cancer already running in from
// the Arabian Sea with its label; it grows on "कर्क"; India's outline flashes on "भारत"; a counter badge with a question
// mark pops on "कितने"; on "गुज़रती" the line reaches Gujarat's coast as the camera eases west.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateUnion, INDIA_STATES } from "../../flat/india";
import { CountBoard, F, atlas, MapView, TropicLine, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const kk = m.at("kark", 2), bh = m.at("bharat", 12), kt = m.at("kitne", 22), gz = m.at("guzarti", 40);
  const head = 67.5 + 1.5 * m.lerp([kk, gz + 10], [0, 1]);
  const frame = lerpFrame(F.india, lerpFrame(F.india, F.west, 0.35), m.lerp([gz - 6, m.end], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.025 * m.pulse(bh + 2, 8)}>
        <MapView frame={frame} states={atlas(1 - m.lerp([gz, m.end], [0, 1]))} names>
          <StateUnion names={[...INDIA_STATES]} fill="#fff6d6" k={0.5 * m.pulse(bh + 8, 12)} trace={m.lerp([bh, bh + 24], [0, 1]) * (1 - m.lerp([bh + 30, bh + 40], [0, 1]))} />
          <TropicLine head={head} t={m.t} label={1} labelAt={64.5} />
        </MapView>
      </View>
      <CountBoard x={720} y={300} k={1} label="कितने स्टेट?" value="?" pulse={m.pulse(kt + 4, 10) + m.pulse(gz, 10)} />
    </Stage>
  );
};

export default Hook;
