// "फिर भारतीय सेना गोवा में उतरी, ज़मीन, समुद्र और आसमान से।" Goa close: a column of soldiers appears on "सेना",
// Goa traces on "गोवा", they march in on "उतरी"; saffron arrows push in over the land on "ज़मीन", ships sail in from
// the sea on "समुद्र" and planes cross over Goa on "आसमान".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { FlowArrow } from "../../flat/life";
import { type StateFx } from "../../flat/india";
import { AT, F, GOA, MapView, OnMap, Plane, Pole, Ship, Soldier, TEAL, freeStates, lerpFrame } from "./props";

const Sena: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sn = m.at("sena", 4), g = m.at("goa", 12), ut = m.at("utri", 20), zm = m.at("zameen", 30), sm = m.at("samudra", 40), as = m.at("aasmaan", 52);
  const frame = lerpFrame(lerpFrame(F.close, F.coast, m.lerp([ut - 2, ut + 14], [0, 1])), F.region, m.lerp([as - 2, as + 14], [0, 0.6]));
  const states: Record<string, StateFx> = { ...freeStates(1), [GOA]: { fill: TEAL, lift: 0.6, trace: m.lerp([g, g + 20], [0, 1]) } };
  const march = m.lerp([ut, ut + 40], [0, 1]);
  const sailK = m.lerp([sm, sm + 40], [0, 1]);
  const fly = m.lerp([as, m.end], [0, 1]);
  return (
    <Stage p={p} bg="#10304a" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012)}>
        <MapView frame={frame} states={states} dim={0.45}>
          <OnMap at={AT.goa}>{(x, y) => (
            <>
              <Pole x={x - 10} y={y - 20} t={m.t} s={0.55} flags={[{ name: "Portugal", h: 1 }]} />
              {m.t >= sn ? Array.from({ length: 5 }, (_, i) => (
                <Soldier key={i} x={x + 120 + i * 46 - march * 60} y={y - 330 + i * 18 + march * 230} s={0.9 * Math.min(1, m.pop(sn + i * 2, 12))} step={m.t / 3 + i} />
              )) : null}
              <FlowArrow from={[x + 40, y - 420]} to={[x + 10, y - 150]} k={m.pop(zm, 12)} width={46} color="#ff9933" hit={zm + 4} />
              <FlowArrow from={[x + 380, y - 60]} to={[x + 120, y - 20]} k={m.pop(zm + 4, 12)} width={46} color="#ff9933" />
              <FlowArrow from={[x + 120, y + 380]} to={[x + 40, y + 130]} k={m.pop(zm + 8, 12)} width={46} color="#ff9933" />
              {sailK > 0 ? (<>
                <Ship x={x - 560 + 300 * sailK} y={y - 80} s={0.85} t={m.t} />
                <Ship x={x - 620 + 300 * sailK} y={y + 150} s={0.75} t={m.t + 20} />
              </>) : null}
              {fly > 0 ? [0, 1, 2].map((i) => (
                <Plane key={i} x={x - 520 + fly * 1100 + i * 40} y={y - 380 + i * 110 - fly * 120} s={0.8} rot={-8} />
              )) : null}
            </>
          )}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Sena;
