// "Alaska was bought from Russia, and Hawaii became the last state in {fact3}."
// North-west over Alaska: a Russian flag already stands on it; Alaska paints in gold from the Bering side on "Alaska";
// a FOR SALE tag drops on it on "bought"; the flag turns over to the US flag on "Russia"; on "Hawaii" the camera whips
// south across the Pacific (blur, streaks) and lands close on the islands, HAWAII landing over them; the islands paint
// in one by one, west to east, on "last"; a US flag plants on the Big Island, a ring circles the chain and the track's
// knob reaches the statehood year on "state". The camera then eases in slowly while the flag waves.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, Tag, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { MapWhip } from "../../flat/whip";
import { Realm } from "../../flat/history";
import { FlagSwap, GrowMap, MID, SEA, Track, US, type Cam, type LL } from "./props";

type Params = { fig?: { y?: string; y1?: string } };

// the islands, west to east: Kauai and Niihau, Oahu, Molokai-Lanai-Maui, the Big Island
const ISLES: LL[][] = [
  [[-160.4, 21.6], [-159.1, 21.6], [-159.1, 22.4], [-160.4, 22.4]],
  [[-158.4, 21.1], [-157.5, 21.1], [-157.5, 21.8], [-158.4, 21.8]],
  [[-157.4, 20.4], [-155.9, 20.4], [-155.9, 21.3], [-157.4, 21.3]],
  [[-156.2, 18.7], [-154.6, 18.7], [-154.6, 20.35], [-156.2, 20.35]],
];

const RingAt: React.FC<{ at: LL; k: number; hit: number }> = ({ at, k, hit }) => {
  const xy = useAt()(at);
  return xy ? <Ring x={xy[0]} y={xy[1]} r={300} ry={170} k={k} hit={hit} rot={-24} seed="hawaii" width={9} /> : null;
};

const Alaska: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const al = m.at("alaska", 9), bo = m.at("bought", 25), ru = m.at("russia", 37), ha = m.at("hawaii", 59), la = m.at("last", 81), st = m.at("state", 89);
  const AK: Cam = { center: [-150, 61.5], scale: 980 };
  const HI: Cam = { center: [-157.3, 20.4], scale: 7200 };
  const fA = m.lerp([al - 2, al + 16], [0, 1]);
  const held = { louisiana: 1, florida: 1, texas: 1, oregon: 1, southwest: 1, gadsden: 1, alaska: fA, hawaii: m.lerp([la - 2, la + 16], [0, 1]) };
  const settle = m.lerp([st, m.end], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <MapWhip at={ha - 2} dur={16} dir={1} cut pan={0.4}>
        {(k: number) => {
          const onHawaii = k >= 0.5;
          const cam = onHawaii ? { ...HI, scale: HI.scale * (1 + 0.07 * settle) } : { ...AK, scale: AK.scale * (1 + 0.05 * m.lerp([0, ha], [0, 1])) };
          return (
            <View zoom={1.04 + m.wave(90, 0.006)}>
              <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={held} glow={{ alaska: fA }}>
                {onHawaii ? (
                  <>
                    {ISLES.map((r, i) => (
                      <Realm key={i} names={[US]} within={r} fill="#ffe066" opacity={0.85} k={m.lerp([la + i * 4, la + i * 4 + 10], [0, 1])} hit={st} edge="#1d1a2b" />
                    ))}
                    <MapLabel at={[-157.6, 22.9]} text="HAWAII" size={72} k={m.pop(ha + 6)} hit={la} />
                    <RingAt at={[-157.9, 21.1]} k={m.lerp([st, st + 16], [0, 1])} hit={st + 18} />
                    <FlagSwap at={[-155.5, 19.6]} flag="United States of America" k={m.pop(st)} t={m.t} />
                  </>
                ) : (
                  <FlagSwap at={MID.alaska} flag="Russia" k={m.pop(0)} swap={ru} t={m.t} />
                )}
              </GrowMap>
            </View>
          );
        }}
      </MapWhip>
      <Tag x={760} y={760} w={300} h={90} text="FOR SALE" k={m.pop(bo)} hit={ru} out={ha - 8} />
      <Track u={0.75 + m.lerp([al, al + 10], [0, 0.125]) + m.lerp([st, st + 12], [0, 0.125])} left={f.y1} right={m.t >= st ? f.y : undefined} k={1} hit={st} />
    </Stage>
  );
};
export default Alaska;
