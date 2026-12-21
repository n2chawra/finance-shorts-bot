// Dabur (the payoff): "कोलकाता का ही डाबर, {fact1}, टाटा स्टील से पहले! नाम? डॉक्टर बर्मन, डा-बर।" The '?' crate jumps on "कोलकाता", the cloth flies
// off and a herbal jar springs up with Dabur's board on "डाबर,", the camera pulls back on "टाटा" so the Tata steel works in
// Jharkhand is in frame with a line running from it to the jar, and a gold 'सबसे पुराना' ribbon stamps on on "पहले!", and a
// doctor's shop board 'डॉक्टर बर्मन' swings up behind the jar on "बर्मन,", its first sounds lighting up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { useAt } from "../../flat/map";
import { Arc, At, Board, C, CITY, Crate, HerbalJar, MapBeat, Sparks, SteelWorks, lit, paramsOf } from "./props";

const Link: React.FC<{ k: number }> = ({ k }) => {
  const proj = useAt();
  const a = proj(CITY.Jamshedpur!), b = proj(CITY.Kolkata!);
  if (!a || !b) return null;
  return <Arc x1={a[0]} y1={a[1] - 200} x2={b[0] - 20} y2={b[1] - 220} k={k} bend={-180} color="#ffcd3a" />;
};

const Dabur: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const kl = m.at("kolkata2", 2), db = m.at("dabur", 18), tt = m.at("tata2", 60), ph = m.at("pehle", 78), bm = m.at("burman", 104);
  const off = m.lerp([db - 2, db + 16], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, C.kolkata], ["dabur", { c: [88.3, 22.9], ppd: 128 }], ["tata2", C.kolJh, 30], ["pehle", { c: [87.9, 22.8], ppd: 104 }], ["burman", { c: [88.3, 23.1], ppd: 118 }]]}
      states={() => ({ Jharkhand: lit("Jharkhand"), "West Bengal": { fill: "#ff6f91", lift: 0.25 + 0.4 * m.pulse(db + 6, 14), trace: m.lerp([kl, kl + 22], [0, 1]) } })}>
      {() => (
        <g>
          <At at={CITY.Jamshedpur!}>{(x, y) => (
            <g>
              <SteelWorks x={x} y={y + 40} s={0.9} k={1} hit={tt + 2} t={m.t} puff={tt} />
              <Board x={x} y={y + 40} name={labels.tata ?? ""} fig={fig.tata} k={m.pop(tt + 4, 9)} hit={tt + 10} dx={-60} dy={-560} size={52} tone="#e9e9ee" swingAt={tt + 6} t={m.t} />
            </g>
          )}</At>
          <Link k={m.lerp([tt + 4, tt + 22], [0, 1])} />
          <At at={CITY.Kolkata!}>{(x, y) => (
            <g>
              <Sign x={x + 230} y={y - 250} text={labels.doc ?? ""} h={112} pole={100} color="#e8f4ea" k={m.pop(bm - 2, 8)} hit={bm + 8} />
              <Crate web={1} x={x + 40} y={y + 40} s={1.3} k={1} hit={kl + 2} punch={0.3} t={m.t} lift={off} />
              <HerbalJar x={x + 40} y={y + 40 - 60 * m.pulse(db + 4, 6)} s={1.3 * m.lerp([db - 2, db + 8], [0.05, 1])} k={m.lerp([db - 2, db + 2], [0, 1])} hit={m.t < ph ? db + 6 : ph + 2} t={m.t} />
              <Sparks x={x + 40} y={y - 330} at={db + 4} t={m.t} n={22} spread={240} seed={9} />
              <Board x={x + 40} y={y + 40} name={labels.dabur ?? ""} fig={fig.dabur} k={m.pop(db + 6, 9)} hit={db + 14} dx={0} dy={60} rollAt={db + 16} rollDur={40} swingAt={db + 8} t={m.t}
                ribbon={labels.ribbon} ribbonK={m.lerp([ph - 2, ph + 8], [0, 1])} />
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Dabur;
