// "गोवा में आपकी पसंद, पुराने चर्च या बीच? कमेंट कीजिए।" Goa close: it lifts with its tag on "गोवा"; the camera drifts on
// "पसंद"; a white church rises on "चर्च"; a palm tree pops on the beach on "बीच?"; on "कमेंट" the camera returns to the
// opening framing and Portugal's flag fades back in over Goa, so the loop lands on frame 0.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, Church, F, GOA, MapView, OnMap, Palm, Pole, SAFF, TEAL, freeStates, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const g = m.at("goa", 2), ps = m.at("pasand", 14), ch = m.at("church", 26), kb = m.at("beach", 34), aj = m.at("comment", 44);
  const back = m.lerp([aj, m.end - 4], [0, 1]);
  const drift = 0.25 * m.lerp([ps, ps + 20], [0, 1]);
  const frame = lerpFrame(F.close, F.coast, Math.max(drift, back));
  const states: Record<string, StateFx> = { ...freeStates(1 - 0.3 * back), [GOA]: { fill: back > 0.5 ? TEAL : SAFF, lift: 0.7 + 0.3 * m.pulse(g + 4, 10) } };
  const away = m.lerp([aj + 6, aj + 20], [0, 1]);
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <StateTag state={GOA} at={AT.goa} k={m.pop(g, 10)} size={56} dy={60} bg={back > 0.5 ? TEAL : SAFF} />
          <OnMap at={AT.goa}>{(x, y) => (
            <g opacity={1 - away}>
              <Palm x={x - 150} y={y + 40} k={m.pop(kb, 11)} t={m.t} s={0.9} />
              <Alive x={x + 60} y={y + 20} hit={ch + 10}><Church x={x + 60} y={y + 20} k={m.pop(ch, 13)} s={0.8} /></Alive>
            </g>
          )}</OnMap>
          <OnMap at={AT.pole}>{(x, y) => (
            <g opacity={m.lerp([aj + 4, aj + 18], [0, 1])}>
              <Pole x={x} y={y} t={m.t} flags={[{ name: "Portugal", h: 1 }]} />
            </g>
          )}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Loop;
