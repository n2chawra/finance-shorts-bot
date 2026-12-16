// "भारत के मैप के आगे, चाँद असल में कितना बड़ा है?" Frame 0: a saffron India on the night map, the Moon's rim just showing at
// the right edge. India traces on "भारत", its tag pops on India on "मैप", the camera eases east on "आगे", the Moon slides in at true scale
// until half of it shows on "चाँद", a big question mark pops between them on "असल" and punches as the Moon's halo flashes on "बड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Starfield } from "../../flat/space";
import { Alive } from "../../flat/life";
import { F, HALF, OUT, IndiaView, MoonAt, OnMap, Question, SAFFRON, SKY, STATES, Tag, figOf, lerpFrame, lerpLL } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = figOf(p.beat.params).pct ?? 0;
  const bh = m.at("bharat", 2), mp = m.at("map", 10), ag = m.at("aage", 18), ch = m.at("chaand", 28), as = m.at("asal", 38), bd = m.at("bada", 50);
  const slide = m.lerp([ch - 4, ch + 22], [0, 1]);
  const frame = lerpFrame(F.hook, F.wide, 0.35 * m.lerp([ag, ag + 24], [0, 1]) - 0.15 * m.lerp([bd, bd + 20], [0, 1]));
  return (
    <Stage p={p} bg={SKY} vignette={0.35}>
      <Starfield w={1080} h={1920} t={m.t} n={110} k={0.8} />
      <View zoom={1.03 + m.wave(70, 0.012)}>
        <IndiaView frame={frame} t={m.t}>
          <MoonAt ll={lerpLL(OUT, HALF, slide)} pct={pct} t={m.t} glow={m.pulse(bd + 2, 14)} hit={bd} />
          <StateUnion names={STATES} fill={SAFFRON} lift={0.3 + 0.4 * m.pulse(bh + 6, 14)} trace={m.lerp([bh, bh + 24], [0, 1])} />
          <OnMap at={[78.5, 23.0]}>{(x, y) => <Tag x={x} y={y} k={m.pop(mp, 10)} text="भारत" bg={SAFFRON} size={60} />}</OnMap>
          <OnMap at={[88.0, 15.5]}>{(x, y) => <Alive x={x} y={y} hit={bd} idle={0.8}><Question x={x} y={y} k={m.pop(as, 10)} r={88} /></Alive>}</OnMap>
          <OnMap at={lerpLL(OUT, HALF, slide)}>{(x, y) => <Alive x={x - 150} y={y - 330} hit={bd} idle={0.6}><Tag x={x - 150} y={y - 330} k={m.pop(ch + 8, 10)} text="चाँद" bg="#e6e3da" size={60} /></Alive>}</OnMap>
        </IndiaView>
      </View>
    </Stage>
  );
};

export default Hook;
