// Lux: "Luxembourg. France, Belgium and Germany press in on it. Which colour is left?" The camera comes in close on the
// corner where the four meet: blank Luxembourg, big in the middle, traces round under its name and flag; on each
// neighbour's name its colour lifts and its border lights; on "press" three fat arrows in the neighbours' colours push in
// on Luxembourg; on "Which" the crayon hovers and its tip (and Luxembourg's ghost fill, and the sign's slot) flicks
// through the three colours, each one already taken; a "?" drops on "left".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt, type Fill } from "../../flat/map";
import { FlowArrow } from "../../flat/life";
import { BLOCKERS, Board, COLS, EuroMap, KNOT, MID, MapCrayon, On, QMark, RUN, SEA, STUCK, mixF, solid, PinFlag, SPOT, SPOT_DY, type Frame } from "./props";

const GAP: Frame = { center: [6.1, 49.9], scale: 7600 };

/** Fat arrows from each neighbour pushing in on Luxembourg. */
const Press: React.FC<{ k: number; hit: number }> = ({ k, hit }) => {
  const at = useAt();
  const c = at(MID[STUCK]!);
  if (!c || k <= 0) return null;
  return (
    <>
      {BLOCKERS.map((n, i) => {
        const s = at(SPOT[n] ?? MID[n]!);
        if (!s) return null;
        const a: [number, number] = [s[0] + (c[0] - s[0]) * 0.25, s[1] + (c[1] - s[1]) * 0.25];
        const b: [number, number] = [s[0] + (c[0] - s[0]) * 0.62, s[1] + (c[1] - s[1]) * 0.62];
        return <FlowArrow key={n} from={a} to={b} k={k} hit={hit + i * 3} width={36} color={COLS[RUN.colours[n]!]!} speed={2.2} seed={n} />;
      })}
    </>
  );
};

const Lux: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const lu = m.at("luxembourg", 2), pr = m.at("squeezed", 40), wh = m.at("which", 70), le = m.at("left", 90);
  const hits: Record<string, number> = { France: m.at("france", 16), Belgium: m.at("belgium", 24), Germany: m.at("germany", 32) };
  const f = mixF(GAP, KNOT, m.lerp([0, lu + 20], [0, 1]));
  const tip = m.t >= wh ? Math.floor((m.t - wh) / 6) % 3 : -1;
  const tipIdx = tip >= 0 ? RUN.colours[BLOCKERS[tip]!]! : RUN.colours.Netherlands ?? 0;
  const extra: Record<string, Partial<Fill>> = {
    [STUCK]: tip >= 0
      ? { fill: COLS[tipIdx]!, k: 0.5, trace: 1, traceColor: "#ffffff", lift: 0.3 }
      : { fill: "#fbf3df", trace: m.lerp([lu, lu + 20], [0, 1]), traceColor: "#ffffff", lift: 0.3 * m.lerp([pr, pr + 8], [0, 1]) },
  };
  for (const n of BLOCKERS) {
    const h = hits[n] ?? pr;
    extra[n] = { trace: m.lerp([h, h + 14], [0, 1]), traceColor: "#ffd84a", lift: 0.12 + 0.5 * m.pulse(h + 5, 9) + 0.3 * m.pulse(pr + 8, 14) };
  }
  return (
    <Stage p={p} bg={SEA} vignette={0.32}>
      <View zoom={1.02 + m.lerp([pr, pr + 24], [0, 0.06])}>
        <EuroMap f={f} colors={solid(Object.keys(RUN.colours), RUN.colours, extra)} political={0.2}>
          <Press k={m.lerp([pr - 2, pr + 12], [0, 1])} hit={pr} />
          <MapLabel at={[6.1, 49.46]} text="LUXEMBOURG" size={58} k={m.pop(lu)} hit={lu + 4} />
          {BLOCKERS.map((n) => <MapLabel key={n} at={SPOT[n] ?? MID[n]!} text={n.toUpperCase()} size={60} hit={hits[n]} dy={SPOT_DY[n] ?? 0} />)}
          <On at={MID[STUCK]!} draw={(x, y) => <QMark x={x + 270} y={y + 360} k={m.pop(le - 2)} t={m.t} size={220} />} />
          <MapCrayon at={[6.22, 49.95]} col={COLS[tipIdx]!} t={m.t} lift={50 + m.wave(20, 14)} scribble={tip >= 0 ? 0.6 : 0.2} hit={wh} />
          <PinFlag at={[6.12, 49.82]} flag="Luxembourg" k={m.pop(lu + 2)} t={m.t} w={88} />
        </EuroMap>
      </View>
      <Board t={m.t} n={3} hit={wh} active={tip >= 0 ? tipIdx : -1} activeK={1} />
    </Stage>
  );
};
export default Lux;
