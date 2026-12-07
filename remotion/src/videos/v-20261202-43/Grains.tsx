// Grains (flat, the chalk-site recipe: a site chalkboard, chalk lines, red only for the failure).
//   sand      the dam's cross-section chalks on with the high lake on its left; the downstream slope is hatched;
//             a magnifier circle opens on it showing loose sand grains with gaps; LOOSE SAND; a date tag;
//   pressure  the magnifier fills the frame: blue water seeps in among the grains, a pressure dial climbs into
//             the red, arrows push outward, and the grains lift off each other until none touch.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DisasterLookProvider, HonestyTag, LookBackground, Texture } from "../../disaster/index";
import { H, k01, moments, MONO, sm, typed, W } from "./world";

type Params = { mode?: string };
const CHALK = "#f1efe6", BLUEC = "#7fc4ff", REDC = "#ff5a4a", SAND = "#e2c48f", FILL = "#8a7a62";

const Txt: React.FC<{ x: number; y: number; t: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end" }> = ({ x, y, t, at, text, size = 50, color = CHALK, anchor = "start" }) => {
  const s = typed(text, t, at, 1.8);
  if (!s) return null;
  return <text x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={size * 0.05} stroke="rgba(20,24,22,0.9)" strokeWidth={8} paintOrder="stroke">{s}</text>;
};

/** Loose sand: seeded grains on a loose grid with gaps. `apart` 0..1 pushes them off each other. */
const Sand: React.FC<{ cx: number; cy: number; r: number; apart: number; t: number }> = ({ cx, cy, r, apart, t }) => (
  <g>
    {Array.from({ length: 64 }, (_, i) => {
      const col = i % 8, row = Math.floor(i / 8);
      const gx = cx - r * 0.82 + col * r * 0.235 + (row % 2) * r * 0.11, gy = cy - r * 0.82 + row * r * 0.225;
      if (Math.hypot(gx - cx, gy - cy) > r * 0.88) return null;
      const dx = (gx - cx) * 0.16 * apart + 6 * apart * Math.sin(t / 9 + i), dy = (gy - cy) * 0.16 * apart + 6 * apart * Math.cos(t / 11 + i);
      const gr = r * (0.1 + 0.025 * random(`eg-${i}`));
      return <ellipse key={i} cx={gx + dx} cy={gy + dy} rx={gr} ry={gr * 0.85} transform={`rotate(${random(`eg-a${i}`) * 90} ${gx + dx} ${gy + dy})`} fill={SAND} stroke="#5a4528" strokeWidth={3} />;
    })}
  </g>
);

