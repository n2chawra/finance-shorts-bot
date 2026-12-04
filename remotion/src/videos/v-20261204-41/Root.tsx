// Root (flat, portrait, investigator's desk look): the propeller blade's root cut open on the desk. crack mode: the
// blade drawn whole, a red break line across its root, the section of the root opens, tiny corrosion pits on the
// bore's wall under a magnifier ring, a thin crack starts at them and creeps a step at each tally mark, then spreads
// across most of the root. check mode: the maker's job card, an inspection beam sweeps the bore and passes over the
// pits without lighting them, a pad polishes the bore, the pits turn red (NOT FOUND), the hidden crack glows under
// the polish and the card stamps BACK IN SERVICE. No figures.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AMBER, Chip, Grid, INK, k01, moments, ramp, RED, StampHtml, TypeText } from "./ui";

const METAL = "#c7ccd1", METAL_D = "#8e959c", BORE = "#3d3a36", GREEN = "#2fa86a", DARK = "#1f1b16";
// the section of the root: outer shank and the bore inside it
const SX = 230, SY = 700, SW = 620, SH = 560, BX = 440, BW = 200;
const PITS: [number, number][] = [[BX + 4, 880], [BX + 2, 905], [BX + 6, 930], [BX + 3, 950], [BX + 5, 972]];
const CRACK: [number, number][] = [[BX, 925], [400, 935], [362, 922], [322, 940], [290, 930], [262, 944]];

/** The crack drawn to share k of its length. */
function crackPath(k: number): string {
  const n = CRACK.length - 1, upto = k * n;
  let d = `M ${CRACK[0]![0]} ${CRACK[0]![1]}`;
  for (let i = 1; i <= n; i++) {
    const f = k01(upto - (i - 1));
    if (f <= 0) break;
    const a = CRACK[i - 1]!, b = CRACK[i]!;
    d += ` L ${a[0] + (b[0] - a[0]) * f} ${a[1] + (b[1] - a[1]) * f}`;
  }
  return d;
}

