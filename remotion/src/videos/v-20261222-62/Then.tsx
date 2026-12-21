// Then: "पिछले सर्वे में, बाहर थे {fact6} लोग। और केरलम आया कुल पैसा, {fact4}।" A 'तब' sign drops over the sea on "सर्वे", the
// camera pushes to the Gulf and a crowd of Keralam's people fills in under a people board whose count rolls up on "बाहर",
// the board swings and its count settles on "लोग।", the camera rides the arc home at the same size while notes stream back to
// Keralam on "केरलम", the first bundles thud down on "कुल", and the old money stack grows on Keralam with its board on "पैसा,".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Board, Crowd, FlightArc, MapBeat, MoneyStack, NoteStream, SEA, lit, noPans, paramsOf, usePts } from "./props";

const Over: React.FC<{ m: ReturnType<typeof motion>; fig: Record<string, string>; labels: Record<string, string> }> = ({ m, fig, labels }) => {
  const { ker, gulf } = usePts();
  const g = gulf[0];
  if (!ker || !g) return null;
  const sv = m.at("saal", 2), bh = m.at("bahar", 18), lt = m.at("log_t", 40), gh = m.at("ghar", 52), kl = m.at("kul", 58), bj = m.at("bheja", 66);
  const grow = m.pop(kl - 2, 12, 120);
  return (
    <g>
      <FlightArc a={[ker[0] - 10, ker[1] - 30]} b={g} k={1} bend={-200} />
      <Sign x={300} y={1280} text={labels.year ?? ""} h={112} pole={90} k={m.pop(sv - 2, 8)} hit={sv + 4} />
      <Crowd x={g[0] + 30} y={g[1] + 20} n={8} from={bh} t={m.t} s={1.2} gap={50} seed={1} />
      <Board x={g[0]} y={g[1] - 110} name={labels.people ?? ""} fig={fig.people} k={m.pop(bh, 9)} hit={lt + 2} dx={150} dy={-260} rollAt={bh + 6} rollDur={30} swingAt={bh + 2} t={m.t} />
      <NoteStream a={g} b={[ker[0] - 60, ker[1] - 60]} from={gh} t={m.t} dur={40} n={14} bend={-200} s={1.6} />
      <MoneyStack x={ker[0] - 60} y={ker[1] + 40} h={50 + 150 * grow} w={140} k={m.pop(kl - 4, 7)} hit={m.t < bj ? kl + 2 : bj + 4} t={m.t} />
      <Board x={ker[0] - 60} y={ker[1] + 40} name={labels.money ?? ""} fig={fig.money} k={m.pop(bj, 9)} hit={bj + 8} dx={-30} dy={-420} size={46} rollAt={bj + 8} rollDur={40} swingAt={bj + 2} t={m.t} />
    </g>
  );
};

const Then: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  return (
    <MapBeat p={noPans(p)} source keys={[[0, SEA], ["bahar", { c: [57.5, 23.5], ppd: 46 }], ["ghar", { c: [66.0, 18.5], ppd: 34 }, 34]]}
      states={() => ({ Kerala: lit("Kerala") })}>
      {() => <Over m={m} fig={fig} labels={labels} />}
    </MapBeat>
  );
};
export default Then;
