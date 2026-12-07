// Turn: "पर लिस्ट में {fact2} नृत्य अभी बाकी हैं, और दोनों एक ही स्टेट के।" All of India with six states lit and their small
// stages; on "लिस्ट" a scroll unrolls over the Arabian Sea with six names ticked; on "बाकी" two blank lines blink with the
// count; on "दोनों" two spotlights sweep down the west coast; on "स्टेट" they meet on the unlit south-west tip (Keralam).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { AtState, COL, DanceStage, F, KL, MapWith, SIX, Spot, type DanceKind, lerpF, zoomF } from "./props";

const KINDS: DanceKind[] = ["bharat", "kathak", "odissi", "manipuri", "sattriya", "kuchipudi"];
const NAMES = ["भरतनाट्यम", "कथक", "ओडिसी", "मणिपुरी", "सत्रिया", "कुचिपुड़ी"];

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const left = (p.beat.params as { fig?: { left?: string } }).fig?.left ?? "";
  const ls = m.at("list", 4), bk = m.at("baaki", 30), dn = m.at("dono", 50), st = m.at("state", 66);
  const f = lerpF(lerpF(zoomF(F.ap, 1.0, 0, 0.6), F.all, m.lerp([0, ls + 16], [0, 1])), zoomF(F.south, 0.8, -1, 2), m.lerp([st - 2, m.end], [0, 1]));
  const unroll = m.lerp([ls, ls + 22], [0, 1]);
  const sweep = m.lerp([dn, st + 6], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.32}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={SIX} cur={{ [KL]: { fill: "#f7f0de", k: 1, lift: 0.2 * m.lerp([st, st + 10], [0, 1]), trace: m.lerp([st, st + 22], [0, 1]), traceColor: "#ffffff" } }}>
          {SIX.map((s, i) => (
            <AtState key={s} state={s}>{(x, y) => <DanceStage x={x} y={y + 30} k={1} s={0.32} name="" kind={KINDS[i]!} t={m.t + i * 7} sign={false} lights={0.7} />}</AtState>
          ))}
          <AtState state={KL}>{(x, y) => (
            <g>
              <Spot x0={300} x={x + (1 - sweep) * 120} y={y - (1 - sweep) * 520} k={m.lerp([dn, dn + 8], [0, 1])} />
              <Spot x0={700} x={x + (1 - sweep) * 260} y={y - (1 - sweep) * 300} k={m.lerp([dn + 4, dn + 12], [0, 1])} />
            </g>
          )}</AtState>
        </MapWith>
      </View>
      {unroll > 0 ? (
        <g transform="translate(70 230)">
          <rect x={8} y={10} width={420} height={(NAMES.length + 2) * 62 * unroll + 40} rx={14} fill={INK} opacity={0.35} />
          <rect x={0} y={0} width={420} height={(NAMES.length + 2) * 62 * unroll + 40} rx={14} fill="#fff4dc" stroke={INK} strokeWidth={STROKE} />
          <rect x={-14} y={-18} width={448} height={34} rx={17} fill="#b5733c" stroke={INK} strokeWidth={5} />
          {NAMES.map((n, i) => (unroll * (NAMES.length + 2) > i + 0.6 ? (
            <g key={n}>
              <circle cx={44} cy={52 + i * 62} r={16} fill={COL[SIX[i]!]!} stroke={INK} strokeWidth={4} />
              <Txt x={78} y={52 + i * 62} size={46} fill={INK} weight={800} anchor="start">{n}</Txt>
            </g>
          ) : null))}
          {[0, 1].map((j) => (unroll > 0.95 ? (
            <g key={j} opacity={0.5 + 0.5 * Math.abs(Math.sin((m.t - bk) / 5)) * (m.t > bk ? 1 : 0)}>
              <rect x={30} y={52 + (6 + j) * 62 - 26} width={360} height={52} rx={10} fill="none" stroke="#e8453c" strokeWidth={5} strokeDasharray="14 10" />
              <Txt x={210} y={52 + (6 + j) * 62} size={46} fill="#e8453c" weight={900}>?</Txt>
            </g>
          ) : null))}
          {m.t > bk ? (
            <g transform={`translate(${420} ${52 + 6.5 * 62}) scale(${Math.min(1, m.pop(bk, 10))})`}>
              <circle r={62} fill="#e8453c" stroke={INK} strokeWidth={STROKE} />
              <Txt x={0} y={4} size={80} fill="#ffffff" weight={900}>{left}</Txt>
            </g>
          ) : null}
        </g>
      ) : null}
    </Stage>
  );
};
export default Turn;
