// "आपके स्टेट का हाई कोर्ट कौन-सा है? कमेंट कीजिए। और हाँ," The camera pulls back to all of India with the shared courts
// painted on "आपके"; every other state fills a pale colour on "स्टेट"; the shared groups pulse on "कौन-सा"; a comment
// bubble pops over the sea on "कमेंट"; on "हाँ" the colours fade and the camera glides back to Goa for the loop.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { INDIA_STATES, stateColours, type StateFx } from "../../flat/india";
import { StateTag } from "../../flat/india";
import { AT, BOM_C, Court, CH, CommentBubble, F, GAU_C, GOA, GOA_C, HR, MH, MapView, NE, OnMap, PB, PH_C, lerpFrame } from "./props";

const PALE = stateColours(["#e9dcc0", "#dfe6cf", "#e6d3d0", "#d7e0e8"], INDIA_STATES);

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aapke", 2), st = m.at("state", 10), ks = m.at("kaunsa", 22), cm = m.at("comment", 34), hn = m.at("haan", 52);
  const back = m.lerp([hn - 2, m.end], [0, 1]);
  const frame = lerpFrame(lerpFrame(F.ne, F.india, m.lerp([ap, ap + 22], [0, 1])), F.goa, back);
  const fade = 1 - back, pale = m.lerp([st, st + 14], [0, 1]) * fade, pu = 0.3 + 0.4 * m.pulse(ks + 2, 14);
  const group: Record<string, string> = { [MH]: BOM_C, [GOA]: BOM_C, [PB]: PH_C, [HR]: PH_C, [CH]: PH_C, ...Object.fromEntries(NE.map((n) => [n, GAU_C])) };
  const states: Record<string, StateFx> = Object.fromEntries(INDIA_STATES.map((n) => {
    if (n === GOA) return [n, { fill: back > 0.5 ? GOA_C : BOM_C, lift: pu }];
    if (group[n]) return [n, { fill: group[n]!, k: fade, lift: pu * fade }];
    return [n, { fill: PALE[n] ?? "#e9dcc0", k: pale }];
  }).filter(([n, fx]) => n === GOA || !!group[n as string] || (fx as StateFx).k! > 0.01));
  return (
    <Stage p={p} bg="#17324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.goa!}>{(gx, gy) => <Court x={Math.min(gx + 330, 690)} y={gy + 140} k={0.35 * m.lerp([hn, m.end], [0, 1])} s={0.95} sign="हाई कोर्ट" />}</OnMap>
          <StateTag state={GOA} at={AT.goa} k={m.lerp([hn + 6, m.end], [0, 1])} size={60} dy={-120} bg={GOA_C} />
          <OnMap at={AT.sea!}>{(x, y) => <CommentBubble x={x + 200} y={y + 120} k={m.pop(cm, 10) * fade} text="आपका स्टेट?" />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Loop;
