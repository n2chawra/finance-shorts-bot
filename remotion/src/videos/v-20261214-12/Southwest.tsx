// "And the Southwest? A treaty with Mexico moved it across."
// The Southwest under a pale ghost with a big Mexican flag already standing on it: it lights up gold and
// breathes on "Southwest"; a treaty sheet drops onto the new border on "treaty" and the flag ripples on "Mexico"; on "moved" the
// border sweeps west across the land from the Rockies to the Pacific, the ground it passes turning gold, as the pen
// signs the sheet and the camera eases in; on "across" the Mexican flag turns over to the US flag and the knob moves on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { BorderShift, Realm } from "../../flat/history";
import { MapLabel } from "../../flat/map";
import { FlagSwap, GrowMap, RING, River, SEA, Track, US } from "./props";

type Params = { fig?: { y?: string } };

const Southwest: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const y = (p.beat.params as Params).fig?.y;
  const sw = m.at("southwest", 16), tr = m.at("treaty", 43), mx = m.at("mexico", 56), mo = m.at("moved", 72), ac = m.at("across", 82);
  const sweep = m.lerp([mo - 2, mo + 20], [0, 1]);
  const held = m.lerp([mo + 16, ac + 14], [0, 1]);
  const push = m.lerp([mo - 4, mo + 22], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.04 + 0.12 * push + m.wave(90, 0.006)} cx={540 - 40 * push} cy={960 - 40 * push}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={{ center: [-111, 36.5], scale: 1500 }} held={{ louisiana: 1, florida: 1, texas: 1, oregon: 1, southwest: held }}
          glow={{ southwest: Math.max(0.9 * held, 0.5 * m.lerp([sw - 2, sw + 8], [0, 1]) * (1 - m.lerp([mo - 2, mo + 8], [0, 1])) * (0.8 + 0.2 * Math.sin(m.t / 5))) }}>
          <River k={1} t={m.t} />
          <Realm names={[US]} within={RING.southwest} fill="none" edge="#ffd84a" opacity={m.lerp([sw - 2, sw + 8], [0, 1]) * (1 - m.lerp([mo, mo + 10], [0, 1]))} hit={sw + 4} />
          <BorderShift from={[[-106.3, 42.2], [-106.2, 38.9], [-103.2, 36.5], [-103.2, 32.2]]} to={[[-124.4, 42.2], [-123.8, 38.9], [-121, 35.2], [-117.2, 32.6]]}
            k={sweep} color="#ffe066" land={[US]} out={ac + 10} />
          <MapLabel at={[-117.2, 36.2]} text="MEXICO" size={64} k={m.pop(mx - 2)} hit={mo} out={ac} />
          <FlagSwap at={[-114.5, 38.6]} flag="Mexico" k={m.pop(0)} swap={ac} t={m.t} s={1.3} />
        </GrowMap>
      </View>
      <Alive x={780} y={1210} k={m.pop(tr)} hit={mx} idle={0.4} seed="treaty" shadow={250}>
        <rect x={650} y={1000} width={260} height={210} rx={12} fill="#fff8e6" stroke={INK} strokeWidth={7} />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={680} x2={880} y1={1040 + i * 32} y2={1040 + i * 32} stroke="#c9b48a" strokeWidth={7} />)}
        <path d="M685,1180 c18,-24 30,12 48,-7 s30,-14 48,5 s24,-10 40,-2" fill="none" stroke="#1f3f8a" strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${m.lerp([mo, mo + 16], [0, 1])} 1`} />
      </Alive>
      <Track u={0.5 + m.lerp([ac, ac + 10], [0, 0.125])} left={y} k={1} hit={ac} />
    </Stage>
  );
};
export default Southwest;
