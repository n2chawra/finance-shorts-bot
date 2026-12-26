// Tip: "सिरा कश्मीर जा लगा, पूँछ अब भी समंदर में! तो भारत ढक गया?" Argentina's north tip touches Kashmir on "कश्मीर" and a
// flag plants there; the camera pulls back to all of India on "पूँछ" and the tail in the sea glows; ripples ring round it
// on "समंदर".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, ImpactRing, Ring } from "../../flat/life";
import { Txt } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Argentina, F, IndiaView, KASHMIR, LAT, Meter, OnMap, Rim, TUBE, Tag, lerpFrame } from "./props";

const Tip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ka = m.at("t0", 4), pu = m.at("t1", 26), sa = m.at("t2", 42), dk = m.at("t3", 60);
  const lat = 18 + (LAT.laid - 18) * m.lerp([0, ka + 4], [0, 1]);
  const frame = lerpFrame(F.north, F.wide, m.lerp([pu - 4, pu + 24], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.01) + 0.03 * m.pulse(ka + 2, 8)}>
        <IndiaView frame={frame} t={m.t}>
          <Rim k={1} o={0.55} />
          <Argentina lat={lat} lift={0.2 + 0.5 * m.pulse(ka + 2, 10) + 0.35 * m.pulse(dk + 4, 12)} hit={ka + 2} />
          <OnMap at={KASHMIR}>{(x, y) => {
            const k = m.pop(ka, 10);
            return k > 0 ? (
              <g transform={`translate(${x} ${y - (1 - Math.min(1, k)) * 80})`} opacity={Math.min(1, k * 2)}>
                <line x1={0} y1={0} x2={0} y2={-120} stroke="#2b2b2b" strokeWidth={8} />
                <g transform="translate(0 -120)"><FlagArt name="Argentina" x={0} y={0} w={110} h={72} /></g>
              </g>
            ) : null;
          }}</OnMap>
          <OnMap at={KASHMIR}>{(x, y) => <ImpactRing x={x} y={y} r={50} p={(m.t - ka) / 16} color="#ffd84a" width={10} />}</OnMap>
          <OnMap at={KASHMIR}>{(x, y) => <Tag x={x - 200} y={y - 60} k={m.pop(ka + 4, 10)} text="कश्मीर" size={52} />}</OnMap>
          {/* the tail hanging in the sea below Kanyakumari */}
          <OnMap at={[76.5, 1.5]}>{(x, y) => (
            <g>
              <Ring x={x} y={y} r={90} ry={130} k={m.lerp([pu, pu + 14], [0, 1])} color="#ffd84a" hit={sa + 2} />
              <Ring x={x} y={y} r={60 + 80 * m.lerp([sa, sa + 30], [0, 1])} ry={90 + 100 * m.lerp([sa, sa + 30], [0, 1])} k={m.lerp([sa, sa + 4], [0, 1]) * (1 - m.lerp([sa + 20, sa + 34], [0, 1]))} color="#cfeeff" width={6} glow={false} />
              <Tag x={x + 60} y={Math.min(y + 150, 1400)} k={m.pop(pu + 6, 10)} text="पूँछ समंदर में" bg="#ffffff" size={50} />
            </g>
          )}</OnMap>
        </IndiaView>
        {m.t >= dk - 2 ? (
          <Alive x={560} y={860} k={m.pop(dk - 2, 10)} hit={dk + 6}>
            <g transform={`rotate(${8 * Math.sin((m.t - dk) / 4) * Math.max(0, 1 - (m.t - dk) / 24)} 560 860)`}>
              <circle cx={560} cy={860} r={110} fill="#ffffff" stroke="#1b2733" strokeWidth={8} />
              <Txt x={560} y={868} size={150} fill="#e8453c" weight={900}>?</Txt>
            </g>
          </Alive>
        ) : null}
        <Meter id="land" x={TUBE.land} k={1} level={0.48 + 0.18 * m.lerp([0, ka + 4], [0, 1])} t={m.t} label="ज़मीन" hit={dk + 2} jolt={m.lerp([dk, dk + 4], [0, 1]) * (1 - m.lerp([dk + 8, dk + 20], [0, 1]))} />
        <Meter id="people" x={TUBE.people} k={1} level={0} t={m.t} label="लोग" color="#f2a33a" q={1} />
      </View>
    </Stage>
  );
};
export default Tip;
