// "क्योंकि ये मैप गोल धरती को सपाट फैलाता है, और ऊपर की ज़मीन खिंचकर बड़ी हो जाती है।" A globe of the real world turns in on
// "क्योंकि", Greenland white and India saffron with their tags; its grid glows on "गोल"; on "सपाट" / "फैलाता" the round globe
// unrolls flat into the wall map's frame; the top rows light on "ऊपर"; on "खिंचकर" arrows pull them wide as the map turns
// into the school's Mercator map, and Greenland balloons on "बड़ी" while India stays the same.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { ALL_INDIA, BOX, Globe, OnMap, SAFFRON, Stretch as Pull, Tag, WALL, WallMap } from "./props";

const Stretch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ky = m.at("kyunki", 2), gol = m.at("gol", 10), sp = m.at("sapaat", 18), ph = m.at("phailata", 26), up = m.at("upar", 38), kh = m.at("khinchkar", 48), bd = m.at("badi", 58);
  const open = m.lerp([sp, ph + 18], [0, 1]);
  const merc = m.lerp([kh, kh + 20], [0, 1]);
  const lit = m.lerp([up, up + 10], [0, 1]) * (1 - 0.5 * merc);
  const grid = m.lerp([gol, gol + 12], [0, 1]) * (1 - open);
  const india = ALL_INDIA(SAFFRON);
  const glFill = { fill: "#ffffff", lift: 0.3 + 0.6 * m.pulse(bd + 4, 14) };
  const tags = (
    <>
      <OnMap at={[-41, 73]}>{(x, y) => <Tag x={x} y={y + 20} k={m.pop(ky, 10)} text="ग्रीनलैंड" size={48} />}</OnMap>
      <OnMap at={[80, 23]}>{(x, y) => <Tag x={x - 40} y={y - 110} k={m.pop(ky + 4, 10)} text="भारत" size={48} bg={SAFFRON} />}</OnMap>
    </>
  );
  return (
    <Stage p={p} bg="#0f1a2e" vignette={0.35}>
      <View zoom={1.0 + 0.1 * m.lerp([kh, kh + 20], [0, 1]) + m.wave(80, 0.008)} cy={m.lerp([kh, kh + 20], [960, 820])}>
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={(i * 431) % 1500 + 60} r={2 + (i % 3)} fill="#ffffff" opacity={0.5} />)}
        {merc < 1 ? (
          <g opacity={1 - merc}>
            <Globe cx={540} cy={880} r={400} open={open} lon={22 - 10 * (1 - m.lerp([ky, sp], [0, 1]))} gl={glFill} india={india}>{tags}</Globe>
          </g>
        ) : null}
        {merc > 0 ? (
          <g opacity={merc}>
            <WallMap gl={{ fill: "#ffffff", lift: 0.3 + 0.7 * m.pulse(bd + 4, 14) }} india={india} frame={false} center={WALL.center} scale={WALL.scale}>{tags}</WallMap>
          </g>
        ) : null}
        {grid > 0 ? [0.2, 0.4, 0.6, 0.8].map((f, i) => (
          <ellipse key={i} cx={540} cy={880} rx={400 * Math.sin(Math.PI * f)} ry={400} fill="none" stroke="#d9f0ff" strokeWidth={3} opacity={0.7 * grid} />
        )) : null}
        {lit > 0 ? [0, 1].map((i) => (
          <line key={i} x1={BOX.x} y1={BOX.y + 110 + i * 120} x2={BOX.x + BOX.w} y2={BOX.y + 110 + i * 120} stroke="#ffd84a" strokeWidth={8} strokeDasharray="22 14" opacity={lit} />
        )) : null}
        <Pull x={540} y={BOX.y - 70} w={BOX.w * 0.85} k={m.lerp([kh, kh + 16], [0, 1])} />
      </View>
    </Stage>
  );
};

export default Stretch;
