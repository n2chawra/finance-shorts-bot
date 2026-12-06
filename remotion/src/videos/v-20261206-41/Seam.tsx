// Seam (flat, night-grid): the lap joint in the Boeing's skin. Modes (params.mode):
//   joint  two skin panels slide together and overlap, the glue spreads between them, rivets punch through both;
//   glue   the glue cracks and peels out of the joint, a dark gap opens, GLUE GONE;
//   pump   the fuselage as a ring with the cabin floor and seats, the flight counter landing on its figure, the ring
//          swelling under pressure arrows and shrinking back, the seam at its top flexing;
//   crack  close along the rivet row: red hairline cracks grow out of the holes and link from rivet to rivet.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, ArrowSvg, Chip, figOf, Grid, ICE, INK, k01, moments, RED, sm, StampHtml, TypeText } from "./ui";

type Params = { mode?: string };
const SKIN = "#c9d1da", SKIN_D = "#8d98a5", GLUE = "#f2c230", RIVET = "#e8edf2";

/** The joint in section: upper panel from the left, lower panel from the right, overlap in the middle. */
const Joint: React.FC<{ t: number; inU: number; inL: number; glue: number; rivets: number[]; peel: number; gap: number; hit?: number }> = ({ t, inU, inL, glue, rivets, peel, gap, hit }) => {
  const y = 760, th = 46;
  const ux = -700 + 760 * inU; // upper panel's right end goes from off screen to 900
  const lx = 1700 - 1520 * inL; // lower panel's left end comes to 180
  const ov0 = 300, ov1 = 860;
  return (
    <Alive x={540} y={820} hit={hit}>
      <g transform={`translate(540 ${y + th}) scale(1.6) translate(-540 ${-(y + th)})`}>
        {/* the frame under the skin */}
        <rect x={120} y={y + th * 2 + 30} width={840} height={60} rx={8} fill="#3a4553" stroke={INK} strokeWidth={4} />
        {/* lower panel */}
        <rect x={lx} y={y + th + gap} width={900} height={th} fill={SKIN_D} stroke={INK} strokeWidth={5} />
        {/* glue between them */}
        {glue > 0 && (
          <g>
            {Array.from({ length: 14 }, (_, i) => {
              const x0 = ov0 + ((ov1 - ov0) * i) / 14;
              const fall = peel * (60 + 50 * Math.sin(i * 1.7)) * k01(peel * 2 - (i % 3) * 0.2);
              const rot = peel * 30 * Math.sin(i * 2.3);
              return <rect key={i} x={x0} y={y + th - 4 + fall + gap * 0.5} width={((ov1 - ov0) / 14) * k01(glue * 14 - i + 1)} height={10}
                fill={GLUE} opacity={1 - peel * 0.7} transform={`rotate(${rot} ${x0} ${y + th + fall})`} />;
            })}
          </g>
        )}
        {/* upper panel */}
        <rect x={ux - 900} y={y} width={900} height={th} fill={SKIN} stroke={INK} strokeWidth={5} />
        {/* rivets: a head on top, a shank through both panels, a tail under */}
        {rivets.map((k, i) => {
          if (k <= 0) return null;
          const x = 380 + i * 200;
          const drop = (1 - sm(k)) * -160;
          return (
            <g key={i} transform={`translate(0 ${drop})`} opacity={k01(k * 3)}>
              <rect x={x - 9} y={y - 6} width={18} height={th * 2 + 12 + gap} fill={RIVET} stroke={INK} strokeWidth={3} />
              <ellipse cx={x} cy={y - 6} rx={26} ry={14} fill={RIVET} stroke={INK} strokeWidth={4} />
              <ellipse cx={x} cy={y + th * 2 + 6 + gap} rx={20} ry={9} fill={RIVET} stroke={INK} strokeWidth={3} />
            </g>
          );
        })}
        {gap > 0 && <rect x={ov0} y={y + th} width={ov1 - ov0} height={gap} fill="#07090c" opacity={0.9} />}
        <circle cx={540} cy={y + th} r={4} fill={INK} opacity={0.2 + 0.1 * Math.sin(t / 6)} />
      </g>
    </Alive>
  );
};

