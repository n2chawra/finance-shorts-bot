// "How did it reach the Pacific? That river is the Mississippi, the border in {fact1}."
// A big question mark drops onto the ghosted West on "How"; the camera pulls back over the continent on "reach" while a
// the covered wagon from the first shot rolls west along a dashed trail across the empty West to the coast; PACIFIC writes on over the ocean and the trail's
// end lights on "Pacific"; the camera eases back down to the river on "river" (the trail and the question leave);
// MISSISSIPPI writes on beside it on "Mississippi"; a red border inks down the river and the year track drops in with
// the treaty year on "border".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Ring, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute, useAt } from "../../flat/map";
import { GrowMap, RIVER, River, SEA, Track, Wagon, camMix, type Cam, type LL } from "./props";

type Params = { fig?: { y?: string } };

const Q: React.FC<{ at: LL; k: number; hit: number; out: number }> = ({ at, k, hit, out }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return (
    <Alive x={xy[0]} y={xy[1]} k={k} hit={hit} out={out} idle={1} seed="q" shadow={90}>
      <text x={xy[0]} y={xy[1] - 90} fontFamily="Poppins" fontWeight={900} fontSize={190} textAnchor="middle" dominantBaseline="central" fill="#ffd84a" stroke={INK} strokeWidth={12} paintOrder="stroke">?</text>
    </Alive>
  );
};

const RingAt: React.FC<{ at: LL; k: number; hit: number; out: number }> = ({ at, k, hit, out }) => {
  const xy = useAt()(at);
  return xy ? <Ring x={xy[0]} y={xy[1]} r={46} k={k} hit={hit} out={out} seed="coast" /> : null;
};

const WagonAt: React.FC<{ at: LL; s: number }> = ({ at, s }) => {
  const xy = useAt()(at);
  return xy ? <Wagon x={xy[0]} y={xy[1]} s={s} dir={-1} /> : null;
};

const TRAIL: LL[] = [[-87.6, 36.9], [-91.4, 38.6], [-98, 40.8], [-105, 41.6], [-112, 42.4], [-118, 42.6], [-123.6, 42.4]];

const Treaty: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const y = (p.beat.params as Params).fig?.y ?? "";
  const ho = m.at("how", 10), re = m.at("reach", 21), pa = m.at("pacific", 32), ri = m.at("river", 61), mi = m.at("mississippi", 77), bo = m.at("border", 100);
  const START: Cam = { center: [-86, 38], scale: 1500 };
  const WIDE: Cam = { center: [-104, 40], scale: 800 };
  const RV: Cam = { center: [-91, 37.5], scale: 1800 };
  const cam = camMix(camMix(START, WIDE, m.lerp([re - 3, re + 20], [0, 1])), RV, m.lerp([ri - 6, ri + 16], [0, 1]));
  const view = 1.2 - 0.16 * m.lerp([re - 3, re + 20], [0, 1]);
  const awayK = 1 - m.lerp([ri - 6, ri + 2], [0, 1]);
  // the wagon from the hook sets off west on "reach" and rolls the trail to the coast by "Pacific"
  const trail = m.lerp([re, pa + 8], [0, 1]);
  const ws = Math.max(0.68, 0.9 * Math.sqrt(cam.scale / 1500));
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={view + m.wave(90, 0.006)} cx={470 + 70 * m.lerp([re - 3, re + 20], [0, 1])} cy={990 - 30 * m.lerp([re - 3, re + 20], [0, 1])}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{}}>
          <River k={1} wall={0.35 + 0.65 * m.pulse(mi + 4, 16)} t={m.t} />
          {awayK > 0 ? (
            <g opacity={awayK}>
              <MapRoute via={TRAIL} k={trail} color="#ffffff" width={14} dash mover={trail > 0.02 ? (x, y) => <Wagon x={x} y={y} s={ws} dir={-1} roll={trail * 1400} /> : undefined} />
              {trail <= 0.02 ? <WagonAt at={TRAIL[0]!} s={ws} /> : null}
            </g>
          ) : null}
          <RingAt at={[-123.6, 42.4]} k={m.pop(pa + 4)} hit={pa + 10} out={ri - 6} />
          <MapLabel at={[-128, 34]} text="PACIFIC" size={60} k={m.pop(pa) * awayK} type={m.lerp([pa, pa + 12], [0, 1])} />
          <Q at={[-99, 43]} k={m.pop(ho)} hit={pa} out={ri - 6} />
          <MapRoute via={RIVER} k={m.lerp([bo, bo + 24], [0, 1])} color="#c94a2f" width={9} dash />
          <MapLabel at={[-95.6, 39.6]} text="MISSISSIPPI" size={64} k={m.pop(mi)} type={m.lerp([mi, mi + 14], [0, 1])} hit={bo} />
        </GrowMap>
      </View>
      <Track u={0} left={y} k={m.pop(bo - 2)} hit={bo + 6} />
    </Stage>
  );
};
export default Treaty;
