// "पहले अपना भारत भरिए: भारत केरलम से {kic_ratio} बड़ा है।" The camera drops south to India on "पहले", India's official
// outline glows on "भारत", Keralams pour in from the south on "भरिए", the last fill the north on the second "भारत", the
// real Keralam flashes on "केरलम" (the camera then climbs the tiles north at 3.6 s and 4.6 s while the ratio is read),
// the ratio sign slams down on "बड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { IndiaLift, StateTiles } from "../../flat/india";
import { Arctic, F, GOLD, GREEN, GREEN2, HOME, IN_TILES, OnMap, RUS, Sign, lerpFrame, KTILT } from "./props";

type Params = { fig?: { ratio?: string } };

const India: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const pe = m.at("pehle", 0), bh = m.at("bharat", 10), bf = m.at("bhariye", 22), b2 = m.at("bharat2", 44), ke = m.at("keralam", 54), ba = m.at("bada", 70);
  const frame = lerpFrame(F.wide, F.india, m.lerp([pe - 2, pe + 18], [0, 1]));
  const pts = IN_TILES().slice().sort((a, b) => a[1] - b[1]);   // south to north
  const n = pts.length;
  const when = (i: number) => (i < n * 0.7 ? bf + (i / (n * 0.7)) * (b2 - bf) : b2 + ((i - n * 0.7) / (n * 0.3)) * 14);
  const glow = m.pulse(bh + 6, 22);
  // the figure is spoken between "केरलम से" and "बड़ा": its sign is on screen as it is heard
  const fig = ke + Math.round((ba - ke) * 0.33);
  // one push in on the real Keralam on its word, held, then eased back out as the ratio lands
  const push = m.lerp([ke - 2, ke + 16], [0, 1]) * (1 - m.lerp([fig - 2, fig + 24], [0, 1]));
  return (
    <Stage p={p} bg="#2d5b80" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(fig + 4, 10) + 0.26 * push} cx={540 - 70 * push} cy={960 + 220 * push}>
        <Arctic frame={frame} russia={{ fill: RUS }} india={glow > 0.2 ? { "Uttar Pradesh": "#ffe9a8", "Madhya Pradesh": "#ffe9a8", Rajasthan: "#ffe9a8", Maharashtra: "#ffe9a8" } : {}}>
          <StateTiles state="Kerala" tilt={KTILT} clip="India" at={pts} north={false} fill={(i) => (i % 2 ? GREEN : GREEN2)} drop={40} o={0.92} k={(i) => m.lerp([when(i), when(i) + 6], [0, 1])} />
          <Alive x={540} y={1300} hit={ke + 4}><IndiaLift state="Kerala" to={HOME} k={0} fill={m.pulse(ke + 4, 16) > 0.3 ? GOLD : GREEN} o={m.lerp([ke - 2, ke + 4], [0, 1])} /></Alive>
          <OnMap at={HOME}>{(x, y) => <Ring x={x} y={y} r={70} ry={150} k={m.lerp([ke, ke + 14], [0, 1])} hit={fig} out={ba + 10} color={GOLD} width={9} seed="inke" />}</OnMap>
        </Arctic>
      </View>
      <Alive x={540} y={330} hit={ba + 2}><Sign x={540} y={330} k={m.pop(fig, 10)} top="केरलम से" value={fg?.ratio ?? ""} fill={GREEN} /></Alive>
    </Stage>
  );
};

export default India;