const Grains: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "sand";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const cue = (a: number, len = 14) => sm((t - a) / len);

  if (mode === "sand") {
    const lens = cue(e("slope"), 16);
    const zoom = 1.12 + 0.12 * cue(e("sand"), 20) + 0.01 * Math.sin(t / 30);
    const cx = 540 + 90 * cue(e("sand"), 20), cy = 880 + 40 * cue(e("sand"), 20);
    const draw = 0.6 + 0.4 * cue(0, 20);
    return (
      <DisasterLookProvider value="chalk-site">
        <AbsoluteFill>
          <LookBackground />
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(${W / 2} ${H / 2 - 120}) scale(${Math.min(1.3, zoom)}) translate(${-cx} ${-cy})`}>
              {/* the ground and the lake */}
              <rect x={-200} y={1000} width={1480} height={400} fill="#5f6a52" opacity={draw} />
              <path d="M -200 640 L 210 640 L 160 1000 L -200 1000 Z" fill="#2f6f9a" opacity={0.85 * draw} />
              {Array.from({ length: 5 }, (_, i) => <path key={`w${i}`} d={`M ${-160 + i * 70 + ((t * 0.8) % 70)} ${700 + i * 55} q 20 -10 40 0`} fill="none" stroke={CHALK} strokeWidth={4} opacity={0.5 * draw} />)}
              {/* the embankment, its downstream slope hatched */}
              <path d="M 140 1000 L 470 620 L 600 620 L 960 1000 Z" fill={FILL} stroke={CHALK} strokeWidth={6} opacity={draw} />
              <defs><clipPath id="eg-ds"><path d="M 600 620 L 960 1000 L 560 1000 L 540 620 Z" /></clipPath></defs>
              <g clipPath="url(#eg-ds)" opacity={cue(e("downstream"), 12)}>
                {Array.from({ length: 24 }, (_, i) => <line key={i} x1={500 + i * 24} y1={600} x2={380 + i * 24} y2={1020} stroke={SAND} strokeWidth={5} />)}
              </g>
              {/* the magnifier on the slope */}
              {lens > 0 ? (
                <g>
                  <line x1={760} y1={840} x2={700} y2={560} stroke={CHALK} strokeWidth={5} strokeDasharray="12 10" opacity={lens} />
                  <circle cx={700} cy={420} r={150 * lens} fill="#25302a" stroke={CHALK} strokeWidth={7} />
                  <clipPath id="eg-lens"><circle cx={700} cy={420} r={146 * lens} /></clipPath>
                  <g clipPath="url(#eg-lens)" opacity={cue(e("loose"), 10)}><Sand cx={700} cy={420} r={146} apart={0} t={t} /></g>
                </g>
              ) : null}
              <Txt x={330} y={590} t={t} at={e("Inside") - 4} text="LAKE" size={52} color={BLUEC} />
              <Txt x={700} y={640} t={t} at={e("sand")} text="LOOSE SAND" size={50} color={SAND} anchor="middle" />
              <Txt x={540} y={1110} t={t} at={e("placed")} text="BUILT NINETEEN-TWENTIES" size={40} color={CHALK} anchor="middle" />
            </g>
          </svg>
          <Texture t={t} />
          <HonestyTag t={t} tag="as reported" at={0} />
        </AbsoluteFill>
      </DisasterLookProvider>
    );
  }

  // pressure: the magnifier fills the frame
  const water = cue(e("water"), 18);
  const fill = cue(e("soaked"), 16);
  const press = cue(e("pressure"), Math.max(10, e("grains") - e("pressure")));
  const apart = cue(e("grains"), Math.max(10, e("apart") - e("grains") + 10));
  const push = cue(e("pushed"), 10);
  const R = 400, CX = 540, CY = 760;
  const needle = -120 + 220 * press;
  return (
    <DisasterLookProvider value="chalk-site">
      <AbsoluteFill>
        <LookBackground />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${CX} ${CY}) scale(${1 + 0.04 * Math.sin(t / 40) + 0.06 * apart}) translate(${-CX} ${-CY})`}>
            <circle cx={CX} cy={CY} r={R + 12} fill="none" stroke={CHALK} strokeWidth={10} />
            <clipPath id="eg-big"><circle cx={CX} cy={CY} r={R} /></clipPath>
            <g clipPath="url(#eg-big)">
              <rect x={CX - R} y={CY - R} width={2 * R} height={2 * R} fill="#25302a" />
              {/* water rising from the lake side (left) and filling the gaps */}
              <rect x={CX - R} y={CY - R} width={2 * R * k01(water * 1.2)} height={2 * R} fill={BLUEC} opacity={0.25 + 0.45 * fill} />
              <Sand cx={CX} cy={CY} r={R} apart={apart} t={t} />
              {/* push arrows between grains */}
              {push > 0 ? Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2, r0 = 90, r1 = 90 + 120 * push;
                return (
                  <g key={i} opacity={push}>
                    <line x1={CX + Math.cos(a) * r0} y1={CY + Math.sin(a) * r0} x2={CX + Math.cos(a) * r1} y2={CY + Math.sin(a) * r1} stroke={REDC} strokeWidth={9} strokeLinecap="round" />
                    <circle cx={CX + Math.cos(a) * r1} cy={CY + Math.sin(a) * r1} r={12} fill={REDC} />
                  </g>
                );
              }) : null}
            </g>
          </g>
          {/* the pressure dial */}
          <g transform="translate(860 1180)">
            <circle r={110} fill="#1d2420" stroke={CHALK} strokeWidth={7} />
            <path d="M -88 50 A 100 100 0 0 1 20 -98" fill="none" stroke={BLUEC} strokeWidth={14} />
            <path d="M 20 -98 A 100 100 0 0 1 95 30" fill="none" stroke={REDC} strokeWidth={14} />
            <g transform={`rotate(${needle})`}><line x1={0} y1={0} x2={0} y2={-88} stroke={CHALK} strokeWidth={8} strokeLinecap="round" /></g>
            <circle r={12} fill={CHALK} />
          </g>
          <Txt x={860} y={1040} t={t} at={e("pressure")} text="PRESSURE" size={46} color={CHALK} anchor="middle" />
          <Txt x={160} y={300} t={t} at={e("water")} text="LAKE WATER" size={50} color={BLUEC} />
          <Txt x={140} y={1230} t={t} at={e("apart")} text="NOT TOUCHING" size={54} color={REDC} />
        </svg>
        <Texture t={t} />
        <HonestyTag t={t} tag="principle" at={0} />
      </AbsoluteFill>
    </DisasterLookProvider>
  );
};

export default Grains;
