// Payoff: "तो तमिल से बढ़त हुई {tt_diff}, यानी पूरी कन्नड़ फ़िल्मों की उसी साल की कमाई, {fact5}, से भी ज़्यादा!" Telugu's and Tamil's
// year stacks stand side by side on one floor by the coast; on "हुई" a dashed cut runs across at Tamil's height and the part of
// Telugu's stack above it lifts off as a glowing gold block with the gap figure; on "यानी" Tamil's stack bows out and the
// block flies west on an arc; on "कन्नड़" Karnataka paints in and its whole year's stack rises, the block landing beside it;
// "साल" stamps 'पूरा साल' under it, its figure lands on "कमाई,", and on "ज़्यादा!" the block punches up and a big '>' slams
// between them, Karnataka's stack shaking.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stamp, Txt, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { CITY, MapBeat, type M, Stack, Sparks, hindiStates, lit, paintOn, paramsOf } from "./props";

const T = 640, MT = 486, G = T - MT, KN = G * 0.92; // picture heights only (px): Telugu, Tamil, the gap block, Kannada

const Scene: React.FC<{ m: M; fig: Record<string, string>; labels: Record<string, string> }> = ({ m, fig, labels }) => {
  const proj = useAt();
  const c = proj(CITY.Chennai!), b = proj(CITY.Bengaluru!);
  if (!c || !b) return null;
  const tm = m.at("tamil", 16), hu = m.at("hui", 37), ya = m.at("yani", 106), kn = m.at("kannada", 125);
  const sl = m.at("saal", 171), km = m.at("kamai", 183), zy = m.at("zyada", 264);
  const base = c[1] + 230;
  const telX = c[0] + 180, tamX = c[0] - 20;
  // once the block has landed, the comparison steps forward: both stand bigger, side by side, mid-frame
  const zp = m.lerp([kn + 24, kn + 46], [0, 1]), Z = 1 + 0.6 * zp;
  const knX = (b[0] - 200) * (1 - zp) + 290 * zp, landX = (b[0] + 230) * (1 - zp) + 780 * zp;
  const cut = m.lerp([hu, hu + 10], [0, 1]);
  const lift = m.lerp([hu + 8, hu + 20], [0, 1]);
  const fly = m.lerp([ya + 4, kn + 14], [0, 1]);
  // the block: from Telugu's top (lifted 40 px) along an arc to its landing spot on the floor beside Kannada's stack
  const sx = telX, sy = base - MT - 40 * lift;     // its foot before the flight
  const bxp = sx + (landX - sx) * fly;
  const byp = sy + (base - sy) * fly - 260 * Math.sin(Math.PI * fly);
  const BW = 180 * (fly >= 1 ? Z : 1), BH = G * (fly >= 1 ? Z : 1);
  const punch = 1 + 0.12 * m.pulse(zy + 2, 10);
  const glow = 0.4 + 0.25 * Math.sin(m.t / 4);
  const shake = 8 * Math.sin(m.t * 2.2) * m.pulse(zy + 6, 12);
  return (
    <g>
      <rect x={tamX - 160} y={base - 6} width={telX - tamX + 320} height={14} rx={7} fill={INK} opacity={0.55} />
      <Stack x={telX} y={base} h={cut > 0 ? MT : T} k={1} t={m.t} tone="#ffd23f" name={labels.telugu} w={180} nameSize={52} out={kn + 6} />
      <Stack x={tamX} y={base} h={MT} k={m.lerp([tm, tm + 14], [0, 1])} t={m.t} tone="#ff9a8c" name={labels.tamil} w={180} nameSize={52} out={ya} />
      {cut > 0 && cut < 1 || (m.t >= hu && m.t < ya) ? (
        <line x1={tamX - 110} y1={base - MT} x2={tamX - 110 + (telX - tamX + 220) * cut} y2={base - MT} stroke="#fff4d6" strokeWidth={6} strokeDasharray="18 12" opacity={1 - m.lerp([ya - 6, ya], [0, 1])} />
      ) : null}
      {m.t >= kn - 4 ? (
        <g transform={`translate(${shake} 0)`}>
          <rect x={knX - 140 * Z} y={base - 6} width={landX - knX + 280 * Z} height={14} rx={7} fill={INK} opacity={0.55} />
          <Stack x={knX} y={base} h={KN * Z} k={m.lerp([kn, kn + 14], [0, 1])} t={m.t} tone="#b48ef0" name={labels.kannada} w={180 * Z} nameSize={56}
            fig={m.t >= km ? fig.kannada : undefined} figSize={70} hit={km} />
        </g>
      ) : null}
      {sl > 0 ? <Stamp x={knX} y={base + 160} text={labels.year ?? ""} size={54} k={m.pop(sl, 8)} color="#6d4ba8" rot={4} hit={sl} /> : null}
      {cut > 0 ? (
        <g transform={`translate(${bxp} ${byp}) scale(${punch}) translate(${-bxp} ${-byp})`}>
          <rect x={bxp - BW / 2 - 20} y={byp - BH - 20} width={BW + 40} height={BH + 40} rx={20} fill="#ffe27a" opacity={glow} data-probe="skip" />
          <rect x={bxp - BW / 2} y={byp - BH} width={BW} height={BH} rx={10} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} />
          <ellipse cx={bxp} cy={byp - BH} rx={BW / 2} ry={11 * Z} fill="#ffe9a8" stroke={INK} strokeWidth={4} />
          <g transform={`translate(${bxp} ${byp - BH - 80 - 40 * zp})`}>
            <rect x={-((fig.gap ?? "").length * 20) - 34} y={-50} width={(fig.gap ?? "").length * 40 + 68} height={100} rx={16} fill={INK} stroke="#ffcd3a" strokeWidth={5} />
            <Txt x={0} y={2} size={70} fill="#ffcd3a" weight={800}>{fig.gap ?? ""}</Txt>
          </g>
        </g>
      ) : null}
      <Sparks x={landX} y={base - 20} at={kn + 14} t={m.t} n={14} spread={220} seed={9} />
      <Stamp x={(knX + landX) / 2} y={base - KN * Z * 0.5} text=">" size={150} k={m.pop(zy + 2, 8)} hit={zy + 2} color="#b3261e" rot={0} />
    </g>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const kn = m.at("kannada", 125), fm = m.at("filmon", 136);
  return (
    <MapBeat p={p} keys={[[0, { c: [79.0, 13.6], ppd: 56 }], ["hui", { c: [79.6, 13.6], ppd: 62 }, 24], ["yani", { c: [78.4, 13.8], ppd: 54 }, 34]]}
      states={() => ({ ...hindiStates(m, 0.6), "Tamil Nadu": lit("Tamil Nadu"), "Andhra Pradesh": lit("Andhra Pradesh"), Telangana: lit("Telangana"), Karnataka: { ...paintOn(m, "Karnataka", kn, CITY.Bengaluru), trace: m.lerp([fm, fm + 20], [0, 1]) } })}>
      {() => <Scene m={m} fig={fig} labels={labels} />}
    </MapBeat>
  );
};
export default Payoff;
