// Uae (turn): "और सबसे ऊपर? यूएई, अमेरिका का {nri_ratio}!" The camera glides down the Gulf to the UAE, dark under a '?', on
// "सबसे"; the UAE paints in red and the '?' pops on "ऊपर?"; its passport stack builds booklet by booklet past Saudi Arabia's,
// the tallest on the map, its flag springing up, on "यूएई,"; on "अमेरिका" the USA's stack slides in beside it and a second
// USA stack drops on top until the two together just reach the UAE's top, and the ratio (params.fig) stamps on a big tag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Txt, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { CITY, Crown, DropStack, Pill, Quest, WorldBeat, fromPpd, noPans, paramsOf, useAt } from "./props";

const FOOT = 1320, PX = 185;   // stack foot (screen y) and px per million people, as in the Gulf beat's scale

const Over: React.FC<{ m: ReturnType<typeof motion>; fig: Record<string, string>; labels: Record<string, string> }> = ({ m, fig, labels }) => {
  const proj = useAt();
  const u = proj(CITY.Dubai!);
  if (!u) return null;
  const sb = m.at("sabse", 15), oo = m.at("oopar", 26), ua = m.at("uae", 41), am = m.at("america", 64);
  const r = parseFloat((fig.ratio ?? "").replace(/[^0-9.]/g, "")) || 2;
  const H = 4.33 * PX, usaH = H / r;
  const slide = m.lerp([am - 6, am + 8], [0, 1]);
  const TY = 230;
  return (
    <g>
      <g opacity={0.8 - 0.4 * m.lerp([ua + 10, ua + 24], [0, 1])} transform={`translate(0 ${18 * m.lerp([ua + 10, ua + 24], [0, 1])})`}><DropStack x={170} y={FOOT} h={2.75 * PX} k={1} w={130} t={m.t} flag="Saudi Arabia" flagK={1} /></g>
      <DropStack x={440} y={FOOT} h={H} k={m.lerp([ua - 2, ua + 26], [0, 1])} w={170} t={m.t} flag="United Arab Emirates" flagK={m.pop(ua + 24, 9)} hit={am + 30} glow={m.lerp([am + 26, am + 36], [0, 1])} />
      <Quest x={u[0]} y={u[1] - 140} k={m.pop(sb, 8) * (1 - m.lerp([oo, oo + 8], [0, 1]))} t={m.t} size={170} text={labels.q ?? "?"} hit={oo} />
      {slide > 0 ? (
        <g transform={`translate(${(1 - slide) * 520} 0)`}>
          <DropStack x={760} y={FOOT} h={usaH} k={1} w={160} t={m.t} tone="#24356e" edge="#d8323c" />
          <DropStack x={760} y={FOOT - usaH - 6} h={usaH * (r - 1)} k={m.lerp([am + 10, am + 28], [0, 1])} w={160} t={m.t} tone="#3b4f96" edge="#ffffff" flag="United States of America" flagK={m.pop(am + 26, 9)} />
        </g>
      ) : null}
      {m.t >= am + 8 && m.t < am + 28 ? <line x1={760 + 95} y1={FOOT} x2={760 + 95} y2={FOOT - usaH} stroke="#ffe27a" strokeWidth={6} strokeDasharray="10 10" data-probe="skip" /> : null}
      <line x1={330} y1={FOOT - H} x2={860} y2={FOOT - H} stroke="#ffe27a" strokeWidth={6} strokeDasharray="16 12" opacity={m.lerp([am + 24, am + 32], [0, 1])} data-probe="skip" />
      {(() => {
        // the gold crown, back on Saudi Arabia's stack, hops across onto the UAE's once it is the tallest
        const d = m.lerp([ua + 20, ua + 36], [0, 1]);
        const sy = m.lerp([ua + 10, ua + 24], [0, 1]) * 18;
        const ax = 170, ay = FOOT - 2.75 * PX - 230 + sy, bx = 440, by = FOOT - H - 210;
        const cx = ax + (bx - ax) * d, cy = ay + (by - ay) * d - 260 * Math.sin(Math.PI * d);
        return <g transform={`translate(${cx} ${cy}) scale(${0.5 * m.pop(sb, 10)}) rotate(${-12 * Math.sin(Math.PI * d)}) translate(${-cx} ${-cy})`}><Crown x={cx} y={cy} text="" k={1} t={m.t} hit={ua + 36} /></g>;
      })()}
      <Pill x={440} y={FOOT + 62} text={labels.uae ?? ""} k={m.pop(ua + 4, 9)} size={52} />
      {m.t >= am + 30 ? (
        <Alive x={720} y={TY} k={m.pop(am + 30, 9)} hit={am + 44}>
          <g transform={`rotate(-6 720 ${TY})`}>
            <rect x={720 - 170 + 8} y={TY - 70 + 10} width={340} height={140} rx={22} fill={INK} opacity={0.3} />
            <rect x={720 - 170} y={TY - 70} width={340} height={140} rx={22} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} />
            <Txt x={720} y={TY + 4} size={96} fill={INK} weight={800}>{fig.ratio ?? ""}</Txt>
          </g>
        </Alive>
      ) : null}
    </g>
  );
};

const Uae: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const oo = m.at("oopar", 26);
  return (
    <WorldBeat p={noPans(p)} keys={[[0, fromPpd([52.6, 26.6], 64)], ["sabse", fromPpd([54.0, 24.4], 72), 30]]}
      colors={() => ({ "Saudi Arabia": { fill: "#2fb57a" }, Kuwait: { fill: "#ffcd3a" }, Qatar: { fill: "#ffcd3a" }, Oman: { fill: "#ffcd3a" }, Bahrain: { fill: "#ffcd3a" }, "United Arab Emirates": { fill: "#ef3340", k: m.lerp([oo - 2, oo + 8], [0, 1]), trace: m.lerp([oo - 2, oo + 18], [0, 1]), lift: 0.35 * m.pulse(m.at("uae", 41), 14) } })}>
      {() => <Over m={m} fig={fig} labels={labels} />}
    </WorldBeat>
  );
};
export default Uae;
