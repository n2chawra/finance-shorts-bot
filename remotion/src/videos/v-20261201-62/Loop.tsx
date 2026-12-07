// Loop: "आप सूरज पहले देखते हैं या बाद में? क्योंकि" The camera pulls out of Assam to all of India on "आप"; a sun bubble pops
// in the east on "पहले", a moon bubble in the west on "बाद"; on "क्योंकि" night slides back over the west and the sun sits
// on Arunachal's edge, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { At, Clock, F, GOLD, MapWith, Night, Sun, lerpF } from "./props";

const Bubble: React.FC<{ x: number; y: number; k: number; moon?: boolean; t: number }> = ({ x, y, k, moon = false, t }) => {
  if (k <= 0) return null;
  const s = 0.5 + 0.5 * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 10 + x) * 6}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <path d="M -30 80 L -50 130 L 20 80 Z" fill="#ffffff" stroke={INK} strokeWidth={STROKE * 0.8} />
      <circle r={110} fill="#ffffff" stroke={INK} strokeWidth={STROKE * 0.8} />
      {moon ? <path d="M 20 -55 A 60 60 0 1 0 20 55 A 45 45 0 1 1 20 -55 Z" fill="#c9d6ff" stroke={INK} strokeWidth={5} /> : <circle r={55} fill="#ffd84a" stroke={INK} strokeWidth={5} />}
    </g>
  );
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const aa = m.at("aap", 2), ph = m.at("pehle", 14), bd = m.at("baad", 28), ky = m.at("kyunki", 40);
  const f0 = lerpF(F.assam, F.wide, m.lerp([aa, aa + 18], [0, 1]));
  const night = m.lerp([ky - 6, m.end - 2], [0, 1]);
  const f = lerpF(f0, F.wide, night);
  const gone = 1 - m.lerp([ky, ky + 10], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} states={{ "Arunachal Pradesh": { fill: GOLD, lift: 0.3 }, Gujarat: { fill: "#5a86b8", k: night, lift: 0.2 }, Assam: { fill: "#7fd68f", k: 1 - night } }}>
          {night > 0 ? <Night lon={67 + (95 - 67) * night} t={m.t} o={0.46 * Math.min(1, night * 1.5)} /> : null}
          <At ll={[93.5, 26.2]}>{(x, y) => <Clock x={Math.min(x, 820)} y={y + 70} r={78} k={m.pop(ky, 10)} h={6} mi={0} />}</At>
          <At ll={[71.2, 22.4]}>{(x, y) => <Clock x={Math.max(x, 140)} y={y + 70} r={78} k={m.pop(ky + 3, 10)} h={6} mi={0} bg="#dfe8ff" />}</At>
          <At ll={[96.2, 30.2]}>{(x, y) => <Sun x={Math.min(x, 860)} y={y - 40} r={70} k={0.55 + 0.45 * (1 - night)} t={m.t} />}</At>
        </MapWith>
      </View>
      <g opacity={gone}>
        <Bubble x={790} y={520} k={m.pop(ph, 10)} t={m.t} />
        <Bubble x={250} y={520} k={m.pop(bd, 10)} moon t={m.t} />
      </g>
    </Stage>
  );
};
export default Loop;
