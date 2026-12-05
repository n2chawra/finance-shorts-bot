// Hatch (flat, the clay-studio recipe: dark studio, warm clay lines, blue accent, red only for the failure).
//   covers  one hatch drawn in cutaway: the opening in the deck draws on, the steel cover lowers onto its rim, the
//           gasket lights, the hold below fills with iron ore pellets, then a row of clamps swings up and bites
//           down along the cover's edge (ringed on "edges");
//   seep    the NTSB report page slides in and its finding lights; close on the cover's edge, the thin gaps between
//           the clamps, NOT WATERTIGHT; a wave washes over, water trickles through the gaps into the hold and its
//           level steps up with each wave;
//   ride    the ship's side as an elevation: the load line mark slides up the hull, the hull settles deeper, the
//           freeboard bracket shrinks and turns red, waves lap over the deck edge.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { DisasterLookProvider, HonestyTag, LookBackground, Texture } from "../../disaster/index";
import { ANTON, BLUE, H, INK, k01, moments, MONO, RECIPE, RED, sm, typed, W } from "./world";

type Params = { mode?: string };
const CLAY = "#e9e2d6", SHADE = "#bdb4a6", LINE = "#f4efe7", STEEL = "#7d8790", WATER = "#3f86c8", ORE = "#7a4a36";

const Txt: React.FC<{ x: number; y: number; t: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end" }> = ({ x, y, t, at, text, size = 48, color = INK, anchor = "start" }) => {
  const s = typed(text, t, at, 1.9);
  if (!s) return null;
  return <text x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={size * 0.05} stroke="rgba(14,14,16,0.95)" strokeWidth={8} paintOrder="stroke">{s}</text>;
};

/** Iron ore pellets heaped in the hold up to `k`. */
const Pellets: React.FC<{ k: number; x0: number; x1: number; floor: number; top: number }> = ({ k, x0, x1, floor, top }) => {
  if (k <= 0) return null;
  const out: React.ReactNode[] = [];
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    if (r / rows > k) break;
    const y = floor - 18 - r * ((floor - top) / rows);
    const n = Math.floor((x1 - x0) / 34);
    for (let i = 0; i < n; i++) out.push(<circle key={`${r}-${i}`} cx={x0 + 20 + i * 34 + (r % 2) * 17} cy={y} r={15} fill={ORE} stroke="#3a2418" strokeWidth={3} />);
  }
  return <g>{out}</g>;
};

