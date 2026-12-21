// Cities: "जयपुर का अपना राजा, जोधपुर का अपना, फिर उदयपुर, बीकानेर, सबकी अपनी सेना, अपने सिक्के।" Rajasthan's patchwork of
// kingdoms; the camera pans (one size) from capital to capital on each name, and that kingdom's patch lifts off the map
// and flashes while its crown grows big with its name pennant. On "सेना" the camera eases back and a row of soldiers
// marches out under each big crown; on "सिक्के" a stack of its own coins drops in beside each.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Coin, INK, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { At, CROWN_S, Crown, KCOL, MapBeat, Patchwork, Pennant, RI, RIYASAT, mix, raj } from "./props";

const Soldier: React.FC<{ x: number; y: number; t: number; ph: number; s: number; walk: number }> = ({ x, y, t, ph, s, walk }) => {
  const step = Math.sin(t / 2.4 + ph) * 7 * walk;
  const bob = Math.abs(Math.sin(t / 2.4 + ph)) * 3 * walk;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s})`}>
      <line x1={-5} y1={0} x2={-5 + step} y2={-22} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <line x1={5} y1={0} x2={5 - step} y2={-22} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <rect x={-11} y={-50} width={22} height={30} rx={5} fill="#b3462f" stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-60} r={10} fill="#f2c29b" stroke={INK} strokeWidth={3} />
      <path d="M-12 -64 Q0 -82 12 -64 Z" fill="#ffcf3f" stroke={INK} strokeWidth={2.5} />
      <line x1={15} y1={-18} x2={15} y2={-84} stroke="#6b4a2a" strokeWidth={4} strokeLinecap="round" />
      <path d="M15 -84 L21 -76 L15 -72 Z" fill="#d9d9d9" stroke={INK} strokeWidth={2} />
    </g>
  );
};

const NAMES = ["Jaipur", "Jodhpur", "Udaipur", "Bikaner"] as const;
const EV: Record<string, [string, number]> = { Jaipur: ["jaipur", 9], Jodhpur: ["jodhpur", 60], Udaipur: ["udaipur", 107], Bikaner: ["bikaner", 130] };
const Z = 138;

const Cities: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (n: string) => m.at(EV[n]![0], EV[n]![1]);
  const se = m.at("sena", 174), co = se + 26;
  return (
    <MapBeat p={p} approx={() => 1} keys={[[0, { c: [74.1, 26.4], ppd: Z }], ["jaipur", { c: [74.9, 26.5], ppd: Z }, 24], ["jodhpur", { c: [73.5, 26.2], ppd: Z }, 26],
      ["udaipur", { c: [73.9, 25.5], ppd: Z }, 22], ["bikaner", { c: [73.8, 26.7], ppd: Z }, 34], ["sena", { c: [74.3, 26.0], ppd: Z }, 30]]}
      states={() => ({ Rajasthan: raj({ lift: 0.3 }) })}>
      {() => (
        <g>
          <Patchwork dy={-0.3 * 16} fx={(i) => {
            const n = RIYASAT[i]!.n as string;
            if (!(NAMES as readonly string[]).includes(n)) return { edge: 1, fill: mix(KCOL[i]!, "#d9d2c3", 0.55 * m.lerp([se - 4, se + 12], [0, 1])) };
            const a = f(n);
            return { edge: 1, lift: m.lerp([a - 2, a + 8], [0, 1]) * (1 - 0.45 * m.lerp([a + 12, a + 30], [0, 1])), flash: m.pulse(a + 3, 7) };
          }} />
          {RIYASAT.map((rs, i) => {
            const city = (NAMES as readonly string[]).includes(rs.n);
            if (city) return null;
            return <At key={rs.n} at={rs.at}>{(x, y) => <Crown x={x} y={y - 5} s={CROWN_S[i]! * 1.45 * (1 - 0.5 * m.lerp([se - 4, se + 12], [0, 1]))} k={1} seed={i} />}</At>;
          })}
          {NAMES.map((n) => {
            const a = f(n), i = RI(n), up = 22 * m.lerp([a - 2, a + 8], [0, 1]) * (1 - 0.45 * m.lerp([a + 12, a + 30], [0, 1]));
            return (
              <At key={n} at={RIYASAT[i]!.at}>{(x, y0) => {
                const y = y0 - 5 - up;
                return (
                  <g>
                    <Crown x={x} y={y} s={1.45 + 1.15 * m.lerp([a - 2, a + 10], [0, 1])} k={1} hit={a + 2} glow={m.pulse(a + 6, 14)} seed={n} />
                    <Pennant x={x + 46} y={y - 84} text={RIYASAT[i]!.hi} k={m.pop(a)} hit={a + 6} fs={52} />
                    {[0, 1, 2].map((j) => {
                      const st = se + j * 3;
                      return (
                        <Alive key={j} x={x - 78 + j * 32} y={y + 64} k={m.pop(st)} idle={0} seed={`${n}${j}`}>
                          <Soldier x={x - 78 + j * 32 + m.lerp([st, st + 28], [-60, 0])} y={y + 64} t={m.t} ph={j * 0.9} s={1.15} walk={1 - m.lerp([st + 26, st + 34], [0, 1])} />
                        </Alive>
                      );
                    })}
                    {[0, 1, 2].map((j) => (
                      <Alive key={`c${j}`} x={x + 80} y={y + 56 - j * 13} k={m.pop(co + j * 4)} hit={co + 16} idle={0.3} seed={`${n}c${j}`}>
                        <g transform={`translate(0 ${-50 * (1 - Math.min(1, m.pop(co + j * 4))) ** 2})`}>
                          <Coin x={x + 80} y={y + 56 - j * 13} r={30} spin={0.4} tilt={90} />
                        </g>
                      </Alive>
                    ))}
                  </g>
                );
              }}</At>
            );
          })}
        </g>
      )}
    </MapBeat>
  );
};
export default Cities;
