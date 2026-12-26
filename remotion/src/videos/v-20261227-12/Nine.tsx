// The table never had seven chairs: on "table" a long meeting table lands on the Gulf off Abu Dhabi's coast, the
// ruler at its head; on "seven" seven chairs drop in round it, one after another, each in its emirate's colour; on
// "chairs" two more chairs slide in at the far (western) end, their name cards face down; on "nine" the camera pulls
// wide over the coast so the nine chairs sit with the two dark ? pieces behind them; on "other" the two face-down cards
// wobble, a ? popping over each.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { COL, Chair, Dashed, Hidden, QMark, TONE, Table, type Emirate, type LL } from "./props";
import { Emirates, GulfScene, On, ease, geoOf, type EmSpec } from "./Gulf";
import { BAHRAIN, QATAR } from "./Hook";

const TABLE: LL = [53.55, 25.45];
const SEVEN: Emirate[] = ["abudhabi", "dubai", "sharjah", "ajman", "uaq", "rak", "fujairah"];
// where each chair sits round the table (px from its middle): four along the far side, three along the near side
const SEATS: [number, number][] = [[210, -95], [70, -95], [-70, -95], [-210, -95], [140, 115], [0, 115], [-140, 115]];

const Nine: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const geo = geoOf(p);
  const tb = m.at("table", 4), sv = m.at("seven", 18), ch = m.at("chairs", 36), nn = m.at("nine", 56), ot = m.at("other", 90);
  const spec: Partial<Record<Emirate, EmSpec>> = {};
  for (const e of SEVEN) spec[e] = { fill: e === "abudhabi" ? COL.gold : TONE[e], k: 1, opacity: 0.8 };
  const slide = ease(m.lerp([ch, ch + 16], [0, 1]));
  const wob = m.t >= ot ? Math.exp(-(m.t - ot) / 30) + 0.3 : 0;
  return (
    <GulfScene p={p} colors={{ "United Arab Emirates": { fill: "#e8d4a2", k: 1 } }}>
      <Emirates geo={geo} spec={spec} />
      <Dashed name="United Arab Emirates" t={m.t} />
      {[QATAR, BAHRAIN].map((ll, i) => (
        <g key={i} transform={`translate(-60 ${10 * (i ? -1 : 1)})`}>
          <Hidden name={i ? "Bahrain" : "Qatar"} k={1} t={m.t} glow={m.pulse(nn + 14, 12)} />
          <On ll={ll} draw={(x, y) => <QMark x={x} y={y - 40} size={i ? 120 : 140} t={m.t + i * 20} o={1 - m.lerp([ch - 6, ch + 6], [0, 1])} />} />
        </g>
      ))}
      <On ll={TABLE} draw={(x, y) => (
        // the table grows toward the viewer on "seven" (eased), so nine chairs read on a phone
        <g transform={`translate(${x} ${y}) scale(${1 + 0.08 * ease(m.lerp([sv - 4, sv + 22], [0, 1]))}) translate(${-x} ${-y})`}>
          <Alive x={x} y={y} k={m.pop(tb)} hit={tb + 10} seed="table" idle={0.2}>
            <Table x={x} y={y} w={600} k={1} />
          </Alive>
          {SEVEN.map((e, i) => {
            const [dx, dy] = SEATS[i]!;
            return (
              <Alive key={e} x={x + dx} y={y + dy + 34} k={m.pop(sv + i * 3)} hit={nn + i * 2} seed={`ch${i}`} idle={0.5} ring="#fff6c8" ringR={36}>
                <Chair x={x + dx} y={y + dy} color={e === "abudhabi" ? COL.gold : TONE[e]} k={1} card="" flip={1} t={m.t} />
              </Alive>
            );
          })}
          {[0, 1].map((i) => (
            <Alive key={`x${i}`} x={x - 360 - (1 - slide) * 260} y={y - 45 + i * 140 + 34} k={m.t >= ch ? 1 : 0} hit={nn + 16 + i * 3} seed={`hx${i}`} idle={0.8} ring="#fff6c8" ringR={44}>
              <Chair x={x - 360 - (1 - slide) * 260} y={y - 45 + i * 140} color="#5a6470" k={1} card="" flip={0} t={m.t + i * 7} wob={wob} />
            </Alive>
          ))}
          {[0, 1].map((i) => (m.t >= ot ? <QMark key={`q${i}`} x={x - 360} y={y - 245 + i * 140 - 30 * i} size={90} t={m.t + i * 11} swing={12} o={m.lerp([ot, ot + 6], [0, 1])} /> : null))}
          <Alive x={x + 318} y={y + 60} k={m.pop(tb + 4)} hit={sv} seed="head" shadow={70}>
            <Char x={x + 318} y={y + 60 + m.wave(64, 2)} s={115} outfit="kurta" top="#f6f3ea" accent="#c9a46a" hat="#ffffff" hair="bald"
              face={m.t >= ch ? "worried" : "happy"} look={[-1, 0]} armR={[60, 40]} armL={[20, 20]} />
          </Alive>
        </g>
      )} />
    </GulfScene>
  );
};
export default Nine;
