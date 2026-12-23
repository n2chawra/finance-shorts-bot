// Payoff: "बंगाल का वैट {fact13}, और उस वैट पर भी {fact14} टैक्स! टैक्स पर टैक्स: कोलकाता में लीटर {litre_diff} से ज़्यादा महंगा।"
// The camera swoops east, the padlock on Kolkata's board snaps open and West Bengal paints as its board rolls up its VAT on
// "बंगाल"; a second, smaller tag stamps on top of the first with its own rate on "भी"; the two lock together and Bengal's
// bar grows past Delhi's on "टैक्स"; on "कोलकाता" the two pumps stand side by side, the gap between their boards lit as a tag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Txt, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Arc, At, C, CITY, GaugeBar, MapBeat, Padlock, Station, before, paintOn, paramsOf, pctOf } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const ba = m.at("bangal", 2), us = m.at("us", 18), bh = m.at("bhi", 26), tx = m.at("tax", 46), ko = m.at("kolkata", 62), li = m.at("litre", 70), mh = m.at("mehenga", 84);
  const b = pctOf(fig.bengal), add = pctOf(fig.bengal_add);
  const grow = m.lerp([tx, tx + 18], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, C.northWide], ["bangal", { c: [87.2, 23.6], ppd: 84 }, 40], ["kolkata", { c: [83.2, 24.8], ppd: 56 }, 44]]}
      states={() => ({ ...before(6), "West Bengal": { ...paintOn(m, "West Bengal", ba, CITY.Kolkata), lift: 0.2 + 0.4 * m.pulse(tx + 6, 16) + 0.5 * m.pulse(mh + 4, 12), traceColor: m.t >= mh ? "#ff6f91" : undefined } })}>
      {() => (
        <g>
          <At at={CITY.Kolkata!}>{(x, y) => (
            <g>
              <Station x={x - 60} y={y + 220} t={m.t} at={ba + 4} name={labels.bengal ?? ""} fig={fig.bengal} s={0.85} gauge={false} dx={-80} hit={mh} />
              <Padlock x={x - 30} y={y - 420} s={1.1} k={1 - m.lerp([ba + 10, ba + 18], [0, 1])} open={m.lerp([ba, ba + 10], [0, 1])} />
              {m.t >= bh ? (
                <Alive x={x - 140} y={y - 470} k={m.pop(bh, 7)} hit={tx}>
                  <g transform={`translate(${x - 140} ${y - 470 + 30 * (1 - Math.min(1, (m.t - bh) / 6))}) rotate(${-7 + 7 * Math.min(1, grow * 2)})`}>
                    <rect x={-120} y={-52} width={240} height={104} rx={16} fill="#ff6f91" stroke={INK} strokeWidth={STROKE} />
                    <Txt x={0} y={2} size={64} fill="#ffffff" stroke={INK} weight={800}>{"+" + (fig.bengal_add ?? "")}</Txt>
                  </g>
                </Alive>
              ) : null}
              <Arc x1={x - 20} y1={y - 336} x2={x - 120} y2={y - 424} k={m.lerp([us, us + 12], [0, 1])} bend={-70} color="#ff6f91" />
              <GaugeBar x={x + 150} y={y + 220} h={460} frac={((b + (b * add) / 100 * grow) / 40) * Math.min(1, (m.t - ba - 6) / 20) + 0.08 * m.lerp([mh, mh + 10], [0, 1])} t={m.t} color="#e07a3a" hit={mh} />
            </g>
          )}</At>
          <At at={CITY.Delhi!}>{(x, y) => (
            <g>
              <Station x={x + 60} y={y + 260} t={m.t} at={-30} hold q="" name={labels.delhi ?? ""} s={0.8} gauge={false} dx={Math.max(40, 230 - (x + 60))} k={m.t >= ko + 16 ? 1 : 0} hit={mh} />
            </g>
          )}</At>
          <At at={[82.0, 20.9]}>{(x, y) => m.t >= li - 12 ? (() => {
            // a red jerrycan falls from above on an arc, lands with a squash, then the gap tag drops onto it on "लीटर"
            const u = Math.min(1, (m.t - li + 12) / 12), land = m.t - li;
            const sq = land > 0 ? 1 + 0.14 * Math.sin(land / 2) * Math.exp(-land / 6) : 1;
            const tag = m.pop(li + 2, 9);
            const shake = m.t >= mh ? 6 * Math.sin((m.t - mh) / 1.5) * Math.exp(-(m.t - mh) / 10) : 0;
            return (
              <g transform={`translate(${x + shake} ${y - 380 * (1 - u * u)})`}>
                <ellipse cx={0} cy={232} rx={120} ry={18} fill={INK} opacity={0.3 * u} />
                <g transform={`translate(0 230) scale(${1 / sq} ${sq}) translate(0 -230)`}>
                  <path d="M -95 230 L -95 40 Q -95 10 -65 10 L 40 10 L 95 60 L 95 230 Q 95 238 85 238 L -85 238 Q -95 238 -95 230 Z" fill="#d7262e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                  <path d="M -60 10 L -60 -30 Q -60 -44 -46 -44 L 10 -44 Q 24 -44 24 -30 L 24 10" fill="none" stroke={INK} strokeWidth={14} />
                  <rect x={50} y={-12} width={30} height={40} rx={6} fill="#3a3a3a" stroke={INK} strokeWidth={5} transform="rotate(40 65 8)" />
                  <path d="M -62 80 L 62 200 M 62 80 L -62 200" stroke="#a8161c" strokeWidth={12} strokeLinecap="round" />
                </g>
                {tag > 0 ? (
                  <g transform={`translate(0 ${-110 - 60 * (1 - tag)}) rotate(${-5 + 3 * Math.sin(m.t / 9)}) scale(${tag * (1 + 0.1 * m.pulse(mh + 4, 8))})`}>
                    <rect x={-170} y={-62} width={340} height={124} rx={20} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} />
                    <Txt x={0} y={4} size={84} fill={INK} weight={800}>{"+" + (fig.gap ?? "")}</Txt>
                  </g>
                ) : null}
              </g>
            );
          })() : null}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Payoff;
