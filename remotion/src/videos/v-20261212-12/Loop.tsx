// Loop: "Sea or land: where did yours end up? Comment, then dig again from Argentina." The whole world with every
// country this video flipped sitting on its far side; the sea-landers pulse on "Sea", the land-landers on "land", a
// question mark drops on "yours", they all fly home on "Comment", and the camera pushes in on Argentina, back to frame 0.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Antipode } from "../../flat/antipode";
import { FILL, GeoMap, On, QMark, SEA, Shovel, camMix, flagged, inOut, linear } from "./props";
import { MapLabel, MapRoute } from "../../flat/map";
import { ARG } from "./Hook";

const WIDE = { center: [20, 8] as [number, number], scale: 175 };
const SEAS = ["United States of America", "Australia", "Canada"];
const LANDS = ["Argentina", "Indonesia", "New Zealand"];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const se = m.at("sea", 2), la = m.at("land", 14), yo = m.at("country", 34), co = m.at("comment", 52), ar = m.at("argentina", 80);
  // they fly home together on "Comment" and fade once home, so the last frame is the plain map of frame 0; the push
  // in on Argentina starts a second early and runs to the end (it was 29 frames, a jump)
  const back = m.lerp([co, co + 30], [1, 0], inOut);
  const gone = co + 40;
  const cam = camMix(WIDE, { center: [-58, -16], scale: 430 }, m.lerp([ar - 32, m.end], [0, 1], linear));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <GeoMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale} colors={{ Argentina: flagged("Argentina", ar, m.t, { lift: 0.3 }) }}>
          {SEAS.map((n, i) => <Antipode key={n} name={n} k={back} fill={FILL[n]} flag={n} hit={se + i * 3} out={gone + i * 3} />)}
          {LANDS.map((n, i) => <Antipode key={n} name={n} k={back} fill={FILL[n]} flag={n} hit={la + i * 3} edge="#7be07b" out={n === "Argentina" ? undefined : gone + i * 3} />)}
          <MapRoute via={[[-64, -35], [-40, -20], [0, 0], [60, 20], [112, 33]]} k={m.lerp([ar, m.end], [0, 0.12])} color="#ffd84a" width={12} dash />
          <MapLabel at={[-64, -46]} text="ARGENTINA" size={56} k={m.pop(ar + 4)} />
          <On at={[-63, -30]} draw={(x, y) => <Shovel x={x + 60} y={y - 20} k={m.pop(ar + 8)} t={m.t} />} />
        </GeoMap>
        <QMark x={540} y={520} size={220} k={m.pop(yo)} hit={co} out={ar} t={m.t} />
      </View>
    </Stage>
  );
};
export default Loop;
