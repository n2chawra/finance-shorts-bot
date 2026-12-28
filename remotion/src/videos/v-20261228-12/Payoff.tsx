// Payoff: "past all three combined, on less land than any of them. China's tower does it too." The towers as Stack left
// them: on "past" the three block towers slide together and stack into one ("three"), while India's tower climbs on past
// the whole stack, its flag on top ("combined"); on "less" a flash cuts to the map, India traced in orange beside the far
// bigger gold block, and on "land" the camera pushes in on India, small against the gold; on "China's" a flash cuts back to
// the towers, China's tower climbs beside India's and on "too" passes the stack as well. Heights from the population table
// (params.data), on the scale Stack shares.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AR, BLOCK_COL, INDIA, INDIA_F, Map, PT, SEA, SP, TOWER_BASE, Tower, WORLD, block, membersOf, mixF, sumOf, towerH, type Data } from "./props";
import { TX } from "./Stack";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = (p.beat.params as { data?: Data }).data;
  const pa = m.at("past", 2), th = m.at("three", 19), co = m.at("combined", 26), le = m.at("less", 52), la = m.at("land", 59), ch = m.at("chinas", 99), too = m.at("too", 129);
  const S = sumOf(d?.pop, membersOf(d, "spanish", SP)), A = sumOf(d?.pop, membersOf(d, "arabic", AR)), P = sumOf(d?.pop, membersOf(d, "portuguese", PT)), I = sumOf(d?.pop, ["India"]), C = sumOf(d?.pop, ["China"]);
  const top = Math.max(I, C, S + A + P, 1);
  const H = (v: number) => towerH(v, top);
  const onMap = m.t >= le && m.t < ch;
  if (onMap) {
    const f = mixF({ center: [48, 20], scale: 470 }, INDIA_F, m.lerp([la - 2, la + 18], [0, 1]));
    return (
      <Stage p={p} bg={SEA} vignette={0.3}>
        <View zoom={1.03 + m.wave(80, 0.01)}>
          <Map f={f} colors={{ ...block(AR, BLOCK_COL.arabic!, m.t, {}, true, { lift: 0.3 * m.pulse(le + 6, 10) }), India: { fill: INDIA, k: 1, trace: m.lerp([le, le + 14], [0, 1]), traceColor: "#ffffff", flag: "India", lift: 0.35 * m.pulse(la + 6, 12) } }}>
            <MapLabel at={[80, 28.5]} text="INDIA" size={66} hit={la} />
            <MapLabel at={[25, 25]} text="ARABIC" size={60} hit={le} k={1 - m.lerp([la + 4, la + 14], [0, 1])} />
          </Map>
        </View>
        <Flash k={m.pulse(le, 4) * 0.7} />
      </Stage>
    );
  }
  const merge = m.lerp([pa, th + 8], [0, 1]);
  const xS = TX.sp + (300 - TX.sp) * merge, xA = TX.ar + (300 - TX.ar) * merge, xP = TX.pt + (300 - TX.pt) * merge;
  const xI = TX.india + (640 - TX.india) * merge;
  const iH = m.lerp([pa, co + 12], [H(Math.max(S, A)) * 1.08, H(I)]);
  return (
    <Stage p={p} bg={SEA} vignette={0.32}>
      <View zoom={1.04 - 0.04 * m.lerp([pa, co + 14], [0, 1]) + m.wave(80, 0.008)} cy={1100 - 140 * m.lerp([pa, co + 14], [0, 1])}>
        <Map f={WORLD} colors={{ ...block(SP, BLOCK_COL.spanish!, m.t), ...block(AR, BLOCK_COL.arabic!, m.t), ...block(PT, BLOCK_COL.portuguese!, m.t), India: { fill: INDIA, k: 1 }, China: { fill: "#e57373", k: 1 } }} political={0.06} />
        <rect x={0} y={0} width={1080} height={1920} fill="#0d1b2a" opacity={0.5} />
        {merge < 1 ? (
          <>
            <Tower x={xS} base={TOWER_BASE} h={H(S)} k={1} color={BLOCK_COL.spanish!} label={merge < 0.3 ? "SPANISH" : ""} t={m.t} />
            <Tower x={xA} base={TOWER_BASE - merge * H(S)} h={H(A)} k={1} color={BLOCK_COL.arabic!} label={merge < 0.3 ? "ARABIC" : ""} t={m.t} ly={118} />
            <Tower x={xP} base={TOWER_BASE - merge * (H(S) + H(A))} h={H(P)} k={1} color={BLOCK_COL.portuguese!} label={merge < 0.3 ? "PORTUGUESE" : ""} t={m.t} />
          </>
        ) : (
          <Tower x={300} base={TOWER_BASE} h={H(S + A + P)} k={1} color={BLOCK_COL.spanish!} label="ALL THREE" t={m.t}
            segs={[{ h: H(S), color: BLOCK_COL.spanish!, label: "SPANISH" }, { h: H(A), color: BLOCK_COL.arabic!, label: "ARABIC" }, { h: H(P), color: BLOCK_COL.portuguese! }]} />
        )}
        {merge >= 1 ? <line x1={180} x2={1000} y1={TOWER_BASE - H(S + A + P)} y2={TOWER_BASE - H(S + A + P)} stroke="#ffffff" strokeWidth={5} strokeDasharray="18 14" opacity={0.75} /> : null}
        <Tower x={xI} base={TOWER_BASE} h={iH} k={1} color={INDIA} label="INDIA" t={m.t} flag flagName="India" />
        {m.t >= ch ? <Tower x={880} base={TOWER_BASE} h={Math.max(1, m.lerp([ch, too + 8], [0, H(C)]))} k={1} color="#e57373" label="CHINA" t={m.t} flag flagName="China" /> : null}
      </View>
      <Flash k={m.pulse(ch, 4) * 0.6} />
    </Stage>
  );
};
export default Payoff;
