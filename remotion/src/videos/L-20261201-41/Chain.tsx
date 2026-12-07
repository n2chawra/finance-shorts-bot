// Chain (flat, the chalkboard on the site hut wall): the engineering in quick inserts, each step on its spoken word
// (the moments in order). Modes (params.mode): bar, pin, path, cable, two, ask, forces, grow, design, size, face,
// apart, act, inventory, routine, redundant. Chalk white for the structure, yellow for labels, red only for the failure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BLUE, Board, CHALK, ChalkArrow, ChalkLine, ChalkText, clamp, GREEN, momentList, ramp, RED, sm, Stamp, YEL } from "./ui";

/** One eyebar in chalk: a flat bar from (x1,y1) to (x2,y2), an eye at each end (k draws it on). */
const EyebarC: React.FC<{ x1: number; y1: number; x2: number; y2: number; w?: number; r?: number; k?: number; eyes?: [number, number]; color?: string; hatch?: number; dy?: number }> = ({ x1, y1, x2, y2, w = 64, r = 84, k = 1, eyes = [1, 1], color = CHALK, hatch = 0, dy = 0 }) => {
  if (k <= 0) return null;
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
  return (
    <g transform={`translate(${x1} ${y1 + dy}) rotate(${(a * 180) / Math.PI})`} opacity={0.95}>
      <rect x={r * 0.7} y={-w / 2} width={Math.max(0, (L - r * 1.4) * clamp(k))} height={w} fill="none" stroke={color} strokeWidth={6} />
      {hatch > 0 && Array.from({ length: Math.floor(((L - r * 1.4) / 40) * hatch) }, (_, i) => <line key={i} x1={r * 0.7 + 20 + i * 40} y1={w / 2 - 4} x2={r * 0.7 + 40 + i * 40} y2={-w / 2 + 4} stroke={color} strokeWidth={3} opacity={0.5} />)}
      {eyes[0] > 0 && <g opacity={eyes[0]}><circle cx={0} cy={0} r={r} fill="none" stroke={color} strokeWidth={6} /><circle cx={0} cy={0} r={r * 0.42} fill="none" stroke={color} strokeWidth={5} /></g>}
      {eyes[1] > 0 && <g opacity={eyes[1]}><circle cx={L} cy={0} r={r} fill="none" stroke={color} strokeWidth={6} /><circle cx={L} cy={0} r={r * 0.42} fill="none" stroke={color} strokeWidth={5} /></g>}
    </g>
  );
};

/** The bridge's elevation in chalk (towers, chain, deck, anchors), drawn on with k. */
const Elev: React.FC<{ k: number[]; x?: number; y?: number; s?: number; red?: number; second?: number; dropK?: number }> = ({ k, x = 960, y = 600, s = 1, red = 0, second = 0, dropK = 0 }) => {
  const T = 300 * s, half = 360 * s, side = 200 * s, deckY = y, top = y - 260 * s;
  const chain = (u: number) => {
    const xx = x - half - side + u * (2 * half + 2 * side);
    let yy: number;
    if (Math.abs(xx - x) <= half) yy = deckY - 20 * s - 240 * s * ((xx - x) / half) ** 2;
    else { const v = (Math.abs(xx - x) - half) / side; yy = top + v * (deckY - 30 * s - top); }
    return [xx, yy] as const;
  };
  const pts = Array.from({ length: 41 }, (_, i) => chain(i / 40)).slice(0, Math.floor(41 * clamp(k[1] ?? 0)) + 1);
  void T;
  return (
    <g>
      {(k[0] ?? 0) > 0 && [-1, 1].map((sg) => <line key={sg} x1={x + sg * half} y1={deckY + 120 * s} x2={x + sg * half} y2={deckY + 120 * s - (380 * s) * clamp(k[0] ?? 0)} stroke={CHALK} strokeWidth={14 * s} />)}
      <line x1={x - half - side} y1={deckY} x2={x + half + side} y2={deckY} stroke={CHALK} strokeWidth={10 * s} opacity={0.9} />
      {pts.length > 1 && <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={red > 0.05 ? RED : CHALK} strokeWidth={8 * s} strokeDasharray={`${18 * s} ${8 * s}`} />}
      {(k[1] ?? 0) > 0.95 && Array.from({ length: 13 }, (_, i) => { const [hx, hy] = chain((i + 1) / 14); return Math.abs(hy - deckY) > 20 ? <line key={i} x1={hx} y1={hy} x2={hx} y2={deckY} stroke={CHALK} strokeWidth={3} opacity={0.6} /> : null; })}
      {(k[2] ?? 0) > 0 && [-1, 1].map((sg) => <rect key={sg} x={x + sg * (half + side) - 45 * s} y={deckY - 20 * s} width={90 * s} height={90 * s * clamp(k[2] ?? 0)} fill="none" stroke={YEL} strokeWidth={7} />)}
      {second > 0 && <path d={`M ${x - half - side} ${deckY + 40 * s} Q ${x} ${deckY + 150 * s} ${x + half + side} ${deckY + 40 * s}`} fill="none" stroke={GREEN} strokeWidth={10} strokeDasharray={`${second * 1600} 2000`} />}
      {dropK > 0 && <line x1={x - 120 * s} y1={deckY - 40 * s} x2={x - 120 * s + 40 * dropK} y2={deckY - 40 * s + 160 * dropK} stroke={RED} strokeWidth={10} />}
    </g>
  );
};

