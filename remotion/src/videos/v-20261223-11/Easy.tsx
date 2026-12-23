// Easy: "Italy, Switzerland, Germany, Belgium, the Netherlands: no clash. Now watch one of Europe's smallest countries."
// The run goes on from the Alps: on each name the sign's next free crayon glows, the crayon in hand turns that colour and
// paints the country in from the side it reaches first (Italy down the boot, Germany in one big sweep north); "NO CLASH"
// stamps down on the map; on "smallest" the camera pushes in on the blank gap where Luxembourg waits, a ring drawn round it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, type Fill } from "../../flat/map";
import { Ring, Stamp } from "../../flat/life";
import { ALPS, Board, COLS, EuroMap, MID, MapCrayon, On, RUN, SEA, STUCK, crayonAt, mixF, solid, PinFlag, type Frame, type LL } from "./props";

const MID_W: Frame = { center: [7.4, 50.2], scale: 2900 };
const GAP: Frame = { center: [6.1, 49.9], scale: 7600 };

const Easy: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const it = m.at("italy", 2), sw = m.at("switzerland", 14), ge = m.at("germany", 30), be = m.at("belgium", 44), ne = m.at("netherlands", 58);
  const cl = m.at("easy", 72), sm = m.at("smallest", 110);
  const f = m.t < sm - 8 ? mixF(ALPS, MID_W, m.lerp([ge - 6, ge + 22], [0, 1])) : mixF(MID_W, GAP, m.lerp([sm - 8, sm + 26], [0, 1]));
  const from: Record<string, LL> = { Italy: [8.8, 45.8], Switzerland: [6.6, 46.4], Germany: [8.0, 47.8], Belgium: [4.0, 50.0], Netherlands: [5.6, 51.3] };
  const when: Record<string, number> = { Italy: it, Switzerland: sw, Germany: ge, Belgium: be, Netherlands: ne };
  const extra: Record<string, Partial<Fill>> = {};
  for (const [n, f0] of Object.entries(when)) {
    if (m.t < f0 || RUN.colours[n] === undefined) continue;
    const dur = n === "Germany" || n === "Italy" ? 16 : 10;
    extra[n] = { fill: COLS[RUN.colours[n]!]!, k: 1, paint: m.lerp([f0, f0 + dur], [0, 1]), from: from[n], lift: 0.3 * m.pulse(f0 + dur, 8) };
  }
  if (m.t >= it + 6) { extra["San Marino"] = { fill: COLS[RUN.colours["San Marino"] ?? 0]!, k: 1 }; extra.Vatican = { fill: COLS[RUN.colours.Vatican ?? 0]!, k: 1 }; }
  extra[STUCK] = { fill: "#fbf3df", k: 1, trace: m.lerp([sm, sm + 16], [0, 1]), traceColor: "#ffffff", lift: 0.35 * m.pulse(sm + 18, 10) };
  const colors = solid(["Portugal", "Spain", "Andorra", "France", "Monaco"], RUN.colours, extra);
  const pos = crayonAt(m.t, [[0, [8.2, 46.4]], [it, [10.6, 44.8]], [sw - 2, MID.Switzerland!], [ge - 2, [9.0, 49.0]], [ge + 14, [10.4, 51.4]], [be, [5.0, 50.4]], [ne, [6.0, 52.3]], [sm, [6.25, 50.05]]]);
  const now = m.t < sw ? "Italy" : m.t < ge ? "Switzerland" : m.t < be ? "Germany" : m.t < ne ? "Belgium" : "Netherlands";
  const ci = RUN.colours[now] ?? 0;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <EuroMap f={f} colors={colors}>
          <MapLabel at={[12.6, 42.6]} text="ITALY" size={62} k={m.pop(it - 2)} hit={it} out={ge + 8} />
          <MapLabel at={[8.2, 46.75]} text="SWITZ." size={50} k={m.pop(sw - 2)} hit={sw} out={ge + 14} />
          <MapLabel at={[10.4, 51.3]} text="GERMANY" size={66} k={m.pop(ge - 2)} hit={ge} out={sm} />
          <MapLabel at={[3.7, 50.45]} text="BELGIUM" size={54} k={m.pop(be - 2)} hit={be} out={ne + 16} />
          <MapLabel at={[4.9, 53.0]} text="NETH." size={54} k={m.pop(ne - 2)} hit={ne} out={cl + 18} />
          <On at={MID[STUCK]!} draw={(x, y) => <Ring x={x} y={y} r={150} ry={170} k={m.lerp([sm, sm + 18], [0, 1])} hit={sm + 24} color="#ffd84a" width={12} />} />
          <MapCrayon at={pos} col={COLS[ci]!} t={m.t} scribble={m.t > sm ? 0.3 : 1} lift={m.lerp([sm - 4, sm + 8], [0, 80])} />
          <PinFlag at={[12.6, 42.6]} flag="Italy" k={m.pop(it) * (1 - m.lerp([ge + 4, ge + 12], [0, 1]))} t={m.t} />
          <PinFlag at={[10.4, 51.3]} flag="Germany" k={m.pop(ge) * (1 - m.lerp([sm - 6, sm], [0, 1]))} t={m.t} />
          <PinFlag at={[3.7, 50.45]} flag="Belgium" k={m.pop(be) * (1 - m.lerp([ne + 12, ne + 20], [0, 1]))} t={m.t} w={76} />
          <PinFlag at={[4.9, 53.0]} flag="Netherlands" k={m.pop(ne) * (1 - m.lerp([cl + 14, cl + 22], [0, 1]))} t={m.t} w={76} />
        </EuroMap>
      </View>
      <Stamp x={540} y={1240} text="NO CLASH" size={82} color="#1f8a4c" k={m.pop(cl)} hit={cl + 10} out={sm - 10} />
      <Board t={m.t} n={3} tick={m.lerp([cl, cl + 12], [0, 1])} hit={cl} active={m.t < cl ? ci : -1} activeK={1} />
    </Stage>
  );
};
export default Easy;
