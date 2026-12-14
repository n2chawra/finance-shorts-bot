// "Next, Spain signed Florida over, Texas joined, and then Oregon."
// One framing of the South holds Florida and Texas both: a Spanish flag already stands on Florida on "Next" and turns
// over to the US flag on "Spain"; Florida paints in gold and FLORIDA lands on "Florida"; the camera pans west (same
// size) and Texas paints in with TEXAS on "Texas"; a lone star stamps onto Texas and the knob moves on on "joined"; the
// camera pulls back to the whole West as the Oregon Country paints in to the Pacific with OREGON on "Oregon".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { FlagSwap, GrowMap, River, SEA, Track, camMix, type Cam, type LL } from "./props";

type Params = { fig?: { y?: string } };

const Star: React.FC<{ at: LL; k: number; hit: number; out: number }> = ({ at, k, hit, out }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return (
    <Alive x={xy[0]} y={xy[1]} k={k} hit={hit} out={out} idle={0.8} seed="star" shadow={80}>
      <text x={xy[0]} y={xy[1]} fontFamily="Poppins" fontWeight={900} fontSize={150} textAnchor="middle" dominantBaseline="central" fill="#ffffff" stroke={INK} strokeWidth={10} paintOrder="stroke">★</text>
    </Alive>
  );
};

const Three: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const y = (p.beat.params as Params).fig?.y;
  const ne = m.at("next", 10), sp = m.at("spain", 21), fl = m.at("florida", 37), tx = m.at("texas", 63), jo = m.at("joined", 74), or = m.at("oregon", 98);
  const SOUTH: Cam = { center: [-91, 31.5], scale: 1650 }, WEST: Cam = { center: [-103, 39.5], scale: 860 };
  const out = m.lerp([jo - 2, or + 14], [0, 1]);
  const cam = camMix(SOUTH, WEST, out);
  const pan = m.lerp([tx - 10, tx + 10], [0, 1]);
  const zoom = 1.14 - 0.1 * out;
  const cx = (700 - 300 * pan) * (1 - out) + 540 * out;
  const cy = 960 + 40 * (1 - out);
  const fF = m.lerp([fl - 2, fl + 14], [0, 1]), fT = m.lerp([tx - 2, tx + 14], [0, 1]), fO = m.lerp([or - 4, or + 12], [0, 1]);
  const held = { louisiana: 1, florida: fF, texas: fT, oregon: fO };
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={zoom + m.wave(90, 0.006)} cx={cx} cy={cy}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={held}
          glow={{ florida: fF * (1 - 0.6 * m.lerp([tx, tx + 12], [0, 1])), texas: fT * (1 - 0.6 * m.lerp([or, or + 12], [0, 1])), oregon: fO }}>
          <River k={1} t={m.t} />
          <FlagSwap at={[-82.2, 29.2]} flag="Spain" k={m.pop(ne - 6)} swap={sp} t={m.t} />
          <MapLabel at={[-84.6, 26.2]} text="FLORIDA" size={62} k={m.pop(fl)} hit={sp + 10} out={or - 6} />
          <MapLabel at={[-99, 30.2]} text="TEXAS" size={66} k={m.pop(tx + 2)} hit={jo} />
          <Star at={[-100.5, 35.2]} k={m.pop(jo)} hit={jo + 8} out={or - 4} />
          <MapLabel at={[-119.5, 45.2]} text="OREGON" size={62} k={m.pop(or + 2)} />
        </GrowMap>
      </View>
      <Track u={0.125 + m.lerp([fl, fl + 10], [0, 0.125]) + m.lerp([jo, jo + 10], [0, 0.125]) + m.lerp([or, or + 10], [0, 0.125])} left={y} k={1} hit={jo} />
    </Stage>
  );
};
export default Three;
