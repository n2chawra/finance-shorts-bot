// "Chile is a snake, sliding down the whole side of South America."
// Close on the Pacific coast: Chile's border traces and its long strip lifts off the coast on "Chile", a snake head
// with eyes and a flicking forked tongue grows on its northern tip on "snake", it sways and slides south with the
// camera on its head on "sliding", and the camera pulls back to the whole continent on "coast".
import React, { useContext } from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Cutout } from "../../flat/shapes";
import { MapCtx } from "../../flat/map";
import { DayMap, Eye, Parts, Tag, ext, outlinePts } from "./props";

const SIZE = 1250;

const SnakeOnMap: React.FC<{ m: ReturnType<typeof motion> }> = ({ m }) => {
  const map = useContext(MapCtx);
  const home = map?.proj([-71.5, -36]) ?? [540, 1000];
  const ch = m.at("chile", 2), sn = m.at("snake", 14), sl = m.at("sliding", 26);
  const lift = m.lerp([ch, ch + 16], [0, 1]);
  const x = home[0] - 130, y = home[1] - 40 + m.lerp([sl, sl + 40], [0, 120]);
  const sway = m.t > sl ? Math.sin((m.t - sl) / 7) * 3 : 0;
  const pts = outlinePts("Chile", SIZE);
  const head = ext(pts, -90);
  const hk = m.lerp([sn, sn + 10], [0, 1]);
  const flick = (Math.floor(m.t / 6) % 3 === 0 ? 1 : 0.4) * hk;
  return (
    <g transform={`rotate(${sway} ${x} ${y})`}>
      <Cutout name="Chile" x={x} y={y} size={SIZE} k={lift} fill="#8a6bbf" idle={0} />
      <Parts x={x} y={y - 40 * m.pulse(m.at("most", sl + 30) + 4, 8)} o={hk}>
        <ellipse cx={head[0] + 6} cy={head[1] + 20} rx={70 * hk} ry={86 * hk} fill="#8a6bbf" stroke={INK} strokeWidth={7} />
        <path d={`M ${head[0] + 6} ${head[1] - 60} l 0 ${-80 * flick} l -20 -28 M ${head[0] + 6} ${head[1] - 60 - 80 * flick} l 20 -28`} stroke="#d9302a" strokeWidth={8} fill="none" strokeLinecap="round" />
        <Eye x={head[0] - 20} y={head[1] + 4} r={24} look={[0, -1]} blink={m.pulse(m.at("most", sl + 30) + 2, 4)} />
        <Eye x={head[0] + 32} y={head[1] + 4} r={24} look={[0, -1]} blink={m.pulse(m.at("most", sl + 30) + 2, 4)} />
      </Parts>
      <Tag x={x + 210} y={y - SIZE * 0.25} text="CHILE" k={m.pop(ch + 8)} hit={sl} />
    </g>
  );
};

const Snake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sl = m.at("sliding", 26), am = m.at("coast", 60);
  const zoom = m.lerp([0, sl], [1.3, 1.22]) - m.lerp([am - 2, am + 16], [0, 0.22]);
  const cy = m.lerp([0, sl], [420, 520]) + m.lerp([sl, am], [0, 300]) + m.lerp([am - 2, am + 16], [0, 100]);
  const cx = m.lerp([am - 2, am + 16], [470, 540]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={zoom} cx={cx} cy={cy}>
        <DayMap center={[-62, -26]} scale={1150} colors={{ Chile: { fill: "#8a6bbf", trace: m.lerp([0, 18], [0, 1]) } }}>
          <SnakeOnMap m={m} />
        </DayMap>
      </View>
    </Stage>
  );
};
export default Snake;
