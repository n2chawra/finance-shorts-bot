// "Lay it on Ireland's, and Ireland's sticks out: {fact1} times as long as tall."
// Over the Gulf of Guinea, the country still unnamed: Ireland's flag flies down from the north on "Lay" and lands under
// the flipped flag on "Ireland's"; on "sticks" Ireland's end pokes out past the other; a ruler draws along its length on
// "long" and up its height on "tall", where a sign shows how many times longer it is (params.fig.ratio).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ImpactRing, INK, Sign, Stage, Tag, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { CI, IE, INKC, NightMap, SEA } from "./props";

type Params = { fig?: { ratio?: string } };

const Ruler: React.FC<{ x: number; y: number; len: number; k: number; vertical?: boolean }> = ({ x, y, len, k, vertical }) => {
  if (k <= 0) return null;
  const L = len * Math.min(1, k);
  return vertical ? (
    <g><rect x={x - 18} y={y - L} width={36} height={L} fill="#ffd84a" stroke={INK} strokeWidth={5} />
      {Array.from({ length: Math.floor(L / 40) }, (_, i) => <line key={i} x1={x - 18} x2={x - 2} y1={y - i * 40} y2={y - i * 40} stroke={INK} strokeWidth={4} />)}</g>
  ) : (
    <g><rect x={x} y={y - 18} width={L} height={36} fill="#ffd84a" stroke={INK} strokeWidth={5} />
      {Array.from({ length: Math.floor(L / 40) }, (_, i) => <line key={i} x1={x + i * 40} x2={x + i * 40} y1={y - 18} y2={y - 2} stroke={INK} strokeWidth={4} />)}</g>
  );
};

const Length: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const la = m.at("lay", 2), tg = m.at("together", 12), st = m.at("sticks", 24), lo = m.at("long", 40), ta = m.at("tall", 54);
  // Ireland's flag swoops down on an arc on "Lay" and lands on "together" (squash, ring, a nudge of the other flag)
  const land = m.lerp([la, tg + 2], [0, 1], (x) => 1 - Math.pow(1 - x, 3));
  const landed = m.t >= tg + 2 ? m.t - tg - 2 : -1;
  const squash = landed >= 0 ? 0.06 * Math.exp(-landed / 4) * Math.cos(landed / 1.6) : 0;
  const W = 800, H = W / 2, w2 = H * 1.5;
  const x0 = 100, y0 = 760;
  // on "sticks" Ireland's end slides out a little further and back, its tip lit, a bracket marking the part that pokes out
  const poke = m.pulse(st + 6, 10);
  const nudge = 36 * m.pulse(st + 4, 6);
  const br = m.lerp([st, st + 10], [0, 1]);
  const gather = 1 - m.lerp([0, la + 2], [0, 1]);   // the flag drifts from where the last beat left it
  const ax = x0 + 420 * (1 - land), ay = y0 + 34 * land - 1000 * (1 - land) + 160 * Math.sin(Math.PI * land) * (1 - land);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.lerp([st - 4, st + 12], [0, 0.06]) + m.lerp([ta, m.end], [0, 0.03])} cy={m.lerp([st - 4, st + 12], [960, 930])}>
        <NightMap w={p.tl.width} h={p.tl.height} cam={{ center: [-2, 2], scale: 1500 }} />
        <ImpactRing x={x0 + W / 2} y={y0 + H / 2} r={260} p={m.lerp([tg + 2, tg + 18], [0, 1])} color="#ffd84a" flat={0.5} />
        <g transform={`translate(${ax + nudge} ${ay}) rotate(${-8 * (1 - land)}) translate(${W / 2} ${H}) scale(${1 + squash} ${1 - squash}) translate(${-W / 2} ${-H})`}>
          <rect x={-6} y={-6} width={W + 12} height={H + 12} fill={INKC} /><FlagArt name={IE} x={0} y={0} w={W} h={H} />
          <rect x={w2} y={0} width={W - w2} height={H} fill="#fff3c0" opacity={0.55 * poke} />
        </g>
        <g transform={`translate(${x0 + (398 - x0) * gather + 6 * m.pulse(tg + 3, 3)} ${y0 + (866 - y0) * gather}) scale(${1 + 0.1 * gather}) rotate(${3 * gather})`}>
          <rect x={10} y={16} width={w2 + 12} height={H + 12} fill="#000000" opacity={0.3} />
          <rect x={-6} y={-6} width={w2 + 12} height={H + 12} fill={INKC} /><FlagArt name={CI} x={0} y={0} w={w2} h={H} />
        </g>
        {br > 0 ? (
          <g opacity={br}>
            <rect x={x0 + w2 + nudge + 6} y={y0 + 8} width={(W - w2) * br} height={H + 52} rx={14} fill="none" stroke="#ffd84a" strokeWidth={9} strokeDasharray="26 16" strokeDashoffset={-m.t * 2} />
          </g>
        ) : null}
        <Tag x={x0 + w2 + nudge - 30} y={y0 - 150} w={290} h={96} size={52} text="IRELAND" rot={-5} k={m.pop(st - 10)} hit={st + 4} bg="#169b62" fg="#ffffff" />
        <Ruler x={x0} y={y0 + H + 80} len={W} k={m.lerp([lo - 2, lo + 12], [0, 1])} />
        <Ruler x={x0 + W + 44} y={y0 + H + 34} len={H} k={m.lerp([ta - 2, ta + 8], [0, 1])} vertical />
      </View>
      <Sign x={360} y={690} text={`× ${ratio}`} h={190} pole={0} k={m.pop(ta + 4)} hit={ta + 12} color="#ffd84a" seed="ratio" />
    </Stage>
  );
};
export default Length;
