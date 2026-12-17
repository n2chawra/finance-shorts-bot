// "उसके ठीक ऊपर आर्कटिक सर्कल, जिसके पार सर्दियों में ऐसे दिन आते हैं, जब सूरज उगता ही नहीं।" Close on the moved India's
// top. "थोड़ा": a dashed gap marker rises from the tip. "आर्कटिक": the icy Arctic Circle ring draws across just above the
// tip, the gap marker squeezing short, and on "सर्कल" its name tag drops onto it. "पार": the camera eases back while the
// cap beyond the line slowly sinks into night. "सर्दियों": snow starts falling. "दिन": a big low winter sun rises just
// above the icy line, glowing. "सूरज": it sinks back below the line and its glow dies. "नहीं": stars come out over the
// polar night.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Rain } from "../../flat/nature";
import { LatRing } from "../../flat/polar";
import { Arctic, F, GOLD, ICE, Moved, NightCap, OnMap, RUS, TIP, Tag, lerpFrame, moved, rngStars } from "./props";

const smooth = (x: number) => x * x * (3 - 2 * x);

const Arctic_: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const th = m.at("theek", 20), ar = m.at("arctic", 45), ci = m.at("circle", 67), pa = m.at("paar", 100), sa = m.at("sardi", 108), di = m.at("din", 134), su = m.at("suraj", 170), na = m.at("nahi", 195);
  const frame = lerpFrame(F.tipClose, F.arctic, m.lerp([pa - 10, pa + 34], [0, 1], smooth));
  const tp = moved(TIP);
  const night = m.lerp([pa, pa + 50], [0, 0.75], smooth) + m.lerp([su, na + 10], [0, 0.25], smooth);
  const rise = m.lerp([di, di + 18], [0, 1], (q) => 1 - (1 - q) ** 3);
  const sink = m.lerp([su, su + 28], [0, 1], smooth);
  const stars = m.lerp([na - 6, na + 14], [0, 1]);
  return (
    <Stage p={p} bg="#2a5677" vignette={0.3}>
      <View zoom={1.04 + m.wave(90, 0.008) - 0.02 * m.lerp([pa, pa + 34], [0, 1], smooth)}>
        <Arctic frame={frame} home={1} colors={{ Russia: { fill: RUS, flag: "Russia", k: 1 } }}>
          <Moved k={1} edge={0.6} />
          <NightCap lat={66.56} k={night} />
          <LatRing lat={66.56} from={40} k={m.lerp([ar, ar + 24], [0, 0.2]) + m.lerp([pa, pa + 40], [0, 0.8])} color={ICE} width={14} />
          <OnMap at={tp}>{(x, y) => {
            const gapK = m.lerp([th, th + 10], [0, 1]), squeeze = 1 - 0.45 * m.lerp([ar + 6, ar + 20], [0, 1]);
            const top = y - 150 * squeeze * gapK;
            return (
              <g>
                {gapK > 0 ? <g opacity={1 - m.lerp([pa, pa + 12], [0, 1])}>
                  <line x1={x} y1={y - 10} x2={x} y2={top} stroke={INK} strokeWidth={16} strokeLinecap="round" opacity={0.5} />
                  <line x1={x} y1={y - 10} x2={x} y2={top} stroke={GOLD} strokeWidth={10} strokeDasharray="14 10" strokeLinecap="round" />
                  <line x1={x - 34} y1={top} x2={x + 34} y2={top} stroke={GOLD} strokeWidth={10} strokeLinecap="round" />
                </g> : null}
                <Alive x={x - 140} y={y - 300} k={m.pop(ci, 9)} hit={pa} idle={0.6}><Tag x={x - 140} y={y - 300} k={1} text="आर्कटिक सर्कल" bg={ICE} size={60} /></Alive>
              </g>
            );
          }}</OnMap>
          <OnMap at={[73, 66.56]}>{(x, y) => {
            const sy = y - 40 - 150 * rise + 230 * sink;
            return m.t >= di ? (
              <g opacity={1 - 0.85 * sink}>
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (i / 12) * Math.PI * 2 + m.t / 40, r0 = 92, r1 = 130 + 10 * Math.sin(m.t / 5 + i);
                  return <line key={i} x1={x + 260 + r0 * Math.cos(a)} y1={sy + r0 * Math.sin(a)} x2={x + 260 + r1 * Math.cos(a)} y2={sy + r1 * Math.sin(a)} stroke="#ffcf5a" strokeWidth={10} strokeLinecap="round" opacity={0.8 * (1 - sink)} />;
                })}
                <circle cx={x + 260} cy={sy} r={120} fill="#ffb347" opacity={0.28} />
                <circle cx={x + 260} cy={sy} r={74} fill="#ffcf5a" stroke={INK} strokeWidth={7} />
              </g>
            ) : null;
          }}</OnMap>
        </Arctic>
        {rngStars(50).map(([x, y, r], i) => <circle key={i} data-probe="skip" cx={x} cy={y} r={r * (1 + 0.3 * Math.sin(m.t / 6 + i))} fill="#ffffff" opacity={stars * 0.9} />)}
        <Rain t={m.t} k={m.lerp([sa, sa + 14], [0, 1])} snow slant={0.15} h={1300} />
      </View>
    </Stage>
  );
};

export default Arctic_;
