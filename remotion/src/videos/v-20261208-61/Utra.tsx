// "ये झंडा उतरा {fact1} के दिसंबर में।" Close on Goa's pole: the Portuguese flag shivers on "झंडा", slides down and
// fades on "उतरा"; on "दिसंबर" India's flag runs up, the year tag stamps and Goa repaints saffron.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, F, GOA, MapView, OnMap, Pole, SAFF, TEAL, YearTag, freeStates, lerpFrame } from "./props";

type Params = { fig?: { year?: string } };

const Utra: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const jh = m.at("jhanda", 2), ut = m.at("utra", 10), ds = m.at("disambar", 30);
  const frame = lerpFrame(F.flag, F.coast, m.lerp([ds, ds + 18], [0, 1]));
  const down = m.lerp([ut, ut + 20], [0, 1]);
  const paint = m.lerp([ds, ds + 16], [0, 1]);
  const states: Record<string, StateFx> = { ...freeStates(1), [GOA]: paint > 0 ? { fill: SAFF, paint, lift: 0.7 + 0.3 * m.pulse(ds + 8, 10) } : { fill: TEAL, lift: 0.7 } };
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012) + 0.04 * m.pulse(ds + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <StateTag state={GOA} at={AT.goa} k={m.pop(ds + 10, 10)} size={56} dy={60} bg={SAFF} />
          <OnMap at={AT.pole}>{(x, y) => (
            <Alive x={x} y={y} hit={jh}>
              <Pole x={x} y={y} t={m.t} s={1.12} wave={1 + 2 * m.pulse(jh + 4, 10)}
                flags={[{ name: "Portugal", h: 1 - down, o: 1 - m.lerp([ut + 16, ut + 24], [0, 1]) }, { name: "India", h: m.lerp([ds, ds + 22], [0, 1]), o: m.lerp([ds, ds + 4], [0, 1]) }]} />
            </Alive>
          )}</OnMap>
        </MapView>
      </View>
      <Alive x={540} y={1180} hit={ds + 4}><YearTag x={540} y={1180} k={m.pop(ds, 10)} value={fg?.year ?? ""} /></Alive>
      <SourceLine p={p} />
    </Stage>
  );
};

export default Utra;
