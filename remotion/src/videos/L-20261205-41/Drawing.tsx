// Drawing (flat, the designer's blue drawing sheet on the case board): how the Carmont drain was meant to work and
// what was built. Modes: section (the French drain in cross-section), plan (the field, the drain and the rain reaching
// it all along), model (the design under a flow model), built (the bank funnelling the water to one point), wash (the
// steep trench and the flood), physics (why steepness matters: drag against grip on one stone), changes (the unchecked
// changes), database (the maintenance list missing the upper drain), bogie / modern (a coach losing its bogies, and a
// modern coach keeping them), fixed (the drain redrawn true, changes sent back, the row added).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, ANTON, ChapterCard, clamp, DIM, INK, momentList, MONO, PArrow, PLine, PText, ramp, RED, Screen, sm, Stamp } from "./ui";

const LINE = "#e6f0fa", CY = "#9fd3ff", GOOD = "#7fe0a0";
type At = (i: number) => number;

const Drawing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as { mode?: string; chapter?: string };
  const mode = P.mode ?? "plan";
  const ms = momentList(p, m.at, m.end);
  const at: At = (i) => ms[i] ?? 1e9;
  const zoom = 1 + 0.06 * sm(t / Math.max(1, m.end)) + (mode === "built" ? 0.1 * ramp(t, at(3), 30) : 0) + (mode === "physics" ? 0.05 : 0);
  const cx = mode === "built" ? 1000 : 960, cy = mode === "built" ? 560 : 540;
  return (
    <Screen t={t} zoom={zoom} cx={cx} cy={cy} paper title={TITLE[mode] ?? "DRAWING"} tag={mode === "physics" || mode === "modern" ? "general principle" : mode === "model" ? "as reported" : undefined}
      html={<>{P.chapter && <ChapterCard t={t} text={P.chapter} top={110} />}<SourceLine p={p} y={980} /></>}>
      {mode === "section" && <Section t={t} at={at} />}
      {(mode === "plan" || mode === "model" || mode === "built" || mode === "changes" || mode === "fixed") && <Plan t={t} at={at} mode={mode} />}
      {mode === "wash" && <Wash t={t} at={at} />}
      {mode === "soak" && <Soak t={t} at={at} />}
      {mode === "physics" && <Physics t={t} at={at} />}
      {mode === "database" && <><Plan t={t} at={() => -100} mode="dim" /><Database t={t} at={at} fixed={false} /></>}
      {(mode === "bogie" || mode === "modern") && <Coach t={t} at={at} modern={mode === "modern"} />}
      {void clamp}{void DIM}
    </Screen>
  );
};

const TITLE: Record<string, string> = {
  section: "FRENCH DRAIN · CROSS-SECTION", plan: "DESIGN DRAWING · PLAN", model: "DESIGN · FLOW MODEL", built: "AS BUILT · PLAN", wash: "STEEP TRENCH · SECTION", physics: "WHY STEEPNESS MATTERS",
  changes: "AS BUILT · CHANGES", soak: "WHY CUTTINGS NEED DRAINS", database: "MAINTENANCE DATABASE", bogie: "THE COACHES · SIDE VIEW", modern: "MODERN COACH · SIDE VIEW", fixed: "AFTER CARMONT · DRAINS",
};

