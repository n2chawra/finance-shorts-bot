// "In the War of the Pacific, Chile took the desert coast beyond its old border from Bolivia and Peru, stretching
// itself further up the map." Crossed sabres stamp on the Atacama; the old border at about 24° south shows dashed;
// Chile's colour spreads north past it over the desert as dunes and cacti pop up; Bolivia and Peru trace with their
// flags; the camera pulls back to show Chile's whole length.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Area, CHILE, CL_RED, Line, Map, NORTH, NORTH_GAIN, OLD_BORDER, On, SEA, Sabres, mix } from "./props";

const DUNES: [number, number][] = [[-69.4, -23.2], [-69.0, -21.8], [-69.8, -20.4], [-69.2, -19.2], [-68.6, -22.6]];

const Cactus: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q})`}>
      <path d={`M${-s * 1.4},0 Q0,${-s * 0.9} ${s * 1.4},0 Z`} fill="#e3b866" stroke="#3a2a1a" strokeWidth={3} />
      <rect x={-s * 0.12} y={-s * 1.2} width={s * 0.24} height={s * 1.0} rx={s * 0.12} fill="#5a9a4a" stroke="#3a2a1a" strokeWidth={3} />
      <rect x={-s * 0.42} y={-s * 0.9} width={s * 0.18} height={s * 0.42} rx={s * 0.09} fill="#5a9a4a" stroke="#3a2a1a" strokeWidth={3} />
    </g>
  );
};

const War: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wa = m.at("war", 2), ch = m.at("chile", 30), to = m.at("took", 40), de = m.at("desert", 50), co = m.at("coast", 60), bo = m.at("border", 76);
  const bl = m.at("bolivia", 90), pe = m.at("peru", 104), st = m.at("stretching", 116);
  const spread = m.lerp([to, bo + 6], [0, 1]);
  const f = st < m.end ? mix(NORTH, { center: [-69, -30], scale: 1700 }, m.lerp([st, st + 40], [0, 1])) : NORTH;
  return (
    <Stage p={p} bg={SEA} vignette={0.34}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{
          Chile: { fill: CL_RED, k: 1, flag: m.t >= bo ? "Chile" : undefined },
          Bolivia: { fill: "#f9e300", k: m.lerp([bl, bl + 10], [0, 1]), trace: m.lerp([bl, bl + 22], [0, 1]), flag: "Bolivia" },
          Peru: { fill: "#d91023", k: m.lerp([pe, pe + 10], [0, 1]), trace: m.lerp([pe, pe + 22], [0, 1]), flag: "Peru" },
        }}>
          <Area ring={NORTH_GAIN} fill="#e8d4a2" o={1 - spread} />
          <Line via={OLD_BORDER} k={m.lerp([ch, ch + 12], [0, 1])} color="#ffffff" width={8} dash="18 12" glow={m.pulse(bo, 16)} />
          {DUNES.map((d, i) => <On key={i} at={d} draw={(x, y) => <Cactus x={x} y={y} s={34} k={m.pop(de + i * 3)} />} />)}
          <On at={[-69.5, -21.3]} draw={(x, y) => <Sabres x={x} y={y} s={110} k={m.pop(wa)} glow={m.pulse(wa, 16)} />} />
          <MapLabel at={[-69.0, -24.8]} text="OLD BORDER" size={44} k={m.pop(ch + 6)} out={st} />
          <MapLabel at={[-71.8, -22.4]} text="ATACAMA" size={46} k={m.pop(co)} hit={co} out={st} />
          <MapLabel at={[-65.2, -18.2]} text="BOLIVIA" size={52} k={m.pop(bl + 6)} hit={bl} />
          <MapLabel at={[-73.2, -15.4]} text="PERU" size={52} k={m.pop(pe + 6)} hit={pe} />
          <MapLabel at={[-74.5, -20.5]} text="PACIFIC" size={46} k={m.pop(m.at("pacific", 14))} out={st} />
          <MapPin at={[-70.3, -18.4]} k={m.pop(m.at("further", 126))} hit={m.at("further", 126)} r={24} />
          <MapLabel at={[-75.2, -31]} text="CHILE" size={58} k={m.pop(m.at("map", 140))} hit={m.at("map", 140)} />
        </Map>
      </View>
    </Stage>
  );
};
export default War;
