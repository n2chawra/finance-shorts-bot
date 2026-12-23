// South: "दक्षिण में सबसे ऊँची दर: तेलंगाना, {fact1}।" The camera glides down the peninsula on "दक्षिण" as Karnataka, Keralam and
// Andhra Pradesh paint deep red one after another with their names, a long gauge needle swings up on "ऊँची", and Telangana
// lifts off brightest red as its board rolls up the top rate and the needle slams its stop on "तेलंगाना,".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Txt, motion } from "../../flat/kit";
import { At, C, CITY, MapBeat, Station, before, paintOn, paramsOf, pctOf } from "./props";

const NAMES: [string, string, [number, number]][] = [["Karnataka", "karnataka", [76.2, 14.6]], ["Kerala", "keralam", [76.3, 10.2]], ["Andhra Pradesh", "andhra", [79.4, 15.2]]];

const South: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const da = m.at("dakshin", 2), oo = m.at("oonchi", 20), te = m.at("telangana", 34);
  const needle = -70 + 120 * m.lerp([oo, oo + 16], [0, 1]) + 20 * m.lerp([te, te + 6], [0, 1]) + 7 * Math.sin(m.t / 1.4) * (m.t > te + 6 ? Math.exp(-(m.t - te - 6) / 12) : 0);
  return (
    <MapBeat p={p} keys={[[0, C.southWide], ["oonchi", { c: [78.4, 15.6], ppd: 56 }], ["telangana", C.telangana, 36]]}
      states={() => ({ ...before(4), ...Object.fromEntries(NAMES.map(([n], i) => [n, paintOn(m, n, da + 4 + i * 6)])),
        Telangana: { ...paintOn(m, "Telangana", te, CITY.Hyderabad), lift: 0.2 + 0.5 * m.pulse(te + 8, 18) } })}>
      {() => (
        <g>
          {NAMES.map(([, key, c], i) => <At key={key} at={c}>{(x, y) => m.t >= da + 4 + i * 6 && m.t < te + 6 ? <g opacity={m.pop(da + 4 + i * 6, 8) * (1 - m.lerp([te, te + 6], [0, 1]))}><Txt x={x} y={y} size={46} fill="#ffffff" stroke={INK} weight={800}>{labels[key] ?? ""}</Txt></g> : null}</At>)}
          <At at={CITY.Hyderabad!}>{(x, y) => (
            <g>
              <Station x={x} y={y + 260} t={m.t} at={te} name={labels.telangana ?? ""} fig={fig.telangana} pct={pctOf(fig.telangana)} s={0.85} k={m.pop(te - 8, 8)} hit={te} coins />
              <g transform={`translate(${x + 290} ${y + 330}) scale(${0.9 + 0.08 * m.pulse(te + 4, 6)})`} data-probe="skip" opacity={m.pop(oo - 4, 8)}>
                {m.t > te ? <circle r={150} fill="#ff3b30" opacity={0.18 + 0.12 * Math.sin((m.t - te) / 3)} /> : null}
                <path d="M -150 10 A 150 150 0 0 1 150 10 Z" fill="#fffaf0" stroke={INK} strokeWidth={8} />
                <path d="M -130 0 A 130 130 0 0 1 130 0" fill="none" stroke={INK} strokeWidth={22} />
                <path d="M -130 0 A 130 130 0 0 1 130 0" fill="none" stroke="url(#none)" />
                <path d="M -120 0 A 120 120 0 0 1 0 -120" fill="none" stroke="#f2c14e" strokeWidth={14} />
                <path d="M 0 -120 A 120 120 0 0 1 120 0" fill="none" stroke="#a3172e" strokeWidth={14} />
                <line x1={0} y1={0} x2={0} y2={-110} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${needle})`} />
                <circle r={16} fill={INK} />
              </g>
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default South;
