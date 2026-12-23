// Payoff: "वहाँ की पूरी आबादी का {uae_pop_pct}, भारतीय पासपोर्ट वाले! और खाड़ी के ये छह देश मिलकर, दुनिया के आधे से भी ज़्यादा।"
// Close on the UAE: its whole population drops in as a crowd on "आबादी"; the Indian-passport holders among them
// (the share, from params.fig) raise glowing passports as a board swings in and rolls up the share while it is spoken,
// punching on "पासपोर्ट"; on "खाड़ी" the crowd
// leaves, the camera pulls back over the Gulf, a ring draws round the six countries and each plants its flag; on "छह" a line
// runs from each to one tower that builds booklet by booklet as passports fly in along the six lines; on "दुनिया" a big pie of all the world's Indian passports
// fills its Gulf slice past the dashed half line, and the gold crown comes down on the Gulf's tower.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { Ring } from "../../flat/life";
import { Board, CITY, Crown, DropStack, FlightArc, PassCrowd, PassStream, Pie, Pill, PoleFlag, WorldBeat, fromPpd, noPans, paramsOf, pctOf, useAt } from "./props";

// the six Gulf countries: where, stack height (px: about 80 px a million Indian-passport holders), flag
const SIX: [[number, number], number, string][] = [
  [CITY.Riyadh!, 220, "Saudi Arabia"], [CITY.Dubai!, 346, "United Arab Emirates"], [CITY.Kuwait!, 83, "Kuwait"],
  [CITY.Doha!, 66, "Qatar"], [CITY.Muscat!, 54, "Oman"], [CITY.Manama!, 25, "Bahrain"],
];
const FOOT = 1330, TX = 400;

const Over: React.FC<{ m: ReturnType<typeof motion>; fig: Record<string, string>; labels: Record<string, string> }> = ({ m, fig, labels }) => {
  const proj = useAt();
  const u = proj([54.3, 23.9]);
  if (!u) return null;
  const ab = m.at("abadi", 33), pa = m.at("passport", 97), kh = m.at("khadi", 142), ch = m.at("chhah", 161), du = m.at("duniya", 190);
  const N = 13, kept = Math.max(1, Math.round(N * pctOf(fig.pop)));
  const leave = m.lerp([kh - 14, kh - 2], [0, 1]);
  const b = FOOT - 796;   // the tower's top (the six stacks' heights together, about 80 px a million)
  return (
    <g>
      <PassCrowd x={u[0]} y={u[1] + 60} t={m.t} n={N} kept={kept} from={ab - 6} s={1.75} gap={50} raiseAt={ab + 20} glowAt={ab + 26} onlyKept o={1 - leave} />
      {leave < 1 ? <g opacity={1 - leave}><Board x={u[0] - 120} y={u[1] - 130} name={labels.share ?? ""} fig={m.t >= ab + 20 ? fig.pop : undefined} k={m.pop(ab + 10, 9)} hit={pa + 4} dy={-330} size={58} rollAt={ab + 20} rollDur={24} swingAt={ab + 10} t={m.t} /></g> : null}
      <Ring x={540} y={760} r={420} ry={330} k={m.lerp([kh, kh + 16], [0, 1])} color="#ffe27a" hit={ch} out={du - 4} />
      {SIX.map(([at, , flag], i) => {
        const q = proj(at);
        if (!q) return null;
        // each country lights a pin with its flag on "खाड़ी", then sends a line of passports to the one tower on "छह"
        const k0 = kh + 8 + i * 3;
        const f0 = ch - 4 + i * 3;
        const top = FOOT - 796 * m.lerp([ch, du - 4], [0, 1]);
        return (
          <g key={i}>
            <FlightArc a={[q[0], q[1]]} b={[TX, Math.max(top, FOOT - 796) + 30]} k={m.lerp([f0, f0 + 14], [0, 1])} bend={-120} color="#ffe27a" w={8} />
            <PassStream a={[q[0], q[1]]} b={[TX, top + 20]} from={f0 + 6} t={m.t} dur={du - f0 - 6} n={6} bend={-120} s={0.7} />
            <PoleFlag x={q[0]} y={q[1]} name={flag} k={m.pop(k0, 9) * (1 - m.lerp([du + 6, du + 16], [0, 1]))} t={m.t} w={90} />
          </g>
        );
      })}
      <DropStack x={TX} y={FOOT} h={796} k={m.lerp([ch, du - 4], [0, 1])} w={170} t={m.t} hit={du} glow={m.lerp([du, du + 10], [0, 1])} />
      {(() => {
        // the gold crown: it lifts off the UAE's stack as the beat opens and comes back down on the whole Gulf's tower
        const off = m.lerp([2, 16], [0, 1]), back = m.lerp([du + 26, du + 44], [0, 1]);
        if (off >= 1 && back <= 0) return null;
        const cx = off < 1 ? 440 : TX, cy = off < 1 ? 319 - 600 * off * off : -200 + (b - 60 - -200) * back;
        return <g transform={`translate(${cx} ${cy}) scale(0.5) rotate(${off < 1 ? 20 * off : -8 * (1 - back)}) translate(${-cx} ${-cy})`}><Crown x={cx} y={cy} text="" k={1} t={m.t} hit={du + 44} /></g>;
      })()}
      <Pill x={TX} y={FOOT + 62} text={labels.gulf ?? ""} k={m.pop(kh + 6, 9)} size={54} bg="#ffe27a" />
      {m.t >= du - 2 ? (
        <g>
          <Pie x={790} y={560} r={210} frac={0.5 + 0.06 * m.lerp([du + 12, du + 28], [0, 1])} k={m.lerp([du, du + 24], [0, 1])} base={m.pop(du - 2, 9)} hit={du + 28} />
          <line x1={790} y1={330} x2={790} y2={790} stroke={INK} strokeWidth={7} strokeDasharray="14 10" opacity={m.pop(du + 8, 9)} data-probe="skip" />
          <Pill x={790} y={850} text={labels.half ?? ""} k={m.pop(du + 20, 9)} size={50} />
        </g>
      ) : null}
    </g>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const kh = m.at("khadi", 142);
  return (
    <WorldBeat p={noPans(p)} keys={[[0, fromPpd([54.0, 24.4], 72)], [2, fromPpd([54.4, 24.6], 118), 30], [kh - 14, fromPpd([52.0, 25.0], 50), 30]]}
      colors={() => ({ "Saudi Arabia": { fill: "#2fb57a", lift: 0.25 * m.pulse(kh + 8, 16) }, Kuwait: { fill: "#ffcd3a", lift: 0.25 * m.pulse(kh + 10, 16) }, Qatar: { fill: "#ffcd3a", lift: 0.25 * m.pulse(kh + 12, 16) }, Oman: { fill: "#ffcd3a", lift: 0.25 * m.pulse(kh + 14, 16) }, Bahrain: { fill: "#ffcd3a" }, "United Arab Emirates": { fill: "#ef3340", lift: 0.25 * m.pulse(kh + 9, 16) } })}>
      {() => <Over m={m} fig={fig} labels={labels} />}
    </WorldBeat>
  );
};
export default Payoff;
