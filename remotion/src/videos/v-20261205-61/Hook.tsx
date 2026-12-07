// "चिली भारत से लंबा है, फिर भी भारत से बहुत छोटा।" Frame 0: Chile in its flag floats upright in the Arabian Sea beside a
// saffron India. Chile bobs on "चिली", India traces on "भारत", dashed lines at India's top and bottom run across on "लंबा"
// so Chile pokes past both, the camera eases back on "फिर", India swells and a question mark pops on Chile on "छोटा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Chile, F, IndiaView, KANYA, KASHMIR, OnMap, Question, SAFFRON, STATES, Tag, lerpFrame } from "./props";

const Level: React.FC<{ lat: number; k: number }> = ({ lat, k }) => (
  <OnMap at={[60.5, lat]}>{(x0, y) => (
    <OnMap at={[60.5 + 18 * Math.min(1, k), lat]}>{(x1) => (
      <line data-probe="skip" x1={x0} y1={y} x2={x1} y2={y} stroke="#ffffff" strokeWidth={7} strokeDasharray="22 14" strokeLinecap="round" opacity={k > 0 ? 0.95 : 0} />
    )}</OnMap>
  )}</OnMap>
);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ch = m.at("chile", 2), bh = m.at("bharat", 10), la = m.at("lamba", 22), ph = m.at("phir", 34), ct = m.at("chhota", 50);
  const frame = lerpFrame(lerpFrame(F.hook, F.chile, 0.25 * m.lerp([la, la + 18], [0, 1])), F.hook, m.lerp([ph, ph + 20], [0, 1]));
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.04 + m.wave(70, 0.012) - 0.03 * m.lerp([ph, ph + 20], [0, 1])}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.25 + 0.5 * m.pulse(ct + 4, 14)} trace={m.lerp([bh, bh + 24], [0, 1])} />
          <Level lat={KASHMIR[1]} k={m.lerp([la, la + 16], [0, 1])} />
          <Level lat={KANYA[1]} k={m.lerp([la + 4, la + 20], [0, 1])} />
          <Chile k={0} hit={ch} bob={4 * Math.sin(m.t / 14)} />
          <OnMap at={[64.0, 24.0]}>{(x, y) => <Question x={x} y={y} k={m.pop(ct, 10)} />}</OnMap>
        </IndiaView>
      </View>
      <Tag x={300} y={250} k={m.pop(ch, 10)} text="चिली" bg="#d52b1e" fg="#ffffff" />
      <Tag x={700} y={250} k={m.pop(bh, 10)} text="भारत" bg="#f2a33a" />
    </Stage>
  );
};

export default Hook;
