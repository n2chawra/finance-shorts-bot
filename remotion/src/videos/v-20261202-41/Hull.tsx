// Hull (flat, the cross-section recipe: engineer's paper, black line, blue accent, red only for the failure).
//   hatch  El Faro's side cutaway draws on (decks, trailers in the holds); push in on a small hatch on the deck
//          above a cargo hold, its lid up; OPEN stamps red; a dashed line to the bridge: NOT SEEN; seawater runs
//          across that deck, drops through the hatch and the hold's water rises over the trailers;
//   lean   the whole cutaway tilts and the hold's water runs to the low side, LIST; the engine room lights up;
//          cut to the oil tank under the engine: it tilts, the oil slides to the low end, the pump's intake
//          sucks air and the OIL PRESSURE needle falls into the red (a general principle, drawn tilted more).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AbsoluteFill } from "remotion";
import { DisasterLookProvider, HonestyTag, LookBackground, Texture } from "../../disaster/index";
import { ANTON, BLUE, H, k01, moments, MONO, RECIPE, RED, sm, typed, W } from "./world";

type Params = { mode?: string };
const INKC = "#14181c";
const SEA = "#3f86c8";

const Txt: React.FC<{ x: number; y: number; t: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end" }> = ({ x, y, t, at, text, size = 48, color = INKC, anchor = "start" }) => {
  const s = typed(text, t, at, 1.8);
  if (!s) return null;
  return <text x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={size * 0.05} stroke="rgba(255,255,255,0.95)" strokeWidth={7} paintOrder="stroke">{s}</text>;
};

/** A trailer in a hold, side view. */
const Trailer: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 110 }) => (
  <g>
    <rect x={x} y={y - 52} width={w} height={44} fill="#d9dde2" stroke={INKC} strokeWidth={3} />
    <circle cx={x + w * 0.75} cy={y - 4} r={8} fill={INKC} />
    <circle cx={x + w * 0.9} cy={y - 4} r={8} fill={INKC} />
  </g>
);

/** The hull in side cutaway (bow right). Coordinates in a 1080-wide frame. */
const HULL = "M 70 560 L 960 560 Q 1010 560 1020 600 L 990 820 Q 980 900 900 900 L 150 900 Q 80 900 70 840 Z";