const Chain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ks = momentList(p, m.at, m.end);
  const at = (i: number) => (i === 0 ? Math.min(ks[0] ?? 4, 4) : ks[i] ?? 1e9);
  const r = (i: number, len = 12) => ramp(t, at(i), len);
  const P = p.beat.params as { mode?: string; chapter?: string; principle?: boolean; reported?: boolean; fig?: Record<string, string> };
  const mode = P.mode ?? "bar";
  const tag = P.principle ? "general principle" : P.reported ? "as reported" : undefined;
  const drift = 1.02 + 0.06 * sm(t / Math.max(30, m.end));
  const chapterHtml = P.chapter ? <ChapterHtml t={t} text={P.chapter} /> : null;
  const fig = P.fig ?? {};

  if (mode === "bar" || mode === "pin") {
    const second = mode === "pin" ? r(0, 20) : 0;
    const pin = mode === "pin" ? r(1, 10) : 0;
    return (
      <Board title={mode === "bar" ? "ONE EYEBAR" : "A PINNED JOINT"} titleY={P.chapter ? 300 : 200} t={t} zoom={drift + (mode === "bar" ? 0.12 * r(3, 20) : 0.14 * r(2, 20))} cx={mode === "pin" ? 1050 : 960} html={chapterHtml} tag="general principle">
        <EyebarC x1={420} y1={560} x2={1500} y2={560} k={mode === "bar" ? r(0, 30) : 1} eyes={mode === "bar" ? [r(2, 10), r(3, 10)] : [1, 1]} hatch={mode === "bar" ? r(1, 30) : 0.6} />
        {mode === "bar" && t >= at(1) && <ChalkText x={900} y={500} t={t} at={at(1)} text="FLAT STEEL" size={44} anchor="middle" color={YEL} />}
        {mode === "bar" && t >= at(2) && <ChalkText x={420} y={700} t={t} at={at(2)} text="EYE" size={44} anchor="middle" color={YEL} />}
        {mode === "pin" && <EyebarC x1={1500 + (1 - second) * 500} y1={560} x2={2500 + (1 - second) * 500} y2={560} k={1} />}
        {mode === "pin" && pin > 0 && <g><circle cx={1500} cy={560 - (1 - pin) * 300} r={24} fill={YEL} /><line x1={1500} y1={560 - (1 - pin) * 300 - 60} x2={1500} y2={560 - (1 - pin) * 300 + 60} stroke={YEL} strokeWidth={10} opacity={0.5} /></g>}
        {mode === "pin" && t >= at(1) && <ChalkText x={1500} y={440} t={t} at={at(1)} text="PIN" size={44} anchor="middle" color={YEL} />}
        {mode === "pin" && t >= at(2) && <circle cx={1500} cy={560} r={110} fill="none" stroke={YEL} strokeWidth={6} strokeDasharray={`${r(2, 14) * 700} 800`} />}
        {mode === "pin" && t >= at(2) && <ChalkText x={1500} y={760} t={t} at={at(2)} text="JOINT" size={48} anchor="middle" color={YEL} />}
      </Board>
    );
  }

  if (mode === "path" || mode === "redundant") {
    const red = mode === "redundant" ? r(2, 8) : 0;
    const second = mode === "redundant" ? r(3, 30) : 0;
    const arrows = mode === "path" ? r(3, 30) : r(4, 20);
    return (
      <Board title={mode === "path" ? "WHERE THE LOAD GOES" : "IF ONE PART FAILS…"} t={t} zoom={drift} html={chapterHtml} tag={tag}>
        <Elev k={mode === "path" ? [r(0, 20), r(1, 30), r(2, 14)] : [r(0, 14), r(0, 24), r(0, 14)]} red={red} second={second} dropK={red} />
        {mode === "redundant" && t >= at(1) && <text x={1600} y={330} fontFamily="Anton, Poppins, sans-serif" fontSize={160 * r(1, 10)} fill={YEL} textAnchor="middle">?</text>}
        {arrows > 0 && [-1, 1].map((sg) => <ChalkArrow key={sg} x={960 + sg * 200} y={560} dx={sg * 420} dy={-220} k={arrows} color={mode === "redundant" && second > 0.5 ? GREEN : YEL} />)}
        {mode === "path" && t >= at(0) && <ChalkText x={600} y={260} t={t} at={at(0)} text="TOWERS" size={40} anchor="middle" />}
        {mode === "path" && t >= at(2) && <ChalkText x={400} y={790} t={t} at={at(2)} text="ANCHOR" size={40} anchor="middle" color={YEL} />}
        {mode === "path" && t >= at(2) && <ChalkText x={1520} y={790} t={t} at={at(2)} text="ANCHOR" size={40} anchor="middle" color={YEL} />}
        {mode === "redundant" && t >= at(3) && <ChalkText x={960} y={860} t={t} at={at(3)} text="SECOND PATH" size={46} anchor="middle" color={GREEN} />}
      </Board>
    );
  }

  if (mode === "cable") {
    const n = 61;
    const cells = Array.from({ length: n }, (_, i) => {
      const ring = i === 0 ? 0 : i < 7 ? 1 : i < 19 ? 2 : i < 37 ? 3 : 4;
      const idx = i === 0 ? 0 : i < 7 ? i - 1 : i < 19 ? i - 7 : i < 37 ? i - 19 : i - 37;
      const cnt = [1, 6, 12, 18, 24][ring]!;
      const a = (idx / cnt) * Math.PI * 2;
      return [1350 + Math.cos(a) * ring * 52, 560 + Math.sin(a) * ring * 52] as const;
    });
    const broke = r(2, 8);
    return (
      <Board title={"A WIRE CABLE, CUT"} t={t} zoom={drift + 0.1 * r(3, 20)} cx={1150} tag="general principle">
        <circle cx={1350} cy={560} r={250} fill="none" stroke={CHALK} strokeWidth={8} opacity={r(0, 10)} />
        {cells.map(([x, y], i) => {
          const gone = broke > 0 && (i === 50 || i === 44 || i === 29);
          const k = r(0, 20 + i * 0.4);
          return <circle key={i} cx={x} cy={y + (gone ? broke * 300 : 0)} r={22} fill={gone ? RED : CHALK} opacity={(gone ? 1 - broke * 0.8 : 0.85) * k} />;
        })}
        <ChalkArrow x={500} y={560} dx={500} dy={0} k={r(1, 16)} color={YEL} w={14} />
        {t >= at(1) && <ChalkText x={500} y={500} t={t} at={at(1)} text="LOAD" size={46} color={YEL} />}
        {t >= at(2) && <ChalkText x={620} y={760} t={t} at={at(2)} text="A FEW BREAK" size={44} color={RED} />}
        {t >= at(3) && <ChalkText x={1350} y={260} t={t} at={at(3)} text="THE REST HOLD" size={44} anchor="middle" color={GREEN} />}
      </Board>
    );
  }

  if (mode === "two") {
    const broke = r(1, 8), whole = r(2, 14), twist = r(3, 16), apart = r(4, 24);
    return (
      <Board title={"ONE LINK · TWO BARS"} t={t} zoom={drift + 0.12 * r(4, 20)} cx={1000} tag="general principle">
        <g transform={`rotate(${twist * 6} 1300 520)`}>
          <EyebarC x1={300} y1={440} x2={1300 - apart * 60} y2={440} color={broke > 0.1 ? RED : CHALK} dy={broke * 30} />
          <EyebarC x1={300} y1={640} x2={1300 - apart * 160} y2={640 + apart * 80} color={whole > 0.5 ? YEL : CHALK} />
          <circle cx={1300} cy={540} r={26} fill={YEL} />
          <line x1={1300} y1={400} x2={1300} y2={680} stroke={YEL} strokeWidth={12} />
        </g>
        {broke > 0 && <path d="M 1270 470 l 14 -20 l 10 22 l 12 -18" stroke={RED} strokeWidth={8} fill="none" />}
        <ChalkArrow x={1500} y={540} dx={220} dy={0} k={r(0, 12)} color={YEL} />
        {t >= at(0) && t < at(2) && <ChalkText x={1500} y={480} t={t} at={at(0)} text="HALF EACH" size={42} color={YEL} />}
        {t >= at(2) && <ChalkText x={1500} y={480} t={t} at={at(2)} text="ALL ON ONE" size={42} color={RED} />}
        {t >= at(4) && <Stamp x={800} y={860} t={t} at={at(4)} text="JOINT APART" size={60} />}
      </Board>
    );
  }

  if (mode === "ask" || mode === "forces" || mode === "grow") {
    const crack = mode === "grow" ? r(2, 20) * 0.3 + r(4, 50) * 0.5 + (t > at(3) ? 0.1 * Math.max(0, Math.sin((t - at(3)) * 0.2)) : 0) : 0;
    const drops = mode === "grow" ? r(1, 20) : 0;
    return (
      <Board title={mode === "ask" ? "SOLID STEEL" : mode === "forces" ? "TWO FORCES, WORKING TOGETHER" : "AT THE STEEL'S SURFACE"} t={t} zoom={drift + (mode === "grow" ? 0.08 * r(2, 30) : mode === "ask" ? 0.12 * r(3, 20) : 0.1 * r(3, 20))} cx={mode === "grow" ? 880 : 960} cy={560} tag={tag}>
        {mode === "ask" && <g opacity={r(0, 14)}><rect x={620} y={360} width={680} height={380} fill="rgba(236,234,228,0.08)" stroke={CHALK} strokeWidth={8} />{Array.from({ length: 14 }, (_, i) => <line key={i} x1={640 + i * 48} y1={720} x2={680 + i * 48} y2={380} stroke={CHALK} strokeWidth={3} opacity={0.3} />)}</g>}
        {mode === "ask" && t >= at(1) && <text x={960} y={640} fontFamily="Anton, Poppins, sans-serif" fontSize={260 * r(1, 10)} fill={YEL} textAnchor="middle">?</text>}
        {mode === "ask" && t >= at(2) && <g transform={`translate(${1700 - 200 * r(2, 20)} 560)`}><rect x={-40} y={-60} width={180} height={120} rx={40} fill="none" stroke={CHALK} strokeWidth={6} /><line x1={-40} y1={-30} x2={-140} y2={-30} stroke={CHALK} strokeWidth={6} /></g>}
        {mode === "forces" && (
          <g>
            <circle cx={960} cy={600} r={240 * r(0, 16)} fill="none" stroke={CHALK} strokeWidth={8} />
            <circle cx={960} cy={600} r={100 * r(0, 16)} fill="none" stroke={CHALK} strokeWidth={6} />
            <ChalkArrow x={500} y={380} dx={300} dy={140} k={r(1, 14)} color={YEL} />
            <ChalkArrow x={1420} y={380} dx={-300} dy={140} k={r(1, 14)} color={YEL} />
            {t >= at(2) && <ChalkText x={300} y={330} t={t} at={at(2)} text="STRESS CORROSION" size={44} color={YEL} />}
            {t >= Math.min(at(3), at(2) + 20) && <ChalkText x={1000} y={330} t={t} at={Math.min(at(3), at(2) + 20)} text="CORROSION FATIGUE" size={44} color={YEL} />}
            {t >= at(3) && <path d="M 960 700 l -10 40 l 14 30" stroke={RED} strokeWidth={8} fill="none" opacity={r(3, 10)} />}
          </g>
        )}
        {mode === "grow" && (
          <g>
            <path d="M 300 820 L 300 420 Q 300 360 360 360 L 1500 360" fill="none" stroke={CHALK} strokeWidth={10} opacity={r(0, 14)} />
            <rect x={300} y={360} width={1200} height={460} fill="rgba(236,234,228,0.06)" opacity={r(0, 14)} />
            {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={420 + i * 120} cy={340 - drops * 10 + Math.sin(t * 0.05 + i) * 4} rx={14} ry={18} fill={BLUE} opacity={drops * 0.85} />)}
            {t >= at(1) && <ChalkText x={1180} y={280} t={t} at={at(1)} text="DAMP AIR" size={40} color={BLUE} />}
            {crack > 0 && <path d={`M 760 360 l 20 ${60 * crack} l -14 ${70 * crack} l 18 ${90 * crack} l -12 ${80 * crack}`} stroke={RED} strokeWidth={10} fill="none" />}
            <ChalkArrow x={1000} y={600} dx={360 * (0.8 + 0.2 * Math.sin(Math.max(0, t - at(3)) * 0.2))} dy={0} k={r(3, 10)} color={YEL} w={14} />
            {t >= at(3) && <ChalkText x={1060} y={560} t={t} at={at(3)} text="PULL" size={44} color={YEL} />}
            {t >= at(2) && <ChalkText x={810} y={600} t={t} at={at(2)} text="HAIRLINE CRACK" size={40} color={RED} />}
          </g>
        )}
      </Board>
    );
  }

  if (mode === "design") {
    return (
      <Board t={t} zoom={drift} tag="as reported">
        <g opacity={r(0, 14)} transform={`translate(0 ${(1 - r(0, 14)) * 40})`}>
          <rect x={260} y={240} width={900} height={600} fill="rgba(159,211,255,0.10)" stroke={BLUE} strokeWidth={6} />
          <ChalkText x={300} y={310} t={t} at={at(0)} text="SILVER BRIDGE · DESIGN" size={42} color={BLUE} />
          <Elev k={[1, 1, 1]} x={710} y={640} s={0.55} />
        </g>
        {t >= at(1) && <g opacity={r(1, 10)}><rect x={1240} y={260} width={480} height={180} fill="none" stroke={YEL} strokeWidth={6} /><ChalkText x={1480} y={370} t={t} at={at(1)} text="THE TWENTIES" size={42} anchor="middle" color={YEL} /></g>}
        {t >= at(2) && <text x={1480} y={700} fontFamily="Anton, Poppins, sans-serif" fontSize={220 * r(2, 10)} fill={YEL} textAnchor="middle">?</text>}
        {t >= at(2) && <ChalkText x={1480} y={800} t={t} at={at(2)} text="NOT KNOWN THEN" size={40} anchor="middle" color={YEL} />}
        {t >= at(3) && <path d={`M 84 980 Q 400 ${900 - 40 * r(3, 20)} 800 960 T 1836 940`} stroke={GREEN} strokeWidth={8} fill="none" opacity={r(3, 20)} />}
        {t >= at(3) && <ChalkText x={1180} y={930} t={t} at={at(3)} text="COUNTRY AIR" size={40} color={GREEN} />}
      </Board>
    );
  }

  if (mode === "size") {
    const y0 = Number(fig.from || "0"), y1 = Number(fig.to || "0");
    const yk = clamp((t - at(0)) / Math.max(30, at(4) - at(0)));
    const grow = r(1, 60);
    const red = r(2, 10);
    return (
      <Board title={"THE EYE'S LOWER LIMB"} fixed={t >= at(0) && y1 > 0 ? <g><rect x={1380} y={140} width={360} height={130} fill="rgba(20,22,24,0.85)" stroke={YEL} strokeWidth={5} /><text x={1560} y={235} fontFamily="Anton, Poppins, sans-serif" fontSize={84} fill={YEL} textAnchor="middle">{String(Math.round(y0 + (y1 - y0) * yk))}</text></g> : undefined} t={t} zoom={drift + 0.14 * r(4, 20)} cx={900} cy={600}>
        <circle cx={900} cy={560} r={300} fill="none" stroke={CHALK} strokeWidth={10} />
        <circle cx={900} cy={560} r={130} fill="none" stroke={CHALK} strokeWidth={8} />
        <path d={`M 900 690 l 12 ${40 * grow} l -10 ${40 * grow}`} stroke={red > 0.3 ? RED : YEL} strokeWidth={10} fill="none" />
        {t >= at(3) && <g opacity={r(3, 10) * 0.85}><rect x={560} y={760} width={680} height={120} fill="#5d6064" /><ChalkText x={900} y={835} t={t} at={at(3)} text="COVERED" size={40} anchor="middle" /></g>}
        {t >= at(4) && <circle cx={912} cy={740} r={60 + 10 * Math.sin(t * 0.3)} fill="none" stroke={RED} strokeWidth={6} />}
        {t >= at(5) && <g opacity={r(5, 12)}>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={1340 + i * 52} y={420} width={40} height={22} rx={6} fill={CHALK} />)}<line x1={1320} y1={450} x2={1780} y2={450} stroke={CHALK} strokeWidth={6} /></g>}
      </Board>
    );
  }

  if (mode === "face") {
    const dark = r(0, 14), rings = r(1, 30), bright = r(2, 30), flash = Math.max(0, 1 - Math.abs(t - at(3) - 4) / 8);
    return (
      <Board title={"THE BROKEN FACE"} t={t} zoom={drift + 0.1 * r(4, 20)} tag="as reported">
        <rect x={460} y={320} width={1000} height={440} rx={30} fill={`rgba(236,234,228,${0.15 + 0.55 * bright})`} stroke={CHALK} strokeWidth={8} />
        <path d="M 460 760 A 220 220 0 0 1 680 540 L 680 760 Z" fill="#3a1e10" opacity={dark} stroke={RED} strokeWidth={8} />
        {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M 460 ${760 - 50 * (i + 1)} A ${50 * (i + 1)} ${50 * (i + 1)} 0 0 1 ${460 + 50 * (i + 1)} 760`} fill="none" stroke={RED} strokeWidth={4} opacity={rings * 0.8} />)}
        {flash > 0 && <rect x={680} y={320} width={780} height={440} fill="#ffffff" opacity={0.6 * flash} />}
        {t >= at(0) && <ChalkText x={420} y={850} t={t} at={at(0)} text="OLD · DARK" size={44} color={RED} />}
        {t >= at(2) && <ChalkText x={1060} y={850} t={t} at={at(2)} text="NEW · BRIGHT" size={44} color={CHALK} />}
        {t >= at(4) && <g opacity={r(4, 10)}><rect x={1300} y={200} width={320} height={80} fill="rgba(20,22,24,0.85)" stroke={YEL} strokeWidth={4} /><ChalkText x={1460} y={255} t={t} at={at(4)} text="THAT EVENING" size={38} anchor="middle" color={YEL} /></g>}
      </Board>
    );
  }

  if (mode === "apart") {
    const probe = r(0, 14), sig = r(1, 20), ap = r(2, 40), find = r(3, 12);
    const xs = [-180, -60, 60, 180];
    return (
      <Board title={"TESTING FROM OUTSIDE"} t={t} zoom={drift + 0.12 * r(3, 20)} cx={1000}>
        {xs.map((dx, i) => (
          <g key={i} transform={`translate(${1000 + dx * (1 + ap * 1.6)} 560)`}>
            <rect x={-26} y={-260} width={52} height={520} fill={i === 2 ? "rgba(255,59,48,0.18)" : "rgba(236,234,228,0.10)"} stroke={i === 2 && find > 0 ? RED : CHALK} strokeWidth={6} />
            <circle cx={0} cy={0} r={60} fill="none" stroke={CHALK} strokeWidth={5} opacity={0.7} />
          </g>
        ))}
        <g transform={`translate(${520 + 180 * probe} 560)`} opacity={probe}><rect x={-120} y={-30} width={140} height={60} rx={14} fill="none" stroke={YEL} strokeWidth={6} /><line x1={-240} y1={0} x2={-120} y2={0} stroke={YEL} strokeWidth={6} /></g>
        {sig > 0 && <path d={`M 700 560 q 40 -40 80 0 t 80 0`} stroke={YEL} strokeWidth={6} fill="none" opacity={sig * (1 - ap)} />}
        {sig > 0 && ap < 0.2 && <ChalkText x={640} y={460} t={t} at={at(1)} text="STOPS AT THE FIRST BAR" size={38} color={YEL} />}
        {find > 0 && <circle cx={1000 + 60 * (1 + ap * 1.6)} cy={640} r={60 + 6 * Math.sin(t * 0.3)} fill="none" stroke={RED} strokeWidth={8} />}
        {t >= at(2) && <ChalkText x={330} y={700} t={t} at={at(2)} text="TAKE THE" size={44} color={YEL} />}
        {t >= at(2) && <ChalkText x={330} y={760} t={t} at={at(2) + 4} text="JOINT APART" size={44} color={YEL} />}
      </Board>
    );
  }

  // act, inventory, routine: the law sheets and the map of bridges
  const dots = Array.from({ length: mode === "routine" ? 90 : 46 }, (_, i) => [340 + ((i * 7919) % 860), 350 + ((i * 104729) % 420)] as const);
  if (mode === "act") {
    return (
      <Board t={t} zoom={drift + 0.12 * r(3, 20)} cx={900} tag="as reported">
        <g opacity={r(0, 12)} transform={`translate(0 ${(1 - r(0, 12)) * 40})`}>
          <rect x={300} y={200} width={900} height={700} fill="rgba(236,234,228,0.08)" stroke={CHALK} strokeWidth={6} />
          <ChalkText x={340} y={290} t={t} at={at(1)} text="FEDERAL-AID HIGHWAY ACT" size={44} color={YEL} />
          {Array.from({ length: 8 }, (_, i) => <line key={i} x1={340} y1={370 + i * 60} x2={1150 - (i % 3) * 120} y2={370 + i * 60} stroke={CHALK} strokeWidth={4} opacity={0.4} />)}
          {t >= at(3) && <rect x={330} y={620} width={820 * r(3, 14)} height={70} fill="none" stroke={YEL} strokeWidth={6} rx={30} />}
          {t >= at(3) && <ChalkText x={350} y={668} t={t} at={at(3)} text="BRIDGE INSPECTION STANDARDS" size={38} />}
        </g>
        <ChalkArrow x={1210} y={420} dx={60} dy={0} k={r(2, 14)} color={YEL} />
        {t >= at(2) && <g opacity={r(2, 10)}><rect x={1280} y={340} width={330} height={160} fill="none" stroke={CHALK} strokeWidth={6} /><ChalkText x={1445} y={410} t={t} at={at(2)} text="SECRETARY" size={34} anchor="middle" /><ChalkText x={1445} y={460} t={t} at={at(2)} text="OF TRANSPORT" size={34} anchor="middle" /></g>}
      </Board>
    );
  }
  const ticked = mode === "inventory" ? clamp((t - at(3)) / 50) : 1;
  const shown = mode === "inventory" ? 0.35 + 0.65 * r(2, 20) : r(2, 30);
  return (
    <Board title={mode === "inventory" ? "EVERY STATE · EVERY BRIDGE" : "ROUTINE · EVERY PUBLIC ROAD"} t={t} zoom={drift + 0.1 * r(mode === "inventory" ? 4 : 4, 20)} cx={960} tag={tag}>
      <path d="M 280 360 L 520 300 L 860 320 L 1120 290 L 1260 400 L 1220 600 L 1100 820 L 880 860 L 560 820 L 320 700 Z" fill="none" stroke={CHALK} strokeWidth={6} opacity={r(0, 20)} />
      {dots.slice(0, mode === "routine" ? Math.floor(46 + 44 * shown) : Math.floor(46 * shown)).map(([x, y], i) => {
        const tk = i / dots.length < ticked;
        return (
          <g key={i}>
            <rect x={x - 14} y={y - 6} width={28} height={12} fill={CHALK} opacity={0.8} />
            {tk && <path d={`M ${x - 10} ${y - 22} l 8 10 l 14 -20`} stroke={GREEN} strokeWidth={5} fill="none" />}
          </g>
        );
      })}
      {t >= at(1) && <g opacity={r(1, 12)}><rect x={1360} y={280} width={420} height={520} fill="rgba(236,234,228,0.08)" stroke={CHALK} strokeWidth={6} /><ChalkText x={1390} y={340} t={t} at={at(1)} text={mode === "inventory" ? "BRIDGE LIST" : "SECOND LAW"} size={38} color={YEL} />
        {Array.from({ length: Math.floor(8 * (mode === "inventory" ? Math.max(r(1, 30) * 0.4, clamp((t - at(3)) / 60)) : r(1, 20))) }, (_, i) => <line key={i} x1={1390} y1={400 + i * 48} x2={1740} y2={400 + i * 48} stroke={CHALK} strokeWidth={4} opacity={0.6} />)}</g>}
      {mode === "routine" && t >= at(1) && <g opacity={r(1, 12)}>{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${1400 + i * 62} 830 l 14 14 l 26 -30`} stroke={YEL} strokeWidth={6} fill="none" opacity={clamp((t - at(1) - i * 6) / 8)} />)}</g>}
      {mode === "routine" && t >= at(5) && <path d="M 320 700 L 600 540 L 900 600 L 1180 440" stroke={YEL} strokeWidth={6} fill="none" strokeDasharray={`${r(5, 20) * 1200} 1300`} />}
      {mode === "routine" && t >= at(3) && <g opacity={r(3, 10)} transform={`translate(${760} ${430})`}><rect x={0} y={0} width={420} height={230} fill="rgba(20,22,24,0.92)" stroke={YEL} strokeWidth={5} /><ChalkText x={24} y={60} t={t} at={at(3)} text="BRIDGE RECORD" size={36} color={YEL} /><ChalkText x={24} y={120} t={t} at={at(3) + 8} text="INSPECTED · RATED" size={32} /><ChalkText x={24} y={176} t={t} at={at(3) + 16} text="PUBLIC" size={32} color={GREEN} /></g>}
    </Board>
  );
};

/** The chapter card over a flat beat (HTML). */
const ChapterHtml: React.FC<{ t: number; text: string }> = ({ t, text }) => {
  const o = t < 80 ? 1 : Math.max(0, 1 - (t - 80) / 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 150, top: 110, opacity: o, display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 10, height: 56, background: YEL }} />
      <div style={{ fontFamily: "Anton, Poppins, sans-serif", fontSize: 54, letterSpacing: 3, color: "#ffffff", background: "rgba(10,12,14,0.78)", padding: "2px 18px" }}>{text.slice(0, Math.max(0, Math.floor(t * 1.2)))}</div>
    </div>
  );
};

export default Chain;
