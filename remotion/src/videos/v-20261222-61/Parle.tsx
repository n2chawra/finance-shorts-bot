// Parle (promise, the sharpen): "पारले-जी? नहीं, पारले टाटा के बाद आया। जवाब कहीं पुराना है।" On the hook's own picture a biscuit
// packet whips in beside the '?' crate on "पारले-जी?", a red 'नहीं' stamp slams on it on "नहीं", a 'टाटा के बाद' tag swings
// onto it on "बाद", it slides west to Mumbai as Maharashtra paints on "आया।", and the camera swings back east to the
// twitching crate with an hourglass on "कहीं".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stamp, Sign } from "../../flat/life";
import { motion } from "../../flat/kit";
import { Arc, At, BiscuitPacket, C, CITY, Crate, Dust, Hourglass, MapBeat, SteelWorks, lit, paintOn, paramsOf } from "./props";
import { Glow } from "../../flat/kit";
import { useAt } from "../../flat/map";

const Packet: React.FC<{ m: ReturnType<typeof motion>; pg: number; nh: number; mu: number; bd: number; nahin: string; baad: string }> = ({ m, pg, nh, mu, bd, nahin, baad }) => {
  const proj = useAt();
  const j = proj(CITY.Jamshedpur!);
  if (!j) return null;
  const go = m.lerp([mu, mu + 36], [0, 1]);
  const sx = j[0] - 120, sy = j[1] + 330;
  const ex = -260, ey = sy + 120;
  const px = sx + (ex - sx) * go, py = sy + (ey - sy) * go - Math.sin(Math.PI * go) * 100;
  const inK = m.lerp([pg - 8, pg + 4], [0, 1]);
  const wx = px - (1 - inK) * 700;
  return (
    <g>
      <Arc x1={sx} y1={sy} x2={ex + 200} y2={ey} k={go} bend={-80} dash />
      {m.t < mu + 2 ? <Arc x1={j[0] - 90} y1={j[1] - 330} x2={wx + 40} y2={py - 140} k={m.lerp([bd - 4, bd + 8], [0, 1])} bend={-120} color="#ffcd3a" /> : null}
      <BiscuitPacket x={wx} y={py} s={1.3} k={inK} hit={m.t < mu ? pg + 4 : bd + 2} t={m.t} rot={-8 + 10 * m.pulse(nh, 6)} />
      <Stamp x={wx} y={py - 90} text={nahin} size={58} k={m.pop(nh - 2, 6)} out={mu + 6} />
      <Sign x={px + 10} y={py + 150} text={baad} h={112} pole={70} k={m.pop(bd - 2, 8)} hit={m.t < mu ? bd + 4 : mu + 30} />
    </g>
  );
};

const Parle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const pg = m.at("parleg", 2), nh = m.at("nahin", 16), bd = m.at("baad", 34), mu = m.at("aaya", 44), so = m.at("soch", 64);
  const back = m.lerp([so - 4, so + 20], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, C.jhMed], ["parleg", { c: [86.0, 22.9], ppd: 110 }, 20], ["soch", C.jhClose, 24]]}
      states={() => ({ Jharkhand: lit("Jharkhand"), })}>
      {() => (
        <g>
          <At at={CITY.Jamshedpur!}>{(x, y) => (
            <g>
              <SteelWorks x={x - 230} y={y + 40} s={1.0} k={1} t={m.t} />
              <Glow x={x + 200} y={y - 160} r={150 * back} color="#ffe27a" o={0.6 * back * (0.8 + 0.2 * Math.sin(m.t / 4))} />
              <Crate web={1} x={x + 200 + 3 * Math.sin(m.t * 1.5)} y={y + 40} s={2.2 + 0.4 * back} k={1} hit={m.t < so ? pg + 6 : so + 2} punch={0.3} t={m.t} label={labels.q ?? "?"} />
              <Dust x={x + 200} y={y + 40} at={so + 4} t={m.t} w={240} />
              <Hourglass x={x + 380} y={y - 420 - 8 * Math.sin(m.t / 9)} s={1.15} k={m.pop(so, 10)} t={m.t} />
            </g>
          )}</At>
          <Packet m={m} pg={pg} nh={nh} mu={mu} bd={bd} nahin={labels.nahin ?? ""} baad={labels.baad ?? ""} />
        </g>
      )}
    </MapBeat>
  );
};
export default Parle;
