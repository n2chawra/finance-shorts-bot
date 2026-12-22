// "Head south: its orange hides a surprise."
// The flipped flag (Ireland's, seen from behind) drops in from the top where the last beat sent it and flies south,
// banking gently, its shadow sliding over the map below: on "Head" the map starts sliding up under it from the
// Mediterranean; a compass arrow points down on "south" and SAHARA writes on as the flag crosses the sand. On "orange"
// the green and white dim and its orange stripe lights from inside; on "surprise" a big ? bursts out of the orange,
// spins and settles on it as the camera eases in close.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Glow, ImpactRing, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { IE, INKC, NightMap, Q, SEA, camMix } from "./props";

const Which: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const he = m.at("head", 2), so = m.at("south", 8), sa = m.at("south", 8) + 8, or = m.at("orange", 36), su = m.at("surprise", 52);
  const cam = camMix({ center: [5, 40], scale: 1000 }, { center: [-2, 14], scale: 1150 }, m.lerp([he - 4, su + 6], [0, 1]));
  const W = 560, H = 280;
  const drop = m.lerp([0, he + 8], [0, 1], (x) => 1 - Math.pow(1 - x, 3));
  const fx = 260 + 20 * Math.sin(m.t / 9), fy = -300 + 1220 * drop + 10 * Math.sin(m.t / 7);
  const bank = 8 * (1 - drop) + 3 * Math.sin(m.t / 8);
  const onOr = m.lerp([or - 2, or + 8], [0, 1]);
  const qk = m.pop(su, 9, 160);
  const zoom = 1.04 + m.lerp([su - 2, su + 14], [0, 0.14]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={zoom} cx={m.lerp([su - 2, su + 14], [540, 380])} cy={m.lerp([su - 2, su + 14], [960, 1000])}>
        <NightMap w={p.tl.width} h={p.tl.height} cam={cam} colors={{ Algeria: { fill: "#e4c58a", k: m.lerp([sa - 2, sa + 8], [0, 1]) }, Mali: { fill: "#e4c58a", k: m.lerp([sa, sa + 10], [0, 1]) }, Niger: { fill: "#e4c58a", k: m.lerp([sa + 2, sa + 12], [0, 1]) } }}>
          <MapLabel at={[2, 23]} text="SAHARA" size={72} fill="#fff3d6" k={m.pop(sa)} hit={sa} />
        </NightMap>
        <ellipse cx={fx + W / 2 + 60} cy={fy + H + 130} rx={W * 0.45} ry={40} fill="#000000" opacity={0.25 * drop} />
        <g transform={`translate(${fx + W / 2} ${fy + H / 2}) rotate(${bank}) translate(${-W / 2} ${-H / 2})`}>
          <rect x={-6} y={-6} width={W + 12} height={H + 12} fill={INKC} />
          <g transform={`translate(${W} 0) scale(-1 1)`}><FlagArt name={IE} x={0} y={0} w={W} h={H} /></g>
          <rect x={W / 3} y={0} width={(2 * W) / 3} height={H} fill="#0b1224" opacity={0.45 * onOr} />
          <Glow x={W / 6} y={H / 2} r={200} ry={230} color="#ffa030" o={0.9 * onOr} />
          <ImpactRing x={W / 6} y={H / 2} r={90} p={m.lerp([su, su + 14], [0, 1])} color="#ffd84a" />
          <g transform={`translate(0 ${-200 * Math.max(0, 1 - qk)})`}>
            <Q x={W / 6} y={H / 2} s={210} k={qk} spin={m.lerp([su, su + 14], [-180, 0])} hit={su + 12} />
          </g>
        </g>
      </View>
      <FlowArrow from={[900, 520]} to={[900, 860]} k={m.lerp([so - 2, so + 10], [0, 1])} width={44} color="#ffd84a" hit={so + 10} out={or} />
    </Stage>
  );
};
export default Which;
