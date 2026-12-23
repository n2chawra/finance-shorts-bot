// Hook: "Can three colours fill Europe, with no two neighbours matching?" Frame 0 is a flash-forward to the jam (the
// crayon hovering over blank Luxembourg, big between its three coloured neighbours, its tip flickering through the three
// colours), then the hook's own shot: close on Iberia, a giant crayon mid-stroke on Portugal while the sign's three
// crayons drop in; on "neighbours" the Portugal-Spain border lights up, on "matching" Spain starts to take Portugal's
// colour and a red cross slams onto the shared border, and the colour drains back off.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ImpactRing } from "../../flat/life";
import { BLOCKERS, Board, COLS, EuroMap, IBERIA, KNOT, MID, MapCrayon, QMark, RED, RUN, SEA, STUCK, WEST, crayonAt, mixF, solid, On } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const co = m.at("colour", 14), eu = m.at("europe", 30), nb = m.at("neighbours", 50), ma = m.at("match", 62);
  const cut = Math.max(16, co - 2);
  const pc = RUN.colours.Portugal ?? 0;
  if (m.t < cut) {
    // the flash-forward: the jam, the crayon over blank Luxembourg, no colour fits
    const tip = Math.floor(m.t / 5) % 3;
    const tipCol = COLS[RUN.colours[BLOCKERS[tip] ?? BLOCKERS[0]!] ?? tip]!;
    return (
      <Stage p={p} bg={SEA} vignette={0.3}>
        <View zoom={1.04 + m.t * 0.0025}>
          <EuroMap f={KNOT} colors={solid(BLOCKERS, RUN.colours, { [STUCK]: { fill: "#fbf3df", trace: 1, traceColor: "#ffffff", lift: 0.25 + 0.15 * Math.sin(m.t / 3) } })} political={0.2}>
            <MapLabel at={[6.1, 49.46]} text="LUXEMBOURG" size={56} idle={false} />
            <On at={MID[STUCK]!} draw={(x, y) => <QMark x={x - 250} y={y - 60} k={1} t={m.t} size={230} />} />
            <MapCrayon at={[6.25, 49.92]} col={tipCol} t={m.t} lift={40 + Math.sin(m.t / 2.5) * 14} scribble={0.5} />
          </EuroMap>
        </View>
        <Flash k={m.pulse(cut - 1, 3) * 0.8} />
      </Stage>
    );
  }
  const f = mixF(IBERIA, WEST, m.lerp([nb - 4, nb + 26], [0, 0.55]));
  // the crayon finishes Portugal, lifts and glides to the Spanish side of the border
  const done = co + 14;
  const pos = m.t < done
    ? ([-8.1 + Math.sin(m.t / 4) * 0.55, 39.7 + Math.cos(m.t / 5.5) * 1.6] as [number, number])
    : crayonAt(m.t, [[done, [-8.0, 39.8]], [eu + 6, [-6.2, 40.4]]]);
  const lift = m.lerp([done, done + 10], [0, 70]) * (1 - m.lerp([ma - 6, ma], [0, 0.8]));
  // "matching": Spain begins to take Portugal's colour from the border, then it drains back
  const clash = m.lerp([ma - 2, ma + 8], [0, 0.55]) * (1 - m.lerp([ma + 16, ma + 26], [0, 1]));
  const colors = solid([], {}, {
    Portugal: { fill: COLS[pc]!, k: 1, paint: m.lerp([cut - 2, done], [0.45, 1]), from: [-8.4, 41.6], trace: m.lerp([nb, nb + 14], [0, 1]), traceColor: "#ffffff" },
    Spain: clash > 0
      ? { fill: COLS[pc]!, k: 1, paint: clash, from: [-7.2, 40.2], trace: 1, traceColor: "#ffffff" }
      : { fill: "#fbf3df", k: 1, trace: m.lerp([nb, nb + 16], [0, 1]), traceColor: "#ffffff", lift: 0.3 * m.pulse(nb + 6, 10) },
  });
  const xk = m.pop(ma);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <EuroMap f={f} colors={colors}>
          <MapLabel at={[-8.6, 45.4]} text="EUROPE" size={84} hit={eu} enter={eu - 3} />
          <On at={[2.6, 46.8]} draw={(x, y) => <QMark x={x} y={y + 60} k={m.pop(eu + 2)} t={m.t} size={220} />} />
          <MapCrayon at={pos} col={COLS[pc]!} t={m.t} scribble={m.t < done ? 1.2 : 0.3} lift={lift} hit={ma} />
          {/* the red cross on the shared border */}
          <On at={[-7.1, 40.4]} draw={(x, y) => xk > 0 ? (
            <g>
              <ImpactRing x={x} y={y} r={150} p={m.lerp([ma, ma + 14], [0, 1])} color="#ffffff" />
              <g transform={`translate(${x} ${y}) scale(${(0.4 + 0.6 * xk) * (1 + 0.6 * (1 - Math.min(1, xk)))}) rotate(${(1 - Math.min(1, xk)) * -30})`}>
                <path d="M-80,-80 L80,80 M80,-80 L-80,80" stroke={INK} strokeWidth={46} strokeLinecap="round" />
                <path d="M-80,-80 L80,80 M80,-80 L-80,80" stroke={RED} strokeWidth={30} strokeLinecap="round" />
              </g>
            </g>
          ) : null} />
        </EuroMap>
      </View>
      <Board t={m.t} n={m.lerp([cut, cut + 16], [0, 3])} hit={eu} active={pc} activeK={m.lerp([cut + 12, cut + 20], [0, 1]) * (1 - m.lerp([done, done + 8], [0, 1]))}
        k={m.lerp([cut, cut + 8], [0.3, 1])} />
      <Flash k={m.pulse(cut, 4) * 0.6} />
    </Stage>
  );
};
export default Hook;
