// "So two walls, the mountains and the sea, mostly made it thin. But what stretched it so far north?" Chile between
// the Andes ridge and the Pacific waves; each wall glows on its word; both press in and Chile squeezes thinner with a
// shake; the camera rises to the desert north and a question mark pops over it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Alive } from "../../flat/life";
import { Andes, CHILE, CL_RED, COAST, Map, NORTH, On, QMark, SEA, Waves, mix } from "./props";

const Squeeze: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const tw = m.at("two", 2), mo = m.at("mountains", 12), se = m.at("sea", 28), th = m.at("thin", 46), wh = m.at("what", 66), st = m.at("stretched", 74), no = m.at("north", 96);
  const f = mix(CHILE, { center: NORTH.center, scale: 2600 }, m.lerp([wh, st + 14], [0, 1], (x) => 1 - Math.pow(1 - x, 3)));
  const press = m.pulse(th, 18);
  const shake = Math.sin(m.t * 2.3) * 6 * press;
  return (
    <Stage p={p} bg={SEA} vignette={0.34}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <g transform={`translate(${shake} 0) translate(540 0) scale(${1 - 0.06 * press} 1) translate(-540 0)`}>
          <Map f={f} colors={{ Chile: { fill: CL_RED, k: 1, flag: "Chile", lift: 0.4 * press + 0.5 * m.pulse(st, 16) } }}>
            <g transform={`translate(${-30 * press} 0)`}><Andes k={1} glow={m.pulse(tw, 16) + m.pulse(mo, 20)} /></g>
            {COAST.slice(2, 15).map((c, i) => (
              <On key={i} at={[c[0] - 1.8, c[1]]} draw={(x, y) => <g transform={`translate(${30 * press} 0)`}>
                {m.pulse(se, 20) + m.pulse(tw, 16) > 0.05 ? <Glow x={x} y={y} r={70} color="#e7f3f5" o={0.5 * (m.pulse(se, 20) + m.pulse(tw, 16))} /> : null}
                <Waves x={x} y={y} t={m.t + i * 9} n={2} gap={46} />
              </g>} />
            ))}
            <On at={[-69.3, -20.8]} draw={(x, y) => <Alive x={x} y={y - 60} k={m.pop(no - 8)} hit={no}><QMark x={x} y={y - 60} size={140} k={m.pop(no - 8)} t={m.t} /></Alive>} />
            <MapLabel at={[-65.6, -33]} text="ANDES" size={54} hit={mo} />
            <MapLabel at={[-77.4, -36]} text="PACIFIC" size={54} hit={se} />
          </Map>
        </g>
      </View>
    </Stage>
  );
};
export default Squeeze;
