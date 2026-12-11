// Turn: "और इस फ़ॉर्मूले में पहली बार जुड़ा, देश की जीडीपी में स्टेट का योगदान, {fact11}।" The formula board swings down
// over the west coast in warm light on "फ़ॉर्मूले": a new slot opens on "पहली", the GDP bar slides in on "जुड़ा", a 'नया' stamp slams on
// "जीडीपी", the bar fills on "योगदान".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { BG, F, FormulaBoard, MapView, NORTH_C, SOUTH_C, camera, lit, nudge } from "./props";

type Params = { fig?: { gdp?: string; income?: string } };

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gdp = (p.beat.params as Params).fig?.gdp ?? "";
  const income = (p.beat.params as Params).fig?.income ?? "";
  const am = m.at("aamdani", 20), fq = m.at("farq", 30), p2 = m.at("par2", 60);
  const pr = m.at("par", 2), ph = m.at("pehli", 16), jd = m.at("juda", 30), gd = m.at("gdp", 44), yg = m.at("yogdan", 62);
  const frame = nudge(camera(m, [[0, F.india], [ph, F.south]]), m, [3.4, 4.5, 8.2], p.fps);
  const drop = m.lerp([p2, p2 + 12], [0, 60]);
  return (
    <Stage p={p} bg={m.t > p2 ? "#2a1d14" : BG} vignette={0.4}>
      <View zoom={1.02 + m.wave(70, 0.01)}>
        <MapView t={m.t} frame={frame} dim={0.6} states={{
          ...lit(["Uttar Pradesh", "Bihar"], NORTH_C, { lift: 0.1 + 0.4 * m.pulse(fq + 6, 16) }),
          ...lit(["Karnataka", "Kerala"], SOUTH_C, { lift: 0.1 }),
        }} />
      </View>
      <g transform={`translate(0 ${drop})`}>
        <FormulaBoard x={540} y={300} k={m.pop(pr - 6, 10)} hit={jd} bars={[
          { label: "आमदनी का फ़र्क़", fig: income, k: m.lerp([am, am + 20], [0, 1]), color: "#7fd0a8", hit: am + 20 },
          { label: "जीडीपी में योगदान", fig: gdp, k: m.lerp([yg, yg + 18], [0, 1]), color: "#ffb86b", isNew: m.lerp([ph, jd + 8], [0, 1]), hit: yg + 18 },
        ]} />
        {m.t >= gd - 2 ? <Stamp x={820} y={670} text="नया" size={60} k={m.pop(gd - 2, 6)} hit={gd + 4} rot={10} /> : null}
      </g>
    </Stage>
  );
};
export default Turn;
