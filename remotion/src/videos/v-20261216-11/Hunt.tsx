// "So where's the chicken? Hiding in Europe, right under Austria."
// Central Europe: the mystery hen silhouette with its "?" drops onto the map on "chicken", a magnifying glass sweeps
// from Italy up toward the Alps on "Europe", and on "Austria" its border traces and the glass stops just under it.
import React, { useContext } from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapCtx } from "../../flat/map";
import { DayMap, MysteryHen, Tag } from "./props";

const Glass: React.FC<{ m: ReturnType<typeof motion> }> = ({ m }) => {
  const map = useContext(MapCtx);
  const eu = m.at("europe", 20), au = m.at("austria", 40);
  const a = map?.proj([12.5, 42.5]) ?? [500, 1300];
  const b = map?.proj([14.8, 46.0]) ?? [600, 900];
  const aut = map?.proj([14.5, 47.6]) ?? [600, 800];
  const k = m.lerp([eu, au + 6], [0, 1]);
  const x = a[0] + (b[0] - a[0]) * k + Math.sin(m.t / 6) * 30 * (1 - k);
  const y = a[1] + (b[1] - a[1]) * k;
  const show = m.lerp([eu - 4, eu + 6], [0, 1]);
  return (
    <g opacity={show}>
      <Tag x={aut[0] + 30} y={aut[1] - 40} text="AUSTRIA" k={m.pop(au)} fs={52} />
      <circle cx={x} cy={y} r={120} fill="#ffffff" fillOpacity={0.18} stroke={INK} strokeWidth={14} />
      <circle cx={x} cy={y} r={120} fill="none" stroke="#c9a24a" strokeWidth={6} />
      <line x1={x + 86} y1={y + 86} x2={x + 210} y2={y + 210} stroke={INK} strokeWidth={34} strokeLinecap="round" />
      <line x1={x + 86} y1={y + 86} x2={x + 205} y2={y + 205} stroke="#8a5a2b" strokeWidth={22} strokeLinecap="round" />
    </g>
  );
};

/** The mystery hen: drops in on "chicken", then on "Europe" scurries on an arc down the map and ducks into its hiding
 * place under Austria, shrinking to the map's size, where the glass finds it on "Austria" and it trembles. */
const Hider: React.FC<{ m: ReturnType<typeof motion> }> = ({ m }) => {
  const map = useContext(MapCtx);
  const ch = m.at("chicken", 6), eu = m.at("europe", 20), au = m.at("austria", 40);
  const home = map?.proj([14.8, 46.1]) ?? [600, 900];
  const k = m.lerp([eu - 6, au - 4], [0, 1], (x) => x * x * (3 - 2 * x));
  const x0 = 290, y0 = 520;
  const x = x0 + (home[0] - x0) * k, y = y0 + (home[1] - y0) * k - Math.sin(Math.PI * k) * 160 + (k > 0 && k < 1 ? Math.abs(Math.sin(m.t / 2.2)) * -16 : 0);
  const size = 240 - 80 * k + m.lerp([au, au + 10], [0, 80]);   // magnified once the glass is over it
  const tremble = m.t > au ? Math.sin(m.t * 1.7) * 4 * Math.max(0, 1 - (m.t - au) / 30) : 0;
  return <MysteryHen x={x + tremble} y={y} size={size} k={m.pop(ch)} hit={au} t={m.t} />;
};

const Hunt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ch = m.at("chicken", 6), eu = m.at("europe", 20), au = m.at("austria", 40);
  const zoom = m.lerp([eu, eu + 14], [1.0, 1.12]) + m.lerp([au - 2, au + 14], [0, 0.18]);
  const cy = m.lerp([eu, au + 14], [960, 900]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={zoom} cx={m.lerp([eu, au + 14], [540, 600])} cy={cy}>
        <DayMap center={[13, 45]} scale={2600} colors={{ Austria: { fill: "#ed2939", flag: "Austria", trace: m.lerp([au - 2, au + 18], [0, 1]), traceColor: "#e0302a" }, Italy: { fill: "#cfe3b0", k: m.lerp([eu, eu + 10], [0, 1]) } }}>
          <Glass m={m} />
          <Hider m={m} />
        </DayMap>
      </View>
    </Stage>
  );
};
export default Hunt;
