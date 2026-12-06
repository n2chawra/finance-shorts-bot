// "और बाकी पहाड़ों का क्या? उसी वक़्त मिज़ोरम और अरुणाचल नक्शे पर आए, पर यूनियन टेरिटरी बनकर।" The camera pans over
// the far north-east on "बाकी" with a question mark that pops away on "वक़्त"; Mizoram traces and paints on its name,
// Arunachal across the top on its; both lift on "नक्शे"; UT boards drop on both on "यूनियन".
import React from "react";
import { Alive } from "../../flat/life";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AR, AR_C, AS, AT, F, ML, ML_C, MN, MN_C, MZ, MZ_C, TR, TR_C, MapView, OnMap, Question, UtBoard, lerpFrame } from "./props";

const Naam: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bk = m.at("baaki", 2), wq = m.at("waqt", 14), mz = m.at("mizoram", 22), ar = m.at("arunachal", 32), nq = m.at("naqshe", 42), un = m.at("union", 54);
  const frame = lerpFrame(lerpFrame(F.cut, F.ne, m.lerp([bk, bk + 20], [0, 1])), F.late, m.lerp([mz - 2, mz + 18], [0, 0.5]));
  const lift = 0.2 + 0.6 * m.lerp([nq, nq + 10], [0, 1]);
  const states: Record<string, StateFx> = {
    [MN]: { fill: MN_C, k: 0.5 }, [ML]: { fill: ML_C, k: 0.5 }, [TR]: { fill: TR_C, k: 0.5 }, [AS]: { fill: "#e0b03a", k: 0.45 },
    [MZ]: { fill: MZ_C, trace: m.lerp([mz, mz + 20], [0, 1]), paint: m.lerp([mz, mz + 14], [0, 1]), lift },
    [AR]: { fill: AR_C, trace: m.lerp([ar, ar + 22], [0, 1]), paint: m.lerp([ar, ar + 16], [0, 1]), lift },
  };
  return (
    <Stage p={p} bg="#1d2f3d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={[93.6, 26.6]}>{(x, y) => <Question x={x} y={y} k={m.pop(bk, 10) * (1 - m.lerp([wq, wq + 8], [0, 1]))} r={60} />}</OnMap>
          <StateTag state={MZ} at={AT[MZ]} k={m.pop(mz + 4, 10)} size={54} dy={-40} bg={MZ_C} />
          <StateTag state={AR} at={[93.2, 27.9]} k={m.pop(ar + 4, 10)} size={54} dy={60} bg={AR_C} />
          <OnMap at={[93.0, 23.6]}>{(x, y) => <UtBoard x={x + 200} y={y} k={m.pop(un, 12)} t={m.t} text="UT" swing={1} />}</OnMap>
          <OnMap at={[95.8, 28.3]}>{(x, y) => <Alive x={x} y={y} hit={un + 10}><UtBoard x={x} y={y} k={m.pop(un + 4, 12)} t={m.t + 7} text="UT" swing={1} /></Alive>}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Naam;