const Hull: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hatch";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const cue = (a: number, len = 14) => sm((t - a) / len);

  // ------------------------------------------------ the camera (zoom ≤ 1.3 about cx, cy)
  let zoom = 1, cx = W / 2, cy = 780;
  if (mode === "hatch") {
    const z = cue(e("hatch"), 16), back = cue(e("poured"), 20);
    zoom = 1 + 0.3 * z - 0.12 * back + 0.02 * Math.sin(t / 40);
    cx = W / 2 + (480 - W / 2) * z - 20 * back; cy = 780 + (-40) * z + 30 * back;
  } else {
    zoom = 1.05 + 0.03 * Math.sin(t / 50) + 0.0006 * t; cy = 760;
  }
  const detail = mode === "lean" && t >= e("engine's");

  // ------------------------------------------------ the cutaway
  const draw = mode === "hatch" ? cue(0, 22) : 1;
  const lid = mode === "hatch" ? 0.55 + 0.1 * Math.sin(t / 9) : 0.6;
  const pour = mode === "hatch" ? cue(e("Seawater"), 18) : 1;
  const fill = mode === "hatch" ? 0.55 * cue(e("poured"), 40) + 0.12 * pour : 0.7;
  const tilt = mode === "lean" ? -9 * cue(e("ship"), 30) : 0;
  const hullSvg = (
    <g transform={`rotate(${tilt} 540 760)`}>
      <defs>
        <clipPath id="elf-hold"><rect x={420} y={690} width={140} height={130} /></clipPath>
      </defs>
      <path d={HULL} fill="#eef1f4" stroke={INKC} strokeWidth={6} strokeDasharray={mode === "hatch" ? 3200 : undefined} strokeDashoffset={mode === "hatch" ? 3200 * (1 - draw) : 0} />
      {/* decks: main, second, tank top */}
      <line x1={70} y1={560} x2={1000} y2={560} stroke={INKC} strokeWidth={5} />
      <line x1={110} y1={690} x2={1000} y2={690} stroke={INKC} strokeWidth={4} />
      <line x1={140} y1={820} x2={980} y2={820} stroke={INKC} strokeWidth={4} />
      {/* bulkheads */}
      {[300, 420, 560, 700, 830].map((x) => <line key={x} x1={x} y1={560} x2={x} y2={900} stroke={INKC} strokeWidth={4} />)}
      {/* the house and bridge forward, the funnel aft, containers on deck */}
      <path d="M 820 560 L 820 400 L 950 400 L 950 560" fill="#ffffff" stroke={INKC} strokeWidth={5} />
      {[430, 470, 510].map((y) => <line key={y} x1={835} y1={y} x2={935} y2={y} stroke={INKC} strokeWidth={2} strokeDasharray="14 8" />)}
      <path d="M 170 560 L 180 450 L 250 450 L 255 560" fill="#ffffff" stroke={INKC} strokeWidth={5} />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={300 + i * 50} y={560 - 40 * (1 + (i % 2))} width={46} height={40 * (1 + (i % 2))} fill="#cfd6de" stroke={INKC} strokeWidth={2} />)}
      {/* trailers on the second deck and in the holds */}
      {[330, 600, 720].map((x) => <Trailer key={`a${x}`} x={x} y={690} />)}
      {[440, 600, 720].map((x) => <Trailer key={`b${x}`} x={x} y={820} />)}
      {/* the engine room aft (lights up amber in "lean") */}
      <rect x={150} y={700} width={140} height={190} fill={mode === "lean" ? `rgba(255,176,0,${0.45 * cue(e("why"), 10)})` : "rgba(0,0,0,0)"} stroke={INKC} strokeWidth={3} />
      <rect x={180} y={760} width={80} height={56} fill="#9aa3ad" stroke={INKC} strokeWidth={3} />
      <rect x={170} y={830} width={100} height={40} fill="#7a5a2a" stroke={INKC} strokeWidth={3} />
      {/* the flooding: water on the second deck and in the hold below the hatch */}
      {pour > 0 ? <path d={`M 1000 ${690 - 14 * pour} L ${1000 - 470 * pour} ${690 - 10 * pour} L ${1000 - 470 * pour} 690 L 1000 690 Z`} fill={SEA} opacity={0.75} /> : null}
      {pour > 0 ? <rect x={472} y={690} width={36} height={130 * pour} fill={SEA} opacity={0.8} /> : null}
      <g clipPath="url(#elf-hold)">
        <g transform={`rotate(${-tilt} 490 760)`}>
          <rect x={300} y={820 - 130 * fill + 6 * Math.sin(t / 7)} width={400} height={400} fill={SEA} opacity={0.72} />
          <path d={`M 300 ${820 - 130 * fill + 6 * Math.sin(t / 7)} ${Array.from({ length: 9 }, (_, i) => `Q ${325 + i * 50} ${820 - 130 * fill - 10 + 6 * Math.sin(t / 7 + i)} ${350 + i * 50} ${820 - 130 * fill + 6 * Math.sin(t / 7)}`).join(" ")}`} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.8} />
        </g>
      </g>
      {/* the hatch on the second deck over the hold: lid hinged up */}
      <rect x={470} y={684} width={40} height={12} fill={RED} />
      <g transform={`rotate(${-70 * lid} 470 684)`}><rect x={470} y={676} width={42} height={10} fill={RED} stroke={INKC} strokeWidth={2} /></g>
    </g>
  );

  // ------------------------------------------------ the oil tank (lean, from "engine's")
  const tankTilt = -14 * cue(e("oil"), 24);
  const slide = cue(e("oil"), 30);
  const dry = cue(e("pump"), 14);
  const needle = 50 - 110 * dry;
  const tank = (
    <g>
      <g transform={`rotate(${tankTilt} 540 860)`}>
        {/* the engine above, the tank under it */}
        <rect x={300} y={520} width={480} height={190} rx={18} fill="#c9d0d8" stroke={INKC} strokeWidth={6} />
        <text x={540} y={630} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={50} fill={INKC}>ENGINE</text>
        <defs><clipPath id="elf-tank"><rect x={220} y={740} width={640} height={240} /></clipPath></defs>
        <rect x={220} y={740} width={640} height={240} fill="#f4f6f8" stroke={INKC} strokeWidth={6} />
        <g clipPath="url(#elf-tank)">
          {/* the oil stays level with the world: rotate it back; it slides to the low (left) end */}
          <g transform={`rotate(${-tankTilt} 540 860)`}>
            <path d={`M 120 ${850 - 70 * slide} L 960 ${850 + 60 * slide} L 960 1100 L 120 1100 Z`} fill="#b7791f" opacity={0.9} />
          </g>
        </g>
        {/* the pump's intake pipe dipping into the tank near its right end */}
        <rect x={690} y={640} width={26} height={300} fill="#5a6470" stroke={INKC} strokeWidth={4} />
        <rect x={680} y={930} width={46} height={18} fill="#5a6470" stroke={INKC} strokeWidth={4} />
        {dry > 0 ? Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={703 + 10 * Math.sin(t / 3 + i)} cy={930 - ((t * 6 + i * 50) % 290)} r={9} fill="#ffffff" stroke={INKC} strokeWidth={3} opacity={dry} />
        )) : null}
      </g>
      {/* the pressure dial */}
      <g transform="translate(540 400)">
        <circle r={150} fill="#ffffff" stroke={INKC} strokeWidth={8} />
        <path d="M -120 60 A 132 132 0 0 1 -60 -116" fill="none" stroke={RED} strokeWidth={22} />
        <path d="M -60 -116 A 132 132 0 0 1 125 40" fill="none" stroke={BLUE} strokeWidth={22} />
        <g transform={`rotate(${needle})`}><line x1={0} y1={0} x2={0} y2={-118} stroke={INKC} strokeWidth={10} strokeLinecap="round" /></g>
        <circle r={16} fill={INKC} />
      </g>
    </g>
  );

  return (
    <DisasterLookProvider value={RECIPE}>
      <AbsoluteFill>
        <LookBackground />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <pattern id="elf-grid" width={60} height={60} patternUnits="userSpaceOnUse"><rect x={0} y={0} width={60} height={2} fill="rgba(31,111,209,0.12)" /><rect x={0} y={0} width={2} height={60} fill="rgba(31,111,209,0.12)" /></pattern>
          </defs>
          <rect x={0} y={0} width={W} height={H} fill="url(#elf-grid)" />
          <g transform={`translate(${W / 2} ${H / 2 - 160}) scale(${Math.min(1.3, zoom)}) translate(${-cx} ${-cy})`}>
            {!detail ? (
              <g>
                {/* the sea the hull sits in: waterline, swell, depth */}
                <path d={`M -200 780 ${Array.from({ length: 16 }, (_, i) => `Q ${-150 + i * 100} ${760 + 14 * Math.sin(t / 8 + i)} ${-100 + i * 100} 780`).join(" ")} L 1400 1500 L -200 1500 Z`} fill="#bcd9f0" opacity={0.85} />
                {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M ${-100 + i * 190 + ((t * 1.5) % 190)} ${960 + (i % 3) * 120} q 40 -16 80 0`} fill="none" stroke={BLUE} strokeWidth={4} opacity={0.4} />)}
                {hullSvg}
              </g>
            ) : tank}
            {/* labels (inside the camera) */}
            {mode === "hatch" && <Txt x={300} y={360} t={t} at={e("Below")} text="EL FARO · CUTAWAY" size={46} />}
            {mode === "hatch" && <Txt x={420} y={980} t={t} at={e("cargo")} text="CARGO HOLD" size={48} color={BLUE} />}
            {mode === "hatch" && t >= e("hatch") && <circle cx={490} cy={686} r={46 + 4 * Math.sin(t / 5)} fill="none" stroke={RED} strokeWidth={7} strokeDasharray={`${290 * k01((t - e("hatch")) / 10)} 400`} />}
            {mode === "hatch" && <Txt x={490} y={630} t={t} at={e("hatch")} text="HATCH" size={48} color={RED} anchor="middle" />}
            {mode === "hatch" && t >= e("nobody") && <path d={`M 510 680 Q 680 ${470} 880 ${400}`} fill="none" stroke={BLUE} strokeWidth={6} strokeDasharray="16 12" opacity={k01((t - e("nobody")) / 10)} />}
            {mode === "hatch" && <Txt x={560} y={440} t={t} at={e("nobody")} text="NOT SEEN" size={48} color={BLUE} anchor="middle" />}
            {mode === "lean" && !detail && <Txt x={540} y={1010} t={t} at={e("lean")} text="LIST" size={64} color={RED} anchor="middle" />}
            {mode === "lean" && !detail && t >= e("lean") && <path d="M 300 980 A 260 260 0 0 1 780 980" fill="none" stroke={RED} strokeWidth={6} strokeDasharray={`${520 * k01((t - e("lean")) / 12)} 600`} />}
            {mode === "lean" && !detail && <Txt x={220} y={1060} t={t} at={e("why")} text="ENGINE ROOM" size={46} color={INKC} />}
            {detail && <Txt x={540} y={1060} t={t} at={e("engine's")} text="OIL TANK" size={52} color={INKC} anchor="middle" />}
            {detail && <Txt x={540} y={210} t={t} at={e("engine's")} text="OIL PRESSURE" size={48} color={INKC} anchor="middle" />}
            {detail && <Txt x={760} y={1120} t={t} at={e("pump")} text="PUMP SUCKS AIR" size={46} color={RED} anchor="middle" />}
          </g>
        </svg>
        {mode === "hatch" && t >= e("open") ? (
          <div style={{ position: "absolute", left: 80, top: 1150, transform: `rotate(-7deg) scale(${1.8 - 0.8 * sm((t - e("open")) / 6)})`, opacity: sm((t - e("open")) / 6),
            border: `7px solid ${RED}`, color: RED, fontFamily: ANTON, fontSize: 96, padding: "0 26px", letterSpacing: 4, background: "rgba(255,255,255,0.92)" }}>OPEN</div>
        ) : null}
        <Texture t={t} />
        <HonestyTag t={t} tag={detail ? "principle" : "as reported"} at={0} />
      </AbsoluteFill>
    </DisasterLookProvider>
  );
};

export default Hull;
