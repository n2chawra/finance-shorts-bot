// Stuck (the turn): "Those three all touch each other too, so they hold all three colours. Luxembourg has none left."
// Close on the knot: a chalk line joins France and Belgium on "touch", Belgium and Germany on "each", France and Germany
// on "other" (a triangle, each border lighting as its side draws); on "hold" the camera goes in and the sign's three
// crayons arc off it onto the three countries, slamming down on "colours" (the sign left empty); on "none" the grey
// crayon over Luxembourg shakes and snaps; on "left" Luxembourg flashes red under a red "?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt, type Fill } from "../../flat/map";
import { ImpactRing } from "../../flat/life";
import { BLOCKERS, Board, COLS, Crayon, EuroMap, KNOT, KNOT_CLOSE, MID, On, QMark, RED, RUN, SEA, SPOT, SPOT_DY, STUCK, Trail, mixF, solid } from "./props";

/** Where each crayon lands: well inside its country on the close shot. */
const LAND: Record<string, [number, number]> = { Belgium: [5.75, 50.15], Germany: [6.85, 49.35], France: [5.5, 49.3] };
const TILT: Record<string, number> = { Belgium: 20, Germany: 15, France: -32 };

/** The three crayons arcing from the sign (screen top) down onto their countries. */
const Fly: React.FC<{ fly: number; land: number; t: number; cs: number }> = ({ fly, land, t, cs }) => {
  const at = useAt();
  if (fly <= 0) return null;
  return (
    <>
      {BLOCKERS.map((n, i) => {
        const s = at(LAND[n] ?? MID[n]!);
        if (!s) return null;
        const q = Math.max(0, Math.min(1, fly * 1.15 - i * 0.07));
        const sx = 540 + (i - 1) * 160, sy = 330;
        const x = sx + (s[0] - sx) * q, y = sy + (s[1] - sy) * q - Math.sin(Math.PI * q) * 220;
        return (
          <g key={n}>
            {land > 0 && t >= cs + i * 2 ? <ImpactRing x={s[0]} y={s[1]} r={140} p={Math.min(1, (t - cs - i * 2) / 14)} color="#ffffff" /> : null}
            <Crayon x={x} y={y} col={COLS[RUN.colours[n]!]!} s={0.9} tilt={(TILT[n] ?? 0) - 40 * (1 - q)} k={1} hit={cs + i * 2} seed={n} />
          </g>
        );
      })}
    </>
  );
};

const Stuck: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const to = m.at("touch", 16), ea = m.at("each", 22), ot = m.at("other", 28), cs = m.at("colours", 54), ho = m.at("taken", 40), lu = m.at("luxembourg", 60), no = m.at("none", 70), le = m.at("left", 80);
  const f = mixF(mixF(KNOT, KNOT_CLOSE, m.lerp([ho - 4, ho + 20], [0, 1])), KNOT, m.lerp([lu - 6, lu + 16], [0, 0.6]));
  const red = m.lerp([le, le + 6], [0, 1]);
  const extra: Record<string, Partial<Fill>> = {
    [STUCK]: { fill: red > 0 ? RED : "#fbf3df", k: 1, trace: 1, traceColor: red > 0 ? "#ffffff" : "#ffd84a", lift: 0.25 * m.pulse(lu + 4, 10) + 0.4 * m.pulse(le + 4, 10) },
  };
  const pairs: [string, string, number][] = [["France", "Belgium", to], ["Belgium", "Germany", ea], ["France", "Germany", ot]];
  BLOCKERS.forEach((n, i) => {
    const lit = pairs.filter(([a, b]) => a === n || b === n).map(([, , h]) => h).sort((a, b) => a - b)[0] ?? to;
    extra[n] = { trace: m.lerp([lit, lit + 12], [0, 1]), traceColor: "#ffffff", lift: 0.12 + 0.4 * m.pulse(cs + 2 + i * 2, 8) };
  });
  const fly = m.lerp([ho, cs], [0, 1]);
  const shake = m.t >= no && m.t < no + 10 ? Math.sin(m.t * 2.6) * 18 : 0;
  return (
    <Stage p={p} bg={SEA} vignette={0.34}>
      <View zoom={1.04 + m.wave(70, 0.01)}>
        <EuroMap f={f} colors={solid(Object.keys(RUN.colours), RUN.colours, extra)} political={0.2}>
          {pairs.map(([a, b, h]) => <Trail key={a + b} via={[SPOT[a]!, SPOT[b]!]} k={m.lerp([h - 2, h + 8], [0, 1])} color="#ffffff" />)}
          {BLOCKERS.map((n) => <MapLabel key={n} at={n === "Germany" ? [7.05, 50.4] : SPOT[n]!} text={n.toUpperCase()} size={60} hit={pairs.find(([a, b]) => a === n || b === n)?.[2]} dy={SPOT_DY[n] ?? 0} />)}
          <MapLabel at={[6.1, 49.46]} text="LUXEMBOURG" size={58} hit={lu} />
          <Fly fly={fly} land={m.t >= cs ? 1 : 0} t={m.t} cs={cs} />
          <On at={[6.22 + shake * 0.0006, 49.95]} draw={(x, y) => (
            <g transform={`translate(${shake} 0)`}>
              <Crayon x={x} y={y - 60} col="#9a8f7a" s={1} snap={m.lerp([no + 2, no + 10], [0, 1])} hit={no} k={1} tilt={32} />
            </g>
          )} />
          <On at={MID[STUCK]!} draw={(x, y) => <QMark x={x + 210} y={y - 170} k={m.pop(le)} t={m.t} size={250} color={RED} />} />
        </EuroMap>
      </View>
      <Board t={m.t} n={3} empty={fly} hit={ho} />
      <Flash k={m.pulse(le + 1, 4) * 0.35} color={RED} />
    </Stage>
  );
};
export default Stuck;
