// Hook: "एक ही पेट्रोल, पर कोलकाता में दिल्ली से महंगा क्यों?" Frame 0 flashes forward for under a second to the border
// beat (a car crossing Gujarat's line as Rajasthan's board shoots up), then India's map from Delhi to Kolkata: two pumps
// with their price boards (params.fig). A nozzle swings in and a drop falls on "पेट्रोल,", Kolkata's board rolls up as
// Bengal traces on "कोलकाता", Delhi's on "दिल्ली", and a big '?' drops between them on "महंगा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { At, C, CITY, Car, MapBeat, Nozzle, Quest, Station, lit, paramsOf } from "./props";

/** The nozzle's one drop: falls from the tip, splits in two at `split`, and each half rolls on an arc to a pump's screen,
 *  splashing there (`a`, `b` are the pumps' screen tops on the map). */
const SplitDrop: React.FC<{ tip: [number, number]; a: [number, number]; b: [number, number]; at: number; t: number }> = ({ tip, a, b, at, t }) => {
  const proj = useAt();
  const P = proj(tip), A = proj(a), B = proj(b);
  if (!P || !A || !B || t < at) return null;
  const fall = Math.min(1, (t - at) / 9);
  const drop = (x: number, y: number, r0: number, key: string | number) => { const r = r0 * 1.35; return (
    <path key={key} d={`M${x} ${y - r * 1.5} C ${x + r} ${y - r * 0.4}, ${x + r} ${y + r}, ${x} ${y + r} C ${x - r} ${y + r}, ${x - r} ${y - r * 0.4}, ${x} ${y - r * 1.5} Z`} fill="#ff9d1f" stroke={INK} strokeWidth={5} />
  ); };
  const sx = P[0] - 16, sy = P[1] - 60 + 200 * fall * fall;
  if (t < at + 9) return <g data-probe="skip">{drop(sx, sy, 26, "d")}</g>;
  const u = Math.min(1, (t - at - 9) / 16), e = 1 - Math.pow(1 - u, 2);
  const out: React.ReactNode[] = [];
  [A, B].forEach(([tx, ty], i) => {
    const x = sx + (tx - sx) * e, y = sy + (ty - sy) * e - 160 * Math.sin(Math.PI * e);
    if (u < 1) out.push(drop(x, y, 20, i));
    const sp = (t - at - 25) / 12;
    if (sp > 0 && sp < 1) out.push(<circle key={`s${i}`} cx={tx} cy={ty} r={20 + 70 * sp} fill="none" stroke="#ff9d1f" strokeWidth={10 * (1 - sp)} />);
  });
  return <g data-probe="skip">{out}</g>;
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const pe = m.at("petrol", 6), ko = m.at("kolkata", 22), de = m.at("delhi", 38), me = m.at("mehenga", 52);
  const flash = Math.min(pe + 6, 24);
  if (m.t < flash) {
    return (
      <MapBeat p={p} keys={[[0, C.border]]} states={() => ({ Gujarat: lit("Gujarat"), Rajasthan: { fill: "#e2553f", paint: m.lerp([0, 10], [0.3, 1]), lift: 0.3 } })}>
        {() => (
          <g>
            <At at={[73.2, 24.0]}>{(x, y) => <Car x={x - 120 + m.t * 9} y={y + 80} s={1.4} roll={m.t * 9} />}</At>
            <At at={CITY.Jaipur!}>{(x, y) => <Station x={Math.min(x, 700)} y={y + 360} t={m.t + 30} at={22} name={labels.flash ?? ""} fig={fig.flash} s={0.8} gauge={false} />}</At>
          </g>
        )}
      </MapBeat>
    );
  }
  return (
    <MapBeat p={p} keys={[[0, { c: [82.8, 25.8], ppd: 56 }], ["kolkata", { c: [83.8, 25.3], ppd: 62 }, 40], ["delhi", { c: [82.2, 25.7], ppd: 62 }, 34], ["mehenga", { c: [82.8, 25.4], ppd: 60 }, 30]]}
      over={() => <rect x={0} y={0} width={1080} height={1920} fill="#fffaf0" opacity={0.85 * m.pulse(flash, 5)} data-probe="skip" />}
      states={() => ({ "West Bengal": { fill: "#e07a3a", trace: m.lerp([ko, ko + 22], [0, 1]), lift: 0.15 + 0.35 * m.pulse(ko + 8, 14) }, Delhi: { fill: "#f29e4c", trace: m.lerp([de, de + 20], [0, 1]) } })}>
      {() => (
        <g>
          <At at={CITY.Kolkata!}>{(x, y) => m.t >= me ? <circle cx={x - 100} cy={y - 260} r={230 + 12 * Math.sin(m.t / 4)} fill="#ff8a3d" opacity={0.3 * m.lerp([me, me + 10], [0, 1])} data-probe="skip" /> : null}</At>
          <At at={CITY.Kolkata!}>{(x, y) => <Station x={x - 40} y={y + 200} t={m.t} at={ko} name={labels.kolkata ?? ""} fig={fig.kolkata} dx={-60} gauge={false} hit={me} s={0.85 + 0.15 * m.lerp([me, me + 14], [0, 1])} size={46 + 16 * m.lerp([me, me + 14], [0, 1])} />}</At>
          <At at={CITY.Delhi!}>{(x, y) => <Station x={x + 30} y={y + 200} t={m.t} at={de} name={labels.delhi ?? ""} fig={fig.delhi} dx={20} gauge={false} s={0.85} hit={de} />}</At>
          <At at={[82.8, 27.6]}>{(x, y) => <Nozzle x={x} y={y - 60 - 300 * (1 - m.lerp([flash - 2, flash + 12], [0, 1])) - 420 * m.lerp([ko + 2, ko + 22], [0, 1])} s={1.15} t={m.t} swing={-10 * m.pulse(pe, 12)} k={1 - m.lerp([ko + 18, ko + 26], [0, 1])} />}</At>
          <SplitDrop tip={[82.8, 27.6]} a={[CITY.Delhi![0] + 0.5, CITY.Delhi![1] + 0.3]} b={[CITY.Kolkata![0] - 0.7, CITY.Kolkata![1] + 0.3]} at={flash + 8} t={m.t} />
          <At at={[82.8, 24.0]}>{(x, y) => <Quest x={x} y={y} k={m.pop(me, 9)} t={m.t} size={180} text={labels.q ?? "?"} />}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Hook;
