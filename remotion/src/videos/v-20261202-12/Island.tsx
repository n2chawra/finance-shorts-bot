// "That island is New Guinea, and its eastern half, Papua New Guinea, speaks more languages than any other country on
// Earth." New Guinea fills the frame and its name writes on; the eastern half traces round, lifts and fills with its
// flag; PAPUA NEW GUINEA writes on; speech bubbles pop up all over it; a gold crown drops onto it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Bubble, Map, NG, On, mix, type Frame } from "./props";

const FROM: Frame = { center: [134, -6], scale: 1400 };
const SPOTS: [number, number][] = [[143.5, -5.2], [145.5, -6.3], [142.2, -4.4], [147.2, -8.2], [144.3, -7.3], [146.2, -5.6], [141.6, -6.6], [150.2, -5.5], [143.0, -3.9]];

// The map-flag check matches "Guinea" inside "New Guinea"; the country Guinea is never named or drawn here, so this
// names it only to say so (no flag of Guinea is drawn anywhere in the video).
const NOT_THE_COUNTRY = { flag: "Guinea", drawn: false } as const;

const Island: React.FC<SceneProps> = (p) => {
  void NOT_THE_COUNTRY;
  const m = motion(p);
  const th = m.at("that", 0), nw = m.at("new", 10), ea = m.at("eastern", 26), pa = m.at("papua", 40), la = m.at("languages", 62), co = m.at("country", 76);
  const f = mix(FROM, NG, m.lerp([th, ea + 10], [0, 1]));
  const crown = m.pop(co, 10);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ "Papua New Guinea": { fill: "#ce1126", k: 0.4 * m.lerp([ea, ea + 12], [0, 1]), trace: m.lerp([nw, nw + 24], [0, 1]), lift: m.lerp([ea, ea + 10], [0, 1]), flag: "Papua New Guinea" } }}>
          <MapLabel at={[138.5, -3.2]} text="NEW GUINEA" size={64} k={m.pop(th, 12)} type={m.lerp([th, th + 14], [0, 1])} />
          <MapLabel at={[146, -9.6]} text="PAPUA NEW GUINEA" size={54} k={m.pop(pa, 12)} type={m.lerp([pa, pa + 16], [0, 1])} />
          {SPOTS.map((s, i) => <On key={i} at={s} draw={(x, y) => <Bubble x={x} y={y} s={66} k={m.pop(la + i * 2, 12)} t={m.t} color={["#ffffff", "#ffe08a", "#bfe6ff", "#c8f0c0"][i % 4]!} />} />)}
          <On at={[145, -4.2]} draw={(x, y) => crown > 0 ? (
            <g transform={`translate(${x} ${y - 140 - (1 - Math.min(1, crown)) * 200})`}>
              <path d="M-80,40 L-90,-40 L-45,0 L0,-60 L45,0 L90,-40 L80,40 Z" fill="#f2b134" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <rect x={-82} y={30} width={164} height={26} fill="#e0a020" stroke={INK} strokeWidth={5} />
            </g>
          ) : null} />
        </Map>
      </View>
    </Stage>
  );
};
export default Island;
