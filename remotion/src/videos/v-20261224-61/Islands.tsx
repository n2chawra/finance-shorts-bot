// Top (turn): "और सबसे कम? अंडमान, बस {fact10}। यानी तेलंगाना, अंडमान का {gap_ratio}!" The camera drops off the coast to the open sea
// on "कम?" as Lakshadweep rises pale in the west, the Andamans rise in the east with a tiny pump whose board rolls up the
// smallest rate on "अंडमान,", and on "यानी" Andaman's sliver bar is stacked again and again beside Telangana's tall bar
// until it reaches the top, the ratio on a big tag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Txt, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { At, C, CITY, GaugeBar, MapBeat, Station, before, paintOn, paramsOf, pctOf } from "./props";

const Islands: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const ka = m.at("kam", 2), an = m.at("andaman", 16), bs = m.at("bas", 26), ya = m.at("yaani", 40), tl = m.at("telangana", 50), a2 = m.at("andaman2", 58), au = m.at("aur", 0);
  const a = pctOf(fig.andaman), te = pctOf(fig.telangana);
  const n = a > 0 ? Math.round(te / a) : 0;
  const shown = m.t >= ya + 4 ? n : 0;
  const H = 620, unit = te > 0 ? (H * a) / te : 0;
  return (
    <MapBeat p={p} keys={[[0, { c: [80.0, 16.0], ppd: 46 }], [au + 4, { c: [80.6, 15.0], ppd: 44 }], ["kam", { c: [84.0, 12.6], ppd: 40 }, 30], ["andaman", { c: [92.2, 12.0], ppd: 78 }, 40], ["yaani", { c: [92.6, 12.8], ppd: 66 }, 34]]}
      states={() => ({ ...before(5), Lakshadweep: paintOn(m, "Lakshadweep", ka + 10), "Andaman and Nicobar": paintOn(m, "Andaman and Nicobar", an) })}>
      {() => (
        <g>
          <At at={CITY.Kavaratti!}>{(x, y) => m.t >= ka + 10 ? <g opacity={m.pop(ka + 10, 8) * (1 - m.lerp([an - 4, an + 4], [0, 1]))}><Txt x={x + 60} y={y - 60} size={46} fill="#ffffff" stroke={INK} weight={800}>{labels.lakshadweep ?? ""}</Txt></g> : null}</At>
          <At at={CITY.PortBlair!}>{(x, y) => (
            <g>
              <Station x={x - 300} y={y + 250} t={m.t} at={an} name={labels.andaman ?? ""} fig={fig.andaman} s={0.75} k={m.pop(an - 8, 8)} gauge={false} dx={-40} hit={bs} />
              {m.t >= ya - 4 ? (
                <g>
                  <GaugeBar x={x + 130} y={y + 560} h={H} frac={m.lerp([ya - 2, tl + 6], [0.05, 1])} w={90} t={m.t} color="#a3172e" hit={tl + 6} />
                  <Alive x={x + 130} y={y - 120} k={m.pop(tl - 4, 8)} hit={tl + 6}>
                    <Txt x={x + 130} y={y - 110} size={46} fill="#ffffff" stroke={INK} weight={800}>{labels.telangana ?? ""}</Txt>
                  </Alive>
                  {Array.from({ length: shown }, (_, i) => {
                    // each sliver drops onto the stack from above and lands with a little squash
                    const t0 = ya + 4 + (i / Math.max(1, n)) * (a2 - ya - 4);
                    const u = Math.max(0, Math.min(1, (m.t - t0) / 5));
                    if (m.t < t0) return null;
                    return <rect key={i} x={x + 228} y={y + 552 - (i + 1) * unit - 90 * (1 - u) * (1 - u)} width={84} height={Math.max(4, unit - 2)} rx={3} fill="#ffd75e" stroke={INK} strokeWidth={3} opacity={0.4 + 0.6 * u} data-probe="skip" />;
                  })}
                  {m.t >= a2 ? (
                    <g transform={`translate(${x + 40} ${y - 260}) rotate(-6) scale(${m.pop(a2, 9)})`}>
                      <rect x={-150} y={-62} width={300} height={124} rx={20} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} />
                      <Txt x={0} y={4} size={84} fill={INK} weight={800}>{fig.ratio ?? ""}</Txt>
                    </g>
                  ) : null}
                </g>
              ) : null}
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Islands;
