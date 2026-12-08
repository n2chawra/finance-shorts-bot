// Section (the drafting sheet, engineer's cross-sections in black ink, blue water and red for the failure):
//   scour  — water running over a sand bed: grains lift, drift downstream, a dip forms (general principle);
//   nose   — a pier standing in a flood seen from the side: the water heaps at its nose, dives, curls into a whirl, digs;
//   depend — the footing in section with its stones, the safety board's words pinned beside it;
//   depth  — the footing as built: stones on top, stopping short of the slab's base, the bare edge red;
//   redund — the five spans and four piers in elevation, pier three failing and both its spans hinging down.
// Each mode's steps land on the beat's moments in order. No figures here.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Callout, Elevation } from "../../disaster/index";
import { LINE, momentList, MONO, PArrow, PINK, PText, ramp, RED, Screen, sm, Stamp, hrnd } from "./ui";

const WATER = "#bfe1f7", SAND = "#e8d9b5", SOIL = "#cdb48a", CONC = "#d7dade", STONE = "#9aa0a6";

/** A footing in section at (x, y = slab top centre): plinth, slab, stones (`left` 0..1 of the ring), a hole (0..1). */
const FootingSVG: React.FC<{ x: number; y: number; s?: number; stones?: number; hole?: number; low?: boolean; lit?: number; bare?: number }> = ({ x, y, s = 1, stones = 1, hole = 0, low = false, lit = 0, bare = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-260} width={120} height={260} fill={CONC} stroke={PINK} strokeWidth={4} />
    <rect x={-170} y={0} width={340} height={56} fill={CONC} stroke={PINK} strokeWidth={4} />
    {hole > 0 && <path d={`M ${-230} 56 Q ${-150} ${56 + 120 * hole} ${-40 + 60 * hole} 56 Z`} fill="#3a2a18" opacity={0.85} />}
    {Array.from({ length: 16 }, (_, i) => {
      const side = i < 8 ? -1 : 1, j = i % 8;
      if (j / 8 >= stones) return null;
      const bx = side * (190 + (j % 4) * 38), by = (low ? 40 : 0) - 14 - Math.floor(j / 4) * 30;
      return <circle key={i} cx={bx + hrnd("st", i) * 8} cy={by} r={18 + hrnd("sr", i) * 6} fill={STONE} stroke={PINK} strokeWidth={2.5} opacity={0.9} style={lit > 0 ? { filter: `drop-shadow(0 0 ${8 * lit}px #ffb23e)` } : undefined} />;
    })}
    {bare > 0 && [-1, 1].map((sd) => <rect key={sd} x={sd > 0 ? 170 : -186} y={22} width={16} height={34} fill={RED} opacity={0.4 + 0.6 * bare} />)}
  </g>
);

