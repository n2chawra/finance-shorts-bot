// People: "मीटर बस {pop_pct} पर अटक गया!" India packed with its crowd beside Argentina, which holds only a handful of
// people (a few dots, as many as the share from params.fig says out of India's dots). On "मीटर" the people tube starts
// filling as Argentina's few people hop out of it into the tube one after another, slows to a crawl on its word, and on "अटक" it jams just above the bottom with a jolt as the camera comes in
// on it and the share lands on its board; a red "अटक!" stamp slams across it on "गया".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { CountryDots } from "../../flat/people";
import { INK } from "../../flat/kit";
import { Argentina, F, IndiaView, Meter, OnMap, Rim, SIDE, TUBE, share } from "./props";

type Params = { fig?: { pct?: string; land?: string } };
const INDIA_DOTS = 260;

/** A few people standing in Argentina (beside India): `n` dots spread down its long narrow shape. */
export const ArgPeople: React.FC<{ n: number; k: number; t: number }> = ({ n, k, t }) => (
  <OnMap at={SIDE}>{(x, y) => (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const f = (i + 0.5) / n, dy = -250 + 470 * f, half = 70 * (1 - Math.abs(f - 0.35) * 1.3);
        const dx = Math.sin(i * 2.4) * half * 0.8;
        const q = Math.max(0, Math.min(1, k * 1.4 - (i / n) * 0.4));
        const py = y + dy - (1 - q) * 120 + Math.sin(t / 9 + i) * 1.5;
        return q > 0 ? (
          <g key={i} opacity={Math.min(1, q * 2)}>
            <circle cx={x + dx + 1.5} cy={py + 2} r={10} fill={INK} opacity={0.35} />
            <circle cx={x + dx} cy={py} r={10} fill="#f2a33a" stroke={INK} strokeWidth={3} />
          </g>
        ) : null;
      })}
    </g>
  )}</OnMap>
);

const People: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = (p.beat.params as Params).fig?.pct ?? "";
  const me = m.at("p0", 9), bs = m.at("pb", 22), pp = m.at("pp", 67), at = m.at("p1", 80), ga = m.at("pg", 89);
  const land = share((p.beat.params as Params).fig?.land);
  const level = share(pct) * (0.8 * m.lerp([me, pp], [0, 1]) + 0.2 * m.lerp([pp, at], [0, 1]));
  const few = Math.max(3, Math.round(INDIA_DOTS * share(pct)));
  const push = m.lerp([at - 6, at + 12], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.01) + 0.22 * push + 0.03 * m.pulse(at + 2, 8)} cx={540 + 230 * push} cy={960 + 230 * push}>
        <IndiaView frame={F.side} t={m.t}>
          <Rim k={1} o={0.6} />
          <CountryDots name="India" n={INDIA_DOTS} k={0.6 + 0.4 * m.lerp([bs - 2, bs + 14], [0, 1])} from={[80, 40]} color="#f2a33a" r={7 + 1.2 * m.pulse(bs + 8, 10)} t={m.t} seed="land" />
          <Argentina lat={SIDE[1]} lon={SIDE[0]} lift={0.15} o={0.92} />
          <ArgPeople n={few} k={m.lerp([me - 2, me + 14], [0, 1])} t={m.t} />
          {/* Argentina's people hopping into the people tube */}
          <OnMap at={SIDE}>{(x, y) => (
            <g>
              {Array.from({ length: few }, (_, i) => {
                const q = m.lerp([me + 10 + i * ((pp - me - 10) / few), me + 26 + i * ((pp - me - 10) / few)], [0, 1]);
                if (q <= 0 || q >= 1) return null;
                const f = (i + 0.5) / few, sx0 = x + Math.sin(i * 2.4) * 50, sy0 = y - 250 + 470 * f;
                const tx = TUBE.people, ty = TUBE.y - 40;
                const px = sx0 + (tx - sx0) * q, py = sy0 + (ty - sy0) * q - Math.sin(q * Math.PI) * 260;
                return (
                  <g key={i}>
                    <circle cx={px} cy={py + 4} r={18} fill={INK} opacity={0.3} />
                    <circle cx={px} cy={py} r={18} fill="#f2a33a" stroke={INK} strokeWidth={4} />
                  </g>
                );
              })}
            </g>
          )}</OnMap>
        </IndiaView>
        <Meter id="land" x={TUBE.land} k={1} level={land} t={m.t} label="ज़मीन" hit={pp + 2} />
        <Meter id="people" x={TUBE.people} k={1} level={Math.max(0.035, level)} t={m.t} label="लोग" color="#f2a33a" text={pct} textK={m.pop(at, 10)} jolt={m.lerp([at, at + 4], [0, 1]) * (1 - m.lerp([at + 10, at + 24], [0, 1]))} hit={me + 2} />
        <Stamp x={800} y={1180} text="अटक!" size={64} k={m.pop(ga - 2, 10)} hit={ga + 4} />
      </View>
    </Stage>
  );
};
export default People;
