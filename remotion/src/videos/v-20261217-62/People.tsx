// "रुकिए। यूपी में लोग भी हिमाचल से {pop_ratio} ज़्यादा हैं।" A hand-up stop sign slams on "रुकिए।", UP floods with a
// huge crowd of people dots on "यूपी"/"लोग", Himachal fills with its small crowd on "हिमाचल", a white ring loops round
// Himachal's few, the people board drops with the ratio as it is spoken, and the camera leans in on "ज़्यादा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Ring, Stamp } from "../../flat/life";
import { Board, Crowd, F, GREEN, HP, HP_AT, Map, OnMap, SAFF, UP, UP_AT } from "./props";

type Params = { fig?: { ratio?: string } };

const People: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig?.ratio ?? "";
  const ru = m.at("rukiye", 0), yu = m.at("yupi", 22), lo = m.at("log", 32), hi = m.at("himachal", 48), se = m.at("se", 56), mi = m.at("mid", 108), zy = m.at("zyada", 80);
  const bd = se + 6;   // the board lands as the figure is spoken
  return (
    <Stage p={p} bg="#2a4a3a" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.05 * m.lerp([zy - 10, zy + 20], [0, 1])}>
        <Map frame={F.both} states={{ [HP]: { fill: GREEN, k: 1 }, [UP]: { fill: SAFF, k: 1, lift: m.lerp([yu, yu + 10], [0, 1]) } }}>
          <OnMap at={UP_AT}>{(x, y) => <Crowd x={x - 230} y={y - 150} w={460} h={300} n={150} k={m.lerp([yu, lo + 30], [0, 1])} t={m.t} color="#ffffff" seed="up" r={13} jostle={m.lerp([zy, zy + 10], [0, 1])} />}</OnMap>
          <OnMap at={UP_AT}>{(x, y) => <Crowd x={x - 260} y={y - 190} w={520} h={380} n={130} k={m.lerp([se, se + 24], [0, 1])} t={m.t} color="#3d7fd1" seed="up2" r={12} />}</OnMap>
          <OnMap at={UP_AT}>{(x, y) => <Crowd x={x - 320} y={y - 240} w={640} h={480} n={110} k={m.lerp([mi, mi + 20], [0, 1])} t={m.t} color="#c0392b" seed="up3" r={12} />}</OnMap>
          <OnMap at={HP_AT}>{(x, y) => <Ring x={x} y={y} r={130} ry={100} k={m.lerp([hi + 4, hi + 16], [0, 1])} hit={zy} color="#ffffff" width={8} />}</OnMap>
          <OnMap at={HP_AT}>{(x, y) => <Crowd x={x - 70} y={y - 40} w={140} h={80} n={9} k={m.lerp([hi, hi + 12], [0, 1])} t={m.t} color="#ffffff" seed="hp" r={13} />}</OnMap>
        </Map>
                <Alive x={700} y={420} hit={zy}><Board x={700} y={420} k={m.pop(bd, 10)} value={fig} caption="ज़्यादा लोग" fill="#ffe7c2" /></Alive>
        <Alive x={540} y={760} hit={lo}><Stamp x={540} y={760} size={110} k={m.pop(ru, 8) * (1 - m.lerp([yu + 4, yu + 14], [0, 1]))} text="रुकिए" /></Alive>
      </View>
    </Stage>
  );
};

export default People;
