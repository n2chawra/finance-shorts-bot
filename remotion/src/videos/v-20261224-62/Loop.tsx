// Loop: "आपके घर से कौन, किस देश में? अमेरिका में भारतीय सबसे ज़्यादा…" The world map with India at the hub: a little house pops
// up on India on "घर", a dotted line hops out from it and loops over the world on "कौन,", lands on a '?' pin on "देश", and swings
// to the USA on "अमेरिका" (the camera pulls out over the world and glides west), whose crowd then drops in and walkers arrive
// exactly as the first frame shows them, so the end runs into the start.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { At, CITY, FlightArc, PassCrowd, Quest, Travellers, W, WorldBeat, noPans, paramsOf, useAt } from "./props";

const Over: React.FC<{ m: ReturnType<typeof motion>; q: string }> = ({ m, q }) => {
  const proj = useAt();
  const a = proj(CITY.Delhi!), b = proj([20, 50]), c = proj(CITY.USA!);
  if (!a || !b || !c) return null;
  const gh = m.at("ghar", 2), ka = m.at("kaun", 14), de = m.at("desh", 26), am = m.at("america", 40);
  return (
    <g>
      <g transform={`translate(${a[0]} ${a[1]}) scale(${1.7 * m.pop(gh, 9)})`} data-probe="skip">
        <path d="M -40 0 L -40 -50 L 0 -86 L 40 -50 L 40 0 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -52 -46 L 0 -96 L 52 -46" fill="none" stroke="#e8453c" strokeWidth={10} strokeLinecap="round" />
      </g>
      <FlightArc a={a} b={b} k={m.lerp([ka, de], [0, 1])} bend={-300} color="#ffe27a" />
      <Travellers a={a} b={b} from={ka - 2} t={m.t} n={1} speed={de - ka + 4} bend={-300} s={1.6} loop={false} />
      <Quest x={b[0]} y={b[1] - 40} k={m.pop(de, 8) * (1 - m.lerp([am, am + 10], [0, 1]))} t={m.t} size={110} text={q} hit={de + 6} />
      <FlightArc a={b} b={c} k={m.lerp([am, am + 16], [0, 1])} bend={-200} color="#ffe27a" />
    </g>
  );
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const am = m.at("america", 40);
  return (
    <WorldBeat p={noPans(p)} keys={[[0, W.india], ["kaun", W.indiaWorld, 26], [m.at("desh", 47) + 4, { c: [-25, 33], s: 300 }, 26], [am + 4, W.usa, 36]]}
      colors={() => ({ "United States of America": { fill: "#3d8bd9", k: m.lerp([am, am + 14], [0, 1]), trace: m.lerp([m.end - 30, m.end], [0, 0.35]), lift: 0.2 } })}>
      {() => (
        <g>
          <Over m={m} q={labels.q ?? "?"} />
          <At at={CITY.USA!}>{(x, y) => (
            <g>
              <FlightArc a={[1180, y - 520]} b={[x + 230, y + 20]} k={m.lerp([m.end - 30, m.end], [0, 0.5])} bend={-160} color="#ffb35c" w={12} />
              <Travellers a={[1180, y - 520]} b={[x + 230, y + 20]} from={m.end - 60} t={m.t} n={6} speed={54} bend={-160} s={1.4} />
              <PassCrowd x={x} y={y + 70} t={m.t} n={14} kept={14} from={m.end - 50} s={1.5} gap={54} />
            </g>
          )}</At>
        </g>
      )}
    </WorldBeat>
  );
};
export default Loop;
