// "Draw a circle round each one, and all three touch at just one point." The whole South Pacific between the three
// lands: on "Draw" a circle starts growing round Ducie; on "circle" one round Motu Nui; on "each" one round the
// Antarctic coast; on "three" they swell across the sea; on "touch" their edges meet at one spot with a flash and the
// camera pushes in; on "point" a pin drops where they meet.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { CoralIsland, DUCIE, GrowCircle, MAHER, MID, MOTU, NEMO, NIGHT, NMap, NemoPin, On, R, WIDE, camMix } from "./props";

const Circles: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const dr = m.at("draw", 2), ci = m.at("circle", 14), ea = m.at("each", 30), th = m.at("three", 50), to = m.at("touch", 70), po = m.at("point", 95);
  const grow = (s: number) => m.lerp([s, to], [0, 1]);
  const cam = camMix(WIDE, MID, m.lerp([to, m.end], [0, 1]));
  const fl = m.pulse(to, 16);
  return (
    <Stage p={p} bg={"#173a52"} vignette={0.45}>
      <View zoom={1.0 + m.lerp([th, to], [0, 0.03])}>
        <NMap cam={cam}>
          <GrowCircle c={DUCIE} d={R} k={grow(dr)} color="#ffd84a" glow={fl} />
          <GrowCircle c={MOTU} d={R} k={grow(ci)} color="#7fe0ff" glow={fl} />
          <GrowCircle c={MAHER} d={R} k={grow(ea)} color="#ff9ad0" glow={fl} />
          <On at={DUCIE} draw={(x, y) => <CoralIsland x={x} y={y} s={70} k={1} t={m.t} />} />
          <On at={MOTU} draw={(x, y) => <CoralIsland x={x} y={y} s={60} k={1} t={m.t} />} />
          <On at={NEMO} draw={(x, y) => (
            <g>
              {fl > 0 ? <circle cx={x} cy={y} r={40 + 160 * (1 - fl)} fill="#ffffff" opacity={0.7 * fl} /> : null}
              <NemoPin x={x} y={y} k={m.pop(po)} t={m.t} glow={m.pulse(po + 6, 14)} />
            </g>
          )} />
          <MapLabel at={[-124.8, -21.2]} text="DUCIE" size={48} k={m.pop(dr)} hit={th} />
          <MapLabel at={[-112, -23.5]} text="MOTU NUI" size={48} k={m.pop(ci)} hit={to} />
          <MapLabel at={[-128, -66]} text="ANTARCTICA" size={48} k={m.pop(ea)} />
        </NMap>
      </View>
    </Stage>
  );
};
export default Circles;
