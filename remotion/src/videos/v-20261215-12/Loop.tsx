// "All that red, from one small island." The camera dives back from the whole world to Britain, ending on the hook's
// first frame. "red": the red empire pulses once; "one": the camera starts the dive toward Britain; "small": the UK
// cut-out drops back home; "island": Britain traces round in its Union Jack. The red sea lanes wind back toward Britain on "one", ending as
// they start the hook (short red lanes leaving the island), so the last frame is the first.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Lift, MapRoute } from "../../flat/map";
import { BRITAIN, LANES, RED, EMap, Empire, SEA, UK, WORLD, camMix } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const re = m.at("red", 2), on = m.at("one", 20), sm = m.at("small", 30), is = m.at("island", 42);
  const cam = camMix(WORLD, BRITAIN, m.lerp([on - 2, m.end], [0, 1], (x) => x * x * (3 - 2 * x)));
  const home = 1 - m.lerp([sm, sm + 12], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <EMap cam={cam} colors={{ [UK]: { fill: "#2d4f9e", k: 1, flag: "United Kingdom", trace: m.lerp([is, is + 16], [0, 1]) } }}>
          {LANES.map((via, i) => <MapRoute key={i} via={via} k={Math.min(1, (1 - 0.78 * m.lerp([on, m.end], [0, 1])) * (1 - i * 0.06))} color={RED} width={18} dash />)}
          <Empire k={1 - 0.95 * m.lerp([is - 6, m.end], [0, 1])} except={[UK]} hit={re} />
          {home > 0 ? <Lift name={UK} to={[-30, 45]} k={home} fill="#2d4f9e" flag="United Kingdom" /> : null}
        </EMap>
      </View>
    </Stage>
  );
};
export default Loop;
