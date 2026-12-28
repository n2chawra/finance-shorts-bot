// Loop: "Wipe the world clean, and start at France." The whole coloured world; on "Wipe" a giant eraser sweeps in from
// the east over Asia, wiping colour off behind it; on "world" it crosses Africa and the Americas; on "clean" the map is
// blank; on "start" the camera pushes toward the Atlantic; on "France" France lights blue again and the arc to French
// Guiana draws, the camera diving to French Guiana beside blank Brazil under its red "?": the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { type Fill } from "../../flat/map";
import { Arc, FULL, GUIANA_MED, LON, MID, Map, QMark, RED, SEA, WORLD, WORLD_WIDE, col, mixF, On } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wi = m.at("wipe", 2), cl = m.at("clean", 22), st = m.at("start", 30), fr = m.at("france", 40);
  const sweep = m.lerp([wi, cl], [0, 1]); // 0 east edge -> 1 west edge, in longitude
  const edge = 180 - sweep * 360;
  // one continuous eased dive from the clean world onto French Guiana (the hook's first frame), from "start" to the end
  const f = mixF(WORLD_WIDE, GUIANA_MED, m.lerp([st - 4, m.end], [0, 1]));
  const colors: Record<string, Fill> = {};
  for (const n of WORLD) {
    if (FULL[n] === undefined) continue;
    const keep = n === "France" ? m.t >= fr : (LON[n] ?? 0) < edge;
    colors[n] = keep ? { fill: col(n), k: 1 } : { fill: "#fbf3df", k: 1 };
    if (n === "Brazil" && m.t >= fr) colors[n] = { fill: "#fbf3df", k: 1, trace: m.lerp([fr, fr + 12], [0, 1]), traceColor: RED };
  }
  colors.France = m.t >= st ? { fill: col("France"), k: 1, paint: m.lerp([st, st + 10], [0, 1]), trace: m.lerp([st, st + 14], [0, 1]), traceColor: "#ffffff", flag: "France" } : (colors.France ?? { fill: "#fbf3df", k: 1 });
  colors["French Guiana"] = m.t >= fr - 4 ? { fill: col("France"), k: 1, flag: "France", paint: m.lerp([fr - 4, fr + 6], [0, 1]), trace: m.lerp([fr, fr + 12], [0, 1]), traceColor: "#ffffff" } : { fill: colors.France?.fill ?? "#fbf3df", k: 1 };
  const ex = 1180 - sweep * 1300;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <Map f={f} colors={colors}>
          <Arc a={MID.France!} b={MID["French Guiana"]!} k={m.lerp([st + 4, fr], [0, 1])} t={m.t} lift={0.3} />
          <MapLabel at={[2.4, 49.6]} text="FRANCE" size={60} k={m.t >= st ? 1 : 0} hit={st} />
          <MapLabel at={[-52.6, 6.5]} text="FRANCE" size={72} k={m.lerp([fr, fr + 6], [0, 1])} hit={fr} />
          <On at={[-54.2, 1.2]} draw={(x, y) => <QMark x={x - 130} y={y + 60} k={m.pop(fr + 4)} t={m.t} size={260} color={RED} />} />
        </Map>
      </View>
      {sweep > 0 && sweep < 1 ? (
        <g transform={`translate(${ex} ${900 + Math.sin(m.t / 3) * 30}) rotate(-25)`}>
          <rect x={-110} y={-260} width={220} height={520} rx={30} fill="#f39aa8" stroke={INK} strokeWidth={STROKE} />
          <rect x={-110} y={-60} width={220} height={200} fill="#3a6fb5" stroke={INK} strokeWidth={STROKE} />
          <rect x={-90} y={-240} width={40} height={180} rx={12} fill="#ffffff" opacity={0.3} />
        </g>
      ) : null}
    </Stage>
  );
};

export default Loop;
