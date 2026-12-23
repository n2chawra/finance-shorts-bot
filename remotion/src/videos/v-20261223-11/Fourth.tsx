// Fourth: "Bad luck? No: in any order, this knot beats three. Add a fourth, and the rest fills, all the way to Russia."
// A chalk "?" scribbles over the empty sign on "luck"; on "order" the three neighbours flip their colours round (each
// flip lifting them, Luxembourg blank every time); a red ring locks round the knot on "knot"; on "Add" a yellow crayon
// drops onto the sign and on "fourth" it flies down and paints Luxembourg with a burst; the camera pulls back and the
// code's four-colour map spreads out from Luxembourg border by border (land hops), Russia last on its word.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Glow, Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt, type Fill } from "../../flat/map";
import { ImpactRing, Ring } from "../../flat/life";
import { AFTER, BLOCKERS, Board, COLS, Crayon, EAST, EUROPE_WIDE, EuroMap, FULL, HOPS, KNOT, KNOT_CLOSE, MID, On, QMark, RED, RUN, SEA, SPOT, SPOT_DY, STUCK, mixF, solid, PinFlag } from "./props";

/** the three neighbours' colours rotated by `r` (0, 1, 2: three different orders) */
const rotated = (r: number): Record<string, number> => {
  const out: Record<string, number> = { ...RUN.colours };
  const cs = BLOCKERS.map((n) => RUN.colours[n]!);
  BLOCKERS.forEach((n, i) => { out[n] = cs[(i + r) % cs.length]!; });
  return out;
};

/** The yellow crayon flying from the sign's fourth slot down onto Luxembourg. */
const Drop: React.FC<{ q: number; t: number }> = ({ q, t }) => {
  const at = useAt();
  const c = at(MID[STUCK]!);
  if (!c || q <= 0 || q >= 1.6) return null;
  const k = Math.min(1, q);
  const sx = 540 + 192, sy = 300;
  const x = sx + (c[0] + 30 - sx) * k, y = sy + (c[1] - 20 - sy) * k - Math.sin(Math.PI * k) * 160 - (q > 1 ? (q - 1) * 200 : 0);
  return <g opacity={q > 1 ? Math.max(0, 1 - (q - 1) * 2) : 1}><Crayon x={x} y={y} col={COLS[3]!} s={0.9} tilt={30 + Math.sin(t / 2) * 3} /></g>;
};

