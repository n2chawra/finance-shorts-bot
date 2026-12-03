// Build: "फिर कुछ पल दादरा और नगर हवेली से।" The camera pushes on along the coast to the border where the line meets the
// small union territory; on "दादरा" it paints teal and traces; on "हवेली" the train crosses it and its name tag pops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { AT_STN, Board, COL, DNH, MH, MapWith, Route, SCALE, lerpF, on } from "./props";

const Label: React.FC<{ k: number }> = ({ k }) => {
  const xy = useAt()([73.05, 20.22]);
  if (!xy || k <= 0) return null;
  const x = Math.min(xy[0] + 230, 700);
  return (
    <g transform={`translate(${x} ${xy[1] - 40}) scale(${0.8 + 0.2 * Math.min(1, k)})`} opacity={Math.min(1, k * 2)}>
      <line x1={-200} y1={30} x2={xy[0] - x} y2={40} stroke={INK} strokeWidth={4} />
      <rect x={-200 + 6} y={-85 + 8} width={400} height={170} rx={18} fill={INK} opacity={0.35} />
      <rect x={-200} y={-85} width={400} height={170} rx={18} fill="#d4f5ee" stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={-30} size={60} fill={INK} weight={800}>दादरा और</Txt>
      <Txt x={0} y={34} size={60} fill={INK} weight={800}>नगर हवेली</Txt>
    </g>
  );
};

const Dnh: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ku = m.at("kuch", 2), da = m.at("dadra", 16), ha = m.at("haveli", 34);
  const f = lerpF(on(73.6, 19.6, SCALE.coast * 2.2, 160), on(73.1, 20.2, SCALE.coast * 6, 140), m.lerp([ku, da + 8], [0, 1]));
  const k = m.lerp([ku, m.end], [AT_STN[3]!, AT_STN[4]! - 0.02]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.02 * m.lerp([ha, m.end], [0, 1])}>
        <MapWith f={f} t={m.t} done={[MH]} cur={{
          [DNH]: { fill: COL[DNH]!, paint: m.lerp([da, da + 14], [0, 1]), lift: 0.45, trace: m.lerp([da, da + 22], [0, 1]), traceColor: "#ffffff" },
        }}>
          <Route k={k} ts={0.55} t={m.t} lights={0.8} />
          <Board i={3} k={1} />
          <Label k={m.pop(ha, 12)} />
        </MapWith>
      </View>
    </Stage>
  );
};
export default Dnh;
