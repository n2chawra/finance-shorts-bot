// Verdict (the payoff): "No. Every piece closes in four, never three. The rule from {fact1} bends, and holds." On "No"
// the fifth crayon drops off the row and falls away; on "Every" Brazil fills with its free colour; on "piece" French
// Guiana, Kaliningrad and Alaska flash with their countries; on "closes" the camera pulls back and the rest of the world
// fills in the code's four colours; on "three" the row shows three crayons alone and the count of colours the code needs
// (4, it found no 3-colouring: props THREE) stays at four; on "rule" a signboard drops with the proof year from
// params.fig; on "holds" a gold stamp lands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ImpactRing, Sign, Stamp } from "../../flat/life";
import { BR_CLOSE, BRAZIL_NB, CrayonRow, FULL, MID, Map, On, RED, SEA, THREE, WORLD, WORLD_WIDE, col, fills, mixF, solid, spread } from "./props";

type Params = { fig?: { year?: string } };

const Verdict: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const no = m.at("no", 2), ev = m.at("every", 10), pc = m.at("piece", 16), cl = m.at("closes", 24), th = m.at("three", 40), ru = m.at("rule", 52), ho = m.at("holds", 72), bd = m.at("bends", 64);
  // one long eased pull back from Brazil to the whole world (about 1.9 s), landing on "three" and holding
  const f = mixF(BR_CLOSE, WORLD_WIDE, m.lerp([ev - 4, th], [0, 1]));
  const rest = WORLD.filter((n) => n !== "Brazil" && FULL[n] !== undefined);
  const base = solid(["France", ...(m.t < cl ? ["Suriname", "Guyana", "Venezuela", "Colombia", "Peru", "Bolivia", "Paraguay", "Argentina", "Uruguay"] : [])]);
  const colors = {
    ...fills(m.t, spread(rest, cl, cl + 26), 8),
    ...base,
    Brazil: { fill: col("Brazil"), k: 1, paint: m.lerp([ev, ev + 12], [0, 1]), trace: 1, traceColor: "#ffffff", lift: 0.3 * m.pulse(ev + 8, 10) },
    "French Guiana": { fill: col("France"), k: 1, trace: 1, traceColor: "#ffd84a", lift: 0.4 * m.pulse(pc + 2, 12) + 0.35 * m.pulse(bd + 2, 10) },
    Kaliningrad: { fill: col("Russia"), k: 1, paint: m.lerp([th - 18, th - 10], [0, 1]), trace: m.lerp([th - 14, th - 4], [0, 1]), traceColor: "#ffd84a", lift: 0.35 * m.pulse(th - 10, 12) },
    Alaska: { fill: col("United States of America"), k: 1, trace: m.lerp([pc, pc + 10], [0, 1]), traceColor: "#ffd84a", lift: 0.3 * m.pulse(pc + 4, 12) + 0.35 * m.pulse(bd + 4, 10) },
  };
  // the turn's crossed-out crayons stay crossed until "Every", when Brazil takes the one left and the crosses clear
  const crossAt: Record<number, number> = {};
  for (const n of BRAZIL_NB) { const c = FULL[n]; if (c !== undefined) crossAt[c] = 1 - m.lerp([ev + 8, ev + 16], [0, 1]); }
  const free = FULL["Brazil"] ?? -1;
  const threeOnly = m.t >= th && m.t < th + 14 && THREE === null;
  return (
    <Stage p={p} bg={SEA} vignette={0.28}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <Map f={f} colors={colors}>
          {/* "four": every split country's far piece rings as it closes in its own colour */}
          {[MID["French Guiana"]!, MID.Kaliningrad!, MID.Alaska!].map((at, i) => (
            <On key={i} at={at} draw={(x, y) => (m.t >= th - 18 + 4 * i ? <ImpactRing x={x} y={y} r={60} p={m.lerp([th - 18 + 4 * i, th + 4 * i], [0, 1])} color={RED} width={10} /> : null)} />
          ))}
          <MapLabel at={[-52, -10]} text="BRAZIL" size={64} k={1 - m.lerp([cl, cl + 10], [0, 1])} hit={ev} />
        </Map>
      </View>
      <CrayonRow t={m.t} n={threeOnly ? 3 : 4} y={470} fifth={1} fifthDrop={m.lerp([no, no + 16], [0, 1])} hit={ho} active={threeOnly ? -1 : m.t >= ev && m.t < ev + 16 ? free : m.t >= th + 14 && m.t < th + 24 ? 3 : -1} crossAt={crossAt} />
      <Sign x={540} y={1150} text={year} w={360} h={130} size={84} pole={200} k={m.lerp([ru - 4, ru + 6], [0, 1])} hit={bd} tilt={-8 * m.pulse(bd, 14)} seed="year" />
      <Stamp x={760} y={980} text="HOLDS" size={72} rot={-10} k={m.lerp([ho - 2, ho + 4], [0, 1])} hit={ho} />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Verdict;
