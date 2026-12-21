// Join: "{fact2} के बाद, राजस्थान में जोड़ शुरू हुआ: पहले अलवर, भरतपुर, फिर कोटा, बूंदी।" On the year a big year board
// (params.fig) drops over the crowned map and India's crowns lift away; on "राजस्थान" the camera dives into Rajasthan's
// patchwork; on "जोड़" gold threads stitch the first pairs of crowns; on "अलवर"/"भरतपुर" Bharatpur's patch takes Alwar's
// colour, the line between them dissolves and the two crowns slide together into one bigger crown; on "कोटा" the camera
// slides south as Kota and Bundi do the same.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { indiaOutline } from "../../flat/india";
import { useMap } from "../../flat/map";
import { At, Board, C, CROWN_S, Crown, Crowns, GOLD, KCOL, MapBeat, Patchwork, Pennant, RI, RIYASAT, figOf, mix, raj, type LL } from "./props";

/** India's official outline drawn round in saffron, white and green as the year lands (independence). */
const Freedom: React.FC<{ k: number; o: number }> = ({ k, o }) => {
  const { path } = useMap();
  const d = path(indiaOutline()) ?? "";
  if (k <= 0 || o <= 0) return null;
  const dash = k < 1 ? `${k} 1` : undefined;
  return (
    <g data-probe="skip" opacity={o}>
      <path d={d} fill="none" stroke="#ff9933" strokeWidth={26} strokeOpacity={0.35} strokeLinejoin="round" pathLength={1} strokeDasharray={dash} />
      <path d={d} fill="none" stroke="#ff9933" strokeWidth={12} strokeLinejoin="round" pathLength={1} strokeDasharray={dash} transform="translate(0 -7)" />
      <path d={d} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={dash} />
      <path d={d} fill="none" stroke="#138808" strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={dash} transform="translate(0 7)" />
    </g>
  );
};

const PAIRS = [
  { a: "Alwar", b: "Bharatpur", label: "अलवर-भरतपुर", ev: "alwar", d: 127, ev2: "bharatpur", d2: 149 },
  { a: "Kota", b: "Bundi", label: "कोटा-बूंदी", ev: "kota", d: 178, ev2: "kota", d2: 178 },
];

const Join: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p);
  const az = m.at("azadi", 44), rj = m.at("raj_j", 59), jd = m.at("jodne", 84);
  const merge = PAIRS.map((q, i) => {
    const f = m.at(q.ev, q.d), f2 = i === 0 ? m.at(q.ev2, q.d2) : f + 10;
    return { f, f2, k: m.lerp([f, f2 + 8], [0, 1]) };
  });
  const lf = 0.2 + 0.5 * m.pulse(rj + 14, 14);
  const zs = 0.3 + 0.7 * m.lerp([rj - 3, rj + 44], [0, 1]);
  return (
    <MapBeat p={p} approx={(m) => m.lerp([m.at("raj_j", 40), m.at("raj_j", 40) + 10], [0, 1])} keys={[[0, C.full], ["raj_j", { c: [74.3, 26.3], ppd: 138 }, 48], ["alwar", { c: [76.6, 26.6], ppd: 215 }, 34], ["kota", { c: [76.1, 25.7], ppd: 215 }, 30]]}
      states={() => ({ Rajasthan: raj({ lift: lf, trace: m.lerp([az - 4, az + 18], [0, 1]) * (1 - m.lerp([rj + 20, rj + 30], [0, 1])), traceColor: "#ff9933" }) })}
      over={() => <Board x={540} y={420} label="आज़ादी" value={fig.year ?? ""} k={m.pop(8)} hit={az} out={rj + 6} w={480} />}>
      {() => (
        <g>
          <Patchwork dy={-lf * 16} fx={(i) => {
            const n = RIYASAT[i]!.n;
            const q = PAIRS.findIndex((x) => x.a === n || x.b === n);
            if (q < 0) return { edge: 1 };
            const k = merge[q]!.k, isB = PAIRS[q]!.b === n;
            return { edge: 1 - 0.85 * k, halo: m.lerp([merge[q]!.f2, merge[q]!.f2 + 10], [0, 1]) * (1 - 0.6 * m.lerp([merge[q]!.f2 + 30, merge[q]!.f2 + 50], [0, 1])), fill: isB ? mix(KCOL[i]!, KCOL[RI(PAIRS[q]!.a)]!, k) : undefined, flash: m.pulse(merge[q]!.f + 4, 8) + m.pulse(merge[q]!.f2 + 10, 8) };
          }} />
          {RIYASAT.map((rs, i) => PAIRS.some((q) => q.a === rs.n || q.b === rs.n) ? null : (
            <At key={rs.n} at={rs.at}>{(x, y) => <Crown x={x} y={y - lf * 16} s={CROWN_S[i]! * 1.45 * zs} k={1} seed={i} hit={jd + (i % 8) * 2} />}</At>
          ))}
          <Freedom k={m.lerp([6, az - 4], [0, 1])} o={1 - m.lerp([rj + 6, rj + 24], [0, 1])} />
          <Crowns state="India" cell={[150, 150]} s={0.78} k={() => 1} outAt={(i, n) => 10 + (i / n) * 26} skip={(pt) => pt[0] > 69 && pt[0] < 78.4 && pt[1] > 23 && pt[1] < 30.2} />
          {PAIRS.map((q, i) => {
            const { f, f2, k } = merge[i]!;
            const A = RIYASAT[RI(q.a)]!.at, B = RIYASAT[RI(q.b)]!.at, mid: LL = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
            const slideA = m.lerp([f, f + 14], [0, 1]), slideB = m.lerp([f2, f2 + 14], [0, 1]), thread = m.lerp([jd + i * 8, jd + 22 + i * 8], [0, 1]);
            const joined = Math.min(slideA, slideB) >= 1;
            return (
              <At key={q.a} at={A}>{(ax, ay0) => <At at={B}>{(bx, by0) => <At at={mid}>{(mx, my0) => {
                const ay = ay0 - lf * 16, by = by0 - lf * 16, my = my0 - lf * 16;
                return (
                  <g>
                    {thread > 0 && !joined ? <line x1={ax} y1={ay - 24} x2={ax + (bx - ax) * thread} y2={ay - 24 + (by - ay) * thread} stroke={GOLD} strokeWidth={9} strokeDasharray="16 9" strokeLinecap="round" /> : null}
                    {!joined ? <>
                      <Crown x={ax + (mx - ax) * slideA} y={ay + (my - ay) * slideA} s={1.5 * zs} k={1} hit={f} seed={`${q.a}`} />
                      <Crown x={bx + (mx - bx) * slideB} y={by + (my - by) * slideB} s={1.5 * zs} k={1} hit={f2} seed={`${q.b}`} />
                    </> : null}
                    <Crown x={mx} y={my} s={2.6} k={joined ? m.pop(Math.max(f, f2) + 14) : 0} hit={Math.max(f, f2) + 22} glow={m.pulse(Math.max(f, f2) + 18, 14)} />
                    <Pennant x={mx + 50} y={my - 96} text={q.label} k={m.pop(f - 2)} hit={f2 + 16} fs={48} />
                  </g>
                );
              }}</At>}</At>}</At>
            );
          })}
        </g>
      )}
    </MapBeat>
  );
};
export default Join;
