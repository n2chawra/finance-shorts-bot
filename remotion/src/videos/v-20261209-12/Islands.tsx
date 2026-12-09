// "Thousands of islands on one side, one tiny city on the other." Indonesia's archipelago filling the frame, its
// islands lighting one after another, the big ones named, a bracket over it; a magnifier swings in on a speck: Monaco.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Alive } from "../../flat/life";
import { Map, On, SEA } from "./props";

const ISLES: [number, number][] = [[101.5, 0], [106, -2.2], [110, -7.3], [115.2, -8.4], [116.3, -8.6], [117.5, -8.8], [120, -9.7], [121, -8.6], [125, -9.2], [114, 1], [121, -2], [128, 1], [129.5, -3.2], [126.5, -3.3], [134, -1], [138, -4]];

const Islands: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const th = m.at("thousands", 2), is = m.at("islands", 12), on = m.at("one", 22), si = m.at("side", 28), ti = m.at("tiny", 40), ci = m.at("city", 48), ot = m.at("other", 56);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([0, m.end], [1.0, 1.06])}>
        <Map w={p.tl.width} h={p.tl.height} center={[118, -3]} scale={1300}
          colors={{ Indonesia: { fill: "#ce1126", k: 1, flag: "Indonesia", lift: 0.2 } }}>
          {ISLES.map((ll, i) => (
            <On key={i} at={ll} draw={(x, y) => {
              const f = th + (i * (is + 10 - th)) / ISLES.length;
              const k = m.lerp([f, f + 8], [0, 1]);
              return k > 0 ? <circle cx={x} cy={y} r={14 + 26 * (1 - k)} fill="none" stroke="#fff6c8" strokeWidth={6} opacity={0.4 + 0.6 * (1 - k)} /> : null;
            }} />
          ))}
          <MapLabel at={[101.5, 3.5]} text="SUMATRA" size={46} k={m.pop(is)} />
          <MapLabel at={[110, -10.5]} text="JAVA" size={46} k={m.pop(is + 5)} />
          <MapLabel at={[114, 4.5]} text="BORNEO" size={46} k={m.pop(is + 10)} />
          <On at={[96, 7]} draw={(x1, y1) => <On at={[141, 7]} draw={(x2) => {
            const k = m.lerp([on, si + 6], [0, 1]);
            const xe = x1 + (x2 - x1) * k;
            return k > 0 ? <path d={`M ${x1} ${y1 + 30} L ${x1} ${y1} L ${xe} ${y1} ${k >= 1 ? `L ${x2} ${y1 + 30}` : ""}`} fill="none" stroke="#ffd84a" strokeWidth={12} strokeLinecap="round" /> : null;
          }} />} />
        </Map>
        <Alive x={800} y={1120} k={m.pop(ti)} hit={ci} seed="glass" shadow={200}>
          <circle cx={800} cy={1120} r={150} fill="#e9dcc1" stroke={INK} strokeWidth={STROKE * 2.4} />
          <circle cx={800} cy={1120} r={150} fill="none" stroke="#c9ced6" strokeWidth={STROKE} />
          <path d="M 650 1160 Q 760 1120 800 1135 Q 860 1150 950 1110 L 950 1270 L 650 1270 Z" fill="#3a7ea3" />
          <line x1={906} y1={1226} x2={1000} y2={1320} stroke={INK} strokeWidth={34} strokeLinecap="round" />
          <circle cx={800} cy={1128} r={8} fill="#ce1126" stroke={INK} strokeWidth={3} opacity={m.t > ci ? 1 : 0} />
          {m.t > ot ? <g><line x1={800} y1={1128} x2={800} y2={1040} stroke={INK} strokeWidth={5} /><FlagArt name="Monaco" x={802} y={1040} w={72} h={48} k={m.lerp([ot, ot + 10], [0, 1])} /></g> : null}
        </Alive>
        {m.t > ci ? <text x={800} y={1000} fontFamily="Poppins" fontWeight={900} fontSize={52} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke">MONACO</text> : null}
      </View>
    </Stage>
  );
};
export default Islands;
