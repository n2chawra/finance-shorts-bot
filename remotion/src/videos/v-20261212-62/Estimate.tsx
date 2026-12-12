// "पर नाप कितना? इतिहासकारों के अंदाज़े अलग-अलग हैं।" A measuring tape starts round the empire's edge on "पर", races
// along the west on "नाप", a question badge pops on "कितना", two estimate boards drop in on poles on "इतिहासकारों",
// swing on "अंदाज़े" and settle to two different heights on "अलग-अलग".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { useMap } from "../../flat/map";
import { Approx, Badge, EXTENT, Empire, GOLD, Map, MiniEmpire, OnMap, dirs } from "./props";

const Tape: React.FC<{ k: number }> = ({ k }) => {
  const { path, proj } = useMap();
  if (k <= 0) return null;
  const n = Math.max(2, Math.round(EXTENT.length * Math.min(1, k)));
  const part = EXTENT.slice(0, n);
  const d = path({ type: "LineString", coordinates: part }) ?? "";
  const head = proj(part[part.length - 1]!);
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke={GOLD} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke={INK} strokeWidth={16} strokeDasharray="3 22" opacity={0.7} />
      {head ? <g transform={`translate(${head[0]} ${head[1]})`}><Block x={-34} y={-34} w={68} h={68} r={14} fill="#e0a43a" sw={STROKE} /><circle r={14} fill={INK} /></g> : null}
    </g>
  );
};

const Board: React.FC<{ x: number; k: number; h: number; swing: number }> = ({ x, k, h, swing }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${560 - (1 - Math.min(1, k)) * 600}) rotate(${swing})`}>
      <line x1={0} y1={-40} x2={0} y2={420} stroke={INK} strokeWidth={10} />
      <Block x={-110} y={-40} w={220} h={300} r={16} fill="#fff8e6" sw={STROKE} />
      {/* the historian's sketch of the empire: one small, one large */}
      <MiniEmpire x={0} y={110} size={Math.max(90, Math.min(205, 0.9 * h + 30))} k={1} />
    </g>
  );
};

const Estimate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pa = m.at("par", 0), na = m.at("naap", 8), ki = m.at("kitna", 18), it = m.at("itihaskaron", 30), an = m.at("andaze", 46), al = m.at("alag", 56);
  const settle = m.lerp([al, al + 14], [0, 1]);
  const wob = Math.sin(m.t / 4) * 30 * (1 - settle);
  return (
    <Stage p={p} bg="#1d3a52" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + m.lerp([an, an + 16], [0, 0.08])}>
        <Map frame={{ center: [76.5, 23.5], scale: 1750 }}>
          <Empire reach={dirs(1, 1, 1, 1)} />
          <Tape k={m.lerp([pa, na + 30], [0, 1])} />
          <OnMap at={[74, 21]}>{(x, y) => <Approx x={x} y={y} k={1} />}</OnMap>
          <OnMap at={[78, 25]}>{(x, y) => <Alive x={x} y={y} hit={ki + 6}><Badge x={x} y={y} k={m.pop(ki, 9)} t={m.t} /></Alive>}</OnMap>
        </Map>
      </View>
      <Alive x={300} y={600} hit={an + 4}><Board x={300} k={m.pop(it, 10)} h={110 + wob} swing={Math.sin(m.t / 9) * 3} /></Alive>
      <Alive x={720} y={600} hit={an + 8}><Board x={720} k={m.pop(it + 5, 10)} h={195 - wob} swing={Math.sin(m.t / 10 + 1) * 3} /></Alive>
    </Stage>
  );
};

export default Estimate;
