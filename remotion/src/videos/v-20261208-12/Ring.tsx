// "Its neighbours would line its whole west and south, from Norway in the north-west to Vietnam in the south." The
// land neighbours light one by one in an open arc down the west and along the south; Norway and Vietnam trace with
// their flags; the Arctic and Pacific coasts stay open.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import type { Fill } from "../../flat/map";
import { AMap, SEA, WIDE, camMix, pairColors } from "./props";

const ARC = ["Norway", "Finland", "Estonia", "Latvia", "Lithuania", "Poland", "Belarus", "Ukraine", "Georgia", "Azerbaijan", "Kazakhstan",
  "Kyrgyzstan", "Tajikistan", "Afghanistan", "Pakistan", "India", "Nepal", "Bhutan", "Myanmar", "Laos", "Vietnam", "North Korea", "Mongolia"];

const Ring: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ne = m.at("neighbours", 2), li = m.at("line", 12), wh = m.at("whole", 22), we = m.at("west", 30), no = m.at("norway", 50), vi = m.at("vietnam", 86), s2 = m.at("south2", 104);
  const run = m.lerp([ne, vi], [0, 1]);
  const cam = camMix(WIDE, { center: [70, 52], scale: 560 }, m.lerp([no - 6, no + 10], [0, 1]) * (1 - m.lerp([vi - 20, vi], [0, 1])));
  const colors: Record<string, Fill> = { ...pairColors(1) };
  ARC.forEach((n, i) => {
    const k = Math.max(0, Math.min(1, run * ARC.length - i));
    colors[n] = { fill: "#f2c94c", k, lift: 0.25 * k * (1 + Math.sin(m.t / 8 + i)) * 0.5 + 0.4 * m.pulse(s2, 16) };
  });
  colors.Norway = { fill: "#ba0c2f", k: 1, flag: "Norway", trace: m.lerp([no, no + 20], [0, 1]) };
  colors.Vietnam = { fill: "#da251d", k: 1, flag: "Vietnam", trace: m.lerp([vi, vi + 20], [0, 1]) };
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <AMap cam={cam} colors={colors}>
          <MapLabel at={[12, 64]} text="NORWAY" size={48} k={m.pop(no)} hit={no} />
          <MapLabel at={[106, 14]} text="VIETNAM" size={48} k={m.pop(vi)} hit={vi} />
          <MapLabel at={[100, 80]} text="ARCTIC" size={46} k={m.pop(li)} hit={m.pulse(s2, 4) > 0 ? s2 : we} />
        </AMap>
      </View>
    </Stage>
  );
};
export default Ring;
