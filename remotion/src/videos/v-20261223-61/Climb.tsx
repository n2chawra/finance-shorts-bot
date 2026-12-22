// "दिल्ली चढ़ेगी सीधे लिस्बन की लाइन तक, और मुंबई जा बैठेगी आज की दिल्ली से भी ऊपर!" Picks up the hook's flying India
// (beat 2 "act"). "दिल्ली": Delhi's pin punches and India slides on north, the camera riding with it. "लिस्बन": Lisbon's gold
// line glows and its tag hops at the left edge. "लाइन": Delhi's pin clicks onto the line with a ring and India sets down.
// "मुंबई": the moved Mumbai's pin and tag pop. "दिल्ली" (2nd): home Delhi's pin and its white latitude line on the ghost
// map below. "ऊपर!": a gold arrow bounces up from home Delhi's line to the moved Mumbai.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { ImpactRing, Alive } from "../../flat/life";
import { CityPin, DELHI, F, GOLD, LISBON, LatLine, Map, Moved, MUMBAI, OnMap, Tag, TipQ, VArrow, lerpFrame, moved, smooth } from "./props";
import { HOOK_END, HOOK_K } from "./Hook";

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const de = m.at("delhi", 2), li = m.at("lisbon", 24), ln = m.at("line", 40), mu = m.at("mumbai", 62), d2 = m.at("delhi2", 100), up = m.at("upar", 118);
  const k = HOOK_K + (1 - HOOK_K) * m.lerp([de, ln + 2], [0, 1], smooth);
  const start = HOOK_END;
  const frame = lerpFrame(lerpFrame(start, F.climb, m.lerp([de, li + 6], [0, 1], smooth)), { center: [76, 23.5] as [number, number], scale: 2300 }, m.lerp([mu - 8, mu + 22], [0, 1], smooth));
  const land = Math.max(0, m.t - ln), bump = m.t >= ln && land < 14 ? Math.sin((land / 14) * Math.PI) : 0;
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.012 * bump}>
        <Map frame={frame} home={1}>
          <LatLine lat={LISBON[1]} k={1} width={10 + 6 * m.pulse(li + 2, 12)} />
          <LatLine lat={DELHI[1]} k={m.lerp([d2, d2 + 16], [0, 1])} color="#ffffff" width={9} dash={false} />
          <LatLine lat={moved(MUMBAI, 1)[1]} k={m.lerp([up, up + 12], [0, 1])} color={GOLD} width={8} />
          <Moved k={k} lift={1 - 0.8 * m.lerp([ln, ln + 8], [0, 1])} ghost={0.9} edge={0.3} />
          <TipQ k={1} t={m.t} tipK={k} r={80} />
          <OnMap at={[30, LISBON[1]]}>{(x, y) => <Alive x={x} y={y - 80} k={m.pop(li, 9)} hit={ln} idle={0.6}><Tag x={x} y={y - 80} k={1} text="लिस्बन ←" bg={GOLD} size={56} /></Alive>}</OnMap>
          <OnMap at={moved(DELHI, k)}>{(x, y) => (
            <g>
              <circle cx={x} cy={y} r={24} fill="#e8453c" stroke="#0b1a2a" strokeWidth={6} transform={`translate(0 ${-8 * m.pulse(de + 2, 10)})`} />
              {m.t >= ln && m.t < ln + 20 ? <ImpactRing x={x} y={y} r={80} p={(m.t - ln) / 20} color={GOLD} flat={0.5} width={8} /> : null}
              <Tag x={x + 150} y={y + 70} k={1 - m.lerp([mu - 6, mu], [0, 1])} text="दिल्ली" />
            </g>
          )}</OnMap>
          <CityPin at={moved(MUMBAI, 1)} k={m.pop(mu, 9)} text="मुंबई" color={GOLD} bg={GOLD} dx={-60} dy={-110} size={62} />
          <CityPin at={DELHI} k={m.pop(d2, 9)} text="आज की दिल्ली" dx={150} dy={120} size={54} />
          <OnMap at={[DELHI[0] - 6.5, DELHI[1]]}>{(x, y) => (
            <OnMap at={[DELHI[0] - 6.5, moved(MUMBAI, 1)[1]]}>{(_x2, y2) => <VArrow x={x} y0={y} y1={y2 + 10} k={m.lerp([up, up + 10], [0, 1], (q) => 1 - (1 - q) ** 3)} t={m.t} />}</OnMap>
          )}</OnMap>
        </Map>
      </View>
    </Stage>
  );
};

export default Climb;
