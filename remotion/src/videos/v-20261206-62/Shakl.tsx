// "भूटान को उठाकर केरलम पर रखा, तो शक्ल नहीं मिलती। केरलम लंबा और पतला है।" Bhutan lifts on "उठाकर" and drops onto
// Keralam with a thud on "रखा"; the parts of Bhutan outside Keralam flash red on "शक्ल" and a cross stamps on "मिलती";
// a ruler line runs down Keralam on "लंबा" and two arrows pinch its width on "पतला".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { SeaRipples, StateTag, StateUnion } from "../../flat/india";
import { useAt } from "../../flat/map";
import { AT, BT_C, F, HOVER, KL, KL_C, Laid, MapView, lerpFrame } from "./props";

const Ruler: React.FC<{ k: number; w: number }> = ({ k, w }) => {
  const at = useAt();
  const a = at([75.0, 12.75]), b = at([77.4, 8.2]), c = at([75.6, 10.5]), d = at([77.0, 10.2]);
  if (!a || !b || !c || !d) return null;
  const q = Math.min(1, Math.max(0, k)), x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
  const wq = Math.min(1, Math.max(0, w));
  return (
    <g data-probe="skip">
      {q > 0 ? <><line x1={a[0]} y1={a[1]} x2={x} y2={y} stroke={INK} strokeWidth={18} strokeLinecap="round" /><line x1={a[0]} y1={a[1]} x2={x} y2={y} stroke="#ffd84a" strokeWidth={10} strokeLinecap="round" strokeDasharray="22 12" /></> : null}
      {wq > 0 ? [[c, -1], [d, 1]].map(([pt, s], i) => {
        const P = pt as [number, number], sg = s as number, off = 120 - 60 * wq;
        return (
          <g key={i} transform={`translate(${P[0] + sg * off} ${P[1]}) scale(${sg} 1)`} opacity={Math.min(1, wq * 2)}>
            <path d="M 70 -22 L 20 -22 L 20 -46 L -30 0 L 20 46 L 20 22 L 70 22 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" transform="scale(-1 1)" />
          </g>
        );
      }) : null}
    </g>
  );
};

const Shakl: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ut = m.at("uthakar", 2), rk = m.at("rakha", 12), sh = m.at("shakl", 24), mi = m.at("milti", 32), lm = m.at("lamba", 44), pt = m.at("patla", 54);
  const frame = lerpFrame(lerpFrame(F.south, F.kl, m.lerp([0, rk + 8], [0.3, 0.7])), F.south, m.lerp([lm - 4, lm + 14], [0, 0.3]));
  const hover = HOVER;
  const lift = m.lerp([ut, ut + 8], [0, 1]) * (1 - m.lerp([rk, rk + 8], [0, 1]));
  const k = m.lerp([ut + 2, rk + 6], [0, 1]);
  const red = m.lerp([sh, sh + 8], [0, 1]);
  const shake = rk > 0 ? Math.sin((m.t - rk) * 1.7) * 7 * m.pulse(rk + 6, 10) : 0;
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.04 + m.wave(80, 0.01) + 0.04 * m.pulse(rk + 6, 8)} cx={540 + shake}>
        <MapView frame={frame} states={{ [KL]: { fill: KL_C, lift: 0.3 } }}>
          <SeaRipples t={m.t} />
          <g transform={`translate(0 ${-50 * lift})`}>
            <Laid name="Bhutan" to={[hover[0] + (AT[KL]![0] - hover[0]) * k, hover[1] + (AT[KL]![1] - hover[1]) * k]} k={1} fill={red > 0.5 ? RED_ : BT_C} flagK={0.85 * (1 - 0.6 * red)} o={0.92} />
          </g>
          <StateUnion names={[KL]} fill={KL_C} k={0.55 * red} />
          <StateTag state={KL} k={1} size={52} dy={-250} bg={KL_C} />
          <Ruler k={m.lerp([lm, lm + 18], [0, 1])} w={m.pop(pt, 10)} />
        </MapView>
      </View>
      <Stamp x={760} y={420} text="✗" size={90} k={m.pop(mi, 8)} hit={lm} />
    </Stage>
  );
};
const RED_ = "#e8453c";

export default Shakl;
