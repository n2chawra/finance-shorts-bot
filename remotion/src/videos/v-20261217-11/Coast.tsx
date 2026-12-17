// Promise: "Three sit on what Europeans called the Guinea Coast." A cut (with a flash) back to West Africa, close on
// the bend of the coast: the three Guineas lift off the map together in their flags on "three"; on "Europeans" an old
// sailing ship sails in from the north-west down the Atlantic, rocking, its wake behind it, as the camera eases back
// to show the whole coast; on "coast" a gold line runs down the shore from Guinea-Bissau round the bulge to Equatorial
// Guinea and GUINEA COAST is written along it. The whole coast stays in frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ImpactRing } from "../../flat/life";
import { COAST_WIDE, CoastLine, GB, GB_C, GN, GN_C, GQ, GQ_C, GUINEA_COAST, Galleon, Map, On, SEA, flagFill, mix, type Frame, type LL } from "./props";

const BEND: Frame = { center: [-5.5, 7.6], scale: 2300 };

const Coast: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const th = m.at("three", 10), eu = m.at("europeans", 31), co = m.at("coast", 62);
  const f = mix(BEND, COAST_WIDE, m.lerp([eu - 4, eu + 20], [0, 1]));
  const lift = 0.2 + 0.5 * m.pop(th) - 0.25 * m.lerp([th + 14, th + 30], [0, 1]) + 0.2 * m.pulse(co + 10, 10);
  const colors = {
    [GN]: flagFill(GN, { flag: "Guinea", lift, trace: m.lerp([th - 4, th + 14], [0, 1]) }),
    [GB]: flagFill(GB, { flag: "Guinea-Bissau", lift, trace: m.lerp([th - 2, th + 16], [0, 1]) }),
    [GQ]: flagFill(GQ, { flag: "Eq. Guinea", lift, trace: m.lerp([th, th + 18], [0, 1]) }),
  };
  // the ship comes down from the north-west on "Europeans" and eases to a stop off Guinea's shore
  const sail = m.lerp([eu - 6, co + 8], [0, 1]);
  const shipAt: LL = [-23 + 9 * sail, 9 - 7.5 * sail];
  const shipIn = m.lerp([eu - 6, eu + 2], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1 + m.wave(90, 0.006)}>
        <Map f={f} t={m.t} colors={colors} detail="50m">
          {[GB_C, GN_C, GQ_C].map((at, i) => <On key={i} at={at} draw={(x, y) => <ImpactRing x={x} y={y} r={120} p={m.lerp([th + i * 3, th + 18 + i * 3], [0, 1], (v) => v)} color="#ffffff" flat={0.5} width={7} />} />)}
          <CoastLine via={GUINEA_COAST} k={m.lerp([co - 4, co + 18], [0, 1])} width={18} />
          {shipIn > 0 ? (
            <On at={shipAt} draw={(x, y) => (
              <g opacity={shipIn}>
                <path d={`M ${x - 60} ${y - 40} q -60 -50 -150 -110`} fill="none" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" opacity={0.5 * (1 - sail * 0.6)} />
                <Galleon x={x} y={y} s={0.85} t={m.t} dir={1} />
              </g>
            )} />
          ) : null}
          <MapLabel at={[-1, 1.6]} text="GUINEA COAST" size={64} k={m.pop(co + 4)} hit={co + 12} />
        </Map>
      </View>
      <Flash k={1 - m.lerp([0, 6], [0, 1], (x) => x)} />
    </Stage>
  );
};
export default Coast;
