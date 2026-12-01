// Payoff: "पर तमिलनाडु में भी कभी दूसरा सदन था। {fact8} में उसे बंद कर दिया गया।" The camera dives from all of India to
// Tamil Nadu, which traces red on "तमिलनाडु"; a faded old council house rises on "कभी"; a year board drops on "था";
// on "बंद" its shutters slam down and a red "बंद" stamp hits.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { AtState, COL, F, House, MapWith, SIX, TN, lerpF } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as { fig?: { year?: string } }).fig?.year ?? "";
  const tn = m.at("tamil", 4), kb = m.at("kabhi", 18), th = m.at("tha", 32), bd = m.at("band", 56), us = m.at("usse", 48);
  const f = lerpF(lerpF(F.allBig, F.tn, m.lerp([0, tn + 18], [0, 1])), { center: F.tn.center, scale: F.tn.scale * 1.12 }, m.lerp([bd - 4, m.end], [0, 1]));
  const stamp = m.pop(bd + 2, 8);
  return (
    <Stage p={p} bg="#16354d" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.04 * m.pulse(bd + 2, 6)}>
        <MapWith f={f} t={m.t} done={SIX} cur={{ [TN]: { fill: COL[TN]!, k: m.lerp([tn, tn + 12], [0, 1]), lift: 0.35, trace: m.lerp([tn, tn + 24], [0, 1]), traceColor: "#ff6b5c" } }}>
          <AtState state={TN}>{(x, y) => (
            <g>
              <House x={x - 30} y={y + 40 + 8 * m.pulse(us, 8)} k={m.pop(kb, 14)} s={1.1} old shut={m.lerp([bd - 2, bd + 6], [0, 1])} t={m.t} />
              <g transform={`translate(${Math.min(x + 230, 820)} ${y - 380 + (1 - Math.min(1, m.pop(th, 12))) * -200})`} opacity={Math.min(1, m.pop(th, 12) * 2)}>
                <line x1={-60} y1={-70} x2={-50} y2={-140} stroke={INK} strokeWidth={5} />
                <line x1={60} y1={-70} x2={50} y2={-140} stroke={INK} strokeWidth={5} />
                <rect x={-150 + 8} y={-70 + 10} width={300} height={140} rx={18} fill={INK} opacity={0.4} />
                <rect x={-150} y={-70} width={300} height={140} rx={18} fill={m.pulse(us, 10) > 0.3 ? "#ffe07a" : "#ffc43d"} stroke={INK} strokeWidth={STROKE} />
                <Txt x={0} y={2} size={100} fill={INK} weight={900}>{year}</Txt>
              </g>
              {stamp > 0 ? (
                <g transform={`translate(${x - 30} ${y - 90}) rotate(-12) scale(${1.6 - 0.6 * Math.min(1, stamp)})`} opacity={Math.min(1, stamp * 2)}>
                  <rect x={-130} y={-62} width={260} height={124} rx={16} fill="#ffffff" fillOpacity={0.85} stroke="#d32f2f" strokeWidth={12} />
                  <Txt x={0} y={4} size={92} fill="#d32f2f" weight={900}>बंद</Txt>
                </g>
              ) : null}
            </g>
          )}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default Payoff;
