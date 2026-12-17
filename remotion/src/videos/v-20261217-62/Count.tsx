// "उत्तर प्रदेश से आते हैं पूरे {fact2} जवान, सबसे ज़्यादा।" On UP: it lifts with its border tracing gold on "उत्तर",
// jawans spring up out of UP rank by rank on "आते", the Army board drops on its post on "पूरे" with its counter
// rolling, more ranks rise on "mid", the whole formation marches in step on "mid2", the counter lands and every jawan
// salutes on "जवान," (a tricolour rises and waves beside them from "पूरे"), and a "सबसे आगे" stamp slams on UP on "सबसे".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive, ImpactRing, Stamp } from "../../flat/life";
import { Board, F, Flag, GOLD, Jawan, Map, OnMap, SAFF, Tag, UP, UP_AT, lerpFrame, rollIN } from "./props";

type Params = { fig?: { up?: string } };

const RANKS = 4, COLS = 6;

const Count: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig?.up ?? "";
  const u = m.at("up", 0), aa = m.at("aate", 20), po = m.at("poore", 36), ja = m.at("jawan", 70), mi = m.at("mid", 96), m2 = m.at("mid2", 135), sa = m.at("sabse", 84);
  const frame = lerpFrame(F.both, F.up, m.lerp([0, po], [0, 1], (x) => x * x * (3 - 2 * x)));
  const march = (0.5 + 0.5 * m.lerp([m2, m2 + 6], [0, 1])) * m.lerp([aa, aa + 6], [0, 1]) * (1 - m.lerp([ja - 4, ja + 2], [0, 1]));
  const sal = m.lerp([ja, ja + 8], [0, 1]) * (1 - m.lerp([m.end - 14, m.end - 4], [0, 1]));
  return (
    <>
    <Stage p={p} bg="#2a4a3a" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.03 * m.pulse(ja + 2, 10)}>
        <Map frame={frame} states={{ [UP]: { fill: SAFF, k: 1, lift: m.lerp([u, u + 10], [0, 1]), trace: m.lerp([u, u + 20], [0, 1]), traceColor: GOLD } }}>
          <OnMap at={UP_AT}>{(x, y) => (
            <g>
              {Array.from({ length: RANKS }, (_, r0) => {
                const r = RANKS - 1 - r0;   // back rank first
                const sc = 1 - r * 0.1, s = 50 * sc, gy = y + 110 - r * 105, gx = 140 * sc;
                const start = r < 2 ? aa + r * 8 : mi + (r - 2) * 8;
                const ring = <ImpactRing key={`ring${r}`} x={x} y={gy + 6} r={260 * sc} p={m.lerp([start + 2, start + 18], [0, 1])} color="#fff3c4" flat={0.25} />;
                return [ring, ...Array.from({ length: COLS }, (_, c) => {
                  const f = start + c * 1.5 + ((c * 7 + r * 3) % 4);
                  const k = m.pop(f, 9, 160);
                  return <Jawan key={`${r}-${c}`} x={x + (c - (COLS - 1) / 2) * gx + (r % 2) * 18} y={gy + (1 - k) * 40} s={s} k={k} t={m.t} seed={r * COLS + c} march={march} salute={m.lerp([ja + c * 0.6 + r, ja + c * 0.6 + r + 8], [0, 1]) * (sal > 0 ? 1 : 0)} face={m.t > ja ? "grin" : "neutral"} />;
                })];
              })}
              <Flag x={x - 400} y={y + 140} h={300} k={m.lerp([po, po + 16], [0, 1])} t={m.t} />
              <Alive x={x} y={y + 270} k={1} hit={m2} idle={0.6}><Tag x={x} y={y + 270} k={1} text="उत्तर प्रदेश" bg={SAFF} /></Alive>
              <Stamp x={x + 230} y={y + 150} k={m.pop(sa, 8)} text="सबसे आगे" color="#b3261e" size={60} />
            </g>
          )}</OnMap>
        </Map>
        <Alive x={540} y={470} hit={ja}><Board x={540} y={470} k={m.pop(po, 10)} value={rollIN(fig, m.lerp([po + 4, ja], [0, 1]))} caption="जवान" /></Alive>
      </View>
    </Stage>
    <SourceLine p={p} y={120} />
    </>
  );
};

export default Count;
