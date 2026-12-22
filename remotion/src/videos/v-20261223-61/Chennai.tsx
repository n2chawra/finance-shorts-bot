// "चेन्नई जा पहुँचेगी ठीक भोपाल की लाइन पर। तो कन्याकुमारी?" "चेन्नई": the moved Chennai's pin and tag pop on the moved east
// coast. "पहुँचेगी": the camera follows it west across home Madhya Pradesh. "भोपाल": home Bhopal's pin drops (the camera
// closes in). "लाइन": Bhopal's white latitude line draws across and clicks onto the moved Chennai with a gold ring.
// "कन्याकुमारी?": the camera slides down to the big "?" over the moved tip, Kanyakumari's tag popping beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, FlowArrow, Ring } from "../../flat/life";
import { BHOPAL, CHENNAI, CityPin, F, GOLD, KANYA, LatLine, Map, Moved, OnMap, Tag, TipQ, lerpFrame, moved, smooth } from "./props";

const Chennai: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ch = m.at("chennai", 2), pa = m.at("pahunchegi", 20), bh = m.at("bhopal", 44), ln = m.at("line", 62), ka = m.at("kanya", 84);
  const a = { center: [80, 23] as [number, number], scale: 2800 }, b = { center: [78.8, 23.2] as [number, number], scale: 3700 };
  const c = { center: [77.6, 19.8] as [number, number], scale: 2800 };
  const frame = lerpFrame(lerpFrame(lerpFrame(F.south, a, m.lerp([0, pa], [0, 1], smooth)), b, m.lerp([bh - 8, bh + 18], [0, 1], smooth)), c, m.lerp([ka - 8, ka + 20], [0, 1], smooth));
  const mc = moved(CHENNAI, 1);
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map frame={frame} home={1} homeFill={{ "Madhya Pradesh": "#f7d9a8" }}>
          <LatLine lat={BHOPAL[1]} k={m.lerp([ln - 2, ln + 14], [0, 1])} color="#ffffff" width={9} dash={false} />
          <Moved k={1} ghost={0.9} edge={0.25} o={0.9} />
          <TipQ k={1} t={m.t} r={86} />
          {/* "पहुँचेगी": an arrow carries Chennai from its home on the coast up to where it lands */}
          <OnMap at={CHENNAI}>{(hx, hy) => <OnMap at={mc}>{(x, y) => <FlowArrow from={[hx, hy]} to={[x, y + 34]} k={m.lerp([ch + 4, pa + 10], [0, 1])} hit={pa} out={ln + 10} width={30} color={GOLD} />}</OnMap>}</OnMap>
          <OnMap at={CHENNAI}>{(x, y) => <circle cx={x} cy={y} r={16 * m.pop(ch + 2, 8) * (1 - m.lerp([ln, ln + 10], [0, 1]))} fill="#ffffff" stroke="#0b1a2a" strokeWidth={5} />}</OnMap>
          <CityPin at={mc} k={m.pop(ch, 9)} text="चेन्नई" color={GOLD} bg={GOLD} dx={-40} dy={-100} />
          <OnMap at={mc}>{(x, y) => <Ring x={x} y={y} r={60} k={m.lerp([ln + 6, ln + 18], [0, 1])} hit={ka} color={GOLD} width={10} />}</OnMap>
          <CityPin at={BHOPAL} k={m.pop(bh, 9)} text="भोपाल" dx={-170} dy={-10} />
          <OnMap at={moved(KANYA, 1)}>{(x, y) => <Alive x={x + 60} y={y + 110} k={m.t >= ka ? 1 : 0} enter={ka} idle={0.6}><Tag x={x + 60} y={y + 110} k={1} text="कन्याकुमारी?" size={58} /></Alive>}</OnMap>
        </Map>
      </View>
    </Stage>
  );
};

export default Chennai;