const Section: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as { mode?: string }).mode ?? "scour";
  const ms = momentList(p, m.at, m.end);
  const at = (i: number) => ms[Math.min(i, ms.length - 1)] ?? 24;
  const r = (i: number, len = 14) => ramp(t, at(i), len);
  const flow = (y0: number, k: number, n = 5, x0 = 160, len = 1500) => Array.from({ length: n }, (_, i) => {
    const off = ((t * 4 + i * 300) % len);
    return <PArrow key={i} x={x0 + off} y={y0 + (i % 3) * 60} dx={140 * k} dy={0} color={LINE} w={8} k={k} />;
  });
  const chapter = (p.beat.params as { chapter?: string }).chapter;

  if (mode === "scour") {
    const dip = 80 * r(3, 30) + 80 * r(4, 40);
    return (
      <Screen t={t} zoom={1 + 0.05 * r(3, 40)} cx={960} cy={560} title={chapter ? `${chapter} · SCOUR` : "SCOUR"} tag="principle">
        <rect x={60} y={300} width={1800} height={360} fill={WATER} opacity={0.8} />
        <path d={`M 60 660 L 760 660 Q 960 ${660 + dip} 1160 660 L 1860 660 L 1860 960 L 60 960 Z`} fill={SAND} stroke={PINK} strokeWidth={4} />
        {flow(380, r(0, 10), 6)}
        {flow(380, r(4, 10), 6, 260)}
        {Array.from({ length: 40 }, (_, i) => {
          const lift = sm((t - at(1) - i * 0.6) / 20);
          const drift = Math.max(0, t - at(2) - i * 0.4) * 4;
          const x = 800 + hrnd("g", i) * 320 + drift, y = 655 - lift * (60 + hrnd("h", i) * 180);
          if (x > 1850) return null;
          return <circle key={i} cx={x} cy={y} r={6 + hrnd("r", i) * 4} fill="#b0905a" stroke={PINK} strokeWidth={1.5} />;
        })}
        {t >= at(3) && <Alive x={960} y={760} hit={at(3)}><PText x={960} y={790 + dip} t={t} at={at(3)} text="SCOUR" size={64} color={RED} anchor="middle" glow={false} /></Alive>}
        <PText x={120} y={360} t={t} at={at(0)} text="FLOOD WATER" size={40} color={LINE} glow={false} />
        <PText x={120} y={720} t={t} at={at(1)} text="SAND AND GRAVEL" size={40} color={PINK} glow={false} />
      </Screen>
    );
  }
  if (mode === "nose") {
    const hole = r(4, 40);
    const spin = (t - at(3)) / 6;
    return (
      <Screen t={t} zoom={1 + 0.06 * r(3, 40)} cx={900} cy={600} title="A PIER IN A FLOOD" tag="principle">
        <rect x={60} y={300} width={1800} height={420} fill={WATER} opacity={0.8} />
        <path d={`M 60 300 L ${820 - 80 * r(1)} 300 Q 900 ${300 - 70 * r(1)} 960 ${300 - 70 * r(1)} L 960 300 Z`} fill={WATER} stroke={LINE} strokeWidth={4} />
        <path d={`M 60 720 L ${700 - 60 * hole} 720 Q 860 ${720 + 170 * hole} 960 720 L 1860 720 L 1860 980 L 60 980 Z`} fill={SAND} stroke={PINK} strokeWidth={4} />
        <rect x={960} y={160} width={260} height={620} fill={CONC} stroke={PINK} strokeWidth={5} />
        {flow(400, r(0, 10), 4, 120, 640)}
        <PArrow x={920} y={330} dx={0} dy={300} color={RED} w={12} k={r(2, 14)} />
        {t >= at(3) && Array.from({ length: 3 }, (_, i) => (
          <ellipse key={i} cx={860} cy={700} rx={60 + i * 30} ry={30 + i * 14} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="40 30" strokeDashoffset={-spin * 40 * (i + 1)} opacity={r(3) * (0.9 - i * 0.2)} />
        ))}
        <Callout t={t} at={at(1)} point={[900, 250]} label={[520, 160]} text="WATER HEAPS UP" tone="accent" size={34} />
        <Callout t={t} at={at(3)} point={[860, 700]} label={[300, 860]} text="THE WHIRL" sub="it digs at the base" tone="fail" size={36} />
      </Screen>
    );
  }
  if (mode === "depend") {
    const q = "“Without piles, the Schoharie Creek Bridge was completely dependent on the maintenance of riprap to protect its foundation against scour.”";
    return (
      <Screen t={t} zoom={1 + 0.04 * r(3, 40)} cx={960} cy={540} title="ITS ONLY ARMOUR" tag="reported">
        <rect x={100} y={260} width={900} height={330} fill={WATER} opacity={0.7} />
        <rect x={100} y={590} width={900} height={330} fill={SOIL} stroke={PINK} strokeWidth={3} />
        <FootingSVG x={550} y={560} s={1.1} stones={1} lit={r(0) * (1 - r(4)) + r(4)} />
        {r(2) > 0 && [0, 1, 2].map((i) => <g key={i} opacity={1 - 0.6 * r(2, 30)}><rect x={430 + i * 110} y={624} width={22} height={260 * r(2)} fill={LINE} opacity={0.35} /></g>)}
        {r(2) > 0 && <Stamp x={550} y={760} t={t} at={at(2) + 8} text="NO PILES" size={56} />}
        {t >= at(1) && (
          <foreignObject x={1060} y={300} width={760} height={420}>
            <div style={{ background: "#ffffff", borderLeft: `14px solid ${RED}`, boxShadow: "0 12px 30px rgba(0,0,0,0.25)", padding: "18px 24px", opacity: r(1, 8) }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: LINE, letterSpacing: 2 }}>NTSB · FINDING SEVEN</div>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, lineHeight: 1.3, color: PINK, marginTop: 8 }}>{q.slice(0, Math.max(0, Math.floor((t - at(1)) * 2.4)))}</div>
              {t >= at(3) && <div style={{ height: 8, background: RED, width: `${100 * r(3, 14)}%`, marginTop: 8 }} />}
            </div>
          </foreignObject>
        )}
      </Screen>
    );
  }
  if (mode === "depth") {
    const dimK = r(2, 16);
    return (
      <Screen t={t} zoom={1 + 0.06 * r(3, 30)} cx={960} cy={560} title="AS BUILT · IN SECTION" tag="reported">
        <rect x={260} y={200} width={1400} height={360} fill={WATER} opacity={0.7} />
        <rect x={260} y={560} width={1400} height={380} fill={SOIL} stroke={PINK} strokeWidth={3} />
        <g><FootingSVG x={960} y={540} s={1.4} stones={0.25 + 0.75 * r(1, 20)} bare={r(4, 8)} /></g>
        {dimK > 0 && <g>
          <line x1={1300} y1={490} x2={1300} y2={490 + 130 * dimK} stroke={LINE} strokeWidth={5} />
          <line x1={1270} y1={490} x2={1330} y2={490} stroke={LINE} strokeWidth={5} />
          <line x1={1270} y1={490 + 130 * dimK} x2={1330} y2={490 + 130 * dimK} stroke={LINE} strokeWidth={5} />
          <PText x={1350} y={570} t={t} at={at(2) + 6} text="NO ARMOUR HERE" size={40} color={RED} glow={false} />
        </g>}
        <Callout t={t} at={at(1)} point={[1250, 520]} label={[1380, 300]} text="RIPRAP" sub="stops short" tone="accent" size={36} />
        <Callout t={t} at={at(3)} point={[960 - 240, 610]} label={[380, 820]} text="SLAB BASE" tone="fail" size={36} />
      </Screen>
    );
  }
  // redund
  const failK = sm((t - at(3)) / 20);
  const hingeK = sm((t - at(4)) / 24);
  return (
    <Screen t={t} zoom={1 + 0.05 * r(3, 40)} cx={960} cy={560} title="NO REDUNDANCY" tag="reported">
      <Elevation t={t} x={160} y={260} w={1600} h={560} kind="bridge" stress={0.3 + 0.7 * failK} fail={hingeK} failPart={2} drawAt={-24} />
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={170 + i * 318} y={300} width={300} height={24} fill="none" stroke={LINE} strokeWidth={5} opacity={r(1) * (1 - 0.6 * failK)} />
      ))}
      <Callout t={t} at={at(2)} point={[960, 420]} label={[1300, 170]} text="NO BACKUP" tone="accent" size={38} />
      {failK > 0 && <Stamp x={1350} y={720} t={t} at={at(3)} text="ONE PIER · TWO SPANS" size={52} />}
    </Screen>
  );
};

export default Section;
