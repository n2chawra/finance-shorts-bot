// Checks (flat, blueprint recipe): inside the operators' booth at the ride's station.
//   payoff  a FINDINGS stamp lands on the desk; the control desk with its buttons and lamps; two operators seated
//           at it (seen from behind); the checklist on the booth screen ticks off item after item while the
//           CHECKS counter climbs to its figure; a stopwatch sweeps to the one-minute mark, red.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { DisasterLookProvider, HonestyTag, LookBackground, Texture } from "../../disaster/index";
import { ANTON, figOf, H, k01, moments, MONO, sm, typed, W } from "./world";

const LINE = "#f4f8ff", REDC = "#ff4a3a", YELC = "#ffd84a", GRN = "#5fe08a", PANELC = "rgba(10,30,80,0.75)";

const Txt: React.FC<{ x: number; y: number; t: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end" }> = ({ x, y, t, at, text, size = 50, color = LINE, anchor = "start" }) => {
  const s = typed(text, t, at, 1.8);
  if (!s) return null;
  return <text x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={size * 0.05} stroke="rgba(10,30,80,0.95)" strokeWidth={8} paintOrder="stroke">{s}</text>;
};

const Checks: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const cue = (a: number, len = 14) => sm((t - a) / len);
  const checks = figOf(p, "checks");
  const said = m.at("checks", e("checks"));
  const climb = k01((t - e("more")) / Math.max(8, said - e("more")));
  const rows = 12;
  const ticked = Math.floor(rows * k01((t - e("more")) / Math.max(10, e("minute") - e("more"))));
  const watch = cue(e("under"), Math.max(10, e("minute") - e("under")));
  const zoom = 1 + 0.12 * cue(e("checks"), 20) - 0.06 * cue(e("minute"), 20) + 0.01 * Math.sin(t / 25);
  const cy = 860 - 60 * cue(e("checks"), 20);
  const stamp = cue(e("coroner"), 6);
  const blink = (i: number) => Math.floor(t / (5 + (i % 4))) % 2 === 0;

  return (
    <DisasterLookProvider value="blueprint">
      <AbsoluteFill>
        <LookBackground />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${W / 2} ${H / 2 - 120}) scale(${zoom}) translate(${-W / 2} ${-cy})`}>
            {/* the booth window looking out on the ride */}
            <rect x={60} y={240} width={960} height={420} rx={10} fill="rgba(140,200,255,0.18)" stroke={LINE} strokeWidth={6} />
            <path d="M 60 560 Q 300 500 540 560 T 1020 540" fill="none" stroke="#7fd0ff" strokeWidth={6} opacity={0.8} />
            <line x1={640} y1={600} x2={960} y2={330} stroke={LINE} strokeWidth={6} opacity={0.7} />
            {/* the checklist screen */}
            <g transform="translate(110 330)">
              <rect x={0} y={0} width={500} height={600} rx={10} fill={PANELC} stroke={YELC} strokeWidth={5} />
              <Txt x={250} y={62} t={t} at={e("found")} text="CHECKLIST" size={48} color={YELC} anchor="middle" />
              {Array.from({ length: rows }, (_, i) => (
                <g key={i} transform={`translate(30 ${120 + i * 38})`}>
                  <rect x={0} y={-22} width={30} height={30} fill="none" stroke={LINE} strokeWidth={3} />
                  {i < ticked ? <path d="M 4 -8 L 13 2 L 28 -20" fill="none" stroke={GRN} strokeWidth={5} /> : null}
                  <rect x={50} y={-14} width={300 + ((i * 53) % 110)} height={12} rx={6} fill={LINE} opacity={i < ticked ? 0.35 : 0.75} />
                </g>
              ))}
            </g>
            {/* the CHECKS counter */}
            <g transform="translate(650 700)" opacity={cue(e("more") - 4, 8)}>
              <rect x={0} y={0} width={330} height={200} rx={10} fill={PANELC} stroke={REDC} strokeWidth={5} />
              <text x={165} y={60} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={44} fill={LINE} letterSpacing={3}>CHECKS</text>
              <text x={165} y={170} textAnchor="middle" fontFamily={ANTON} fontSize={110} fill={REDC}>{`${countText(checks, climb)}+`}</text>
            </g>
            {/* the stopwatch */}
            <g transform="translate(815 470)" opacity={cue(e("under") - 4, 8)}>
              <rect x={-14} y={-150} width={28} height={30} fill={LINE} />
              <circle r={120} fill={PANELC} stroke={watch > 0.85 ? REDC : LINE} strokeWidth={8} />
              <path d={`M 0 0 L 0 -110 A 110 110 0 ${watch > 0.5 ? 1 : 0} 1 ${110 * Math.sin(watch * Math.PI * 2)} ${-110 * Math.cos(watch * Math.PI * 2)} Z`} fill={REDC} opacity={0.45} />
              <line x1={0} y1={0} x2={100 * Math.sin(watch * Math.PI * 2)} y2={-100 * Math.cos(watch * Math.PI * 2)} stroke={LINE} strokeWidth={7} strokeLinecap="round" />
              <circle r={10} fill={LINE} />
            </g>
            {/* the control desk */}
            <path d="M 0 1010 L 1080 1010 L 1080 1110 L 0 1110 Z" fill="#163f8a" stroke={LINE} strokeWidth={6} />
            <path d="M 40 940 L 1040 940 L 1080 1010 L 0 1010 Z" fill="#1d55b8" stroke={LINE} strokeWidth={5} />
            {Array.from({ length: 14 }, (_, i) => (
              <circle key={i} cx={90 + i * 68} cy={975} r={14} fill={i % 5 === 0 ? (blink(i) ? REDC : "#5a2620") : i % 3 === 0 ? (blink(i) ? GRN : "#1f4a30") : YELC} stroke={LINE} strokeWidth={2} />
            ))}
            {/* two operators at the desk, from behind */}
            <Char x={300} y={1420} s={190} sit back top="#2b6cb0" hair="side" hairColor="#3a2a1e" armL={[25, 45]} armR={[25, 45]} />
            <Char x={560} y={1420} s={190} sit back top="#c05621" hair="bun" hairColor="#5a3a22" armL={[25, 45]} armR={[25, 45]} />
            {/* the coroner's findings stamp */}
            {stamp > 0 ? (
              <g transform={`translate(800 300) rotate(-8) scale(${1.4 - 0.4 * stamp})`} opacity={stamp}>
                <rect x={-170} y={-45} width={340} height={90} rx={8} fill="none" stroke={REDC} strokeWidth={8} />
                <text x={0} y={18} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={50} fill={REDC} letterSpacing={3}>FINDINGS</text>
              </g>
            ) : null}
            <Txt x={760} y={660} t={t} at={e("minute")} text="UNDER A MINUTE" size={46} color={REDC} anchor="middle" />
          </g>
        </svg>
        <Texture t={t} />
        <HonestyTag t={t} tag="as reported" at={0} />
      </AbsoluteFill>
    </DisasterLookProvider>
  );
};

export default Checks;
