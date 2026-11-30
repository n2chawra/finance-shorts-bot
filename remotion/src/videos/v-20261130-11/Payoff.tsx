// "So Rome, the city of the ancient Caesars, became Italy's capital only in {fact4}." Italy's flag fills the last
// hole round Rome; the Colosseum stands up; a laurel wreath circles it; a capital star stamps on Rome; the year sign
// lands on the figure and the camera pulls back to the whole boot.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BOOT, Colosseum, ItalyFlag, LAZIO, Map, On, Patch, ROME, Star, YearSign, mix } from "./props";

type Params = { fig?: { year?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const ro = m.at("rome", 4), ci = m.at("city", 18), ca = m.at("caesars", 40), cp = m.at("capital", 62), on = m.at("only", 80);
  const f = mix({ center: [12.5, 41.75], scale: 14000 }, BOOT, m.lerp([on - 2, on + 30], [0, 1]));
  const wreath = m.lerp([ca, ca + 16], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <ItalyFlag screen k={1} trace={m.lerp([on + 6, on + 36], [0, 1])} />
          <Patch id="lazP" ring={LAZIO} fill="#efd98f" k={1 - m.lerp([ro, ro + 14], [0, 1])} />
          <On at={ROME} draw={(x, y) => (
            <g>
              <Colosseum x={x} y={y + 20} s={220 * (1 - 0.6 * m.lerp([on, on + 24], [0, 1]))} k={m.pop(ci, 12)} />
              {wreath > 0 ? (
                <g opacity={wreath * (1 - m.lerp([on, on + 16], [0, 1]))}>
                  {Array.from({ length: 16 }).map((_, i) => {
                    const a = Math.PI * 0.15 + (i / 15) * Math.PI * 1.7 * wreath;
                    return <ellipse key={i} cx={x + Math.cos(a) * 170} cy={y - 40 + Math.sin(a) * 170} rx={26} ry={12} fill="#5aa35a" stroke="#1d1a2b" strokeWidth={3} transform={`rotate(${(a * 180) / Math.PI + 90} ${x + Math.cos(a) * 170} ${y - 40 + Math.sin(a) * 170})`} />;
                  })}
                </g>
              ) : null}
              <Star x={x} y={y - 170 + 120 * m.lerp([on, on + 24], [0, 1])} r={70 * (1 - 0.4 * m.lerp([on, on + 24], [0, 1]))} k={m.pop(cp, 10)} />
            </g>
          )} />
          <MapLabel at={[ROME[0] + 0.02, ROME[1] - 0.22]} text="ROME" size={60} k={m.pop(ro + 2, 12) * (1 - m.lerp([on, on + 10], [0, 1]))} />
          <MapLabel at={[12.0, 43.6]} text="CAPITAL" size={60} k={m.pop(cp + 4, 12) * (1 - m.lerp([on + 10, on + 20], [0, 1]))} fill="#ffe08a" />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><YearSign text={year} k={m.pop(on - 4, 12)} flip={m.lerp([on - 4, on + 6], [0, 1])} label="CAPITAL IN" /></svg>
    </Stage>
  );
};
export default Payoff;
