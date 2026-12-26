// Dubai isn't a country: frame 0 is already Dubai's skyline on its sliver of Gulf coast, a big ? swinging over it and a
// NOT A COUNTRY stamp on the desert under it, with two dark dotted pieces hanging off to the west under ? tags (the
// two that got away, unnamed). On "Dubai" the towers punch up and light; on "country" the stamp slams again; on
// "seven" the six other emirates paint in one by one round Dubai inside a gold dotted outline; on "two" the two hidden
// pieces flash; on "away" they drift further west on their tethers as the camera pulls wide.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, ImpactRing, Stamp } from "../../flat/life";
import { Dashed, Hidden, NameTag, QMark, Skyline, TONE, TOWN, Tether, type Emirate, type LL } from "./props";
import { Emirates, GulfScene, On, ease, geoOf, type EmSpec } from "./Gulf";

const ORDER: Emirate[] = ["sharjah", "ajman", "uaq", "rak", "fujairah", "abudhabi"];
const UAE_WEST: LL = [52.0, 24.1];
export const QATAR: LL = [51.2, 25.35];
export const BAHRAIN: LL = [50.55, 26.05];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const geo = geoOf(p);
  const d = m.at("dubai", 2), c = m.at("country", 14), s7 = m.at("seven", 40), tw = m.at("two", 60), aw = m.at("away", 80);
  const spec: Partial<Record<Emirate, EmSpec>> = { dubai: { fill: TONE.dubai, k: 1, hit: d, label: undefined, lift: 0.6 + 0.4 * m.pulse(d + 6, 10) } };
  ORDER.forEach((e, i) => {
    const f = s7 + i * 5;
    if (m.t >= f) spec[e] = { fill: TONE[e], k: m.lerp([f, f + 14], [0, 1]), hit: f + 10, lift: m.pulse(f + 10, 12) };
  });
  const drift = ease(m.lerp([aw, aw + 30], [0, 1])) * 1.15;
  const flash = m.pulse(tw + 6, 12);
  // the two pieces jump on "two" (anticipation down, overshoot up, settle) so the eye goes to them
  const jump = (i: number) => { const u = m.t - tw - i * 4; return u < 0 ? 0 : u < 5 ? 10 * Math.sin((Math.PI / 2) * (u / 5)) : -46 * Math.exp(-(u - 5) / 9) * Math.sin((u - 5) / 3) + 10 * Math.exp(-(u - 5) / 3); };
  const outline = m.lerp([s7, s7 + 30], [0, 1]);
  return (
    <GulfScene p={p} colors={{ "United Arab Emirates": { fill: "#e8d4a2", k: 1 } }}>
      <Emirates geo={geo} spec={spec} />
      {ORDER.map((e, i) => (
        <On key={e} ll={TOWN[e]} draw={(x, y) => <ImpactRing x={x} y={y} r={60} p={m.lerp([s7 + i * 5 + 4, s7 + i * 5 + 22], [0, 1])} color="#fff6c8" width={8} />} />
      ))}
      {outline > 0 ? <Dashed name="United Arab Emirates" t={m.t} o={outline} /> : null}
      {/* the two pieces that got away: dark, dotted, unnamed; they drift west on "away" */}
      {[QATAR, BAHRAIN].map((ll, i) => (
        <g key={i} transform={`translate(${-60 * drift} ${-10 * drift * (i ? 1 : -1) + jump(i)})`}>
          <Hidden name={i ? "Bahrain" : "Qatar"} k={1} t={m.t} glow={Math.max(0.35, flash)} />
          <On ll={ll} draw={(x, y) => (
            <g>
              <ImpactRing x={x} y={y} r={90} p={m.lerp([tw + i * 4, tw + i * 4 + 18], [0, 1])} color="#fff6c8" width={10} />
              <QMark x={x + (i ? -20 : 30)} y={y - 60} size={i ? 165 : 185} t={m.t + i * 20} swing={8 + 14 * flash} />
            </g>
          )} />
        </g>
      ))}
      <On ll={UAE_WEST} draw={(ax, ay) => (
        <g>
          <On ll={QATAR} draw={(bx, by) => <Tether a={[ax, ay]} b={[bx - 60 * drift + 40, by + 10 * drift + 30]} k={1} t={m.t} />} />
          <On ll={BAHRAIN} draw={(bx, by) => <Tether a={[ax, ay - 30]} b={[bx - 60 * drift + 20, by - 10 * drift + 30]} k={1} t={m.t + 9} />} />
        </g>
      )} />
      {/* Dubai: the towers on its sliver of coast, the ? swinging over them, the stamp on the sand */}
      <On ll={TOWN.dubai} draw={(x, y) => (
        <g>
          <Alive x={x - 60} y={y} k={1} hit={d} seed="dubai" idle={0.4}>
            <Skyline x={x - 60} y={y} s={1.2} t={m.t} k={1} lit={m.lerp([d, d + 12], [0.35, 1])} />
          </Alive>
          <QMark x={x - 70} y={y - 460} size={240} t={m.t} swing={10} />
          <NameTag x={x - 80} y={y + 70} text="DUBAI" size={56} hit={d} />
          <Stamp x={x - 230} y={y + 230} text="NOT A COUNTRY" size={60} k={1} hit={c} rot={-9} />
        </g>
      )} />
    </GulfScene>
  );
};
export default Hook;