/** the trench in cross-section: ground, trench, gravel, perforated pipe, lining */
const Section: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = (i: number, l = 14) => ramp(t, at(i), l);
  const stones = Array.from({ length: 120 }, (_, i) => ({ x: 790 + ((i * 53) % 340), y: 470 + ((i * 97) % 380), r: 10 + (i % 4) * 3 }));
  return (
    <g>
      <PLine x1={160} y1={440} x2={790} y2={440} k={k(0, 20)} color={LINE} w={6} />
      <PLine x1={1130} y1={440} x2={1760} y2={440} k={k(0, 20)} color={LINE} w={6} />
      {k(0) > 0 && Array.from({ length: 14 }, (_, i) => <line key={i} x1={180 + i * 44} y1={440} x2={160 + i * 44} y2={470} stroke={LINE} strokeOpacity={0.5 * k(0)} strokeWidth={3} />)}
      {/* trench walls */}
      <path d={`M 790 440 L 790 870 L 1130 870 L 1130 440`} fill="none" stroke={LINE} strokeWidth={6} strokeDasharray={`${1200 * k(2, 20)} 2000`} />
      {/* gravel */}
      {stones.map((s, i) => ramp(t, at(3) + (i % 20), 8) > 0 ? <circle key={i} cx={s.x} cy={s.y} r={s.r * ramp(t, at(3) + (i % 20), 8)} fill="none" stroke={CY} strokeWidth={3} opacity={0.8} /> : null)}
      {/* the pipe and its holes */}
      <Alive x={960} y={780} hit={at(1)} ring={AMBER} ringR={80}><g opacity={k(1)}>
        <circle cx={960} cy={780} r={70} fill="#173a66" stroke={AMBER} strokeWidth={8} />
        {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={960 + Math.cos(i / 8 * Math.PI * 2) * 52} cy={780 + Math.sin(i / 8 * Math.PI * 2) * 52} r={7} fill={AMBER} />)}
      </g></Alive>
      <PText x={1200} y={760} t={t} at={at(1)} text="PERFORATED PIPE" size={46} color={AMBER} glow={false} />
      <PArrow x={1190} y={770} dx={-140} dy={0} color={AMBER} w={8} k={k(1)} />
      <PText x={1200} y={560} t={t} at={at(3)} text="GRAVEL FILL" size={46} color={CY} glow={false} />
      <PText x={200} y={400} t={t} at={at(0)} text="FIELD SURFACE" size={44} color={LINE} glow={false} />
      <PText x={200} y={660} t={t} at={at(2)} text="TRENCH" size={46} color={LINE} glow={false} />
      <PArrow x={420} y={645} dx={340} dy={0} color={LINE} w={8} k={k(2)} />
      {/* rain soaking down through the gravel into the pipe */}
      {k(3) > 0.5 && Array.from({ length: 10 }, (_, i) => { const y = 300 + ((t * 4 + i * 47) % 460); return <line key={i} x1={820 + i * 32} y1={y} x2={820 + i * 32} y2={y + 26} stroke={CY} strokeWidth={5} strokeLinecap="round" opacity={0.8} />; })}
    </g>
  );
};

