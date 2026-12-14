// "Talks began in {fact2}, just after the Soviet Union broke apart."
// A wide map round the Caspian: a negotiating table with five empty chairs drops onto the water on "Talks"; the year
// flies down onto the frame on "began"; the old Soviet Union fills in one red round the sea on "Soviet"; it bursts into
// its republics on "broke" (studied rule map-breakout-burst) and the shore countries land in their flags on "apart".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { DateFlyIn } from "../../flat/studied";
import { Breakout as Burst } from "../../flat/studied2";
import { FlagArt } from "../../flat/flags";
import { CaspianMap, On, SEA } from "./props";
import { MapLabel } from "../../flat/map";

type Params = { fig?: { y?: string } };
const USSR = ["Russia", "Kazakhstan", "Turkmenistan", "Azerbaijan", "Uzbekistan", "Georgia", "Armenia", "Ukraine", "Belarus", "Kyrgyzstan", "Tajikistan", "Moldova", "Lithuania", "Latvia", "Estonia"];

const Table: React.FC<{ x: number; y: number; k: number; hit?: number }> = ({ x, y, k, hit }) => (
  <Alive x={x} y={y + 40} k={k} hit={hit} idle={0.5} seed="table" shadow={300}>
    <ellipse cx={x} cy={y} rx={150} ry={70} fill="#8a5a33" stroke={INK} strokeWidth={7} />
    <ellipse cx={x} cy={y - 8} rx={130} ry={56} fill="#a8703f" />
    {[0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const cx = x + Math.cos(a) * 190, cy = y + Math.sin(a) * 95;
      return <g key={i}><rect x={cx - 26} y={cy - 50} width={52} height={60} rx={10} fill="#3d4a6b" stroke={INK} strokeWidth={5} /><rect x={cx - 26} y={cy + 4} width={52} height={14} rx={5} fill="#2a3350" stroke={INK} strokeWidth={4} /></g>;
    })}
  </Alive>
);

const Talks: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const y = (p.beat.params as Params).fig?.y ?? "";
  const ta = m.at("talks", 2), be = m.at("began", 10), so = m.at("soviet", 30), un = m.at("union", 36), ju = m.at("just", 24), br = m.at("broke", 44), ap = m.at("apart", 52);
  // camera: medium on the Caspian and its table, easing out wide on "just" to the whole old Union round it, a small push in on "apart"
  const wide = m.lerp([ju - 4, ju + 22], [0, 1]);
  const view = { center: [51.2 + 3.8 * wide, 42.6 + 2.9 * wide] as [number, number], scale: 2500 - 1150 * wide };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + m.lerp([ap - 2, ap + 20], [0, 0.1])} cx={540} cy={m.lerp([ju - 4, ju + 22], [880, 800])}>
        <CaspianMap w={p.tl.width} h={p.tl.height} view={view} flagK={{ Russia: m.lerp([ap - 4, ap + 14], [0, 1]), Kazakhstan: m.lerp([ap, ap + 18], [0, 1]), Turkmenistan: m.lerp([ap + 4, ap + 22], [0, 1]), Azerbaijan: m.lerp([ap + 8, ap + 26], [0, 1]) }} tint={0.3}>
          {m.t >= so - 2 ? <g opacity={m.lerp([so - 6, so + 12], [0, 1])}><Burst names={USSR} start={br} spread={0.22} fill="#c8102e" out={ap + 4} /></g> : null}
          {/* the union's flag planted on it while it stands, falling with it */}
          <On at={[62, 52]} draw={(x, yy) => (m.t >= un ? (
            <g opacity={m.lerp([un, un + 6], [0, 1]) * (1 - m.lerp([br, br + 10], [0, 1]))} transform={`translate(${x} ${yy}) rotate(${m.lerp([br, br + 10], [0, 70])})`}>
              <line x1={0} y1={0} x2={0} y2={-220} stroke="#1d1a2b" strokeWidth={10} />
              <rect x={-4} y={-224} width={178} height={122} fill="#1d1a2b" />
              <FlagArt name="Soviet Union" x={0} y={-220} w={170} h={114} />
            </g>
          ) : null)} />
          <On at={[50.9, 42.0]} draw={(x, yy) => <g transform={`translate(${x} ${yy}) scale(${0.95 - 0.4 * wide}) translate(${-x} ${-yy})`}><Table x={x} y={yy} k={m.pop(ta)} hit={be} /></g>} />
          <MapLabel at={[51.6, 39.9]} text="CASPIAN" size={54} k={m.pop(ta + 6)} hit={ap} />
        </CaspianMap>
      </View>
      <DateFlyIn text={y} start={be} x={540} y={330} size={210} />
    </Stage>
  );
};
export default Talks;
