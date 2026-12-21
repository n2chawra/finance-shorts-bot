// Stitch: "और जयपुर, जोधपुर, बीकानेर, जैसलमेर? ये {fact6} में जाकर एक हुईं, वही दिन आज राजस्थान दिवस है।" The camera eases
// back over the patchwork (the joined pairs still one colour each); on each of the four big names its patch lifts and
// flashes and its crown grows with its pennant; on "ये" the year (params.fig) flies in; from "जाकर" every crown slides
// to the heart of the state while the patches take one colour in a wave from the middle out and their borders melt;
// on "एक" one great crown lands there; on "वही" the outline glows; on "दिवस" a Rajasthan Day banner unrolls.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Txt, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { DateFlyIn } from "../../flat/studied";
import { At, CROWN_S, Crown, HEART, KCOL, MapBeat, Patchwork, Pennant, RAJ, RI, RIYASAT, figOf, mix, raj, type LL } from "./props";

const BIG: { n: string; ev: string; d: number }[] = [
  { n: "Jaipur", ev: "jaipur2", d: 16 }, { n: "Jodhpur", ev: "jodhpur2", d: 40 }, { n: "Bikaner", ev: "bikaner2", d: 55 }, { n: "Jaisalmer", ev: "jais", d: 80 },
];
const MERGED: Record<string, string> = { Bharatpur: "Alwar", Bundi: "Kota" };
const MIDS: LL[] = [["Alwar", "Bharatpur"], ["Kota", "Bundi"]].map(([a, b]) => {
  const A = RIYASAT[RI(a!)]!.at, B = RIYASAT[RI(b!)]!.at;
  return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] as LL;
});

const Stitch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p);
  const vo = m.at("vo", 107), jk = m.at("jaakar", 143), vh = m.at("vahi", 177), e = m.at("ek2", 154), d = m.at("divas", 225);
  const go = m.lerp([jk - 4, e + 14], [0, 1]);
  const dist = (ll: LL) => Math.hypot(ll[0] - HEART[0], ll[1] - HEART[1]);
  const lf = 0.25 + 0.5 * m.pulse(e + 22, 14);
  return (
    <MapBeat p={p} approx={(m) => 1 - m.lerp([m.at("ek2", 150), m.at("ek2", 150) + 10], [0, 1])} keys={[[0, { c: [76.0, 25.6], ppd: 172 }], ["sabse", { c: [74.0, 26.5], ppd: 118 }, 40], ["jais", { c: [73.0, 26.7], ppd: 118 }, 22], ["ek2", { c: [74.0, 26.4], ppd: 118 }, 24], ["divas", { c: [74.0, 26.3], ppd: 136 }, 26]]}
      states={() => ({ Rajasthan: raj({ lift: lf, trace: m.lerp([vh - 4, vh + 20], [0, 1]), traceColor: "#ffffff" }) })}
      over={() => (
        <g>
          <DateFlyIn text={fig.year ?? ""} start={vo} x={540} y={430} size={170} out={d + 2} />
          <Alive x={540} y={1260} k={m.pop(d)} hit={d + 10} idle={0.4}>
            <rect x={540 - 380 * m.lerp([d, d + 14], [0, 1])} y={1190} width={760 * m.lerp([d, d + 14], [0, 1])} height={130} rx={20} fill="#b3462f" stroke={INK} strokeWidth={6} />
            {m.t > d + 12 ? <Txt x={540} y={1257} size={72} fill="#ffffff" weight={900}>राजस्थान दिवस</Txt> : null}
          </Alive>
        </g>
      )}>
      {() => (
        <g>
          <Patchwork dy={-lf * 16} fx={(i) => {
            const n = RIYASAT[i]!.n, own = MERGED[n] ? KCOL[RI(MERGED[n]!)]! : KCOL[i]!;
            const c = jk + dist(RIYASAT[i]!.at) * 5, one = m.lerp([c, c + 12], [0, 1]);
            const big = BIG.find((b) => b.n === n), a = big ? m.at(big.ev, big.d) : 0;
            const lift = big ? m.lerp([a - 2, a + 8], [0, 1]) * (1 - 0.5 * m.lerp([a + 12, a + 28], [0, 1])) * (1 - one) : 0;
            return { fill: mix(own, RAJ, one), edge: (MERGED[n] || n === "Alwar" || n === "Kota" ? 0.3 : 1) * (1 - one), lift, flash: big ? m.pulse(a + 3, 7) : m.pulse(c + 6, 6) };
          }} />
          <At at={HEART}>{(hx, hy0) => {
            const hy = hy0 - lf * 16;
            return (
              <g>
                {RIYASAT.map((rs, i) => {
                  if (MERGED[rs.n] || rs.n === "Alwar" || rs.n === "Kota" || BIG.some((b) => b.n === rs.n)) return null;
                  return <At key={rs.n} at={rs.at}>{(x, y0) => {
                    const y = y0 - lf * 16;
                    return go < 1 ? <Crown x={x + (hx - x) * go} y={y + (hy - y) * go - 60 * Math.sin(Math.PI * go)} s={CROWN_S[i]! * 1.45 * (1 - 0.4 * go)} k={1} seed={i} /> : null;
                  }}</At>;
                })}
                {MIDS.map((mid, i) => <At key={i} at={mid}>{(x, y0) => {
                  const y = y0 - lf * 16;
                  return go < 1 ? <Crown x={x + (hx - x) * go} y={y + (hy - y) * go - 70 * Math.sin(Math.PI * go)} s={2.0 * (1 - 0.4 * go)} k={1} seed={`m${i}`} /> : null;
                }}</At>)}
                {BIG.map((b) => {
                  const a = m.at(b.ev, b.d), i = RI(b.n);
                  return <At key={b.n} at={RIYASAT[i]!.at}>{(x, y0) => {
                    const up = 22 * m.lerp([a - 2, a + 8], [0, 1]) * (1 - 0.5 * m.lerp([a + 12, a + 28], [0, 1])) * (1 - go);
                    const y = y0 - lf * 16 - up;
                    return (
                      <g>
                        {go < 1 ? <Crown x={x + (hx - x) * go} y={y + (hy - y) * go - 80 * Math.sin(Math.PI * go)} s={(1.45 + 1.0 * m.lerp([a - 2, a + 10], [0, 1])) * (1 - 0.3 * go)} k={1} hit={a + 2} glow={m.pulse(a + 6, 14)} seed={b.n} /> : null}
                        <Pennant x={x + 44} y={y - 84} text={RIYASAT[i]!.hi} k={m.pop(a)} hit={a + 6} out={jk} fs={50} />
                      </g>
                    );
                  }}</At>;
                })}
                <Crown x={hx} y={hy} s={4} k={m.pop(e + 12)} hit={vh + 2} glow={0.6 + 0.4 * m.pulse(e + 20, 12) + 0.6 * m.pulse(vh + 6, 12)} />
              </g>
            );
          }}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Stitch;
