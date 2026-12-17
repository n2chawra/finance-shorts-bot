// Build: "France, Portugal and Spain each grabbed a piece, and each piece kept the name." From the whole Guinea Coast
// the camera pushes in on Guinea and Guinea-Bissau: on "France" a French flag is planted on Guinea and the land fills
// with it, on "Portugal" Portugal's on Guinea-Bissau; on "Spain" the camera flies down the coast to Equatorial Guinea
// and Spain's flag is planted there; on "piece" it pulls back over the whole coast as the gold coast line cracks into
// three, and on "name" a GUINEA stamp slams onto each piece.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { ImpactRing, Stamp } from "../../flat/life";
import { FlagFill } from "../../flat/studied2";
import { COAST_WIDE, CoastLine, ES_RED, FR_BLUE, GB, GB_C, GN, GN_C, GQ, GQ_C, GUINEA_COAST, Map, On, PT_GREEN, Planted, SEA, fly, mix, type Frame } from "./props";

const NORTH_PAIR: Frame = { center: [-13.0, 10.6], scale: 3900 };
const EQG: Frame = { center: [10.0, 1.9], scale: 7000 };

const Empires: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fr = m.at("france", 10), pt = m.at("portugal", 23), es = m.at("spain", 40), pi = m.at("piece", 92), na = m.at("name", 107);
  const inK = m.lerp([fr - 8, fr + 12], [0, 1]);
  const toEq = m.lerp([es - 2, es + 22], [0, 1], (x) => x);
  const back = m.lerp([pi - 12, pi + 8], [0, 1]);
  const f = mix(fly(mix(COAST_WIDE, NORTH_PAIR, inK), EQG, toEq, 1.7), COAST_WIDE, back);
  const colors = {
    [GN]: { fill: FR_BLUE, k: m.lerp([fr, fr + 10], [0.3, 1]), trace: 1 },
    [GB]: { fill: PT_GREEN, k: m.lerp([pt, pt + 10], [0.3, 1]), trace: 1 },
    [GQ]: { fill: ES_RED, k: m.lerp([es + 10, es + 20], [0.3, 1]), trace: 1 },
  };
  const sz = 1.35 - 0.45 * back;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1 + m.wave(80, 0.006)}>
        <Map f={f} t={m.t} colors={colors} detail="50m">
          <FlagFill name={GN} flag="France" start={fr} />
          <FlagFill name={GB} flag="Portugal" start={pt} />
          <FlagFill name={GQ} flag="Spain" start={es + 12} />
          <CoastLine via={GUINEA_COAST} k={1} crack={m.lerp([pi, pi + 14], [0, 1])} breaks={[2, 10]} gapPx={150} width={20} />
          {[GUINEA_COAST[2]!, GUINEA_COAST[10]!].map((at, i) => <On key={i} at={at} draw={(x, y) => <ImpactRing x={x} y={y} r={110} p={m.lerp([pi + i * 3, pi + 16 + i * 3], [0, 1], (v) => v)} color="#ffd84a" width={8} />} />)}
          <On at={GN_C} draw={(x, y) => <Planted x={x + 40} y={y + 20} k={m.pop(fr)} size={sz} t={m.t}>{(fx, fy, w, h) => <FlagArt name="France" x={fx} y={fy} w={w} h={h} />}</Planted>} />
          <On at={GB_C} draw={(x, y) => <Planted x={x - 10} y={y} k={m.pop(pt)} size={sz} t={m.t}>{(fx, fy, w, h) => <FlagArt name="Portugal" x={fx} y={fy} w={w} h={h} />}</Planted>} />
          <On at={GQ_C} draw={(x, y) => <Planted x={x - 30} y={y} k={m.pop(es + 12)} size={sz} t={m.t}>{(fx, fy, w, h) => <FlagArt name="Spain" x={fx} y={fy} w={w} h={h} />}</Planted>} />
          <On at={GB_C} draw={(x, y) => <Stamp x={x + 90} y={y - 250} text="GUINEA" size={56} k={m.pop(na)} hit={na + 14} />} />
          <On at={GN_C} draw={(x, y) => <Stamp x={x + 120} y={y + 120} text="GUINEA" size={56} k={m.pop(na + 5)} hit={na + 14} />} />
          <On at={GQ_C} draw={(x, y) => <Stamp x={x - 120} y={y + 140} text="GUINEA" size={56} k={m.pop(na + 10)} hit={na + 14} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Empires;
