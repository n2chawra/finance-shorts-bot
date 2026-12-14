// Report (flat, the satellite-atlas look): an investigator's desk under a lamp. Mode `payoff`: the NTSB's report slides
// onto the desk on "NTSB" beside a print of the black plume over the town; the highlighter sweeps the finding about the
// vent and burn on "burn"; NOT NEEDED stamps across the plume print on "needed". The report's words, never a figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, ClockCtx } from "../../flat/life";
import { Grid, k01, moments, MONO, RED, sm, StampHtml } from "./ui";

type Cam = { f: number; z: number; cx: number; cy: number };
function camAt(t: number, keys: Cam[]): Cam {
  let a = keys[0]!;
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i]!;
    if (t < b.f) {
      const u = sm((t - a.f) / Math.max(1, b.f - a.f));
      return { f: t, z: a.z + (b.z - a.z) * u, cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u };
    }
    a = b;
  }
  return a;
}

const PAPER = "#f3efe4", INKD = "#1b1d21";

const Report: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const ns = e("NTSB"), bu = e("burn"), nd = e("needed");
  const cam = camAt(t, [{ f: 0, z: 1.05, cx: 540, cy: 820 }, { f: bu - 2, z: 1.05, cx: 540, cy: 820 }, { f: bu + 14, z: 1.2, cx: 600, cy: 820 }, { f: nd - 2, z: 1.2, cx: 600, cy: 820 }, { f: nd + 14, z: 1.08, cx: 520, cy: 860 }, { f: end + 10, z: 1.08, cx: 520, cy: 860 }]);
  const pk = k01((t - Math.min(ns, 2)) / 16);
  const page = pk < 1 ? sm(pk) + 0.06 * Math.sin(pk * Math.PI) : 1;   // slides on with a little overshoot, then settles
  const hl = k01((t - bu) / 16);
  return (
    <Grid t={t} zoom={cam.z} cx={cam.cx} cy={cam.cy} tag="reported"
      html={<StampHtml t={t} at={nd} text="NOT NEEDED" x={100} y={1020} size={84} color={RED} rot={-8} />}>
      <ClockCtx.Provider value={{ t, fps: 30 }}>
        <defs>
          <radialGradient id="ep-lamp" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#4f4632" stopOpacity={0.95} /><stop offset="1" stopColor="#12100c" stopOpacity={1} /></radialGradient>
        </defs>
        <rect x={-200} y={200} width={1480} height={1400} fill="url(#ep-lamp)" />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-200} y={260 + i * 140} width={1480} height={3} fill="rgba(0,0,0,0.25)" />)}
        <g transform={`translate(${860 + Math.sin(t / 50) * 2} 230)`}>
          <path d="M -60 0 L 60 0 L 110 110 L -110 110 Z" fill="#2c3a33" />
          <ellipse cx={0} cy={112} rx={110} ry={16} fill="#fff1c8" opacity={0.85} />
        </g>
        {/* the plume print: a black column over the town and the wreck */}
        <Alive x={300} y={900} hit={nd} idle={0.2}>
          <g transform="rotate(-5 300 900)">
            <rect x={110} y={700} width={380} height={420} fill="#f6f3ec" />
            <rect x={130} y={720} width={340} height={300} fill="#9ea7ae" />
            {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={290 + Math.sin(i * 1.3 + t / 40) * (12 + i * 6)} cy={980 - i * 30 - 6 * Math.sin(t / 30 + i)} r={(26 + i * 7) * (1 + 0.05 * Math.sin(t / 22 + i * 0.8))} fill="#16140f" opacity={0.92} />)}
            {[0, 1, 2, 3, 4].map((i) => <rect key={`h${i}`} x={140 + i * 64} y={985} width={44} height={35} fill="#4b4f55" />)}
            <rect x={250} y={1000} width={90} height={20} fill="#ff7a2a" />
          </g>
        </Alive>
        {/* the NTSB report page */}
        <g opacity={Math.min(1, page * 1.5)} transform={`translate(${(1 - page) * 700} ${(1 - page) * 40 + 4 * Math.sin(Math.max(0, t - nd) / 3) * Math.max(0, 1 - (t - nd) / 18) * (t >= nd ? 1 : 0)}) rotate(${3 - 2 * page} 660 760)`}>
          <rect x={420} y={420} width={500} height={700} rx={6} fill={PAPER} stroke="#b9b2a2" strokeWidth={3} />
          <text x={450} y={490} fontFamily={MONO} fontWeight={700} fontSize={48} fill={INKD}>NTSB REPORT</text>
          <rect x={450} y={512} width={440} height={6} fill={INKD} />
          {[560, 600, 640, 820, 860, 900, 940, 980, 1020].map((y, i) => <rect key={i} x={450} y={y} width={i % 3 === 2 ? 300 : 440} height={14} rx={3} fill="#b4ad9e" />)}
          <rect x={442} y={692} width={460 * hl} height={110} fill="#ffe14d" opacity={0.75} />
          <text x={452} y={740} fontFamily={MONO} fontWeight={700} fontSize={46} fill={INKD}>VENT AND BURN:</text>
          <text x={452} y={790} fontFamily={MONO} fontWeight={700} fontSize={46} fill={RED}>NOT NECESSARY</text>
        </g>
      </ClockCtx.Provider>
    </Grid>
  );
};
export default Report;
