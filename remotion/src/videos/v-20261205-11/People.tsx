// "It's home to 116 million people, but out on these dunes, there's almost no one at all." Same map, pushed in on the
// strip: a counter on a post drops onto the green and rolls up to the figure, bumping on each step (studied: animated
// country counter); more people stream onto the green; then the camera slides west over empty dunes to one lone tent,
// sand blowing past it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Display, Limb, SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { Crowd, DeltaCrowd, Dunes, EG_FILL, Green, Map, On, River, Sea, SEA, VALLEY, mixF } from "./props";

type Params = { fig?: { pop?: string } };

const Tent: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0 ? null : (
  <g transform={`translate(${x},${y}) scale(${Math.min(1, k)})`}>
    <path d="M-70,0 L0,-80 L70,0 Z" fill="#b5523a" stroke="#1d1a2b" strokeWidth={6} strokeLinejoin="round" />
    <path d="M-14,0 L0,-50 L14,0 Z" fill="#3a2a1a" />
  </g>
);

const People: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pop = (p.beat.params as Params).fig?.pop ?? "";
  const ho = m.at("home", 4), pe = m.at("people", 40), du = m.at("dunes", 70), al = m.at("almost", 95), at = m.at("all", 120);
  const f = mixF({ center: [31.2, 27.6], scale: 6200 }, { center: [28.6, 27.2], scale: 7400 }, m.lerp([du - 6, du + 22], [0, 1]));
  const roll = m.lerp([ho + 6, pe + 10], [0, 1]);
  const bump = 1 + 0.2 * Math.max(m.pulse(ho + 16, 8), m.pulse(pe + 10, 8));
  const wind = m.t > at ? (m.t - at) * 3 : 0;
  return (
    <>
      <Stage p={p} bg={SEA} vignette={0.35}>
        <View zoom={1.03 + m.wave(80, 0.01)}>
          <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1, flag: "Egypt" } }}>
            <Sea />
            <Dunes t={m.t * 0.6 + wind} />
            <Green k={1} d={1} w={34} glow={0.3} />
            <River path={VALLEY} k={1} w={9} t={m.t} />
            <Crowd path={VALLEY} n={110} k={0.6 + 0.4 * m.lerp([pe, pe + 30], [0, 1])} t={m.t} s={12} spread={18} />
            <DeltaCrowd n={70} k={1} t={m.t} s={12} />
            <On at={[27.3, 26.4]} draw={(x, y) => <Tent x={x} y={y} k={m.pop(al)} />} />
            <On at={[31.6, 28.3]} draw={(x, y) => (
              <g transform={`translate(${x},${y})`}>
                <Limb a={[0, 0]} b={[0, -150]} w={10} color="#6b4a2a" sw={3} />
                <g transform={`translate(0,-260) scale(${bump}) translate(0,260)`}>
                  <Display x={-260} y={-420} w={520} h={190} label="PEOPLE IN EGYPT" value={countText(pop, roll)} k={m.pop(ho)} hit={pe} />
                </g>
              </g>
            )} />
          </Map>
        </View>
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default People;