/** The fuselage ring in section: skin, floor, seats, and the seam at its upper left. */
const Ring: React.FC<{ t: number; swell: number; flex: number; arrows: number }> = ({ t, swell, flex, arrows }) => {
  const cx = 540, cy = 840, r = 390 * (1 + 0.06 * swell);
  const seamA = -2.2; // upper left
  const sx = cx + Math.cos(seamA) * r, sy = cy + Math.sin(seamA) * r;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#16202c" stroke={SKIN} strokeWidth={22} />
      <rect x={cx - r * 0.86} y={cy + r * 0.25} width={r * 1.72} height={16} fill="#5a6573" />
      {Array.from({ length: 6 }, (_, i) => {
        const x = cx - r * 0.7 + i * r * 0.28 + (i >= 3 ? r * 0.1 : 0);
        return (
          <g key={i}>
            <rect x={x} y={cy + r * 0.1} width={r * 0.2} height={r * 0.15} rx={8} fill="#2f5fa8" stroke={INK} strokeWidth={3} />
            <rect x={x} y={cy - r * 0.12} width={r * 0.06} height={r * 0.24} rx={5} fill="#3b6fc0" stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const r0 = r * 0.78, r1 = r * 0.78 + 160 * arrows;
        return <ArrowSvg key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} k={arrows} color={AMBER} w={10} />;
      })}
      {/* the seam: a short double line that opens and closes */}
      <g transform={`translate(${sx} ${sy}) rotate(${(seamA * 180) / Math.PI + 90})`}>
        <rect x={-46} y={-14 - 10 * flex} width={92} height={10} fill={RED} opacity={0.6 + 0.4 * flex} />
        <rect x={-46} y={4 + 10 * flex} width={92} height={10} fill={RED} opacity={0.6 + 0.4 * flex} />
      </g>
      <circle cx={sx} cy={sy} r={60 + 8 * Math.sin(t / 5)} fill="none" stroke={RED} strokeWidth={5} opacity={0.7} />
    </g>
  );
};

/** A close strip of skin with a row of rivet holes and red cracks growing between them. */
const Strip: React.FC<{ t: number; grow: number; link: number; flex: number }> = ({ t, grow, link, flex }) => {
  const y = 760, xs = [150, 330, 510, 690, 870];
  return (
    <g transform={`translate(0 ${-8 * flex})`}>
      <rect x={-60} y={y - 260} width={1200} height={1000} fill={SKIN} stroke={INK} strokeWidth={5} />
      {[y + 330, y + 560].map((yy, j) => <g key={j}><line x1={-60} y1={yy} x2={1140} y2={yy} stroke={SKIN_D} strokeWidth={4} />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-20 + i * 100} cy={yy} r={14} fill={RIVET} stroke={SKIN_D} strokeWidth={3} />)}</g>)}
      <rect x={-60} y={y + 120} width={1200} height={140} fill={SKIN_D} opacity={0.6} />
      <line x1={-60} y1={y + 120} x2={1140} y2={y + 120} stroke={INK} strokeWidth={5} />
      {xs.map((x, i) => {
        const g = k01(grow * 5 - i * 0.8);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={34} fill={RIVET} stroke={INK} strokeWidth={5} />
            <circle cx={x} cy={y} r={12} fill={SKIN_D} />
            {g > 0 && <path d={`M ${x + 34} ${y} l ${30 * g} ${-6 * g} l ${25 * g} ${8 * g}`} stroke={RED} strokeWidth={6} fill="none" />}
            {g > 0 && <path d={`M ${x - 34} ${y} l ${-30 * g} ${5 * g} l ${-20 * g} ${-7 * g}`} stroke={RED} strokeWidth={6} fill="none" />}
            {i < xs.length - 1 && link > 0 && (
              <line x1={x + 34} y1={y} x2={x + 34 + (180 - 68) * k01(link * 4 - i)} y2={y} stroke={RED} strokeWidth={7} opacity={0.9 + 0.1 * Math.sin(t / 3)} />
            )}
          </g>
        );
      })}
    </g>
  );
};

/** The jet's side above the cutaway: windows, the seam marked, leader lines down to the cutaway box. */
const Context: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path d="M -200 420 L 860 420 Q 1080 420 1120 520 Q 1080 620 860 620 L -200 620 Z" fill="#eef0f2" stroke={INK} strokeWidth={6} />
    <rect x={-200} y={570} width={1300} height={16} fill="#d0463a" />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-120 + i * 110} y={512} width={40} height={50} rx={16} fill="#1b2433" />)}
    <line x1={-200} y1={470} x2={1000} y2={470} stroke="#8d98a5" strokeWidth={4} />
    <rect x={330} y={455} width={260} height={30} fill="none" stroke={RED} strokeWidth={6} opacity={0.75 + 0.25 * Math.sin(t / 5)} />
    <line x1={330} y1={485} x2={80} y2={660} stroke={RED} strokeWidth={4} strokeDasharray="14 10" />
    <line x1={590} y1={485} x2={1000} y2={660} stroke={RED} strokeWidth={4} strokeDasharray="14 10" />
    <rect x={80} y={660} width={920} height={560} rx={18} fill="#0b1118" stroke={RED} strokeWidth={6} />
  </g>
);

/** The cabin seen past the drawing: rows of seat backs on the floor, filling the lower frame. */
const Rows: React.FC<{ t: number; y?: number }> = ({ t, y = 1260 }) => (
  <g opacity={0.9}>
    <rect x={-300} y={y} width={1680} height={900} fill="#141c27" />
    {Array.from({ length: 4 }, (_, j) => Array.from({ length: 9 }, (_, i) => {
      const x = -160 + i * 170 + (j % 2) * 60, yy = y + 40 + j * 130, sc = 1 + j * 0.25;
      return <rect key={`${i}-${j}`} x={x} y={yy} width={110 * sc} height={110 * sc} rx={22} fill={j % 2 ? "#2a4f8c" : "#2f5fa8"} stroke={INK} strokeWidth={3} opacity={0.85 + 0.05 * Math.sin(t / 9 + i)} />;
    }))}
  </g>
);

