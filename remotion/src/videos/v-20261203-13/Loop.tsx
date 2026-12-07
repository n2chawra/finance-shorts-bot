// "India or Tuvalu: which would you rather live in, now that every country is the same?" Back on the map with both:
// India glows almost empty, Tuvalu overflowing; the balance scale drops between them, a question mark pops over it,
// the pans swing; every country's border lights; the camera settles back on India as at the start (the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Atoll, AtollCrowd, BOTH, Crowd, INDIA_PEOPLE, Map, On, QMark, Scale, TUVALU, mix } from "./props";
import { HOOK_START } from "./Hook";

const LIT = ["China", "Australia", "Indonesia", "Russia", "Japan", "Pakistan", "Iran", "Saudi Arabia", "Kazakhstan", "Mongolia"];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ind = m.at("india", 2), tu = m.at("tuvalu", 14), wh = m.at("which", 30), ra = m.at("rather", 40), no = m.at("now", 60), ev = m.at("every", 70), sa = m.at("same", 86);
  const f = mix(BOTH, HOOK_START, m.lerp([sa - 4, m.end], [0, 1]));
  const lit = m.lerp([ev, ev + 8], [0, 1]) * (1 - m.lerp([sa, sa + 14], [0, 1]));
  const colors = Object.fromEntries(LIT.map((n) => [n, { fill: "#f2c26b", k: lit * 0.6, trace: lit }]));
  const ret = m.lerp([sa, m.end], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.008)}>
        <Map f={f} colors={colors} india={m.pulse(ind, 12) > 0 ? "#f8c68a" : "#f6a04d"}>
          <Crowd pts={INDIA_PEOPLE} s={Math.max(9, f.scale / 40)} t={m.t} lit={0.04 + 0.96 * ret} dim={0.1} />
          {TUVALU.map((pt, i) => <On key={i} at={pt} draw={(x, y) => <g>
            <Atoll x={x} y={y} s={18 * (1 + 0.2 * m.pulse(tu + i, 10))} k={1} t={m.t} glow={0.6 + m.pulse(tu, 12)} />
            <AtollCrowd x={x} y={y} s={18} n={10} k={1 - ret} t={m.t} seed={`lp${i}`} spill={1} />
          </g>} />)}
          <MapLabel at={[79, 15.5]} text="INDIA" size={60 + 8 * m.pulse(ind, 12)} k={1} />
          <MapLabel at={[177.8, -1.5]} text="TUVALU" size={56 + 8 * m.pulse(tu, 12)} k={1 - ret} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Scale x={540} y={300} s={190} k={m.pop(wh, 12)} tilt={0.5 * Math.sin((m.t - no) / 5) * m.lerp([no, no + 6], [0, 1]) * (1 - ret) - ret} left="INDIA" right="TUVALU" />
        <QMark x={540} y={140} size={100} k={m.pop(ra, 12) * (1 - ret)} t={m.t} />
      </svg>
    </Stage>
  );
};
export default Loop;
