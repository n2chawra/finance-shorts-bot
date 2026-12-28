// Run: "So the code colours the real borders, out from France," Europe from above: on "code" a scan line sweeps the
// blank borders; on "real" the borders darken and France flashes with its colour; on "borders" its neighbours fill in the
// code's colours; on "out" the fill rolls east across Europe in a wave, the camera pulling back; on "France" the wave is
// at the Baltic, Lithuania left blank. Every colour is the code's four-colouring (props FULL).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, countriesIn } from "../../flat/map";
import { CrayonRow, EUROPE, FULL, Map, SEA, fills, mixF, spread, type Frame } from "./props";

const EU_WIDE: Frame = { center: [18, 52], scale: 800 };
const NEAR = ["Spain", "Belgium", "Luxembourg", "Germany", "Switzerland", "Italy", "Andorra", "Monaco"];
const EAST_ORDER = ["Portugal", "Netherlands", "United Kingdom", "Ireland", "Austria", "Czechia", "Denmark", "Slovenia", "Croatia", "Poland", "Slovakia", "Hungary",
  "Bosnia and Herz.", "Serbia", "Montenegro", "Albania", "Macedonia", "Greece", "Norway", "Sweden", "Romania", "Bulgaria", "Moldova", "Ukraine", "Latvia", "Belarus", "Estonia", "Finland", "Russia"];

const Run: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const co = m.at("code", 4), re = m.at("real", 14), bo = m.at("borders", 22), ou = m.at("out", 34), fr = m.at("france", 46);
  const f = mixF(EUROPE, EU_WIDE, m.lerp([ou - 4, fr + 10], [0, 1]));
  const at = { France: re, ...spread(NEAR, bo, bo + 10), ...spread(EAST_ORDER.filter((n) => FULL[n] !== undefined), ou, Math.max(ou + 20, m.end - 6)) };
  const scan = m.lerp([co, co + 24], [0, 1]);
  const others = countriesIn([-30, 60], [33, 72], "50m").filter((n) => !(n in at) && n !== "Lithuania");
  const colors = fills(m.t, at, 10, {
    France: { trace: m.lerp([re, re + 14], [0, 1]), traceColor: "#ffffff", lift: 0.3 * m.pulse(re + 6, 10) + 0.25 * m.pulse(fr + 4, 10) },
    Lithuania: { fill: "#fbf3df", k: 1 },
  });
  for (const n of others) if (!colors[n]) colors[n] = { fill: "#fbf3df", k: 1 };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <Map f={f} colors={colors} political={m.lerp([re, re + 10], [0.12, 0.3])}>
          <MapLabel at={[2.4, 46.6]} text="FRANCE" size={60} hit={fr} enter={re} />
          <MapLabel at={[25.5, 57.8]} text="THE BALTIC" size={48} enter={fr - 4} />
        </Map>
        {scan > 0 && scan < 1 ? (
          <g>
            <rect x={-40} y={-40 + scan * 2000} width={1160} height={14} fill="#ffffff" opacity={0.7} />
            <rect x={-40} y={-40 + scan * 2000 - 120} width={1160} height={120} fill="#ffffff" opacity={0.12} />
          </g>
        ) : null}
      </View>
      {/* the code's four crayons at work: each lifts and glows in turn as the wave lays its colour */}
      <CrayonRow t={m.t} n={4} y={470} active={m.t < re ? -1 : m.t < ou ? FULL["France"] ?? 0 : Math.floor((m.t - ou) / 5) % 4} hit={ou} />
    </Stage>
  );
};
export default Run;
