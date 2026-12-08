// "क्योंकि पुर्तगाल ने गोवा को अपना ही प्रांत बता दिया, और जाने से मना कर दिया।" Wide over the Arabian Sea: Portugal's
// flag drops back on Goa and a dashed line runs west toward Portugal on "पुर्तगाल"; Goa lifts teal on "गोवा"; a
// प्रांत stamp slams on Goa on "प्रांत"; a red मना sign drops and swings on "मना".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Sign, Stamp } from "../../flat/life";
import { MapLabel, MapRoute } from "../../flat/map";
import { type StateFx } from "../../flat/india";
import { AT, F, GOA, MapView, OnMap, Pole, RED, TEAL, freeStates, lerpFrame } from "./props";

const Prant: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pt = m.at("purtgal", 2), g = m.at("goa", 14), pr = m.at("prant", 30), mn = m.at("mana", 50);
  const frame = lerpFrame(lerpFrame(F.sea, F.region, m.lerp([pr - 2, pr + 16], [0, 1])), F.coast, m.lerp([mn - 2, mn + 16], [0, 0.6]));
  const states: Record<string, StateFx> = { ...freeStates(1), [GOA]: { fill: TEAL, paint: m.lerp([0, 10], [0.4, 1]), lift: 0.5 + 0.4 * m.pulse(g + 4, 10), trace: m.lerp([g, g + 20], [0, 1]) } };
  return (
    <Stage p={p} bg="#11304a" vignette={0.32}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.45}>
          <MapRoute via={[AT.goa, [70.5, 15.8], [66.5, 16.8], AT.portugal]} k={m.lerp([pt, pt + 30], [0, 1])} color="#ffd84a" width={12} />
          <MapLabel at={[67.6, 18.2]} text="पुर्तगाल की ओर →" size={50} k={m.pop(pt + 18, 12)} />
          <OnMap at={AT.pole}>{(x, y) => (
            <>
              <Pole x={x} y={y} t={m.t} s={0.8} k={m.pop(pt - 6, 12)} flags={[{ name: "Portugal", h: 1 }]} />
              <Stamp x={Math.max(x - 20, 260)} y={y + 140} text="प्रांत" size={62} k={m.pop(pr, 10)} hit={pr + 6} rot={-6} />
              <Sign x={Math.min(x + 260, 860)} y={y + 120} text="मना" color={RED} fg="#ffffff" h={110} pole={200} k={m.pop(mn, 11)} hit={mn + 8} />
            </>
          )}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Prant;
