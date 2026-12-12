// "पूरब में बंगाल तक, दक्षिण में कर्नाटक तक, और पश्चिम में?" The ochre empire spreads east from Patna on "पूरब", reaches
// Bengal (West Bengal traced) on "बंगाल", pours south on "दक्षिण", reaches Karnataka (traced) on "कर्नाटक", the compass
// needle swings west on "और", the camera swings west with a question badge on "पश्चिम".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { MapPin } from "../../flat/map";
import { RegionFill } from "../../flat/studied";
import { Badge, Empire, F, GOLD, Map, OnMap, PATNA, dirs, lerpFrame } from "./props";

const Compass: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={92} fill="#fff8e6" stroke={INK} strokeWidth={STROKE} />
    <circle r={70} fill="none" stroke={INK} strokeWidth={3} opacity={0.4} />
    <g transform={`rotate(${a})`}>
      <path d="M 0 -72 L 16 0 L 0 72 L -16 0 Z" fill="#d8432f" stroke={INK} strokeWidth={4} />
      <path d="M 0 0 L 16 0 L 0 72 L -16 0 Z" fill="#ffffff" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

const Grow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pu = m.at("purab", 0), bg = m.at("bangal", 12), da = m.at("dakshin", 26), ka = m.at("karnataka", 40), au = m.at("aur", 52), pa = m.at("pashchim", 60);
  const frame = lerpFrame(F.grow, { center: [72, 25], scale: 1900 }, m.lerp([pa - 2, pa + 20], [0, 1]));
  const e = m.lerp([pu - 4, bg + 8], [0.08, 0.32]), s = m.lerp([da - 4, ka + 8], [0.08, 0.36]);
  const needle = m.lerp([pu, pu + 10], [0, 90]) + m.lerp([da, da + 10], [0, 90]) + m.lerp([au, au + 12], [0, 90]);
  return (
    <Stage p={p} bg="#1d3a52" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map frame={frame} states={{
          Bihar: { fill: GOLD, lift: 0.5 },
          "West Bengal": { fill: "#f6d38a", k: 0, trace: m.lerp([bg, bg + 24], [0, 1]) },
          Karnataka: { fill: "#f6d38a", k: 0, trace: m.lerp([ka, ka + 24], [0, 1]) },
        }}>
          <Empire reach={dirs(e, s, 0.08 + 0.04 * m.pulse(pa + 4, 14), 0.08 + e * 0.3)} />
          {/* studied territory-fill-anim: the empire's reach fills each region on its word */}
          <RegionFill state="West Bengal" color="#e0a43a" start={bg} />
          <RegionFill state="Karnataka" color="#e0a43a" start={ka} />
          <MapPin at={PATNA} k={1} color="#d8432f" hit={pu + 2} />
          <OnMap at={[67.5, 25.5]}>{(x, y) => <Alive x={x} y={y} hit={pa + 6}><Badge x={x + 40} y={y - 60} k={m.pop(pa, 9)} t={m.t} /></Alive>}</OnMap>
        </Map>
      </View>
      <Alive x={800} y={420} hit={au + 4}><Compass x={800} y={420} a={needle} /></Alive>
    </Stage>
  );
};

export default Grow;
