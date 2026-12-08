// "In a treaty, Chile and Argentina agreed to run their border right along those highest peaks, from north to south."
// Two envoys with their flags stand either side of the ridge; Argentina traces in its flag; they raise their hands;
// a red border line inks along the summits north to south as the camera pulls back; the tall peaks flash in turn.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { MapLabel } from "../../flat/map";
import { Ring, Stamp } from "../../flat/life";
import { Andes, CHILE, CL_RED, Line, MID, Map, On, RIDGE, SEA, mix } from "./props";

const Treaty: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const tr = m.at("treaty", 4), ch = m.at("chile", 12), ar = m.at("argentina", 22), ag = m.at("agreed", 34), bo = m.at("border", 50), hi = m.at("highest", 66), pe = m.at("peaks", 76);
  const f = mix(MID, CHILE, m.lerp([bo, bo + 40], [0, 1]));
  const raise = m.lerp([ag, ag + 10], [0, 1]);
  const ru = m.at("run", 44), alo = m.at("along", 60);
  const ink = m.lerp([ru, m.end - 10], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Chile: { fill: CL_RED, k: 1, flag: "Chile" }, Argentina: { fill: "#74acdf", k: m.lerp([ar, ar + 12], [0, 1]), trace: m.lerp([ar, ar + 24], [0, 1]), flag: "Argentina" } }}>
          <Andes k={1} flash={m.lerp([hi, pe + 20], [0, 1])} />
          <Line via={RIDGE} k={ink} color="#e8453c" width={10} glow={m.pulse(pe, 16) + m.pulse(alo, 12)} />
          <MapLabel at={[-76.5, -30]} text="CHILE" size={52} hit={ch} />
          <MapLabel at={[-78, -40]} text="PACIFIC" size={46} />
          <On at={RIDGE[0]!} draw={(x, y) => <Ring x={x} y={y} r={60} k={m.pop(m.at("north", 150))} hit={m.at("north", 150)} color="#ffd166" width={7} />} />
          <On at={RIDGE[RIDGE.length - 1]!} draw={(x, y) => <Ring x={x} y={y} r={60} k={m.pop(m.at("south", 170))} hit={m.at("south", 170)} color="#ffd166" width={7} />} />
          <On at={[-72.6, -33.6]} draw={(x, y) => m.pop(ch) > 0 ? <g opacity={Math.min(1, m.pop(ch) * 2)}><Char x={x} y={y} s={120 * (1 - 0.5 * m.lerp([bo, bo + 40], [0, 1]))} who="rohan" face="happy" armR={[60 + 90 * raise, 10]} /></g> : null} />
          <On at={[-66.6, -33.6]} draw={(x, y) => m.pop(ar) > 0 ? <g opacity={Math.min(1, m.pop(ar) * 2)}><Char x={x} y={y} s={120 * (1 - 0.5 * m.lerp([bo, bo + 40], [0, 1]))} who="priya" face="happy" armL={[60 + 90 * raise, 10]} /></g> : null} />
          <MapLabel at={[-64.5, -38.5]} text="ARGENTINA" size={52} k={m.pop(ar + 6)} hit={ag} />
        </Map>
      </View>
      <Stamp x={540} y={330} text="TREATY" size={64} k={m.pop(tr)} hit={hi} rot={-5} />
    </Stage>
  );
};
export default Treaty;
