// Hook: "France touches Brazil, and that could break a famous maths rule." Frame 0: close on French Guiana, lit in
// France's blue with France's flag and labelled FRANCE, touching blank Brazil under a big red "?"; on "break" the crack
// runs and the camera pulls out over the Atlantic as an arc draws back to France in Europe. On "France" France traces round with its flag; on "Brazil" the camera rides the arc to French Guiana and Brazil
// traces; on "break" a red crack runs along their border; on "famous" the four crayons drop in; on "rule" the "?" punches.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ImpactRing } from "../../flat/life";
import { GOLD, HOOK_END, Arc, CrayonRow, GUIANA_MED, MID, Map, On, QMark, RED, SEA, mixF, solid, type LL } from "./props";
/** The French Guiana–Brazil border (the Oyapock, then the Tumuc-Humac line), for the crack. */
const CRACK: LL[] = [[-51.6, 4.25], [-51.9, 3.7], [-52.4, 3.0], [-52.6, 2.4], [-53.3, 2.25], [-54.0, 2.3], [-54.2, 2.6]];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fr = m.at("france", 4), br = m.at("brazil", 22), bk = m.at("break", 36), ma = m.at("famous", 44), ru = m.at("rules", 66);
  // one long eased flight out (about 1.5 s), from "break" to "rule", landing with both pieces of France in frame
  // one long eased flight out, from "break" to "rule"
  const fk = m.lerp([bk - 4, ru + 4], [0, 1]);
  const f = mixF(GUIANA_MED, HOOK_END, fk);
  const land = m.lerp([ma + 6, ma + 22], [0, 1]);
  const crack = m.lerp([bk, bk + 14], [0, 1]);
  // "touches": the shared border lights gold, running along it from the coast, between "France" and "Brazil"
  const tc = fr + 12, touch = m.lerp([tc, tc + 14], [0, 1]), glow = 0.6 + 0.4 * Math.sin(m.t / 4);
  const colors = solid(["France"], {
    France: { trace: m.lerp([fr, fr + 18], [0.3, 1]), traceColor: "#ffffff", flag: "France", lift: 0.25 * m.pulse(fr + 6, 10) },
    "French Guiana": { fill: "#2e86de", k: 1, flag: "France", trace: m.lerp([fr, fr + 16], [0.5, 1]), traceColor: "#ffffff", lift: 0.3 * m.pulse(fr + 8, 12) },
    Brazil: { fill: "#fbf3df", k: 1, trace: m.lerp([br + 4, br + 22], [0, 1]), traceColor: RED },
  });
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.012)}>
        <Map f={f} colors={colors}>
          <Arc a={[-52.0, 5.3]} b={MID.France!} k={m.lerp([bk, ma + 8], [0, 1])} t={m.t} lift={0.3} />
          <MapLabel at={[-52.6, 6.5]} text="FRANCE" size={72} hit={fr} />
          <MapLabel at={[2.4, 49.6]} text="FRANCE" size={60} k={m.lerp([ma, ma + 8], [0, 1])} />
          <MapLabel at={[-53.6, 0.4]} text="BRAZIL" size={72} hit={br} />
          {touch > 0 && crack < 1 ? <CrackLine pts={CRACK} k={touch} color={GOLD} o={glow} /> : null}
          {crack > 0 ? <CrackLine pts={CRACK} k={crack} /> : null}
          <On at={[-54.2, 1.2]} draw={(x, y) => (
            <g>
              {m.t >= bk ? <ImpactRing x={x} y={y} r={160} p={m.lerp([bk, bk + 16], [0, 1])} color={RED} /> : null}
              <QMark x={x - 130} y={y + 60} k={1 - m.lerp([bk + 4, bk + 14], [0, 1])} t={m.t} size={260 * (1 + 0.25 * m.pulse(ru, 10))} color={RED} />
            </g>
          )} />
          <On at={MID.France!} draw={(x, y) => (m.t >= ma + 8 ? <ImpactRing x={x} y={y} r={90} p={m.lerp([ma + 8, ma + 26], [0, 1])} color="#ffffff" /> : null)} />
        </Map>
      </View>
      <QMark x={540} y={1040} k={land} t={m.t} size={240 * (1 + 0.25 * m.pulse(ru, 10))} color={RED} />
      {/* on "rule" the blue crayon (France's) bends at the tip as if about to break, then springs back: the rule that "could break" */}
      <CrayonRow t={m.t} n={m.lerp([ma - 2, ma + 14], [0, 4])} y={470} hit={ru} snapAt={{ 0: 0.85 * m.pulse(ru, 16) }} />
      {m.t >= ru - 2 ? <ImpactRing x={250} y={420} r={110} p={m.lerp([ru - 2, ru + 14], [0, 1])} color={RED} width={14} /> : null}
    </Stage>
  );
};

/** A jagged red crack drawn along a line of [lon, lat] points to `k`. */
const CrackLine: React.FC<{ pts: LL[]; k: number; color?: string; o?: number }> = ({ pts, k, color = RED, o = 1 }) => (
  <On at={pts[0]!} draw={() => <CrackPath pts={pts} k={k} color={color} o={o} />} />
);
const CrackPath: React.FC<{ pts: LL[]; k: number; color: string; o: number }> = ({ pts, k, color, o }) => {
  // drawn by the map's projection: each point placed with On inside a single path is not possible, so draw segments
  return (
    <>
      {pts.slice(1).map((b, i) => {
        const a = pts[i]!;
        const q = Math.max(0, Math.min(1, k * (pts.length - 1) - i));
        if (q <= 0) return null;
        const end: LL = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
        return <Seg key={i} a={a} b={end} color={color} o={o} />;
      })}
    </>
  );
};
const Seg: React.FC<{ a: LL; b: LL; color: string; o: number }> = ({ a, b, color, o }) => (
  <On at={a} draw={(x1, y1) => <On at={b} draw={(x2, y2) => (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={13} strokeLinecap="round" />
    </g>
  )} />} />
);

export default Hook;
