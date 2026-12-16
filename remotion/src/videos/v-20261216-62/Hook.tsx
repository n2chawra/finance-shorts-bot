// "भारत के सामने ईयू और लैटिन अमेरिका?" Frame 0: the world map over a level brass balance, India saffron. India's people fly
// off the map in an arc and pour into the left pan on "भारत" (its tag lands), the red lock clamps the beam level on "सामने", the
// EU's countries paint blue one after another and a ring is drawn round them on "ईयू", Latin America paints green with its ring
// on "लैटिन" and the empty right pan glows, and on "अमेरिका" the camera eases in to a medium shot and holds, a question mark
// lands over the pivot and the beam shudders against its lock.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Ring, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Balance, panAt } from "../../flat/balance";
import { Lock, BAL, BG, EU_MID, F, IN_MID, OnMap, Question, SAFF, Tag, World, dots, figOf, Flight, strain } from "./props";

const LA_RING: [number, number] = [-72, -6];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), nIn = dots(fig.india);
  const bh = m.at("bharat", 2), tf = m.at("saamne", 10), eu = m.at("eu", 16), la = m.at("latin", 30), am = m.at("america", 46);
  const pour = m.lerp([bh - 4, tf + 10], [0, 1]);
  const [lx, ly] = panAt(BAL.x, BAL.y, BAL.w, 0, -1), [rx, ry] = panAt(BAL.x, BAL.y, BAL.w, 0, 1);
  const shudder = strain(m.t, am + 4, 4) + strain(m.t, tf + 2, 2);
  const push = m.lerp([am - 2, am + 22], [0, 1]);
  return (
    <Stage p={p} bg={BG} vignette={0.3}>
      <View zoom={1 + 0.08 * push + m.wave(90, 0.004)} cy={960 - 40 * push}>
      <World frame={F.world} eu={m.lerp([eu - 2, eu + 18], [0, 1])} la={m.lerp([la - 2, la + 18], [0, 1])}>
        <OnMap at={IN_MID}>{(x, y) => <Flight from={[x, y]} tx={lx} ty={ly - 40} n={24} k={pour} color={SAFF} />}</OnMap>
        <OnMap at={EU_MID}>{(x, y) => <Ring x={x} y={y + 6} r={96} ry={74} k={m.lerp([eu, eu + 14], [0, 1])} color="#9fc0ff" width={8} hit={am} seed="eu" />}</OnMap>
        <OnMap at={LA_RING}>{(x, y) => <Ring x={x} y={y} r={150} ry={250} k={m.lerp([la, la + 16], [0, 1])} color="#8be0b4" width={8} hit={am} seed="la" />}</OnMap>
        <OnMap at={EU_MID}>{(x, y) => <Alive x={x} y={y - 110} hit={am} seed="t-eu"><Tag x={x} y={y - 110} k={m.pop(eu + 4, 10)} text="EU" bg="#3b6fd8" fg="#ffffff" size={48} /></Alive>}</OnMap>
        <OnMap at={LA_RING}>{(x, y) => <Alive x={x} y={y - 10} hit={am + 3} seed="t-la"><Tag x={x + 20} y={y - 10} k={m.pop(la + 4, 10)} text="लैटिन अमेरिका" bg="#2f9e6a" fg="#ffffff" size={46} /></Alive>}</OnMap>
        <OnMap at={IN_MID}>{(x, y) => <Alive x={x} y={y + 90} hit={bh + 10} seed="t-in"><Tag x={x + 20} y={y + 90} k={m.pop(bh + 2, 10)} text="भारत" bg={SAFF} size={48} /></Alive>}</OnMap>
      </World>
      {m.t >= la ? <Glow x={rx} y={ry + 10} r={170} ry={120} color="#ffd84a" o={0.55 * m.lerp([la, la + 10], [0, 1]) * (0.75 + 0.25 * Math.sin(m.t / 5))} /> : null}
      <Balance x={BAL.x} y={BAL.y} w={BAL.w} tilt={shudder} t={m.t} left={nIn} right={0} kl={m.lerp([bh + 6, tf + 16], [0, 1])} labelL="भारत" labelR="?" hit={m.pulse(la + 4, 16)} />
      <g transform={`rotate(${shudder * 1.4} ${BAL.x} ${BAL.y + 40})`}><Lock x={BAL.x} y={BAL.y} k={m.pop(tf, 10)} /></g>
      <Alive x={BAL.x} y={BAL.y - 150} k={m.pop(am, 10)} ring="#ffffff" ringR={60} seed="q"><Question x={BAL.x} y={BAL.y - 150} k={1} r={62} /></Alive>
      </View>
    </Stage>
  );
};

export default Hook;
