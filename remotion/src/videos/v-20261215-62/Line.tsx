// Line: "पर लोंगवा में यही लकीर, एक घर के बीच से गुज़रती है।" The camera leaves the Nagaland view at once: it starts down
// the lit stretch on "पर" and dives right in to Longwa on "लोंगवा" (QA: don't repeat the border beat's close-up). On "लकीर"
// a pulse of light runs down the line through the pin; on "घर" a thatched house rises right on the line, smoke curling from
// its roof, and on "बीच" the border runs down through its middle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { At, C, LONGWA, MapBeat, Stretch, lit, type Cam } from "./props";

const MID: Cam = { c: [95.1, 26.45], ppd: 380 };
const IN: Cam = { c: [95.2, 26.72], ppd: 640 };

const Line: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pa = m.at("par", 2), lo = m.at("longwa2", 12), lk = m.at("lakeer", 40), gh = m.at("ghar", 60), bc = m.at("beech", 72);
  const house = m.pop(gh - 4, 10);
  const run = m.lerp([lk - 2, lk + 22], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, C.naga], [pa - 4, MID, 22], [lo + 8, IN, 30]]} border={() => 1} glow={() => m.pulse(lk + 8, 14)}
      states={() => ({ Nagaland: { ...lit("Nagaland"), lift: 0.1 + 0.3 * m.pulse(pa + 6, 12) } })}>
      {() => (
        <g>
          <Stretch state="Nagaland" lat={[27.1, 25.1]} k={1} color="#fff6b0" width={12 + 8 * m.pulse(lk + 8, 12)} />
          <Stretch state="Nagaland" lat={[27.0, 26.0]} k={run} color="#ffffff" width={20 * (1 - 0.6 * run) + 4} />
          <At at={LONGWA}>{(x, y) => (
            <g>
              <circle cx={x} cy={y} r={16 + 40 * m.pulse(lk + 6, 10)} fill="#ffd84a" opacity={0.5 * m.pulse(lk + 6, 12)} />
              <circle cx={x} cy={y} r={14} fill="#e8453c" stroke={INK} strokeWidth={4} />
              {house > 0 ? (
                <Alive x={x} y={y} k={house} hit={bc + 10} idle={0.4} shadow={300}>
                  <g transform={`translate(${x} ${y + 10 + (1 - Math.min(1, house)) * 80}) scale(1.6)`}>
                    {[0, 1, 2].map((i) => {
                      const ph = (m.t / 50 + i / 3) % 1;
                      return <circle key={i} cx={90 + Math.sin(m.t / 11 + i) * 10} cy={-190 - ph * 120} r={10 + ph * 14} fill="#ffffff" opacity={0.55 * (1 - ph) * Math.min(1, house)} />;
                    })}
                    <rect x={-150} y={-90} width={300} height={90} fill="#c9a36b" stroke={INK} strokeWidth={STROKE} />
                    {[-110, -70, -30, 10, 50, 90].map((dx) => <line key={dx} x1={dx} y1={-88} x2={dx} y2={-2} stroke="#8a6a3a" strokeWidth={4} />)}
                    <path d="M-190 -80 L0 -230 L190 -80 Z" fill="#d8b25a" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
                    <rect x={-26} y={-70} width={52} height={70} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
                    <line x1={0} y1={-240} x2={0} y2={-240 + 280 * m.lerp([bc, bc + 14], [0, 1])} stroke="#ffd84a" strokeWidth={10 + 8 * m.pulse(bc + 14, 10)} strokeDasharray="18 12" strokeDashoffset={-m.t * 1.5} />
                  </g>
                </Alive>
              ) : null}
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Line;
