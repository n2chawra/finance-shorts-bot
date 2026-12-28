// Brazil (the turn): "Just one. Across the ocean, Brazil must dodge France's blue. A fifth crayon?" On "Just" the free
// crayon colours Lithuania and a tick lands; on "ocean" a whip across the Atlantic; on "Brazil" Brazil traces round,
// blank; on "dodge" French Guiana's blue pulses on Brazil's border; on "blue" Brazil's other neighbours fill in the code's
// colours; on "fifth" a grey fifth crayon rises at the end of the row, trembling, a "?" over it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BALTIC, BRAZIL, BR_CLOSE, BRAZIL_NB, COLS, CrayonRow, FULL, MID, Map, On, QMark, RED, SEA, col, fills, mixF, solid, spread } from "./props";
import { ImpactRing } from "../../flat/life";

const Brazil: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ju = m.at("just", 2), oc = m.at("ocean", 20), br = m.at("brazil", 30), dg = m.at("dodge", 40), bl = m.at("blue", 52), fi = m.at("fifth", 66);
  const lithFree = FULL["Lithuania"] ?? 3;
  if (m.t < oc) {
    return (
      <Stage p={p} bg={SEA} vignette={0.32}>
        <View zoom={1.05 + m.wave(70, 0.01)}>
          <Map f={BALTIC} colors={solid(["Latvia", "Belarus", "Poland", "Russia"], {
            Lithuania: { fill: col("Lithuania"), k: 1, paint: m.lerp([ju, ju + 12], [0, 1]), trace: 1, traceColor: "#ffffff", lift: 0.35 * m.pulse(ju + 10, 10) },
          })} political={0.2}>
            <MapLabel at={[23.9, 55.35]} text="LITHUANIA" size={58} hit={ju + 8} />
          </Map>
        </View>
        <CrayonRow t={m.t} n={4} y={470} crossed={1} cross={3} active={m.t < ju + 12 ? lithFree : -1} />
        <Flash k={m.pulse(oc - 2, 3) * 0.7} />
      </Stage>
    );
  }
  const others = BRAZIL_NB.filter((n) => n !== "France");
  const f = mixF(BRAZIL, BR_CLOSE, m.lerp([oc, dg + 16], [0, 1]));
  const whip = m.lerp([oc, oc + 8], [1, 0]);
  const at = spread(others, bl - 4, bl + 12);
  // each crayon Brazil's neighbours hold is crossed out as the first neighbour holding it paints: France's blue first,
  // on "France's", then the others; the one left uncrossed is what Brazil can still take
  const crossAt: Record<number, number> = {};
  const fb = FULL["France"] ?? 0;
  crossAt[fb] = m.lerp([bl - 10, bl - 2], [0, 1]);
  for (const n of others) {
    const c = FULL[n];
    if (c === undefined || c === fb) continue;
    const k = m.lerp([at[n]! + 6, at[n]! + 14], [0, 1]);
    crossAt[c] = Math.max(crossAt[c] ?? 0, k);
  }
  const colors = fills(m.t, at, 8, {
    France: { trace: 1, traceColor: "#ffffff" },
    "French Guiana": { fill: col("France"), k: 1, trace: 1, traceColor: "#ffffff", lift: 0.5 * m.pulse(dg + 4, 14) + 0.4 * m.pulse(bl - 8, 12) },
    Brazil: { fill: "#fbf3df", k: 1, trace: m.lerp([br, br + 14], [0, 1]), traceColor: RED, lift: 0.25 * m.pulse(fi + 4, 14) },
  });
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01)} cx={540 + whip * 500}>
        <Map f={f} colors={colors}>
          <MapLabel at={[-50.5, -8.5]} text="BRAZIL" size={76} hit={br} />
          <MapLabel at={[-50.2, 7.3]} text="FRENCH GUIANA" size={50} hit={dg} enter={dg - 4} />
          <On at={MID["French Guiana"]!} draw={(x, y) => (
            <g>
              {m.t >= dg + 2 ? <ImpactRing x={x} y={y} r={90} p={m.lerp([dg + 2, dg + 20], [0, 1])} color={COLS[fb]!} width={10} /> : null}
              {m.t >= bl - 8 ? <ImpactRing x={x} y={y} r={120} p={m.lerp([bl - 8, bl + 10], [0, 1])} color="#ffffff" /> : null}
            </g>
          )} />
          <On at={[-51.5, -10.5]} draw={(x, y) => <QMark x={x} y={y + 230} k={m.lerp([fi, fi + 8], [0, 1])} t={m.t} size={230} />} />
        </Map>
      </View>
      <CrayonRow t={m.t} n={4} y={470} crossAt={crossAt} fifth={m.lerp([fi - 2, fi + 10], [0, 1])} />
    </Stage>
  );
};
export default Brazil;