const Fourth: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const lk = m.at("luck", 4), or = m.at("order", 22), kn = m.at("knot", 36), ad = m.at("add", 52), fo = m.at("fourth", 62);
  const re = m.at("whole", 78), fi = m.at("closes", 86), ru = m.at("russia", 120);
  const start = mixF(KNOT_CLOSE, KNOT, 0.6);
  const pull0 = fo + 10;
  // close on the knot, a slow pull out to the Rhine, then on "rest" a cut (with a flash) to the whole of Europe
  const NEAR = { center: [6.4, 50.2] as [number, number], scale: 6200 };
  const WIDE_IN = { center: [12, 51] as [number, number], scale: 1350 };
  const f = m.t < pull0 ? mixF(start, KNOT, m.lerp([lk, kn], [0, 1]))
    : m.t < re ? mixF(KNOT, NEAR, m.lerp([pull0, re], [0, 1]))
    : m.t < ru - 4 ? mixF(WIDE_IN, EUROPE_WIDE, m.lerp([re, ru - 6], [0, 1])) : mixF(EUROPE_WIDE, EAST, m.lerp([ru - 4, m.end], [0, 1]));
  const flipAt = (i: number) => or + i * 8;
  const shuffle = m.t < or ? 0 : m.t < kn + 10 ? (Math.floor((m.t - or) / 8) % 3) : 0;
  const set = m.t < fo ? rotated(shuffle) : RUN.colours;
  const flipLift = m.t >= or && m.t < kn + 10 ? 0.45 * m.pulse(flipAt(Math.floor((m.t - or) / 8)) + 1, 4) : 0;
  const extra: Record<string, Partial<Fill>> = {
    [STUCK]: { fill: m.t >= fo + 6 ? COLS[FULL[STUCK]!]! : "#fbf3df", paint: m.lerp([fo + 6, fo + 16], [0, 1]), trace: 1, traceColor: "#ffffff", lift: 0.4 * m.pulse(fo + 14, 10) },
  };
  for (const n of BLOCKERS) extra[n] = { lift: flipLift };
  const colors: Record<string, Fill> = solid(Object.keys(RUN.colours), set, extra);
  // the rest fills outward from Luxembourg, border by border; Russia last on its word
  const rest = AFTER.filter((n) => n !== "Russia");
  const maxHop = Math.max(1, ...rest.map((n) => HOPS[n] ?? 1));
  for (const n of rest) {
    const f0 = re - 2 + ((ru - 12 - re) * ((HOPS[n] ?? 1) - 1)) / Math.max(1, maxHop - 1);
    const q = Math.max(0, Math.min(1, (m.t - f0) / 8));
    if (q > 0 && FULL[n] !== undefined) colors[n] = { fill: COLS[FULL[n]!]!, k: 1, paint: q, lift: 0.3 * m.pulse(f0 + 8, 6) };
  }
  if (m.t >= ru && FULL.Russia !== undefined) colors.Russia = { fill: COLS[FULL.Russia]!, k: 1, paint: m.lerp([ru, ru + 16], [0, 1]), from: [30, 55], trace: m.lerp([ru, ru + 20], [0, 1]) };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + m.wave(80, 0.012)}>
        <EuroMap f={f} colors={colors} political={0.15}>
          <On at={MID[STUCK]!} draw={(x, y) => <Ring x={x} y={y + 20} r={330} ry={380} k={m.lerp([kn, kn + 14], [0, 1])} hit={kn + 14} out={fo + 6} color={RED} width={14} />} />
          {m.t < pull0 + 4 ? BLOCKERS.map((n) => <MapLabel key={n} at={SPOT[n]!} text={n.toUpperCase()} size={56} dy={SPOT_DY[n] ?? 0} out={pull0} />) : null}
          {m.t < pull0 + 4 ? <MapLabel at={[6.1, 49.46]} text="LUXEMBOURG" size={58} hit={fo + 8} out={pull0} /> : null}
          <Drop q={m.lerp([fo - 2, fo + 8], [0, 1]) + m.lerp([fo + 8, fo + 20], [0, 0.6])} t={m.t} />
          <On at={MID[STUCK]!} draw={(x, y) => m.t >= fo + 6 && m.t < fo + 30 ? (
            <g><Glow x={x} y={y} r={260} color={COLS[3]!} o={0.6 * (1 - (m.t - fo - 6) / 24)} /><ImpactRing x={x} y={y} r={260} p={(m.t - fo - 6) / 18} color="#ffffff" /></g>
          ) : null} />
          {m.t >= ru - 4 ? <MapLabel at={[37, 56]} text="RUSSIA" size={64} hit={ru} enter={ru - 4} /> : null}
          {m.t >= ru - 4 ? <PinFlag at={[37, 56]} flag="Russia" k={m.pop(ru)} t={m.t} /> : null}
        </EuroMap>
      </View>
      <Board t={m.t} n={m.t < or ? 0 : 3} empty={m.t < or ? 1 : 0} fourth={m.t < ad ? 0 : Math.max(0.0001, m.pop(ad) * (1 - m.lerp([fo - 2, fo], [0, 1])))} hit={ad} />
      <Flash k={m.pulse(re, 4) * 0.7} />
      <QMark x={540} y={420} k={m.pop(lk) * (1 - m.lerp([or - 4, or + 2], [0, 1]))} t={m.t} size={170} color="#f4f7ef" />
    </Stage>
  );
};
export default Fourth;
