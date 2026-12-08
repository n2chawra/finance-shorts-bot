// "Mountain wall or desert war: which shaped Chile more? Either way, here's how long it really is:" The Andes
// glow, then the desert north with its sabres; a question mark swings between them; Chile lifts off South America,
// swings sideways and glides north to settle over the United States as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Andes, CHILE, ChileShape, Map, On, QMark, SEA, SIDEWAYS, Sabres, TRAVEL, US, US_NAME, mix } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mo = m.at("mountain", 2), wa = m.at("wall", 10), de = m.at("desert", 22), war = m.at("war", 30), sh = m.at("shaped", 44);
  const ch = m.at("chile", 56), ei = m.at("either", 70), lo = m.at("long", 88), re = m.at("really", 100);
  const k = m.lerp([ei, re + 6], [0, 1], (x) => x * x * (3 - 2 * x));
  const rot = m.lerp([lo, re], [0, SIDEWAYS]);
  const a = m.lerp([ei, lo + 6], [0, 1]), b = m.lerp([lo + 6, re + 10], [0, 1]);
  const f = b > 0 ? mix(TRAVEL, US, b) : mix(CHILE, TRAVEL, a);
  const sway = Math.sin(m.t / 8) * 120 * m.lerp([sh, sh + 6], [0, 1]) * (1 - m.lerp([ei, ei + 8], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ [US_NAME]: { fill: "#a9c1e2", k: b } }}>
          <g opacity={1 - a}><Andes k={1} glow={m.pulse(mo, 16) + m.pulse(wa, 14)} /></g>
          <On at={[-69.5, -21.3]} draw={(x, y) => <g opacity={1 - a}><Sabres x={x} y={y} s={90} k={m.pop(de)} glow={m.pulse(war, 16)} /></g>} />
          <On at={[-66, -30]} draw={(x, y) => <g opacity={1 - a}><QMark x={x + sway} y={y} size={130} k={m.pop(sh)} t={m.t} /></g>} />
          <ChileShape k={k} rot={rot} lift={m.lerp([ei, ei + 8], [0, 1]) * (1 - m.pop(re, 8))} />
          <g opacity={1 - a}><MapLabel at={[-77.5, -33]} text="CHILE" size={54} hit={ch} /></g>

        </Map>
      </View>
    </Stage>
  );
};
export default Loop;
