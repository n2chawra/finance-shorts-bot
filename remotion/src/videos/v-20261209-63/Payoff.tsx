// "अफ्रीका के {pp_pct} जितने लोग, अकेले भारत में, उसकी नौवें हिस्से जितनी ज़मीन पर।" Africa's people dim on "अफ्रीका", the share
// sign stamps on "लोग", the camera pushes in on India on "अकेले", India traces on "भारत", Africa pulses big on "ज़मीन".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AF_PEOPLE, GOLD, IN_PEOPLE, OnMap, Person, SAFF, Sign, TEAL, W, World, africa, lerpFrame } from "./props";

type Params = { fig?: { pct?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const af = m.at("africa", 2), lg = m.at("log", 12), ak = m.at("akele", 22), bh = m.at("bharat", 30), zm = m.at("zameen", 44);
  const near = { center: [78, 12] as [number, number], scale: 1500 };
  const a = lerpFrame(W.both, near, m.lerp([ak - 2, ak + 16], [0, 1]));
  const frame = lerpFrame(a, W.both, m.lerp([zm - 2, zm + 16], [0, 1]));
  const dimA = 1 - 0.6 * m.lerp([af, af + 10], [0, 1]);
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.05 * m.pulse(ak + 2, 8)}>
        <World frame={frame} colors={africa(dimA)}>
          <g opacity={0.3 + 0.7 * m.pulse(bh + 6, 14)}>
            {IN_PEOPLE.map((ll, i) => <OnMap key={`g${i}`} at={ll}>{(x, y) => <circle cx={x} cy={y - 20} r={34} fill={GOLD} opacity={0.35} />}</OnMap>)}
          </g>
          {AF_PEOPLE.map((ll, i) => <OnMap key={`a${i}`} at={ll}>{(x, y) => <g opacity={dimA}><Person x={x} y={y} k={1} t={m.t} i={i} fill={TEAL} /></g>}</OnMap>)}
          {IN_PEOPLE.map((ll, i) => <OnMap key={`i${i}`} at={ll}>{(x, y) => <Alive x={x} y={y} hit={bh + i * 0.5}><Person x={x} y={y} k={1} t={m.t} i={i} s={0.9 + 0.2 * m.pulse(bh + 4, 10)} fill={SAFF} /></Alive>}</OnMap>)}
          <OnMap at={[20, 2]}>{(x, y) => <Alive x={x} y={y} hit={zm}><circle cx={x} cy={y} r={60 + 40 * m.pulse(zm + 6, 14)} fill="none" stroke={GOLD} strokeWidth={10} opacity={m.pulse(zm + 6, 14)} /></Alive>}</OnMap>
        </World>
      </View>
      <Alive x={540} y={300} hit={lg + 4}><Sign x={540} y={300} k={m.pop(lg, 10)} value={fg?.pct ?? ""} unit="लोग" fill={SAFF} /></Alive>
      <SourceLine p={p} />
    </Stage>
  );
};

export default Payoff;
