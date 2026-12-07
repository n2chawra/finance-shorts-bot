// Hook: "गोवा का अपना हाई कोर्ट क्यों नहीं है?" Frame 0: little Goa lit gold on the Konkan coast, its tag on, a court
// building already standing faint beside it. Goa traces and lifts on "गोवा"; the court rises on "अपना" and lights on
// "हाई"; a red cross stamps over it on "कोर्ट"; a question mark pops as the camera pushes in on "क्यों".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, Court, Cross, F, GOA, GOA_C, MapView, OnMap, Question, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const go = m.at("goa", 2), ap = m.at("apna", 10), hi = m.at("high", 16), co = m.at("court", 22), ky = m.at("kyun", 30);
  const frame = lerpFrame(F.goa, { center: F.goa.center, scale: F.goa.scale * 1.08 }, m.lerp([0, ky + 20], [0, 1]));
  const states: Record<string, StateFx> = { [GOA]: { fill: GOA_C, trace: m.lerp([go, go + 22], [0, 1]), lift: 0.3 + 0.5 * m.pulse(go + 6, 14) } };
  return (
    <Stage p={p} bg="#17324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ky + 2, 8)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.goa!}>{(gx, gy) => <>
            <Court x={Math.min(gx + 330, 690)} y={gy + 140} k={0.35 + 0.65 * m.lerp([ap, ap + 12], [0, 1])} s={0.95} lit={m.lerp([hi, hi + 8], [0, 1])} sign="हाई कोर्ट" />
            <Cross x={Math.min(gx + 330, 690)} y={gy - 0} k={m.pop(co, 10)} r={130} />
          </>}</OnMap>
          <StateTag state={GOA} at={AT.goa} k={1 + 0.15 * m.pulse(go + 2, 10)} size={60} dy={-120} bg={GOA_C} />
          <OnMap at={[72.9, 15.0]}>{(x, y) => <Question x={x} y={y} k={m.pop(ky, 10)} r={70} />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Hook;
