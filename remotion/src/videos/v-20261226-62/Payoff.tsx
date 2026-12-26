// Payoff: "तो ज़मीन अब उनकी? नहीं। पट्टा हमेशा का, पर ज़मीन आज भी भारत की, पहरा बीएसएफ़ का।" The ground plan close
// on the strip with walkers crossing. On "ज़मीन" the strip lifts with a "?" over it; a "नहीं" stamp slams on "नहीं";
// the lease paper with its "हमेशा" stamp drops on "पट्टा"; on the second "ज़मीन" the strip lights saffron under a
// "भारत की ज़मीन" tag; a BSF post rises at the strip's end and its guard salutes on "पहरा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { Near, Paper, Plan, Post, SAFFRON, STRIP, Tag } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const za = m.at("y0", 14), na = m.at("y1", 46), pa = m.at("y2", 62), z2 = m.at("y3", 100), ph = m.at("y4", 138);
  const mx = (STRIP.x0 + STRIP.x1) / 2, my = (STRIP.y0 + STRIP.y1) / 2;
  // close on the strip; on the second "ज़मीन" the camera eases back a little so the post at its end comes into frame
  const wide = m.lerp([z2 - 2, ph + 6], [0, 1]);
  const lit = m.lerp([z2, z2 + 10], [0, 1]);
  return (
    <Stage p={p} bg="#cfe3a0" vignette={0.3}>
      <View zoom={1.16 - 0.06 * wide + 0.04 * m.pulse(na + 2, 8)} cx={mx + 30 * wide} cy={my - 150 + 90 * wide}>
        <Near s={1.5 - 0.1 * wide} cx={mx} cy={my}>
          <Plan t={m.t} tint={1 + 0.6 * m.pulse(z2 + 4, 12)} walk={1} walkS={1.6} q={m.pop(za, 10) * (1 - m.lerp([na, na + 8], [0, 1]))} glow={Math.max(lit, m.pulse(za + 4, 10))} />
          <Post x={905} y={930} k={m.lerp([ph - 4, ph + 10], [0, 1])} t={m.t} salute={m.lerp([ph + 6, ph + 14], [0, 1])} s={0.8} />
        </Near>
        <Stamp x={mx - 230} y={my - 300} text="नहीं" size={88} k={m.pop(na, 9)} out={pa + 24} />
        <Paper x={mx + 200} y={my - 470} k={m.pop(pa, 10)} title="पट्टा" value="हमेशा" w={280} hit={z2} />
        <Alive x={mx - 188} y={my + 113} hit={ph + 2}><Tag x={mx - 188} y={my + 113} k={m.pop(z2, 10)} text="भारत की ज़मीन" bg={SAFFRON} fg="#ffffff" size={50} /></Alive>
        <Tag x={935} y={985} k={m.pop(ph + 4, 10)} text="बीएसएफ़" bg="#5d6e45" fg="#ffffff" size={54} />
      </View>
    </Stage>
  );
};
export default Payoff;
