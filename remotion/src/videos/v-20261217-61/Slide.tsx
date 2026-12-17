// "सबसे दक्षिणी कन्याकुमारी? वो पहुँचेगी लद्दाख के लेह से भी ऊपर।" From the day beat's wide frame the camera runs down the
// moved India to its southern tip on "कन्याकुमारी" (a gold ring loops the tip, its tag drops). "पहुँचेगी": the tip glides
// the last bit north. "लद्दाख": home India's Ladakh, just below, paints green and its tag drops. "लेह": Leh's pin drops
// and Leh's latitude line runs across the frame in white. "ऊपर।": the camera pushes in and a gold arrow springs from Leh's
// line up to the tip: India's south end now sits above Leh.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { LatRing } from "../../flat/polar";
import { Arctic, F, GOLD, KANYA, LEH, Moved, OnMap, RUS, Tag, UpArrow, lerpFrame, moved } from "./props";

const smooth = (x: number) => x * x * (3 - 2 * x);

const Slide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ka = m.at("kanya", 35), pa = m.at("pahunchegi", 69), la = m.at("ladakh", 84), le = m.at("leh", 102), up = m.at("upar", 122);
  const frame = lerpFrame(lerpFrame(F.dayWide, F.kanya, m.lerp([0, ka + 24], [0, 1], smooth)), F.kanyaClose, m.lerp([le, up + 8], [0, 1], smooth));
  const k = 0.97 + 0.03 * m.lerp([pa, pa + 16], [0, 1]);
  const tip = moved(KANYA, k);
  const green = m.lerp([la, la + 10], [0, 1]);
  return (
    <Stage p={p} bg="#2a5677" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.02 * m.pulse(up + 4, 10)}>
        <Arctic frame={frame} home={1} homeFill={{ Ladakh: green > 0.5 ? "#5fbf8f" : "#f3ead6" }} colors={{ Russia: { fill: RUS, flag: "Russia", k: 1 } }}>
          <Moved k={k} o={0.94} edge={0.25 + 0.6 * m.pulse(up + 4, 14)} />
          <LatRing lat={LEH[1]} from={62} k={m.lerp([le, le + 18], [0, 0.09])} color="#ffffff" width={16} dash={false} />
          <OnMap at={LEH}>{(x, y) => <Alive x={x} y={y} k={m.pop(le, 9)} hit={up} idle={0.4} ring="#ffffff" ringR={30}><circle cx={x} cy={y} r={17} fill="#e8453c" stroke={INK} strokeWidth={6} /></Alive>}</OnMap>
          <OnMap at={LEH}>{(x, y) => <Alive x={x + 210} y={y + 90} k={m.pop(le + 2, 9)} idle={0.6}><Tag x={x + 210} y={y + 90} k={1} text="लेह" bg="#ffffff" size={64} /></Alive>}</OnMap>
          <OnMap at={[77.0, 33.6]}>{(x, y) => <Alive x={x - 230} y={y + 110} k={m.pop(la, 9)} idle={0.6}><Tag x={x - 230} y={y + 110} k={1} text="लद्दाख" bg="#5fbf8f" size={58} /></Alive>}</OnMap>
          <OnMap at={tip}>{(x, y) => (
            <g>
              <Ring x={x} y={y - 18} r={62} k={m.lerp([ka, ka + 12], [0, 1])} hit={pa} color={GOLD} width={10} />
              <Alive x={x - 60} y={y - 150} k={m.pop(ka + 2, 9)} hit={up} idle={0.6}><Tag x={x - 60} y={y - 150} k={1} text="कन्याकुमारी" size={58} /></Alive>
            </g>
          )}</OnMap>
          <OnMap at={[LEH[0] + 2.2, LEH[1]]}>{(x, y) => (
            <OnMap at={[LEH[0] + 2.2, tip[1] + 1.0]}>{(_x2, y2) => <UpArrow x={x} y0={y} y1={y2} k={m.lerp([up, up + 10], [0, 1], (q) => 1 - (1 - q) ** 3)} t={m.t} />}</OnMap>
          )}</OnMap>
        </Arctic>
      </View>
    </Stage>
  );
};

export default Slide;