// plan coordinates: the field at the top, the drain along its edge (y = 520), the steep run down to the track (y = 900)
const EDGE_Y = 520, BEND_X = 1240, TRACK_Y = 900;
const Plan: React.FC<{ t: number; at: At; mode: string }> = ({ t, at, mode }) => {
  const k = (i: number, l = 14) => ramp(t, at(i), l);
  const dim = mode === "dim" ? 0.25 : 1;
  const built = mode === "built" || mode === "changes";
  const fixed = mode === "fixed";
  const bundK = built ? (mode === "built" ? k(0, 16) : 1) : 0;
  const spread = mode === "plan" || mode === "model" || mode === "fixed";
  return (
    <g opacity={dim}>
      {/* the field */}
      <rect x={160} y={160} width={1600} height={EDGE_Y - 160} fill={CY} opacity={0.06} />
      <text x={190} y={220} fontFamily={MONO} fontWeight={700} fontSize={44} fill={LINE} opacity={0.8}>FIELD</text>
      {/* the railway */}
      {[TRACK_Y, TRACK_Y + 40].map((y) => <line key={y} x1={160} y1={y} x2={1760} y2={y} stroke={LINE} strokeWidth={5} />)}
      {Array.from({ length: 40 }, (_, i) => <line key={i} x1={170 + i * 40} y1={TRACK_Y - 8} x2={170 + i * 40} y2={TRACK_Y + 48} stroke={LINE} strokeOpacity={0.35} strokeWidth={3} />)}
      <text x={190} y={TRACK_Y + 110} fontFamily={MONO} fontWeight={700} fontSize={40} fill={LINE} opacity={0.8}>RAILWAY</text>
      <text x={600} y={(EDGE_Y + TRACK_Y) / 2 + 20} fontFamily={MONO} fontWeight={700} fontSize={40} fill={LINE} opacity={0.6}>CUTTING SLOPE</text>
      {/* the drain */}
      <path d={`M 200 ${EDGE_Y} L ${BEND_X} ${EDGE_Y} L ${BEND_X + 120} ${TRACK_Y - 10}`} fill="none" stroke={AMBER} strokeWidth={14} strokeLinejoin="round" />
      <Alive x={BEND_X + 60} y={(EDGE_Y + TRACK_Y) / 2} hit={mode === "dim" ? undefined : at(mode === "built" ? 3 : 2)} idle={0.3}><path d={`M ${BEND_X} ${EDGE_Y} L ${BEND_X + 120} ${TRACK_Y - 10}`} stroke={AMBER} strokeWidth={14} fill="none" /></Alive>
      {[400, 700, 1000, BEND_X].map((x, i) => <rect key={i} x={x - 16} y={EDGE_Y - 16} width={32} height={32} fill="#173a66" stroke={LINE} strokeWidth={4}
        transform={mode === "changes" && i === 3 ? `translate(${-70 * ramp(t, at(1), 14)} ${-50 * ramp(t, at(1), 14)})` : undefined} />)}
      <rect x={BEND_X + 54} y={(EDGE_Y + TRACK_Y) / 2 - 16} width={32} height={32} fill="#173a66" stroke={LINE} strokeWidth={4} />
      <text x={BEND_X + 140} y={(EDGE_Y + TRACK_Y) / 2 + 10} fontFamily={MONO} fontWeight={700} fontSize={38} fill={AMBER}>STEEP RUN</text>
      {/* rain on the field: spread to the whole drain (the design) */}
      {spread && Array.from({ length: 12 }, (_, i) => {
        const x = 260 + i * 85, kk = mode === "plan" ? ramp(t, at(1) + i * 2, 12) : 1;
        const y0 = 260 + ((t * 3 + i * 31) % 160);
        return kk <= 0 ? null : <PArrow key={i} x={x} y={y0} dx={0} dy={Math.max(10, EDGE_Y - 30 - y0)} color={CY} w={6} k={kk} />;
      })}
      {spread && mode !== "fixed" && Array.from({ length: 12 }, (_, i) => <line key={`tk${i}`} x1={260 + i * 85} y1={EDGE_Y - 26} x2={260 + i * 85} y2={EDGE_Y + 26} stroke={GOOD} strokeWidth={6} opacity={mode === "plan" ? ramp(t, at(3) + i * 2, 8) : 1} />)}
      {mode === "model" && (
        <g>
          {Array.from({ length: 16 }, (_, i) => <line key={`g${i}`} x1={160 + i * 100} y1={160} x2={160 + i * 100} y2={EDGE_Y} stroke={CY} strokeOpacity={0.25 * ramp(t, at(0), 14)} strokeWidth={2} />)}
          {Array.from({ length: 18 }, (_, i) => {
            const u = ((t * 0.006 + i / 18) % 1);
            const x = u < 0.8 ? 200 + (BEND_X - 200) * (u / 0.8) : BEND_X + 120 * ((u - 0.8) / 0.2);
            const y = u < 0.8 ? EDGE_Y : EDGE_Y + (TRACK_Y - 10 - EDGE_Y) * ((u - 0.8) / 0.2);
            return <circle key={i} cx={x} cy={y} r={9} fill={CY} opacity={ramp(t, at(1), 12)} />;
          })}
          <Stamp x={1460} y={330} t={t} at={at(3)} text="AS DESIGNED ✓" color={GOOD} size={60} />
        </g>
      )}
      {built && (
        <g opacity={bundK}>
          {/* the bank: from the bend up into the field, in red */}
          <path d={`M ${BEND_X - 30} ${EDGE_Y - 20} L ${BEND_X - 260} 190`} stroke={RED} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${420 * bundK} 600`} />
          <rect x={BEND_X + 40} y={250} width={500} height={64} rx={8} fill="rgba(20,26,32,0.92)" stroke={RED} strokeWidth={3} />
          <text x={BEND_X + 60} y={295} fontFamily={MONO} fontWeight={700} fontSize={38} fill="#ffd6d2">BANK · NOT ON DRAWING</text>
          {mode === "built" && Array.from({ length: 8 }, (_, i) => {
            const kk = 1 - ramp(t, at(1), 14);
            return <line key={`f${i}`} x1={260 + i * 110} y1={EDGE_Y - 26} x2={260 + i * 110} y2={EDGE_Y + 26} stroke={GOOD} strokeWidth={6} opacity={kk} />;
          })}
          {mode === "built" && Array.from({ length: 7 }, (_, i) => <PArrow key={`a${i}`} x={300 + i * 110} y={230 + (i % 3) * 40} dx={BEND_X - 300 - 300 - i * 70} dy={0} color={CY} w={7} k={ramp(t, at(2) - 10 + i * 2, 14)} />)}
          {mode === "built" && <PArrow x={BEND_X - 120} y={260} dx={60} dy={EDGE_Y - 300} color={CY} w={22} k={ramp(t, at(2), 16)} />}
          {mode === "built" && ramp(t, at(3), 10) > 0 && <circle cx={BEND_X + 10} cy={EDGE_Y + 20} r={40 + 10 * Math.sin(t * 0.3)} fill="none" stroke={RED} strokeWidth={10} opacity={ramp(t, at(3), 10)} />}
        </g>
      )}
      {mode === "changes" && (
        <g>
          {[["A CATCHPIT · MOVED", 1], ["PIPE CONNECTION · LEFT OUT", 2], ["TRENCH LINING · MISSING", 3]].map(([s, i]) => {
            const kk = ramp(t, at(i as number), 10);
            return (
              <Alive key={s as string} x={1350} y={363 + (i as number) * 80} hit={at(i as number)} idle={0.2}><g opacity={kk} transform={`translate(${1000 + (1 - kk) * 40} ${330 + (i as number) * 80})`}>
                <rect x={0} y={0} width={700} height={66} rx={8} fill="rgba(20,26,32,0.9)" stroke={RED} strokeWidth={3} />
                <text x={22} y={46} fontFamily={MONO} fontWeight={700} fontSize={34} fill="#ffd6d2">{s as string}</text>
              </g></Alive>
            );
          })}
          <line x1={700} y1={EDGE_Y - 50} x2={760} y2={EDGE_Y - 120} stroke={LINE} strokeWidth={8} strokeDasharray="10 10" opacity={1 - ramp(t, at(2), 12) * 0.85} />
          <PText x={1000} y={170} t={t} at={at(0)} text="NOT REFERRED TO THE DESIGNER" size={40} color={AMBER} glow={false} />
        </g>
      )}
      {fixed && (
        <g>
          <Stamp x={700} y={360} t={t} at={at(0)} text="BUILT TO DESIGN" color={GOOD} size={56} />
          <g opacity={ramp(t, at(1), 12)} transform={`translate(${1150 + 200 * ramp(t, at(1) + 10, 30)} ${230 - 40 * ramp(t, at(1) + 10, 30)})`}>
            <rect x={0} y={0} width={360} height={110} rx={8} fill="#f4f1ea" stroke="#1c232a" strokeWidth={3} />
            <text x={20} y={46} fontFamily={MONO} fontWeight={700} fontSize={30} fill="#1c232a">CHANGE SLIP</text>
            <text x={20} y={90} fontFamily={MONO} fontWeight={700} fontSize={30} fill="#1d3f78">→ THE DESIGNER</text>
          </g>
          <Database t={t} at={(i) => at(i + 2)} fixed />
        </g>
      )}
    </g>
  );
};

/** the maintenance list: the lower drain listed and inspected, the upper drain missing (or, fixed, added) */
const Database: React.FC<{ t: number; at: At; fixed: boolean }> = ({ t, at, fixed }) => {
  const k = (i: number, l = 12) => ramp(t, at(i), l);
  const x = fixed ? 980 : 520, y = fixed ? 560 : 220;
  return (
    <g opacity={fixed ? k(0) : k(0)} transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={fixed ? 780 : 900} height={fixed ? 330 : 520} rx={12} fill="rgba(20,26,32,0.95)" stroke={CY} strokeWidth={4} />
      <text x={30} y={60} fontFamily={MONO} fontWeight={700} fontSize={38} fill={CY}>ASSETS · CARMONT</text>
      {[["CUTTING · INSPECTED", true], ["LOWER DRAIN · INSPECTED", true]].map(([s], i) => (
        <g key={i} opacity={fixed ? 1 : k(1)}><rect x={30} y={90 + i * 76} width={fixed ? 720 : 840} height={60} rx={6} fill="rgba(159,211,255,0.1)" /><text x={50} y={132 + i * 76} fontFamily={MONO} fontWeight={700} fontSize={34} fill={INK}>{s as string}</text><text x={fixed ? 700 : 820} y={132 + i * 76} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={36} fill={GOOD}>✓</text></g>
      ))}
      {fixed ? (
        <g opacity={k(1)}><rect x={30} y={242} width={720} height={60} rx={6} fill="rgba(127,224,160,0.18)" stroke={GOOD} strokeWidth={3} /><text x={50} y={284} fontFamily={MONO} fontWeight={700} fontSize={34} fill={INK}>UPPER DRAIN · ADDED</text><text x={700} y={284} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={36} fill={GOOD}>✓</text></g>
      ) : (
        <Alive x={450} y={272} hit={at(2)} ring={RED} ringR={60}><g>
          <rect x={30} y={242} width={840} height={60} rx={6} fill="none" stroke={RED} strokeWidth={4} strokeDasharray="14 10" opacity={k(2) * (0.5 + 0.5 * Math.abs(Math.sin(t * 0.25)))} />
          <PText x={50} y={284} t={t} at={at(2)} text="UPPER DRAIN · NOT LISTED" size={34} color={RED} glow={false} />
          <PText x={30} y={400} t={t} at={at(3)} text="INSPECTIONS · NONE" size={46} color={RED} glow={false} />
          <PText x={30} y={470} t={t} at={at(3) + 10} text="NO INSPECTION REGIME" size={34} color={AMBER} glow={false} />
        </g></Alive>
      )}
    </g>
  );
};

/** the steep trench in section along the slope, the flood arriving, stones rolling out */
const Wash: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = (i: number, l = 14) => ramp(t, at(i), l);
  const ang = -26 * k(1, 20);
  const go = k(3, 30);
  return (
    <g>
      <g transform={`translate(960 560) rotate(${ang})`}>
        <rect x={-700} y={-40} width={1400} height={180} fill="#173a66" stroke={LINE} strokeWidth={6} />
        {Array.from({ length: 70 }, (_, i) => {
          const x0 = -680 + (i % 35) * 39, y0 = -20 + Math.floor(i / 35) * 70 + (i % 3) * 14;
          const rolls = i % 2 === 0 && x0 > -200 && x0 < 300;
          const dx = rolls ? go * (600 + (i % 5) * 80) : 0;
          return <circle key={i} cx={x0 + dx} cy={y0 + (rolls ? go * 30 : 0)} r={14} fill="none" stroke={CY} strokeWidth={4} opacity={0.9} transform={rolls ? `rotate(${dx * 0.8} ${x0 + dx} ${y0})` : undefined} />;
        })}
        <Alive x={-500} y={-80} hit={at(2)}><PArrow x={-700} y={-110} dx={420 * k(2, 16)} dy={60 * k(2, 16)} color={CY} w={26} k={k(2)} /></Alive>
      </g>
      <PText x={200} y={240} t={t} at={at(1)} text="A STEEP RUN" size={50} color={AMBER} glow={false} />
      <PText x={200} y={300} t={t} at={at(2)} text="ALL THE WATER AT ONCE" size={46} color={CY} glow={false} />
      <PText x={1200} y={900} t={t} at={at(3)} text="GRAVEL WASHED OUT" size={50} color={RED} glow={false} />
    </g>
  );
};

/** a cutting slope in section: rain soaks in, the soil darkens and thickens, a slip line cracks, the block slides */
const Soak: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = (i: number, l = 14) => ramp(t, at(i), l);
  const wet = k(1, 30) * 0.6 + k(2, 30) * 0.4;
  const slide = k(3, 34);
  return (
    <g>
      <path d="M 160 300 L 900 300 L 1500 820 L 1760 820 L 1760 980 L 160 980 Z" fill="#173a66" stroke={LINE} strokeWidth={6} />
      <path d={`M 900 300 L 1500 820 L ${1500 - 160 * wet} 820 L ${900 - 140 * wet} ${300 + 120 * wet} Z`} fill={CY} opacity={0.25 + 0.35 * wet} />
      {Array.from({ length: 12 }, (_, i) => { const y = 120 + ((t * 5 + i * 40) % 200); return <line key={i} x1={300 + i * 110} y1={y} x2={290 + i * 110} y2={y + 40} stroke={CY} strokeWidth={5} strokeLinecap="round" opacity={k(1)} />; })}
      {[1550, 1640].map((x) => <rect key={x} x={x} y={800} width={60} height={14} fill={LINE} />)}
      <path d="M 880 300 Q 1000 620 1460 830" fill="none" stroke={RED} strokeWidth={8} strokeDasharray={`${900 * k(3, 10)} 2000`} />
      <Alive x={1150} y={560} hit={at(3)} idle={0.2}>
        <path d="M 900 300 L 1460 820 L 1500 820 Q 1000 620 900 300 Z" fill="#3b5f86" stroke={LINE} strokeWidth={4} transform={`translate(${150 * slide} ${110 * slide})`} opacity={k(3)} />
      </Alive>
      <PText x={200} y={240} t={t} at={at(1)} text="RAIN SOAKS IN" size={46} color={CY} glow={false} />
      <PText x={200} y={420} t={t} at={at(2)} text="HEAVIER · WEAKER" size={46} color={AMBER} glow={false} />
      <PText x={1180} y={940} t={t} at={at(3)} text="SLIP ONTO THE TRACK" size={46} color={RED} glow={false} />
      <PText x={1560} y={780} t={t} at={at(0)} text="TRACK" size={36} color={LINE} glow={false} />
    </g>
  );
};

/** one stone in the trench: weight and grip hold it; the water's drag grows with speed; on the steep slope it rolls */
const Physics: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = (i: number, l = 14) => ramp(t, at(i), l);
  const drag = 0.3 + 0.9 * k(1, 30);
  const roll = k(3, 40);
  const panel = (x: number, y: number, steep: boolean, dragK: number, move: number, label: string) => (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`rotate(${steep ? -24 : -6})`}>
        <line x1={-360} y1={60} x2={360} y2={60} stroke={LINE} strokeWidth={6} />
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${-320 + i * 90 + ((t * (steep ? 6 : 1.5)) % 90)} 20 l 50 0`} stroke={CY} strokeWidth={6} strokeLinecap="round" opacity={0.7} />)}
        <Alive x={move * 300} y={22} hit={steep ? at(3) : undefined} idle={0.2}><g transform={`translate(${move * 300} 0) rotate(${move * 300} 0 22)`}>
          <circle cx={0} cy={22} r={38} fill="#173a66" stroke={AMBER} strokeWidth={6} />
          <line x1={-20} y1={10} x2={18} y2={34} stroke={AMBER} strokeWidth={4} />
        </g></Alive>
        <g transform={`translate(${move * 300} 0)`}>
          <PArrow x={0} y={22} dx={180 * dragK} dy={0} color={CY} w={12} k={1} />
          <PArrow x={0} y={22} dx={-130} dy={0} color={GOOD} w={12} k={k(2) * (1 - move)} />
        </g>
      </g>
      <text x={-330} y={-90} fontFamily={MONO} fontWeight={700} fontSize={40} fill={steep ? AMBER : LINE}>{label}</text>
    </g>
  );
  return (
    <g>
      {panel(560, 560, true, drag, roll, "STEEP · FAST WATER")}
      {k(4) > 0 && <g opacity={k(4)}>{panel(1420, 560, false, 0.35, 0, "GENTLE · SLOW WATER")}</g>}
      <g transform="translate(220 860)" opacity={k(2)}>
        <rect x={0} y={0} width={34} height={14} fill={CY} /><text x={50} y={16} fontFamily={MONO} fontWeight={700} fontSize={32} fill={INK}>WATER'S PUSH</text>
        <rect x={380} y={0} width={34} height={14} fill={GOOD} /><text x={430} y={16} fontFamily={MONO} fontWeight={700} fontSize={32} fill={INK}>STONE'S GRIP</text>
      </g>
      {void ANTON}
    </g>
  );
};

