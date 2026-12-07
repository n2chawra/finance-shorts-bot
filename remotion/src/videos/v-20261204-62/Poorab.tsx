// "पर सबसे बड़ा परिवार किसका है? पूरब में।" Punjab and Haryana stay amber as the camera lifts on "पर"; Maharashtra and Goa
// glow teal again on "सबसे"; the camera pulls back to all of India on "परिवार"; a question mark pops over the north-east
// on "किसका"; the camera glides east on "पूरब".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { INDIA_STATES, stateColours, type StateFx } from "../../flat/india";

import { AT, BOM_C, CH, F, GOA, HR, MH, MapView, NE, OnMap, PB, PH_C, Question, lerpFrame } from "./props";

const PALE = stateColours(["#e9dcc0", "#dfe6cf", "#e6d3d0", "#d7e0e8"], INDIA_STATES);

const Poorab: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pr = m.at("par", 2), sb = m.at("sabse", 8), pv = m.at("parivar", 20), ks = m.at("kiska", 30), po = m.at("poorab", 42);
  const frame = lerpFrame(lerpFrame(F.north, { center: [83.5, 24.5], scale: F.india.scale * 1.35 }, m.lerp([pr, pv + 10], [0, 1])), F.ne, m.lerp([po, po + 26], [0, 0.7]));
  const teal = m.lerp([sb, sb + 12], [0, 1]);
  const pale = m.lerp([pv, pv + 14], [0, 1]);
  const states: Record<string, StateFx> = {
    ...Object.fromEntries(INDIA_STATES.map((n) => [n, { fill: PALE[n] ?? "#e9dcc0", k: pale }])),
    [PB]: { fill: PH_C, lift: 0.3 }, [HR]: { fill: PH_C, lift: 0.3 }, [CH]: { fill: PH_C, lift: 0.3 },
    [MH]: { fill: BOM_C, k: teal, lift: 0.3 * teal }, [GOA]: { fill: BOM_C, k: teal, lift: 0.3 * teal },
    ...Object.fromEntries(NE.map((n) => [n, { fill: "#d9cdea", k: m.lerp([ks, ks + 10], [0, 1]) }])),
  };
  return (
    <Stage p={p} bg="#1b2e48" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.ne!}>{(x, y) => <Question x={x} y={y - 60} k={m.pop(ks, 10)} r={70} />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Poorab;