const Seam: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "joint";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (at: number, len = 12) => sm((t - at) / len);
  const end = Math.max(m.end, 30);

  if (mode === "joint" || mode === "glue") {
    const joint = mode === "joint";
    const inU = joint ? 0.82 + 0.18 * r(e("Its") - 6, 14) : 1;
    const inL = joint ? 0.66 + 0.34 * r(e("overlapped") - 6, 14) : 1;
    const glue = joint ? r(e("glue"), 16) : 1;
    const rv = (i: number) => (joint ? r(e("rivets") + i * 5, 8) : 1);
    const peel = joint ? 0 : r(e("glue"), 22);
    const gap = joint ? 0 : 26 * r(e("glue") + 6, 16);
    const zoom = joint ? 1 + 0.12 * r(e("glue"), 20) - 0.08 * r(e("rivets"), 20) : 1.08 + 0.14 * r(e("glue"), 18);
    return (
      <Grid t={t} zoom={zoom} cx={540} cy={820 - 30 * r(0, end)} tag="principle"
        html={<>
          <Chip t={t} at={joint ? e("overlapped") : -40} text="LAP JOINT · UPPER SKIN" top={300} size={46} border={ICE} />
          {!joint && t >= e("go") && <StampHtml t={t} at={e("go")} text="GLUE GONE" x={250} y={1100} size={84} />}
        </>}>
        <Rows t={t} />
        <Context t={t} />
        <Joint t={t} inU={inU} inL={inL} glue={glue} rivets={[0, 1, 2].map(rv)} peel={peel} gap={gap} hit={joint ? e("rivets") : e("glue")} />
        {joint && <TypeText x={640} y={760} t={t} at={e("glue")} text="GLUE" size={52} color={GLUE} />}
        {joint && <TypeText x={420} y={1080} t={t} at={e("rivets")} text="RIVETS" size={52} color={INK} />}
        {!joint && <TypeText x={470} y={1010} t={t} at={e("glue") + 10} text="GAP" size={52} color={RED} />}
      </Grid>
    );
  }
  if (mode === "pump") {
    const flown = e("flights");
    const cnt = r(e("flew"), Math.max(8, flown - e("flew")));
    const cyc = t >= e("pumping") ? 0.5 - 0.5 * Math.cos(((t - e("pumping")) / 16) * Math.PI * 2) : 0;
    const zoom = 1.08 - 0.12 * r(e("balloon"), 18);
    return (
      <Grid t={t} zoom={zoom} cx={540} cy={800} tag="principle"
        html={
          <div style={{ position: "absolute", left: 70, top: 300, background: "rgba(8,12,18,0.9)", border: `4px solid ${AMBER}`, borderRadius: 8, padding: "8px 26px" }}>
            <div style={{ fontFamily: "'Courier Prime', monospace", fontWeight: 700, fontSize: 44, letterSpacing: 3, color: INK }}>FLIGHTS FLOWN</div>
            <div style={{ fontFamily: "Anton, Poppins, sans-serif", fontSize: 100, color: AMBER, lineHeight: 1.1 }}>{countText(figOf(p, "flights"), cnt)}</div>
          </div>
        }>
        <Rows t={t} y={1300} />
        <Ring t={t} swell={cyc} flex={cyc} arrows={t >= e("pumping") ? 0.4 + 0.6 * cyc : 0} />
        <TypeText x={540} y={1260} t={t} at={e("pumping")} text="PRESSURISED" size={50} color={AMBER} anchor="middle" />
        <TypeText x={250} y={500} t={t} at={e("balloon")} text="SEAM FLEXES" size={46} color={RED} />
      </Grid>
    );
  }
  // crack
  const pulse = 0.5 - 0.5 * Math.cos((t / 14) * Math.PI * 2);
  return (
    <Grid t={t} zoom={1.12 + 0.1 * r(e("cracks"), 14) - 0.06 * r(e("rivet"), 14)} cx={520 + 40 * r(0, end)} cy={780} tag="principle"
      html={<>
        <Chip t={t} at={-40} text="RIVET ROW · UPPER SEAM" top={300} size={46} border={ICE} />
        <Chip t={t} at={e("cracks")} text="FATIGUE CRACKS" top={1180} size={52} color={RED} border={RED} />
      </>}>
      <Strip t={t} grow={r(e("pushed"), Math.max(10, e("cracks") - e("pushed") + 8))} link={r(e("rivet") - 4, 20)} flex={pulse} />
    </Grid>
  );
};
export default Seam;
