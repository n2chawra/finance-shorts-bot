// "Bolivia lost its only coast in that war, and it has had no sea ever since." Close on Bolivia lifted in its flag;
// its old strip of coast lights in Bolivia's yellow, flashes, then fades into Chile's red while its port pin falls;
// a small navy boat bobs alone on Lake Titicaca; a padlock stamps on Bolivia as the camera eases out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Area, BOLIVIA_COAST, CL_RED, Map, On, Padlock, SEA, Ship, TITICACA, mix } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bo = m.at("bolivia", 2), lo = m.at("lost", 12), on = m.at("only", 22), co = m.at("coast", 32), se = m.at("sea", 60), ev = m.at("ever", 76);
  const f = mix({ center: [-67.5, -20], scale: 3600 }, { center: [-68.2, -21.6], scale: 4600 }, m.lerp([co - 6, co + 14], [0, 1]));
  const g = ev < m.end ? mix(f, { center: [-66.5, -19], scale: 3000 }, m.lerp([ev, m.end], [0, 1])) : f;
  const lit = m.lerp([lo, lo + 10], [0, 1]) * (1 - m.lerp([co, co + 20], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.34}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={g} colors={{ Chile: { fill: CL_RED, k: 1, flag: "Chile" }, Bolivia: { fill: "#f9e300", k: 1, trace: 1, flag: "Bolivia", lift: 0.6 * m.pop(bo) } }}>
          <Area ring={BOLIVIA_COAST} fill="#f9e300" o={lit * (0.75 + 0.25 * m.pulse(on, 14))} />
          <Area ring={BOLIVIA_COAST} fill={CL_RED} o={m.lerp([m.at("war", 44), m.at("war", 44) + 12], [0, 0.9])} />
          <MapPin at={[-70.4, -23.65]} k={1 - m.lerp([co, co + 14], [0, 1])} color="#007934" r={24} />
          <MapLabel at={[-71.6, -22.6]} text="OLD COAST" size={44} k={m.pop(lo + 4)} out={co + 10} />
          <On at={TITICACA} draw={(x, y) => <Ship x={x} y={y} s={54} t={m.t} k={m.pop(se)} flag="Bolivia" />} />
          <MapLabel at={[-69.4, -14.9]} text="LAKE TITICACA" size={44} k={m.pop(se + 6)} />
          <On at={[-64.8, -17.2]} draw={(x, y) => <Padlock x={x} y={y} s={120} k={m.pop(ev)} />} />
          <MapLabel at={[-64.8, -19.6]} text="BOLIVIA" size={56} hit={m.at("had", 50)} />
        </Map>
      </View>
    </Stage>
  );
};
export default Payoff;