const Hatch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "covers";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const cue = (a: number, len = 14) => sm((t - a) / len);

  // the camera: zoom ≤ 1.3 about (cx, cy)
  let zoom = 1, cx = W / 2, cy = 820;
  if (mode === "covers") {
    const wideK = cue(e("hatches") - 4, 16), close = cue(e("clamps") - 2, 14), back = cue(e("clamps") + 20, 18);
    zoom = 1.08 - 0.1 * wideK + 0.28 * close - 0.12 * back + 0.015 * Math.sin(t / 30);
    cx = W / 2 + 0 * close; cy = 760 + 120 * wideK - 180 * close + 90 * back;
  } else if (mode === "seep") {
    const close = cue(e("loose") - 2, 14), mid = cue(e("seeped") - 2, 16), wide = cue(e("wave") - 2, 16);
    zoom = 1.02 + 0.26 * close - 0.12 * mid - 0.12 * wide + 0.015 * Math.sin(t / 30);
    cy = 800 - 160 * close + 120 * mid + 80 * wide;
  } else {
    const close = cue(e("deeper") - 2, 14), wide = cue(e("waves") - 2, 18);
    zoom = 1.04 + 0.24 * close - 0.24 * wide + 0.012 * Math.sin(t / 30);
    cx = W / 2 + 140 * close - 140 * wide; cy = 860 - 40 * close + 40 * wide;
  }

  // ------------------------------------------------ the hatch section (covers, seep)
  const deckY = 640, hx0 = 250, hx1 = 830; // the opening
  const draw = 1;
  const lower = mode === "covers" ? cue(e("covers") - 2, 18) : 1;
  const gasket = mode === "covers" ? cue(e("held"), 10) : 1;
  const holdK = 1;
  const ore = mode === "covers" ? 0.35 + 0.65 * cue(e("cargo") - 2, 22) : 1;
  const clampN = 6;
  const coverY = deckY - 40 - 260 * (1 - lower);
  const waveK = mode === "seep" ? k01((t - e("Water") + 4) / 36) : 0;
  const steps = mode === "seep" ? Math.min(3, Math.max(0, Math.floor((t - e("seeped")) / 18) + 1)) * cue(e("seeped") - 4, 6) : 0;
  const level = mode === "seep" ? 26 * steps + 8 * Math.sin(t / 9) * cue(e("seeped"), 10) : 0;
  const drip = mode === "seep" && t >= e("seeped") - 4;
  const holdFloor = 1240;
  const section = (
    <g>
      {/* the storm above the deck: low cloud and rain */}
      <rect x={-300} y={-400} width={1700} height={deckY + 400} fill="#161b22" />
      {Array.from({ length: 7 }, (_, i) => <ellipse key={`c${i}`} cx={-100 + i * 200 + 10 * Math.sin(t / 40 + i)} cy={150 + 30 * (i % 2)} rx={170} ry={60} fill="#262d36" />)}
      {Array.from({ length: 40 }, (_, i) => { const y = ((t * 22 + i * 97) % (deckY + 300)) - 300; return <line key={`r${i}`} x1={(i * 61) % 1200 - 60} y1={y} x2={(i * 61) % 1200 - 80} y2={y + 40} stroke="rgba(220,232,242,0.25)" strokeWidth={3} />; })}
      {/* the lake outside the hull, its surface heaving */}
      <path d={`M -300 ${deckY + 170} ${Array.from({ length: 18 }, (_, i) => `Q ${-250 + i * 100} ${deckY + 150 + 10 * Math.sin(t / 8 + i)} ${-200 + i * 100} ${deckY + 170}`).join(" ")} L 1500 2300 L -300 2300 Z`} fill="#1d4f78" />
      {/* the hull in section: plating round the hold, the double bottom */}
      <path d={`M 40 ${deckY} L 40 ${holdFloor + 60} Q 40 ${holdFloor + 200} 200 ${holdFloor + 200} L 880 ${holdFloor + 200} Q 1040 ${holdFloor + 200} 1040 ${holdFloor + 60} L 1040 ${deckY} Z`} fill="#3a3f47" stroke={LINE} strokeWidth={6} />
      <path d={`M 40 ${deckY} L 40 ${holdFloor + 60} Q 40 ${holdFloor + 200} 200 ${holdFloor + 200} L 880 ${holdFloor + 200} Q 1040 ${holdFloor + 200} 1040 ${holdFloor + 60} L 1040 ${deckY} Z`} fill="url(#ef-plate)" />
      <rect x={-300} y={deckY + 170} width={1800} height={2200} fill="url(#ef-ripple)" transform={`translate(${(t * 1.2) % 64} 0)`} />
      <rect x={60} y={holdFloor + 10} width={960} height={14} fill="#8f2c25" />
      {Array.from({ length: 8 }, (_, i) => <line key={`fr${i}`} x1={80 + i * 130} y1={holdFloor + 30} x2={80 + i * 130} y2={holdFloor + 180} stroke="rgba(244,239,231,0.18)" strokeWidth={4} />)}
      {/* the deck and the hull sides */}
      <path d={`M 40 ${deckY} L ${hx0 - 30} ${deckY} L ${hx0 - 30} ${deckY - 40} L ${hx0} ${deckY - 40} L ${hx0} ${deckY}`} fill="none" stroke={LINE} strokeWidth={7} strokeDasharray={1600} strokeDashoffset={1600 * (1 - draw)} />
      <path d={`M ${hx1} ${deckY} L ${hx1} ${deckY - 40} L ${hx1 + 30} ${deckY - 40} L ${hx1 + 30} ${deckY} L 1040 ${deckY}`} fill="none" stroke={LINE} strokeWidth={7} strokeDasharray={1600} strokeDashoffset={1600 * (1 - draw)} />
      <rect x={40} y={deckY} width={hx0 - 70} height={22} fill={SHADE} opacity={draw} />
      <rect x={hx1 + 30} y={deckY} width={1040 - hx1 - 30} height={22} fill={SHADE} opacity={draw} />
      {/* the hold below */}
      <path d={`M ${hx0 - 30} ${deckY + 22} L 120 ${holdFloor - 120} L 220 ${holdFloor} L 860 ${holdFloor} L 960 ${holdFloor - 120} L ${hx1 + 30} ${deckY + 22}`} fill="#4d535c" stroke={LINE} strokeWidth={6} opacity={holdK} />
      <path d={`M ${hx0 - 30} ${deckY + 22} L 120 ${holdFloor - 120} L 220 ${holdFloor} L 860 ${holdFloor} L 960 ${holdFloor - 120} L ${hx1 + 30} ${deckY + 22}`} fill="url(#ef-plate)" opacity={0.7} />
      <Pellets k={ore * 0.7} x0={200} x1={880} floor={holdFloor} top={deckY + 200} />
      {level > 0 ? <rect x={170} y={holdFloor - level - 4} width={740} height={level + 4} fill={WATER} opacity={0.7} /> : null}
      {/* the cover: a steel lid in section, ribbed underneath */}
      <Alive x={540} y={deckY - 40} hit={mode === "covers" ? e("held") : e("loose")}>
      <g transform={`translate(0 ${coverY - (deckY - 40)})`}>
        <rect x={hx0 - 44} y={deckY - 70} width={hx1 - hx0 + 88} height={30} fill={STEEL} stroke={LINE} strokeWidth={5} />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={hx0 + 20 + i * (hx1 - hx0 - 40) / 5 - 8} y={deckY - 40} width={16} height={22} fill={STEEL} stroke={LINE} strokeWidth={3} />)}
        {/* the gasket strip under each edge */}
        <rect x={hx0 - 40} y={deckY - 42} width={36} height={8} fill={BLUE} opacity={gasket} />
        <rect x={hx1 + 4} y={deckY - 42} width={36} height={8} fill={BLUE} opacity={gasket} />
      </g>
      </Alive>
      {/* the clamps along the cover's edge (the near edge seen just below the lid) */}
      {Array.from({ length: clampN }, (_, i) => {
        const kk = mode === "covers" ? cue(e("clamps") - 4 + i * 4, 8) : mode === "seep" && i % 2 === 1 ? 1 - 0.55 * cue(e("loose") - 2 + i * 2, 8) : 1;
        const x = hx0 - 10 + i * (hx1 - hx0 + 20) / (clampN - 1);
        const hit = mode === "covers" && t >= e("clamps") - 4 + i * 4 + 6 && t < e("clamps") + i * 4 + 12;
        return (
          <g key={i} transform={`translate(${x} ${deckY - 20}) rotate(${-120 * (1 - kk)})`}>
            <rect x={-12} y={-64} width={24} height={64} rx={6} fill={hit ? "#ffffff" : "#c9ced4"} stroke="#14171a" strokeWidth={4} />
            <rect x={-20} y={-74} width={40} height={16} rx={4} fill="#c9ced4" stroke="#14171a" strokeWidth={4} />
          </g>
        );
      })}
      {/* seep: the gaps between the clamps */}
      {mode === "seep" ? Array.from({ length: clampN - 1 }, (_, i) => {
        const x = hx0 - 10 + (i + 0.5) * (hx1 - hx0 + 20) / (clampN - 1);
        const gk = cue(e("loose") - 2 + i * 2, 8);
        return (
          <g key={`g${i}`}>
            <rect x={x - 22} y={deckY - 44} width={44} height={8} fill="#0b0c0e" opacity={gk} />
            <rect x={x - 22} y={deckY - 44} width={44} height={8} fill="none" stroke={RED} strokeWidth={3} opacity={gk} />
            {drip ? Array.from({ length: 4 }, (_, j) => {
              const ph = ((t - e("seeped") + j * 9 + i * 5) % 36) / 36;
              return <ellipse key={j} cx={x} cy={deckY - 30 + ph * (holdFloor - deckY - level)} rx={7} ry={12} fill={WATER} opacity={0.9 * (1 - ph * 0.3)} />;
            }) : null}
          </g>
        );
      }) : null}
      {/* seep: the wave washing over the cover */}
      {waveK > 0 && waveK < 1 ? (
        <path d={`M ${-200 + 1400 * waveK - 400} ${deckY - 74} q 120 -120 260 -60 q 110 40 240 20 l 0 66 l -500 0 Z`} fill={WATER} opacity={0.8 * Math.sin(Math.PI * waveK)} />
      ) : null}
    </g>
  );

  // ------------------------------------------------ the report page (seep)
  const page = mode === "seep" ? cue(e("Investigators") - 4, 12) * (1 - cue(e("loose") - 4, 10)) : 0;
  const hi = mode === "seep" ? cue(e("found"), 10) : 0;
  const report = page > 0 ? (
    <g transform={`translate(${140 + 60 * (1 - page)} ${290}) rotate(${-3 * (1 - page)})`} opacity={page}>
      <rect x={0} y={0} width={800} height={560} fill="#f2ede2" stroke="#14171a" strokeWidth={4} />
      <rect x={0} y={0} width={800} height={80} fill="#1f2a3a" />
      <text x={30} y={56} fontFamily={MONO} fontWeight={700} fontSize={44} fill="#f2ede2" letterSpacing={3}>INVESTIGATION FINDINGS</text>
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={40} y={120 + i * 56} width={i === 3 ? 720 : 560 + 120 * ((i * 37) % 3) / 2} height={18} fill="#b9b2a4" />)}
      <rect x={30} y={280} width={740 * hi} height={66} fill="#ffe46b" opacity={0.85} />
      <text x={46} y={328} fontFamily={MONO} fontWeight={700} fontSize={46} fill="#14171a" opacity={hi}>MANY CLAMPS LOOSE</text>
    </g>
  ) : null;

  // ------------------------------------------------ the hull elevation (ride)
  const markUp = mode === "ride" ? cue(e("rules") - 2, 18) : 0;
  const settle = mode === "ride" ? cue(e("ride") - 2, 24) : 0;
  const deckE = 640 + 110 * settle; // the deck edge sinks as the hull settles
  const waterY = 900;
  const markY = 880 - 90 * markUp + 110 * settle;
  const red = mode === "ride" ? cue(e("closer") - 2, 8) : 0;
  const lap = mode === "ride" ? cue(e("waves") - 4, 14) : 0;
  const elevation = (
    <g>
      <rect x={-300} y={-400} width={1700} height={1400} fill="#161b22" />
      {Array.from({ length: 7 }, (_, i) => <ellipse key={`c${i}`} cx={-100 + i * 200 + 10 * Math.sin(t / 40 + i)} cy={170 + 30 * (i % 2)} rx={170} ry={60} fill="#262d36" />)}
      {/* the pilothouse forward (right) and the engine house aft (left) standing on the deck */}
      <g transform={`translate(0 ${deckE - 640})`}>
        <rect x={830} y={330} width={190} height={270} fill="#e9e2d6" stroke={LINE} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={848 + i * 42} y={360} width={30} height={34} fill="#ffd59a" />)}
        <rect x={60} y={430} width={210} height={170} fill="#e9e2d6" stroke={LINE} strokeWidth={5} />
        <rect x={130} y={340} width={60} height={90} fill="#2a2c30" />
        {Array.from({ length: 8 }, (_, i) => <rect key={`hc${i}`} x={300 + i * 64} y={578} width={52} height={22} fill="#5d6a62" />)}
      </g>
      {/* the hull side: dark plating, red below the old waterline */}
      <rect x={20} y={deckE} width={1040} height={1100} fill="#4a4f58" stroke={LINE} strokeWidth={6} />
      <rect x={20} y={deckE + 470} width={1040} height={230} fill="#8f2c25" />
      <rect x={20} y={deckE} width={1040} height={700} fill="url(#ef-plate)" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={80 + i * 120} y1={deckE} x2={80 + i * 120} y2={deckE + 700} stroke="rgba(244,239,231,0.12)" strokeWidth={3} />)}
      {/* the deck rail and hatch covers seen from the side */}
      <line x1={20} y1={deckE - 40} x2={1060} y2={deckE - 40} stroke={LINE} strokeWidth={4} />
      {Array.from({ length: 22 }, (_, i) => <line key={`r${i}`} x1={30 + i * 48} y1={deckE - 40} x2={30 + i * 48} y2={deckE} stroke={LINE} strokeWidth={3} />)}
      {/* the load line disc and its mark */}
      <Alive x={700} y={markY} hit={e("rules")} ring="#f2d16b">
        <g transform={`translate(700 ${markY})`}>
          <circle r={56} fill="none" stroke="#f2d16b" strokeWidth={8} />
          <rect x={-90} y={-5} width={180} height={10} fill="#f2d16b" />
        </g>
      </Alive>
      {/* the water: a wavy surface, deeper blue below */}
      <path d={`M -200 ${waterY} ${Array.from({ length: 16 }, (_, i) => `Q ${-150 + i * 100} ${waterY - 18 + 8 * Math.sin(t / 7 + i)} ${-100 + i * 100} ${waterY}`).join(" ")} L 1400 1700 L -200 1700 Z`} fill={WATER} opacity={0.5} />
      <rect x={-300} y={waterY + 10} width={1800} height={1400} fill="url(#ef-ripple)" transform={`translate(${(t * 1.2) % 64} 0)`} />
      {/* waves lapping over the deck edge */}
      {lap > 0 ? Array.from({ length: 5 }, (_, i) => {
        const ph = ((t + i * 13) % 40) / 40;
        return <path key={i} d={`M ${60 + i * 200} ${deckE + 10} q 50 ${-70 * Math.sin(Math.PI * ph) * lap} 110 0`} fill={WATER} stroke="#eef4f6" strokeWidth={5} opacity={lap} />;
      }) : null}
      {/* the freeboard bracket from the water up to the deck edge */}
      <g opacity={mode === "ride" ? cue(e("deck") - 4, 8) : 0}>
        <line x1={300} y1={deckE} x2={300} y2={waterY - 10} stroke={red > 0.5 ? RED : INK} strokeWidth={8} />
        <line x1={270} y1={deckE} x2={330} y2={deckE} stroke={red > 0.5 ? RED : INK} strokeWidth={8} />
        <line x1={270} y1={waterY - 10} x2={330} y2={waterY - 10} stroke={red > 0.5 ? RED : INK} strokeWidth={8} />
      </g>
    </g>
  );

  const tag = mode === "seep" && page > 0.5 ? "as reported" : "principle";
  return (
    <DisasterLookProvider value={RECIPE}>
      <AbsoluteFill>
        <LookBackground />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <pattern id="ef-grid" width={90} height={90} patternUnits="userSpaceOnUse"><rect x={0} y={0} width={90} height={2} fill="rgba(244,239,231,0.06)" /><rect x={0} y={0} width={2} height={90} fill="rgba(244,239,231,0.06)" /></pattern>
            <pattern id="ef-plate" width={80} height={48} patternUnits="userSpaceOnUse"><rect x={0} y={0} width={80} height={48} fill="none" stroke="rgba(244,239,231,0.22)" strokeWidth={3} />{[8, 40, 72].map((x) => <circle key={x} cx={x} cy={6} r={3} fill="rgba(244,239,231,0.35)" />)}<rect x={0} y={24} width={80} height={24} fill="rgba(0,0,0,0.12)" /></pattern>
            <pattern id="ef-ripple" width={64} height={40} patternUnits="userSpaceOnUse"><path d="M 0 20 q 16 -10 32 0 q 16 10 32 0" fill="none" stroke="rgba(220,236,250,0.28)" strokeWidth={3} /><path d="M 10 36 q 12 -6 24 0" fill="none" stroke="rgba(10,30,50,0.4)" strokeWidth={3} /></pattern>
          </defs>
          <rect x={0} y={0} width={W} height={H} fill="url(#ef-grid)" />
          <g transform={`translate(${W / 2} ${H / 2 - 160}) scale(${Math.min(1.3, zoom)}) translate(${-cx} ${-cy})`}>
            {mode === "ride" ? elevation : section}
            {mode === "covers" && <Txt x={540} y={360} t={t} at={e("covers")} text="HATCH COVER" size={52} anchor="middle" />}
            {mode === "covers" && <Txt x={540} y={1110} t={t} at={e("hatches")} text="CARGO HOLD" size={52} color={BLUE} anchor="middle" />}
            {mode === "covers" && <Txt x={540} y={470} t={t} at={e("clamps")} text="CLAMPS" size={50} color={INK} anchor="middle" />}
            {mode === "covers" && t >= e("clamps") + 18 ? (
              <ellipse cx={540} cy={deckY - 60} rx={330} ry={70} fill="none" stroke={BLUE} strokeWidth={7} strokeDasharray={`${2200 * k01((t - e("clamps") - 18) / 12)} 2400`} />
            ) : null}
            {mode === "seep" && t >= e("seeped") && <Txt x={540} y={980} t={t} at={e("seeped")} text="WATER IN THE HOLD" size={48} color={BLUE} anchor="middle" />}
            {mode === "ride" && t < e("deck") - 4 && <Txt x={700} y={markY - 80} t={t} at={e("rules")} text="NEWER RULES" size={48} color="#f2d16b" anchor="middle" />}
            {mode === "ride" && <Txt x={360} y={(deckE + waterY) / 2 + 16} t={t} at={e("closer")} text="DECK NEARER WATER" size={48} color={red > 0.5 ? RED : INK} />}
            {report}
          </g>
        </svg>
        {mode === "seep" && t >= e("loose") ? (
          <div style={{ position: "absolute", left: 90, top: 1110, transform: `rotate(-6deg) scale(${1.8 - 0.8 * sm((t - e("loose")) / 6)})`, opacity: sm((t - e("loose")) / 6) * (1 - sm((t - e("wave") - 6) / 10)),
            border: `7px solid ${RED}`, color: RED, fontFamily: ANTON, fontSize: 86, padding: "0 24px", letterSpacing: 4, background: "rgba(14,14,16,0.9)", whiteSpace: "nowrap" }}>CLAMPS LOOSE</div>
        ) : null}
        <Texture t={t} />
        <HonestyTag t={t} tag={tag} at={0} />
      </AbsoluteFill>
    </DisasterLookProvider>
  );
};

export default Hatch;
