// The rope race: a country's whole land border pulled off the map and laid out straight on a quay, one lane each. A
// reel with the flag on it rolls along paying out red rope; its length is the country's own figure from the table.
// "macro" cuts to the two rope ends with a tape between them (the gap, from the maths), a cyclist riding across it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive } from "../../flat/life";
import { INK, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Char } from "../../flat/cast";
import { ShapeFace } from "../../flat/faces";
import type { TableData } from "../../flat/choropleth";
import { RED, Rope, actsOf, clamp01, ease, fOf, frameOf, kAct, on, zoomOf, type Any } from "./props";

const Reel: React.FC<{ x: number; y: number; r: number; left: number; flag: string; roll: number }> = ({ x, y, r, left, flag, roll }) => (
  <g transform={`translate(${x} ${y - r})`}>
    <g transform={`rotate(${roll})`}><circle r={r} fill="#a9774a" stroke={INK} strokeWidth={8} />{[0, 45, 90, 135].map((a) => <line key={a} x1={-r} x2={r} y1={0} y2={0} transform={`rotate(${a})`} stroke="#7a5130" strokeWidth={9} />)}<circle r={r * (0.45 + 0.42 * left)} fill={RED} stroke={INK} strokeWidth={6} />{[0.3, 0.6, 0.85].map((q) => <circle key={q} r={r * (0.45 + 0.42 * left) * q} fill="none" stroke="#b52f28" strokeWidth={5} />)}</g>
    <circle r={r * 0.42} fill="#fbf4e2" stroke={INK} strokeWidth={6} /><FlagArt name={flag} x={-r * 0.33} y={-r * 0.22} w={r * 0.66} h={r * 0.44} wave={false} />
  </g>
);
const Ropes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [], data = P.data as TableData, rows: Any[] = P.rows ?? [], fig = P.fig ?? {};
  const max = Math.max(...rows.map((r) => Number(data.values[r.name]) || 0), Number(data.values[P.scaleTo ?? ""]) || 0);
  const X0 = 330, W = 1360, macro = m.t >= fOf(m, acts, "macro"), n = rows.length;
  const quay = (
    <g data-probe="skip"><rect x={-300} y={-200} width={2600} height={620} fill="#9fd6ec" /><rect x={-300} y={250} width={2600} height={130} fill="#4aa3c4" />{Array.from({ length: 15 }, (_, i) => { const x = ((i * 210 + m.t * 0.9) % 2500) - 250; return <path key={i} d={`M${x},${280 + (i % 4) * 24} q28,-10 56,0`} fill="none" stroke="#eafaff" strokeWidth={5} opacity={0.6} />; })}
      {[180, 640, 1240, 1720].map((x, i) => <g key={x} transform={`translate(${x} 250)`}><path d="M-14,0 V-150 h28 V0 Z" fill="#f2b544" stroke={INK} strokeWidth={6} /><g transform={`rotate(${m.wave(160, 7, i)} 0 -150)`}><path d="M-90,-150 h230 v16 h-230 Z" fill="#f2b544" stroke={INK} strokeWidth={6} /><line x1={110} y1={-134} x2={110} y2={-70} stroke={INK} strokeWidth={5} /><rect x={84} y={-72} width={52} height={34} fill={["#3a7fd5", "#3fa66b", RED, "#9a5bc4"][i]} stroke={INK} strokeWidth={5} /></g></g>)}
      <rect x={-300} y={370} width={2600} height={900} fill="#c9b18a" stroke={INK} strokeWidth={7} />{Array.from({ length: 8 }, (_, i) => <line key={i} x1={-300} x2={2300} y1={440 + i * 78} y2={440 + i * 78} stroke="#a98f66" strokeWidth={6} />)}{Array.from({ length: 24 }, (_, i) => <line key={i} x1={-260 + i * 110 + (i % 2) * 40} x2={-260 + i * 110 + (i % 2) * 40} y1={440 + (i % 7) * 78} y2={518 + (i % 7) * 78} stroke="#a98f66" strokeWidth={5} />)}</g>
  );
  if (macro) {
    const f = fOf(m, acts, "macro"), tape = ease(kAct(m, acts, "tape", 24)), bike = clamp01((m.t - fOf(m, acts, "bike")) / 84), xa = 1500, xb = 560;
    return (
      <Stage p={p} bg="#c9b18a" vignette={0.28}>
        <View zoom={0.98 + 0.03 * ease((m.t - f) / 60)} cx={960 + m.wave(180, 14)}>
          <g transform="translate(960 420) scale(1.7) translate(-960 -420)">{quay}</g>
          {[[rows[0], xa, 520], [rows[1], xb, 760]].map(([r, x, y]: Any) => <g key={r.name}><Rope a={[-200, y]} b={[x, y]} t={m.t} sag={6} w={44} /><rect x={x - 26} y={y - 40} width={40} height={80} rx={8} fill="#ffd84a" stroke={INK} strokeWidth={8} /><g transform={`translate(${x - 330} ${y - 128 + m.wave(50, 4)})`}><rect x={-128} y={-70} width={256} height={130} rx={12} fill="#fbf4e2" stroke={INK} strokeWidth={7} /><FlagArt name={r.name} x={-116} y={-58} w={160} h={106} wave={false} /><ShapeFace x={86} y={-5} s={66} mood={r === rows[0] ? "proud" : "shock"} seed={r.name} /></g></g>)}
          {tape > 0 ? <g><line x1={xb} y1={700} x2={xb} y2={860} stroke={INK} strokeWidth={8} strokeDasharray="16 12" /><line x1={xa} y1={560} x2={xa} y2={860} stroke={INK} strokeWidth={8} strokeDasharray="16 12" /><rect x={xb} y={796} width={(xa - xb) * tape} height={46} fill="#f2c230" stroke={INK} strokeWidth={7} />{Array.from({ length: 31 }, (_, i) => i / 31).filter((q) => q < tape).map((q, i) => <line key={i} x1={xb + (xa - xb) * q} x2={xb + (xa - xb) * q} y1={796} y2={i % 5 ? 812 : 824} stroke={INK} strokeWidth={5} />)}</g> : null}
          {on(m, acts, "gap") ? <g transform={`translate(${xb + 200} 380) scale(${m.pop(fOf(m, acts, "gap"))})`}><rect x={-190} y={-80} width={380} height={142} rx={18} fill={RED} stroke={INK} strokeWidth={9} /><text y={28} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={104} fill="#fff">{fig.gap}</text></g> : null}
          {bike > 0 ? <g transform={`translate(${xb + (xa - xb) * bike} 794)`}>{[-52, 52].map((x) => <g key={x}><circle cx={x} cy={-38} r={38} fill="none" stroke={INK} strokeWidth={9} />{[0, 60, 120].map((a) => <line key={a} x1={x - 36} x2={x + 36} y1={-38} y2={-38} transform={`rotate(${a + m.t * 14} ${x} -38)`} stroke="#6d6a78" strokeWidth={3} />)}</g>)}<path d="M-52,-38 L-12,-92 L40,-92 L4,-38 Z M40,-92 L52,-38 M-12,-92 l-8,-16" fill="none" stroke="#3a7fd5" strokeWidth={10} strokeLinejoin="round" /><Char x={-14} y={-14} s={54} sit who="rohan" face="grin" look={[1, 0]} armR={[62, 80]} armL={[62, 80]} /></g> : null}
        </View>
      </Stage>
    );
  }
  return (
    <Stage p={p} bg="#c9b18a" vignette={0.26}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.lerp([0, m.end], [-24, 24])}>
        {quay}
        {rows.map((r, i) => {
          const y = n === 1 ? 700 : 560 + i * (n > 2 ? 150 : 230), v = Number(data.values[r.name]) || 0, len = (v / max) * W;
          const a = actsOf(acts, "roll").find((q) => q.i === i), fr = a ? frameOf(m, a) : -1000, k = r.static ? 1 : clamp01((m.t - fr) / (a?.dur ?? 50)), e = ease(k);
          const lane = i ? "inB" : "inA", inK = acts.some((q) => q.do === lane) ? m.pop(fOf(m, acts, lane)) : 1, x = X0 + len * e, R = n > 2 ? 60 : 86;
          const pl = actsOf(acts, "plate").find((q) => q.i === i), pk = pl ? m.pop(frameOf(m, pl)) : 0;
          if (inK <= 0) return (
            <g key={r.name} transform={`translate(${X0 - 60} ${y - 40}) rotate(${m.wave(40, 4, i)})`}><rect x={-96} y={-84} width={192} height={150} rx={10} fill="#a9774a" stroke={INK} strokeWidth={8} /><path d="M-96,-34 H96 M-96,18 H96" stroke="#7a5130" strokeWidth={7} /><text y={42} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={130} fill="#ffd84a" stroke={INK} strokeWidth={9} paintOrder="stroke">?</text></g>
          );
          return (
            <g key={r.name} transform={`translate(${(1 - Math.min(1, inK)) * -900} 0)`}>
              <rect x={X0 - 210} y={y - 128} width={186} height={136} rx={10} fill="#fbf4e2" stroke={INK} strokeWidth={7} /><FlagArt name={r.name} x={X0 - 196} y={y - 114} w={158} h={106} wave={false} />
              {e > 0 ? <Rope a={[X0, y]} b={[x, y]} t={m.t} sag={k < 1 ? 8 : 4} w={26} /> : null}
              <Alive x={x + 6} y={y + 14} hit={a ? fr : fOf(m, acts, "crowd")} seed={r.name}><Reel x={x + 6} y={y + 14} r={R} left={1 - e} flag={r.name} roll={e * len * 0.7} /></Alive>
              {k > 0 && k < 1 ? [0, 1, 2].map((j) => <line key={j} x1={x - 130 - j * 46} x2={x - 60 - j * 46} y1={y - 90 + j * 34} y2={y - 90 + j * 34} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />) : null}
              {pk > 0 ? <g transform={`translate(${Math.min(1640, Math.max(X0 + 210, x - 260))} ${y - (n > 2 ? 62 : 82)}) scale(${pk})`}><rect x={-172} y={-52} width={344} height={92} rx={14} fill="#fffaf0" stroke={INK} strokeWidth={7} /><text y={16} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={56} fill={INK}>{data.text?.[r.name]}</text></g> : null}
            </g>
          );
        })}
        {on(m, acts, "crowd") ? [0, 1, 2, 3, 4, 5].map((i) => <Char key={i} x={420 + i * 230} y={452 - Math.abs(Math.sin((m.t + i * 5) / 5)) * 26} s={62} outfit="tee" top={["#3a7fd5", "#f2b544", "#3fa66b", "#9a5bc4", RED, "#2fb4b0"][i]} hair={(["side", "bun", "cap", "long", "spiky", "beanie"] as const)[i]} skin={["#e0a878", "#8a5a3c", "#f0c39c", "#c98d62", "#a86f47", "#e8b48c"][i]} face="grin" armL={[150 + m.wave(16, 14, i), 168]} armR={[150 - m.wave(16, 14, i), 168]} />) : null}
      </View>
    </Stage>
  );
};
export default Ropes;