/** a Mk3 coach in side view on its two bogies; old: the body lifts off; modern: clamped, anti-climb ends */
const Coach: React.FC<{ t: number; at: At; modern: boolean }> = ({ t, at, modern }) => {
  const k = (i: number, l = 14) => ramp(t, at(i), l);
  const lift = modern ? 0 : k(2, 20);
  const slide = modern ? 0 : k(3, 30);
  const rot = modern ? 0 : -8 * lift + 18 * slide;
  return (
    <g>
      <line x1={120} y1={800} x2={1800} y2={800} stroke={LINE} strokeWidth={8} />
      <Alive x={960} y={560} hit={at(modern ? 3 : 2)} idle={0.2}><g transform={`translate(${slide * 420} ${-150 * lift + 80 * slide}) rotate(${rot} 960 560)`}>
        <rect x={420} y={420} width={1080} height={260} rx={30} fill="#24375e" stroke={LINE} strokeWidth={6} />
        <rect x={470} y={470} width={980} height={70} rx={10} fill="#141c26" />
        <rect x={420} y={590} width={1080} height={22} fill="#e9eef4" />
        {modern && k(2) > 0 && [420, 1500].map((x) => <rect key={x} x={x - 30} y={500} width={30} height={140} fill={AMBER} opacity={k(2)} />)}
      </g></Alive>
      {[620, 1300].map((x, i) => (
        <g key={x}>
          <rect x={x - 130} y={700} width={260} height={50} rx={8} fill="#2a3138" stroke={LINE} strokeWidth={4} />
          {[-80, 80].map((dx) => <circle key={dx} cx={x + dx} cy={770} r={30} fill="#173a66" stroke={LINE} strokeWidth={5} />)}
          {modern && <rect x={x - 26} y={670} width={52} height={40} fill={GOOD} opacity={k(1)} />}
          {!modern && i === 0 && k(1) > 0 && <circle cx={x} cy={690} r={60} fill="none" stroke={RED} strokeWidth={8} opacity={k(1)} />}
        </g>
      ))}
      {!modern && <PText x={160} y={240} t={t} at={at(1)} text="NO BOGIE RETENTION" size={52} color={RED} glow={false} />}
      {modern && <PText x={160} y={240} t={t} at={at(1)} text="BOGIES CLAMPED" size={52} color={GOOD} glow={false} />}
      {modern && <PText x={160} y={310} t={t} at={at(2)} text="ANTI-CLIMB ENDS" size={46} color={AMBER} glow={false} />}
      {modern && <Stamp x={1500} y={300} t={t} at={at(3)} text="STAYS IN LINE" color={GOOD} size={54} />}
    </g>
  );
};

export default Drawing;
