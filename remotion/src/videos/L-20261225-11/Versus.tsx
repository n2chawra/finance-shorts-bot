// Two countries cut out of the map and laid side by side on a map maker's cutting mat, at one scale. First at their
// true sizes, then on `resize` each swells or shrinks to the size its land border gives it (area follows the table's
// value, borderFactors), rope running round the bench; `overlay` slides one over the other to show how they match.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive } from "../../flat/life";
import { INK, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { ShapeFace, type Mood } from "../../flat/faces";
import { Char } from "../../flat/cast";
import { shapeOf } from "../../flat/shapes";
import { borderFactors } from "../../flat/bordersize";
import type { TableData } from "../../flat/choropleth";
import { actsOf, clamp01, ease, fOf, frameOf, kAct, on, zoomOf, type Any } from "./props";

const SHORT: Record<string, string> = { "United States of America": "USA", "United Kingdom": "UK", "Dominican Rep.": "DOMINICAN REP." };
/** Where a face sits when the outline's middle is off its land: shares of its width and height, and its size. */
const FACE: Record<string, [number, number, number]> = { Haiti: [0.27, -0.2, 0.62], "United States of America": [0.16, 0.2, 0.8] };
const Versus: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [], data = P.data as TableData, pair: string[] = P.pair;
  const g = useMemo(() => {
    const F = borderFactors(data);
    const s = pair.map((n) => ({ n, sh: shapeOf(n, 400, 0.05)!, f: F[n] ?? 1 }));
    // one scale for both: the biggest either ever gets fits its half of the mat
    const K = Math.min(...s.map(({ sh, f }) => Math.min(700 / (sh.w / sh.scale * Math.max(1, f)), 560 / (sh.h / sh.scale * Math.max(1, f)))));
    return s.map((q) => ({ ...q, k0: K / q.sh.scale, k1: (K / q.sh.scale) * q.f }));
  }, [data, pair.join("|")]);   // eslint-disable-line react-hooks/exhaustive-deps
  const re = kAct(m, acts, "resize", 34), ov = ease(kAct(m, acts, "overlay", 24)), who = kAct(m, acts, "maker", 14);
  const X = [520, 1290], Y = 480;
  return (
    <Stage p={p} bg="#2f7f6d" vignette={0.3}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.lerp([0, m.end], [-26, 26])}>
        <g data-probe="skip"><rect x={-300} y={-300} width={2600} height={1800} fill="#a9774a" /><rect x={-60} y={24} width={2040} height={900} rx={26} fill="#2f8f7a" stroke={INK} strokeWidth={9} />
          {Array.from({ length: 34 }, (_, i) => <line key={i} x1={-40 + i * 60} x2={-40 + i * 60} y1={40} y2={908} stroke="#7fd0ba" strokeWidth={i % 2 ? 4 : 10} opacity={0.6} />)}{Array.from({ length: 15 }, (_, i) => <line key={i} x1={-44} x2={1964} y1={44 + i * 60} y2={44 + i * 60} stroke="#7fd0ba" strokeWidth={i % 2 ? 4 : 10} opacity={0.6} />)}
          {/* scraps of paper map and a pair of scissors that snip now and then */}
          {[[120, 840, 14], [1830, 800, -20], [960, 860, 8]].map(([x, y, r]) => <path key={x} d="M-60,-20 L-10,-34 L52,-16 L64,20 L6,30 L-50,24 Z" transform={`translate(${x} ${y}) rotate(${r! + m.wave(130, 2)})`} fill="#eadfc2" stroke={INK} strokeWidth={5} />)}
          <g transform={`translate(${150} ${170}) rotate(24)`}>{[-1, 1].map((s) => <g key={s} transform={`rotate(${s * (8 + 7 * Math.max(0, Math.sin(m.t / 7)))})`}><path d="M0,0 L18,190 L-6,176 Z" fill="#dfe6ea" stroke={INK} strokeWidth={5} /><circle cx={0} cy={-46} r={34} fill="none" stroke={INK} strokeWidth={24} /><circle cx={0} cy={-46} r={34} fill="none" stroke="#e8453c" strokeWidth={13} /></g>)}</g></g>
        {[...g].map((q, i) => ({ q, i })).sort((a, b) => (ov > 0 ? b.q.k1 * b.q.sh.w - a.q.k1 * a.q.sh.w : a.i - b.i)).map(({ q, i }) => {
          const a = acts.find((z) => z.do === (i ? "dropB" : "dropA")), k = a ? m.pop(frameOf(m, a)) : 1;
          if (k <= 0) return null;
          const s = Math.exp(Math.log(q.k0) + (Math.log(q.k1) - Math.log(q.k0)) * ease(re)), up = (1 - Math.min(1, k)) * 420 + Math.sin(clamp01(re) * Math.PI) * 26;
          const x = X[i]! + (960 - X[i]!) * ov, hop = actsOf(acts, "hop").filter((z) => z.i === i).reduce((v, z) => Math.max(v, m.pulse(frameOf(m, z) + 7, 9)), 0);
          const moods = actsOf(acts, "mood").filter((z) => z.i === i && m.t >= frameOf(m, z)), mood = (moods[moods.length - 1]?.mood ?? (re > 0.4 ? (q.f >= 1 ? "grin" : "sad") : "neutral")) as Mood;
          const id = `vs${p.beat.id}${i}`;
          const pl = actsOf(acts, "plate").find((z) => z.i === i), pk = pl ? m.pop(frameOf(m, pl)) : 0, name = (SHORT[q.n] ?? q.n).toUpperCase(), text = pk > 0 ? data.text?.[q.n] ?? "" : "";
          const wB = Math.max(name.length * 31, text.length * 27) + 130, py = Math.min(800, Y + (q.sh.h / 2) * s + 70);
          if (P.mystery === q.n && m.t < fOf(m, acts, "reveal")) return (
            <g key={q.n}>
              <g transform={`translate(${x} ${Y - up - hop * 44}) rotate(${m.wave(60, 2)}) scale(${s})`}><path d={q.sh.d} fill="#fffdf6" stroke="#fffdf6" strokeWidth={20} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /><path d={q.sh.d} fill="#6b3fa0" stroke={INK} strokeWidth={7} vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></g>
              <text x={x} y={Y - up + 66} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={190} fill="#ffd84a" stroke={INK} strokeWidth={12} paintOrder="stroke">?</text>
            </g>
          );
          return (
            <g key={q.n}>
              <g transform={`translate(${x} ${Y - up - hop * 44}) rotate(${m.wave(110, 1.1, i)}) scale(${s})`} opacity={ov > 0 && i === 1 ? 0.92 : 1}>
                <defs><clipPath id={id}><path d={q.sh.d} /></clipPath></defs>
                <path d={q.sh.d} transform={`translate(${(12 + up * 0.1) / s} ${(16 + up * 0.35 + hop * 44) / s})`} fill={INK} opacity={0.26} />
                <path d={q.sh.d} fill="#fffdf6" stroke="#fffdf6" strokeWidth={20} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                <g clipPath={`url(#${id})`}><FlagArt name={q.n} x={-q.sh.w / 2} y={-q.sh.h / 2} w={q.sh.w} h={q.sh.h} cover wave={false} /></g>
                <path d={q.sh.d} fill="none" stroke={INK} strokeWidth={7} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </g>
              <ShapeFace x={x + (FACE[q.n]?.[0] ?? 0) * q.sh.w * s} y={Y - up - hop * 44 + (FACE[q.n]?.[1] ?? 0) * q.sh.h * s} s={Math.max(60, Math.min(150, Math.min(q.sh.w, q.sh.h) * s * 0.5)) * (FACE[q.n]?.[2] ?? 1)} mood={mood} seed={q.n} />
              {ov < 0.3 && k > 0.6 ? <g transform={`translate(${x} ${py})`}><Alive x={0} y={0} hit={fOf(m, acts, "resize")} seed={q.n}><rect x={-wB / 2} y={-46} width={wB} height={text ? 122 : 74} rx={14} fill="#fffaf0" stroke={INK} strokeWidth={7} /><FlagArt name={q.n} x={-wB / 2 + 16} y={-32} w={70} h={46} wave={false} /><text x={-wB / 2 + 102} y={7} fontFamily="Poppins" fontWeight={900} fontSize={44} fill={INK}>{name}</text>{text ? <text x={-wB / 2 + 102} y={60} fontFamily="Poppins" fontWeight={900} fontSize={46} fill="#c8322b">{text}</text> : null}</Alive></g> : null}
            </g>
          );
        })}
        {who > 0 ? <Char x={1790} y={1010 + (1 - ease(who)) * 420} s={150} who="sharma" face={on(m, acts, "gasp") ? "shock" : "happy"} look={[-1, 0]} armL={on(m, acts, "gasp") ? [130, 170] : [64 + m.wave(50, 6), 96]} armR={[14, 20]} /> : null}
        {m.t < fOf(m, acts, "resize") || re >= 1 ? null : [0, 1].map((i) => [0, 1, 2, 3, 4, 5].map((j) => { const a = (j / 6) * Math.PI * 2, r = 240 + 120 * re; return <line key={`${i}${j}`} x1={X[i]! + Math.cos(a) * r} y1={Y + Math.sin(a) * r * 0.8} x2={X[i]! + Math.cos(a) * (r + 50)} y2={Y + Math.sin(a) * (r + 50) * 0.8} stroke="#ffd84a" strokeWidth={10} strokeLinecap="round" opacity={1 - re} />; }))}
      </View>
    </Stage>
  );
};
export default Versus;
