// Now: "इस सर्वे में, लोग {fact1}। बढ़े तो बस स्टूडेंट, और वो ज़्यादातर खाड़ी के बाहर गए।" The camera pulls from Keralam out to
// the sea with Keralam and the Gulf in frame while the sign flips to 'अब' on "सर्वे"; the old people board waits greyed and
// a second one swings in beside it with the new count, almost level, on "लोग"; a small green '+' pops between them on
// "बढ़े"; a group in graduation caps hops up on Keralam's coast under a 'स्टूडेंट' tag on "स्टूडेंट,"; they set off on a
// yellow arc of their own on "ज़्यादातर", and it runs west, under the Gulf pins and out of frame, on "बाहर".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Tag, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Board, Crowd, FlightArc, MapBeat, Travellers, lit, paramsOf, usePts } from "./props";

const Over: React.FC<{ m: ReturnType<typeof motion>; fig: Record<string, string>; labels: Record<string, string> }> = ({ m, fig, labels }) => {
  const { ker, gulf } = usePts();
  const g = gulf[0];
  if (!ker || !g) return null;
  const sv = m.at("saal2", 2), lg = m.at("log3", 14), bd = m.at("badhe", 40), st = m.at("student", 52), zy = m.at("zyadatar", 70), bh = m.at("bahar2", 84);
  const a: [number, number] = [ker[0] - 20, ker[1] - 40];
  const west: [number, number] = [-160, ker[1] - 160];
  const leave = m.lerp([zy, zy + 30], [0, 1]);
  return (
    <g>
      <FlightArc a={a} b={g} k={1} bend={-200} />
      <Crowd x={g[0] + 20} y={g[1] + 16} n={6} from={-30} t={m.t} s={1.0} gap={44} seed={1} />
      <Crowd x={g[0] + 110} y={g[1] + 16} n={1} from={bd} t={m.t} s={1.0} gap={44} seed={4} />
      <Sign x={300} y={1280} text={labels.year ?? ""} h={112} pole={90} k={m.pop(sv - 4, 8)} hit={sv + 2} />
      <Board x={g[0]} y={g[1] - 110} name={labels.people ?? ""} fig={fig.then} k={1} dx={30} dy={-290} size={44} tone="#e9e9ee" t={m.t} />
      <Board x={g[0]} y={g[1] - 110} name={labels.people ?? ""} fig={fig.now} k={m.pop(lg, 9)} hit={bd + 2} dx={350} dy={-290} rollAt={lg + 6} rollDur={30} swingAt={lg + 2} t={m.t} />
      {m.t > bd ? <g transform={`translate(${g[0] + 190} ${g[1] - 300}) scale(${1.5 * m.pop(bd, 6)}) rotate(${Math.sin(m.t / 4) * 8})`} data-probe="skip"><path d="M-10 -30 L10 -30 L10 -10 L30 -10 L30 10 L10 10 L10 30 L-10 30 L-10 10 L-30 10 L-30 -10 L-10 -10 Z" fill="#7cc38a" stroke={INK} strokeWidth={4} /></g> : null}
      <FlightArc a={a} b={west} k={m.lerp([zy, bh + 16], [0, 1])} bend={-140} color="#ffcd3a" w={12} />
      <Crowd x={a[0] + 40} y={a[1] + 30} n={5} from={st} t={m.t} s={1.3} gap={44} cap gone={5 * leave} away={[-150, -40]} seed={2} />
      {m.t > zy + 10 ? <Travellers a={a} b={west} from={zy + 10} t={m.t} n={5} speed={56} bend={-140} s={1.9} cap /> : null}
      <Tag x={a[0] - 150} y={a[1] - 240} w={300} h={92} text={labels.student ?? ""} size={48} k={m.pop(st, 8)} hit={zy} />
    </g>
  );
};

const Now: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  return (
    <MapBeat p={p} keys={[[0, { c: [66.0, 18.5], ppd: 34 }], ["bahar2", { c: [63.0, 19.0], ppd: 26 }, 30]]}
      states={() => ({ Kerala: lit("Kerala") })}>
      {() => <Over m={m} fig={fig} labels={labels} />}
    </MapBeat>
  );
};
export default Now;
