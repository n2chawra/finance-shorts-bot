// "Drop the sea just {fact2} metres, and the Bering Strait turns to dry land." The depth gauge stands on the left and
// its water falls on "Drop", the sea pulls back from both coasts, its board shows the drop on "metres", BERING STRAIT
// writes across the water, and on "dry" the shelf rises as a land bridge joining Russia and Alaska.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BER, S1 } from "./Hook";
import { BERING, Gauge, Map, Planted, Shelf, Waves, frameOn, mix } from "./props";

type Params = { fig?: { depth?: string } };

const Bering: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const dr = m.at("drop", 2), se = m.at("sea", 12), me = m.at("metres", 40), be = m.at("bering", 56), dy = m.at("dry", 76), la = m.at("land", 90);
  const s = mix(S1, 2300, m.lerp([dy - 4, dy + 24], [0, 1]));
  return (
    <>
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={frameOn([BER[0] - 2.5, BER[1]], s, 220)} scale={s} lon0={180}
          colors={{ Russia: { fill: "#d9a77a", k: 0.8, trace: 1 }, "United States of America": { fill: "#9fb8d6", k: 0.8, trace: 1 } }}>
          <Waves t={m.t} at={[[-171, 61.5], [-165, 60.5], [-168, 70.5], [-174, 62.5]]} />
          <Shelf area={BERING} k={0.12 + 0.18 * m.lerp([se, se + 20], [0, 1]) + 0.7 * m.lerp([dy, la + 10], [0, 1])} t={m.t} glow={m.pulse(la + 8, 14)} />
          <g opacity={1 - m.lerp([dy, dy + 16], [0, 1])}><MapLabel at={[-169, 64.2]} text="BERING STRAIT" size={54} type={m.lerp([be, be + 16], [0, 1])} /></g>
          <MapLabel at={[-169, 64.2]} text="LAND BRIDGE" size={54} k={m.lerp([la, la + 12], [0, 1])} />
          <Planted at={[-175.8, 67.3]} flag="Russia" k={1} t={m.t} w={110} />
          <Planted at={[-162.5, 65.0]} flag="United States of America" k={1} t={m.t} w={110} />
        </Map>
      </View>
      <Gauge drop={0.12 * m.lerp([dr, dr + 30], [0, 1])} value={`${depth} M`} k={m.lerp([0, 8], [0, 1])} pulse={m.pulse(me + 4, 8)} t={m.t} />
    </Stage>
    <SourceLine p={p} y={120} />
    </>
  );
};
export default Bering;
