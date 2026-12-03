// "So who gets the desert? The Sahara becomes one country, {sahara} square kilometres of sand, with no borders inside
// it." The camera flies south to Africa; a question mark pops over the desert; heat shimmers; the Sahara paints in as
// one block of sand, SAHARA writes on; a desert flag is planted; the sign drops in; dunes roll; the old border lines
// blow away like sand (no line is drawn inside the desert).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AFRICA, Biome, Map, On, Pole, QMark, SAHARA, SAND, Sign, mix } from "./props";

type Params = { fig?: { sahara?: string } };

const Sahara: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sahara = (p.beat.params as Params).fig?.sahara ?? "";
  const so = m.at("so", 2), wh = m.at("who", 8), de = m.at("desert", 20), sa = m.at("sahara", 34), on = m.at("one", 46), sq = m.at("square", 76), sn = m.at("sand", 90), bo = m.at("borders", 108);
  const f = mix({ center: [15, 30], scale: 330 }, AFRICA, m.lerp([so, de + 10], [0, 1]));
  const block = m.lerp([sa - 4, sa + 18], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.lerp([sn, sn + 30], [0, 0.08]) + m.wave(70, 0.008)}>
        <Map f={f} lon0={0} political={0.3 * (1 - block)}>
          <Biome id="sas" ring={SAHARA} color={SAND} k={block} from={[10, 24]} texture="dune" t={m.t + 2 * m.lerp([sn, sn + 30], [0, 30])} glow={m.pulse(sa + 10, 14) + m.pulse(bo, 14)} lift={m.lerp([on, on + 10], [0, 1])} />
          {[0, 1, 2, 3, 4].map((i) => <On key={i} at={[-4 + i * 8, 22 + (i % 2) * 3]} draw={(x, y) => {
            const k = m.lerp([bo + i * 2, bo + 20 + i * 2], [0, 1]);
            return k > 0 && k < 1 ? <path d={`M${x - 40 + 120 * k},${y} l60,-10`} stroke="#d39a3a" strokeWidth={6} strokeDasharray="10 10" opacity={1 - k} /> : null;
          }} />)}
          <MapLabel at={[12, 24.5]} text="SAHARA" size={80 + 8 * m.pulse(sa + 6, 12)} k={m.pop(sa, 12)} type={m.lerp([sa, sa + 12], [0, 1])} />
          <On at={[27, 21]} draw={(x, y) => <Pole x={x + 40} y={y} flag="desert" k={m.pop(on, 12)} t={m.t} s={1.6} />} />
          <On at={[10, 27]} draw={(x, y) => <g opacity={m.lerp([de, de + 8], [0, 0.6]) * (1 - m.lerp([sa, sa + 10], [0, 1]))}>
            {[0, 1, 2].map((i) => <path key={i} d={`M${x - 120 + i * 120},${y + 40} q10,-20 0,-40 t0,-40`} stroke="#fff3b0" strokeWidth={5} fill="none" transform={`translate(0,${-((m.t * 2 + i * 13) % 40)})`} />)}
          </g>} />
          <On at={[12, 33]} draw={(x, y) => <QMark x={x} y={y - 80} size={110} k={m.pop(wh, 12) * (1 - m.lerp([sa, sa + 8], [0, 1]))} t={m.t} />} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={540} y={430} label="KM² OF SAND" value={countText(sahara, m.lerp([sq, sq + 22], [0.5, 1]))} k={m.pop(sq - 2, 12)} pulse={m.pulse(sn, 10)} />
      </svg>
    </Stage>
  );
};
export default Sahara;