const Root: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as { mode?: string }).mode ?? "crack";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const crack = mode === "crack";

  // the camera: [frame, zoom, cx, cy]
  const keys: [number, number, number, number][] = crack
    ? [[0, 1.0, 540, 820], [e("corrosion"), 1.28, 470, 930], [e("flight"), 1.05, 540, 900]]
    : [[0, 1.0, 540, 820], [e("saw"), 1.28, 470, 930], [e("flying"), 1.04, 540, 860]];
  let zoom = keys[0]![1], cx = keys[0]![2], cy = keys[0]![3];
  for (let i = 1; i < keys.length; i++) { const k = ramp(t, keys[i]![0], 16); zoom += (keys[i]![1] - zoom) * k; cx += (keys[i]![2] - cx) * k; cy += (keys[i]![3] - cy) * k; }
  zoom += 0.01 * Math.sin(t / 40);

  const open = crack ? ramp(t, e("Tiny"), 14) : 1;
  const pitK = crack ? ramp(t, e("corrosion"), 10) : 1;
  // the crack: starts on "crack", steps at each tally tick, spreads on "flight"
  const ticks = crack ? Math.max(0, Math.min(4, Math.floor((t - e("grew")) / 6) + 1)) : 4;
  const crackK = crack
    ? (t < e("crack") ? 0 : 0.12 * ramp(t, e("crack"), 8) + (t >= e("grew") ? 0.13 * ticks : 0) + 0.3 * ramp(t, e("flight"), 18))
    : 0.75;
  const beamY = !crack ? 760 + 440 * k01((t - e("checks")) / 50) : -1;
  const beamOn = !crack && t >= e("checks");
  const polish = !crack ? ramp(t, e("repairs"), 16) : 0;
  const pitsRed = !crack ? ramp(t, e("pits"), 8) : 0;
  const glowCrack = !crack ? ramp(t, e("cracked"), 10) : 1;
  const breakK = crack ? ramp(t, e("break"), 8) : 0;

  const html = crack ? (
    <>
      <Chip t={t} at={-20} text="THE BLADE'S ROOT · CUT OPEN" top={290} size={44} color={INK} border={AMBER} />
      <Chip t={t} at={e("pits")} text="CORROSION PITS" top={1170} left={90} size={50} color={AMBER} border={AMBER} hit={e("pits")} />
      <Chip t={t} at={e("flight")} text="FATIGUE CRACK" top={1250} left={90} size={50} color={RED} border={RED} hit={e("flight")} />
    </>
  ) : (
    <>
            <Chip t={t} at={e("maker")} text="PROPELLER MAKER · JOB CARD" top={290} hit={e("checks")} size={44} color={INK} border={INK} />
      {t >= e("pits") && <StampHtml t={t} at={e("pits")} text="NOT FOUND" x={560} y={1060} size={70} />}
      {t >= e("flying") && <StampHtml t={t} at={e("flying")} text="BACK IN SERVICE" x={110} y={1220} size={64} color="#2c5aa0" rot={-4} />}
    </>
  );
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} html={html} tag="reported">
      {/* the whole blade on the desk, root at the left; a red break line across the root */}
      <g opacity={ramp(t, -10, 10)}>
        <path d="M 150 520 L 250 500 L 920 470 Q 960 490 920 520 L 250 560 Z" fill={METAL} stroke={DARK} strokeWidth={4} />
        <rect x={110} y={505} width={60} height={70} rx={10} fill={METAL_D} stroke={DARK} strokeWidth={4} />
        <TypeText x={560} y={450} t={t} at={-8} text="PROPELLER BLADE" size={44} color={DARK} anchor="middle" />
        {breakK > 0 && <line x1={235} y1={480 - 20 * breakK} x2={225} y2={600 + 20 * breakK} stroke={RED} strokeWidth={10} strokeDasharray="22 10" />}
        {/* the leader from the root down to the section */}
        <line x1={200} y1={580} x2={SX + 40} y2={SY - 10} stroke={DARK} strokeWidth={4} strokeDasharray="12 10" opacity={open} />
      </g>
      {/* the section of the root, opening */}
      <g opacity={open} transform={`translate(${SX + SW / 2} ${SY + SH / 2}) scale(${0.6 + 0.4 * open}) translate(${-(SX + SW / 2)} ${-(SY + SH / 2)})`}>
        <rect x={SX} y={SY} width={SW} height={SH} rx={40} fill={METAL} stroke={DARK} strokeWidth={5} />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={SX + 20} y1={SY + 40 + i * 60} x2={SX + SW - 20} y2={SY + 40 + i * 60} stroke={METAL_D} strokeWidth={2} opacity={0.5} />)}
        {/* the bore */}
        <rect x={BX} y={SY + 40} width={BW} height={SH - 80} rx={30} fill={BORE} />
        <rect x={BX} y={SY + 40} width={BW} height={SH - 80} rx={30} fill="#e9eef2" opacity={0.35 * polish} />
        <TypeText x={BX + BW / 2} y={SY + 90} t={t} at={crack ? e("Tiny") : -10} text="BORE" size={44} color={INK} anchor="middle" />
        {/* the pits on the bore wall */}
        {PITS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={8 * pitK} fill={pitsRed > 0 ? RED : DARK} opacity={pitK} />
        ))}
        {crack && pitK > 0 && <circle cx={BX + 4} cy={925} r={70 + 6 * Math.sin(t / 8)} fill="none" stroke={AMBER} strokeWidth={8} opacity={pitK} />}
        {/* the crack */}
        {crackK > 0 && <path d={crackPath(crackK)} fill="none" stroke={RED} strokeWidth={7} strokeLinejoin="round" opacity={glowCrack} />}
        {!crack && glowCrack > 0 && <path d={crackPath(crackK)} fill="none" stroke={RED} strokeWidth={20} opacity={0.25 * glowCrack} />}
        {/* the inspection beam: a green line sweeping down the bore that never lights the pits */}
        {beamOn && beamY < SY + SH - 40 && <rect x={BX + 20} y={beamY} width={BW - 40} height={10} fill={GREEN} opacity={0.9} />}
        {beamOn && <rect x={BX + BW / 2 - 14} y={SY - 140} width={28} height={Math.max(0, beamY - SY + 140)} fill={GREEN} opacity={0.35} />}
        {/* the polishing pad */}
        {!crack && polish > 0 && polish < 1 && <circle cx={BX + BW / 2 + 40 * Math.sin(t / 2)} cy={1000 + 30 * Math.cos(t / 3)} r={55} fill="#d8cdb2" stroke={DARK} strokeWidth={4} />}
      </g>
      {/* the flight tally: one mark per flight, the crack a step longer each time */}
      {crack && t >= e("grew") && (
        <g>
          <TypeText x={700} y={680} t={t} at={e("grew")} text="FLIGHTS" size={44} color={DARK} />
          {Array.from({ length: ticks }, (_, i) => <line key={i} x1={720 + i * 34} y1={600} x2={720 + i * 34 - 6} y2={540} stroke={DARK} strokeWidth={9} strokeLinecap="round" />)}
        </g>
      )}
      {/* the job card */}
      {!crack && (
        <g opacity={ramp(t, e("maker"), 10)} transform={`translate(0 ${30 * (1 - ramp(t, e("maker"), 10))})`}>
          <rect x={560} y={490} width={420} height={170} rx={10} fill="#f1ead9" stroke={DARK} strokeWidth={4} />
          <TypeText x={590} y={560} t={t} at={e("checks")} text="CHECKED" size={44} color={DARK} />
          <TypeText x={590} y={630} t={t} at={e("repairs")} text="POLISHED" size={44} color={DARK} />
          <rect x={900} y={520} width={46} height={46} fill="none" stroke={DARK} strokeWidth={4} />
          {t >= e("checks") + 20 && <path d="M 906 540 L 920 558 L 944 524" fill="none" stroke={GREEN} strokeWidth={8} />}
        </g>
      )}
    </Grid>
  );
};
export default Root;
