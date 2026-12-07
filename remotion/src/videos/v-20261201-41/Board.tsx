// Board (flat, portrait, clay-studio look): the paper side of the Air Midwest story. Modes (params.mode, or `mode`
// when another beat hands over to it):
// - sheet: a giant load sheet on a clipboard, FINE ticked; a floor scale with its dial at zero, NOT WEIGHED; passengers
//   with bags walk past it; each turns into the same grey average figure on the sheet; the total box fills (fig.paper).
// - cable: the airliner's T-tail cut open: the control cable runs back from the cockpit and up the fin to the elevator;
//   a pulse runs along it, the turnbuckle glows red (SET WRONG), a wrench turns, the elevator swings down and stops at a
//   red stop short of its ghosted normal travel, the arc reads the degrees (fig.down).
// - rule: the load sheet again: FAA RULE, the average figures grow taller and their weight bars rise, rows light.
// Figures come only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { AMBER, ANTON, ArrowSvg, Chip, figOf, GREEN, Grid, INK, MONO, moments, ramp, RED, sm, StampHtml, TypeText } from "./ui";

type Params = { mode?: string };
const LINE = "#2b2f36", PAPER = "#f4efe4", GREY = "#8b939b";

/** One average passenger on the sheet: a grey figure `h` tall with a weight bar beside it. */
const Avg: React.FC<{ x: number; y: number; h: number; k: number; bar: number; lit?: boolean }> = ({ x, y, h, k, bar, lit }) => {
  if (k <= 0) return null;
  const c = lit ? AMBER : GREY;
  return (
    <g opacity={sm(k)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * sm(k)})`}>
      <circle cx={0} cy={-h * 0.82} r={h * 0.15} fill={c} />
      <path d={`M ${-h * 0.2} ${-h * 0.62} L ${h * 0.2} ${-h * 0.62} L ${h * 0.16} 0 L ${-h * 0.16} 0 Z`} fill={c} />
      <rect x={h * 0.3} y={-h * bar} width={14} height={h * bar} rx={4} fill={lit ? RED : LINE} opacity={0.8} />
    </g>
  );
};

/** The clipboard load sheet with its rows of average figures and the total box. */
const Sheet: React.FC<{ t: number; drawK: number; figK: (i: number) => number; tall: number; bar: number; litP: boolean; litB: boolean; total?: React.ReactNode; fine: number }> = ({ t, drawK, figK, tall, bar, litP, litB, total, fine }) => (
  <g opacity={sm(drawK)} transform={`translate(0 ${(1 - sm(drawK)) * 60})`}>
    <rect x={90} y={300} width={560} height={960} rx={26} fill="#a8774a" stroke={LINE} strokeWidth={6} />
    <rect x={120} y={350} width={500} height={880} rx={8} fill={PAPER} stroke={LINE} strokeWidth={4} />
    <rect x={270} y={315} width={200} height={70} rx={14} fill="#7d858c" stroke={LINE} strokeWidth={5} />
    <TypeText x={370} y={450} t={t} at={-40} text="LOAD SHEET" size={52} anchor="middle" color={LINE} />
    <TypeText x={150} y={530} t={t} at={-30} text="PASSENGERS" size={44} color={litP ? RED : LINE} />
    {Array.from({ length: 7 }, (_, i) => <Avg key={`p${i}`} x={180 + i * 62} y={680} h={110 * tall} k={figK(i)} bar={bar} lit={litP} />)}
    <TypeText x={150} y={770} t={t} at={-20} text="BAGS" size={44} color={litB ? RED : LINE} />
    {Array.from({ length: 6 }, (_, i) => figK(i) > 0 && (
      <g key={`b${i}`} opacity={sm(figK(i))}>
        <rect x={160 + i * 72} y={800 + 60 * (1 - tall)} width={52} height={60 * tall + 10} rx={8} fill={litB ? AMBER : GREY} />
        <rect x={176 + i * 72} y={790 + 60 * (1 - tall)} width={20} height={12} rx={4} fill={LINE} />
      </g>
    ))}
    <line x1={150} y1={930} x2={590} y2={930} stroke={LINE} strokeWidth={4} strokeDasharray="14 10" />
    <TypeText x={150} y={1000} t={t} at={-10} text="TOTAL" size={44} color={LINE} />
    <rect x={150} y={1030} width={440} height={120} rx={10} fill="#fffaf0" stroke={LINE} strokeWidth={5} />
    {total}
    {fine > 0 && <g opacity={sm(fine)}><text x={590} y={1215} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={48} fill={GREEN} stroke={LINE} strokeWidth={2} paintOrder="stroke">FINE ✓</text></g>}
  </g>
);

const Board: React.FC<SceneProps & { mode?: string; from?: number }> = (p) => {
  const m = motion(p);
  const t = m.t - (p.from ?? 0);
  const mode = p.mode ?? (p.beat.params as Params).mode ?? "sheet";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! - (p.from ?? 0) : 1e9);

  if (mode === "cable") {
    // the tail cut open: nose to the right, the fin on the left, the elevator hinged at the horizontal tail's back edge
    const HX = 250, HY = 560;
    const pulse = ramp(t, e("cable"), 22);
    const stop = 7 * 3; // drawn three times the real angle so the stop reads; the arc's figure is the real one
    const swing = ramp(t, e("control"), 14);
    const ang = stop * swing;
    const ghost = ramp(t, e("control") + 6, 10);
    const wrench = ramp(t, e("maintenance"), 14) * 70;
    const keys: [number, number, number, number][] = [[0, 1.0, 540, 900], [e("elevator"), 1.15, 420, 800], [e("moved"), 1.3, 330, 660]];
    let zoom = keys[0]![1], cx = keys[0]![2], cy = keys[0]![3];
    for (let i = 1; i < keys.length; i++) { const k = ramp(t, keys[i]![0], 16); zoom += (keys[i]![1] - zoom) * k; cx += (keys[i]![2] - cx) * k; cy += (keys[i]![3] - cy) * k; }
    zoom += 0.01 * Math.sin(t / 40);
    const open = ramp(t, e("inside") - 4, 14);
    const rad = (d: number) => (d * Math.PI) / 180;
    const tip = (d: number, r: number): [number, number] => [HX - Math.cos(rad(d)) * r, HY + Math.sin(rad(d)) * r];
    const [ex, ey] = tip(ang, 190), [gx, gy] = tip(stop * 2, 190);
    const cableD = `M 1040 1120 L 420 1120 L 330 1000 L 300 700 L ${HX + 10} ${HY + 40}`;
    const pt = (k: number): [number, number] => {
      const P: [number, number][] = [[1040, 1120], [420, 1120], [330, 1000], [300, 700], [HX + 10, HY + 40]];
      const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i]![0], q[1] - P[i]![1]));
      let d = k * L.reduce((a, b) => a + b, 0);
      for (let i = 0; i < L.length; i++) { if (d <= L[i]!) { const u = d / L[i]!; return [P[i]![0] + (P[i + 1]![0] - P[i]![0]) * u, P[i]![1] + (P[i + 1]![1] - P[i]![1]) * u]; } d -= L[i]!; }
      return P[P.length - 1]!;
    };
    const [px, py] = pt(pulse);
    const html = (
      <>
        <Chip t={t} at={e("inside")} text="INSIDE THE TAIL" top={300} size={46} color={INK} border={AMBER} />

      </>
    );
    return (
      <Grid t={t} zoom={zoom} cx={cx} cy={cy} html={html} tag="principle">
        {/* the sky behind the tail, and a cloud bank, so the frame is never bare */}
        <rect x={40} y={380} width={1000} height={940} rx={40} fill="#5d7286" opacity={0.55} />
        {Array.from({ length: 7 }, (_, i) => <ellipse key={`cl${i}`} cx={((120 + i * 170 + t * 0.6) % 1100)} cy={430 + (i % 3) * 120} rx={130} ry={44} fill="#c9d3dc" opacity={0.45} />)}
        {/* the fuselage's back half and the fin, in section */}
        <path d="M 1300 980 Q 700 960 470 940 L 300 520 L 210 520 L 300 1000 Q 360 1220 520 1230 L 1300 1230" fill={`rgba(255,255,255,${0.25 + 0.35 * open})`} stroke={LINE} strokeWidth={7} />
        {/* the horizontal tail on top of the fin */}
        <rect x={HX} y={HY - 22} width={260} height={44} rx={18} fill="#e9ecef" stroke={LINE} strokeWidth={6} />
        {/* the ghosted normal travel, then the elevator itself */}
        {ghost > 0 && <line x1={HX} y1={HY} x2={gx} y2={gy} stroke={GREY} strokeWidth={30} strokeLinecap="round" opacity={0.35 * ghost} strokeDasharray="10 12" />}
        <line x1={HX} y1={HY} x2={ex} y2={ey} stroke={t >= e("elevator") ? AMBER : "#c8cdd2"} strokeWidth={34} strokeLinecap="round" />
        <line x1={HX} y1={HY} x2={ex} y2={ey} stroke={LINE} strokeWidth={5} strokeLinecap="round" />
        <circle cx={HX} cy={HY} r={14} fill={LINE} />
        {/* the red stop and the arc with the real angle */}
        {swing > 0 && (() => {
          const [sx, sy] = tip(stop, 240);
          const a0 = tip(0, 130), a1 = tip(ang, 130);
          return (
            <g>
              <line x1={sx - 26} y1={sy - 8} x2={sx + 26} y2={sy + 8} stroke={RED} strokeWidth={14} strokeLinecap="round" />
              <path d={`M ${a0[0]} ${a0[1]} A 130 130 0 0 0 ${a1[0]} ${a1[1]}`} stroke={RED} strokeWidth={8} fill="none" />
            </g>
          );
        })()}
        {t >= e("degrees") - 6 && <text x={HX - 40} y={HY + 210} textAnchor="middle" fontFamily={ANTON} fontSize={96} fill={RED} stroke={LINE} strokeWidth={4} paintOrder="stroke">{countText(figOf(p, "down"), ramp(t, e("degrees") - 6, 10))}°</text>}
        <TypeText x={HX + 40} y={HY - 60} t={t} at={e("elevator")} text="ELEVATOR" size={50} color={AMBER} />
        {/* the cable from the cockpit, its pulse, the turnbuckle and the wrench */}
        <path d={cableD} stroke={LINE} strokeWidth={9} fill="none" strokeLinejoin="round" />
        <path d={cableD} stroke={AMBER} strokeWidth={4} fill="none" strokeLinejoin="round" opacity={open} />
        {pulse > 0 && pulse < 1 && <circle cx={px} cy={py} r={20} fill={GREEN} opacity={0.9} />}
        <rect x={302} y={790} width={44} height={110} rx={10} fill={t >= e("wrong") ? RED : GREY} stroke={LINE} strokeWidth={5} />
        <TypeText x={380} y={850} t={t} at={e("wrong")} text="SET WRONG" size={50} color={RED} />
        <g transform={`rotate(${-30 + wrench} 324 845)`} opacity={ramp(t, e("maintenance") - 4, 6)}>
          <rect x={324} y={833} width={210} height={24} rx={10} fill="#6d767e" stroke={LINE} strokeWidth={4} />
          <circle cx={534} cy={845} r={30} fill="none" stroke="#6d767e" strokeWidth={16} />
        </g>
        {t < e("moved") - 10 && <TypeText x={520} y={1080} t={t} at={e("cable")} text="CABLE" size={48} color={LINE} />}
        <ArrowSvg x1={980} y1={1170} x2={760} y2={1170} k={ramp(t, e("cable"), 10)} color={GREEN} w={10} />
      </Grid>
    );
  }

  // the gate and the load sheet (sheet), or the sheet alone after the rule (rule)
  const rule = mode === "rule";
  const drawK = rule ? ramp(t, 0, 8) : ramp(t, -6, 10);
  const avgAt = rule ? -10 : e("averages") - 4;
  const figK = (i: number) => ramp(t, avgAt + i * 3, 8);
  const tall = rule ? 1 + 0.18 * ramp(t, e("raised"), 18) : 1;
  const bar = rule ? 0.45 + 0.3 * ramp(t, e("raised"), 18) : 0.45;
  const got = e("averages") + 8;
  const total = !rule && t >= got - 4 ? (
    <text x={370} y={1125} textAnchor="middle" fontFamily={ANTON} fontSize={90} fill={LINE}>{countText(figOf(p, "paper"), ramp(t, got - 4, 10))}</text>
  ) : null;
  const keys: [number, number, number, number][] = rule
    ? [[0, 1.12, 400, 840], [e("raised"), 1.2, 390, 800]]
    : [[0, 1.05, 560, 860], [e("passengers"), 1.08, 560, 870], [e("load"), 1.1, 470, 860]];
  let zoom = keys[0]![1], cx = keys[0]![2], cy = keys[0]![3];
  for (let i = 1; i < keys.length; i++) { const k = ramp(t, keys[i]![0], 16); zoom += (keys[i]![1] - zoom) * k; cx += (keys[i]![2] - cx) * k; cy += (keys[i]![3] - cy) * k; }
  zoom += 0.01 * Math.sin(t / 40);
  const walkers = rule ? [] : [0, 1, 2, 3];
  const html = (
    <>
      {!rule && <Chip t={t} at={-20} text="THE LOAD SHEET" top={290} size={44} color={INK} border={AMBER} />}
      {!rule && t >= e("weighed") && t < e("averages") && <StampHtml t={t} at={e("weighed")} text="NOT WEIGHED" x={560} y={700} size={60} rot={6} />}
      {!rule && <Chip t={t} at={e("averages")} text="AVERAGE WEIGHTS" top={380} size={44} color={INK} border={GREY} />}
      {rule && t >= e("FAA") && <StampHtml t={t} at={e("FAA")} text="FAA RULE" x={300} y={980} size={76} rot={-6} />}
      {rule && <Chip t={t} at={e("raised")} text="HEAVIER AVERAGES" top={290} size={46} color={INK} border={RED} />}
    </>
  );
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} html={html} tag={rule ? "principle" : "principle"}>
      <Sheet t={t} drawK={drawK} figK={figK} tall={tall} bar={bar} litP={rule && t >= e("passengers")} litB={rule && t >= e("bags")} total={total} fine={rule ? 0 : ramp(t, 2, 8)} />
      {!rule && (
        <g>
          {/* the gate window: the grey morning and the airliner waiting outside */}
          <rect x={690} y={360} width={350} height={560} rx={18} fill="#8d98a3" stroke={LINE} strokeWidth={8} />
          <rect x={690} y={720} width={350} height={200} fill="#6f7f5e" />
          <rect x={690} y={760} width={350} height={40} fill="#4b5157" />
          {Array.from({ length: 4 }, (_, i) => <ellipse key={`wc${i}`} cx={720 + ((i * 110 + t * 0.4) % 360)} cy={420 + (i % 2) * 70} rx={70} ry={22} fill="#c9d3dc" opacity={0.7} />)}
          <g transform="translate(860 745)">
            <rect x={-130} y={-22} width={260} height={34} rx={17} fill="#eef1f4" stroke={LINE} strokeWidth={4} />
            <path d="M -120 -18 L -150 -90 L -118 -90 L -95 -20 Z" fill="#eef1f4" stroke={LINE} strokeWidth={4} />
            <rect x={-170} y={-96} width={80} height={10} fill="#eef1f4" stroke={LINE} strokeWidth={3} />
            <rect x={-40} y={0} width={110} height={14} fill="#d3d9df" stroke={LINE} strokeWidth={3} />
            {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-90 + i * 28} y={-12} width={12} height={10} fill="#ffd58a" />)}
          </g>
          <line x1={865} y1={360} x2={865} y2={920} stroke={LINE} strokeWidth={8} />
          <TypeText x={710} y={980} t={t} at={-20} text="GATE" size={44} color={INK} />
          {/* the floor scale, its dial at zero */}
          <rect x={720} y={1180} width={260} height={50} rx={10} fill="#6d767e" stroke={LINE} strokeWidth={5} />
          <circle cx={850} cy={1100} r={70} fill="#fffaf0" stroke={LINE} strokeWidth={6} />
          <line x1={850} y1={1100} x2={850 + Math.sin(Math.sin(t / 9) * 0.03) * 55} y2={1045} stroke={RED} strokeWidth={6} strokeLinecap="round" />
          <line x1={850} y1={1170} x2={850} y2={1180} stroke={LINE} strokeWidth={10} />
          {/* passengers with their bags walk past it toward the plane, never stopping */}
          {walkers.map((i) => {
            const start = e("passengers") - 30 + i * 22;
            const k = Math.max(0, (t - start) / 120);
            if (t < start - 200) return null;
            const x = 1000 - 480 * Math.min(1.2, Math.max(-0.1, k)) ;
            const step = Math.sin((t - start) / 4 + i) * 14;
            return (
              <g key={i} opacity={x < 760 ? Math.max(0, (x - 660) / 100) : 1}>
                <Char x={x} y={1300} s={100} face="neutral" top={["#5b6b82", "#8a7a68", "#4f6b5c", "#6e5b7a"][i]} armL={[-10 + step, 0]} armR={[10 - step, 20]} />
                {t >= e("bags") - 4 && <rect x={x + 30} y={1105 + Math.abs(step) * 0.4} width={66} height={58} rx={8} fill="#6b5640" stroke={LINE} strokeWidth={4} />}
              </g>
            );
          })}
        </g>
      )}
      {rule && <rect x={-400} y={-400} width={2000} height={2800} fill={`rgba(255,59,48,${0.12 * Math.max(0, 1 - Math.abs(t - e("FAA")) / 6)})`} />}
    </Grid>
  );
};
export default Board;
