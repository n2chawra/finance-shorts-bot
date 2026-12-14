// Report (flat, the instrument-panel look): an investigator's desk under a lamp. Mode `payoff`: a SpaceX note card
// slides onto the desk on "SpaceX" and FLAWED STRUT types on it on "flawed" as the broken strut rolls into the light;
// NASA's review page slides in over the card on "NASA"; the highlighter sweeps the design-error line on "design"; an
// INDUSTRIAL GRADE stamp slams onto the part on "part"; the maker's margin plate lands with its figure (params.fig)
// on "without", before the figure is spoken, and flashes red on "margin". The report's words, never a typed figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { random } from "remotion";
import { motion } from "../../flat/kit";
import { ClockCtx, Ring } from "../../flat/life";
import { AMBER, ANTON, figOf, Grid, k01, moments, MONO, punch, ramp, RED, Readout, sm, typed } from "./ui";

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
  const sx = e("SpaceX"), fl = e("flawed"), na = e("NASA"), de = e("faulted"), pt = e("part"), wo = e("without"), mg = e("margin");
  const cam = camAt(t, [{ f: 0, z: 1.08, cx: 520, cy: 820 }, { f: na - 2, z: 1.08, cx: 520, cy: 820 }, { f: na + 16, z: 1.18, cx: 580, cy: 760 }, { f: pt - 2, z: 1.18, cx: 580, cy: 760 }, { f: pt + 16, z: 1.08, cx: 520, cy: 860 }, { f: mg - 2, z: 1.08, cx: 520, cy: 860 }, { f: mg + 16, z: 1.16, cx: 500, cy: 830 }, { f: end + 10, z: 1.17, cx: 500, cy: 830 }]);
  const card = ramp(t, Math.min(sx, 2), 12);
  const page = ramp(t, na, 14);
  const hl = k01((t - de) / 16);
  const roll = ramp(t, fl, 18);
  const flash = punch(t, mg);
  return (
    <Grid t={t} zoom={cam.z} cx={cam.cx} cy={cam.cy} tag="reported"
      html={
        <>
          {t >= wo && <Readout x={90} y={1150} label="MAKER'S MARGIN · TO ONE" value={figOf(p, "margin")} k={ramp(t, wo, 8)} color={t >= mg ? RED : AMBER} size={84} t={t} hit={mg} />}
        </>
      }>
      <ClockCtx.Provider value={{ t, fps: 30 }}>
      {/* the desk and the lamp's pool of light */}
      <defs>
        <radialGradient id="crs-lamp" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#5a4a32" stopOpacity={0.9} /><stop offset="1" stopColor="#14110c" stopOpacity={1} /></radialGradient>
      </defs>
      <rect x={-200} y={200} width={1480} height={1400} fill="url(#crs-lamp)" />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-200} y={260 + i * 140} width={1480} height={3} fill="rgba(0,0,0,0.25)" />)}
      <g transform={`translate(${880 + Math.sin(t / 50) * 2} 230)`}>
        <path d="M -60 0 L 60 0 L 110 110 L -110 110 Z" fill="#2c3a33" />
        <ellipse cx={0} cy={112} rx={110} ry={16} fill="#fff1c8" opacity={0.85} />
      </g>
      <path d={`M ${780 + Math.sin(t / 50) * 2} 342 L ${980 + Math.sin(t / 50) * 2} 342 L 1180 1300 L 120 1300 Z`} fill="#fff1c8" opacity={0.06} />
      {Array.from({ length: 14 }, (_, i) => {
        const age = ((t * 0.6 + random(`dm${i}`) * 300) % 300) / 300;
        return <circle key={i} cx={260 + random(`dx${i}`) * 700 + 30 * Math.sin(t / 40 + i)} cy={420 + random(`dy${i}`) * 700 - age * 120} r={3 + random(`dr${i}`) * 3} fill="#fff1c8" opacity={0.35 * Math.sin(age * Math.PI)} />;
      })}
      {/* SpaceX's note card */}
      {/* big in the middle of the desk while SpaceX's word is the story, pushed up to the corner as NASA's page arrives */}
      <g transform={`translate(${(1 - card) * -700 + (1 - page) * 120} ${(1 - page) * 300}) translate(325 505) scale(${1 + 0.3 * (1 - page)}) translate(-325 -505) rotate(-4 320 500)`}>
        <rect x={110} y={380} width={430} height={250} rx={8} fill={PAPER} stroke="#b9b2a2" strokeWidth={3} />
        <text x={140} y={450} fontFamily={ANTON} fontSize={60} fill={INKD}>SPACEX</text>
        <text x={140} y={540} fontFamily={MONO} fontWeight={700} fontSize={46} fill={RED}>{typed("FLAWED STRUT", t, fl, 1.8)}</text>
        <rect x={140} y={570} width={300} height={10} fill="#c9c2b2" />
      </g>
      {/* NASA's review page */}
      {page > 0 && (
        <g transform={`translate(${(1 - page) * 800} ${(1 - page) * 60}) rotate(${3 - 3 * page} 620 800)`}>
          <rect x={330} y={460} width={580} height={720} rx={6} fill={PAPER} stroke="#b9b2a2" strokeWidth={3} />
          <text x={360} y={530} fontFamily={MONO} fontWeight={700} fontSize={44} fill={INKD}>NASA REVIEW TEAM</text>
          <rect x={360} y={552} width={500} height={6} fill={INKD} />
          {[600, 640, 680, 720, 860, 900, 940, 980, 1020].map((y, i) => <rect key={i} x={360} y={y} width={i % 3 === 2 ? 360 : 500} height={14} rx={3} fill="#b4ad9e" />)}
          {/* the finding, highlighted */}
          <rect x={352} y={762} width={520 * hl} height={70} fill="#ffe14d" opacity={0.75} />
          <text x={362} y={812} fontFamily={MONO} fontWeight={700} fontSize={48} fill={INKD}>DESIGN ERROR</text>
        </g>
      )}
      {/* the broken strut sliding into the lamp's light at the top of the desk: a steel rod with a cast end at each tip,
          one end snapped across */}
      {(() => {
        const sl = (1 - roll) * -620 + 14 * Math.sin(roll * Math.PI) * (1 - roll);   // slides in, settling with a small rock
        const rock = (1 - roll) * -6 + 2.5 * Math.sin(t / 22) * roll;
        const sheen = 250 + 300 * ((t / 90) % 1);
        return (
          <g transform={`translate(${sl} -930) rotate(${rock} 420 1236)`}>
            <ellipse cx={420} cy={1268} rx={260} ry={14} fill="rgba(0,0,0,0.45)" />
            <rect x={190} y={1220} width={440} height={30} rx={15} fill="#9aa3ab" stroke="#3a4048" strokeWidth={3} />
            <rect x={sheen - 30} y={1224} width={60} height={8} rx={4} fill="rgba(255,255,255,0.45)" />
            {/* the whole cast end, with its eye */}
            <rect x={130} y={1206} width={74} height={58} rx={10} fill="#8a8f96" stroke="#3a4048" strokeWidth={3} />
            <circle cx={160} cy={1235} r={13} fill="#2a2e33" />
            {/* the snapped cast end: half a block, its broken face rough and red */}
            <path d="M 626 1206 L 666 1206 L 672 1216 L 662 1226 L 674 1238 L 664 1250 L 670 1264 L 626 1264 Z" fill="#7a3a30" stroke="#3a4048" strokeWidth={3} />
            <path d="M 666 1206 L 672 1216 L 662 1226 L 674 1238 L 664 1250 L 670 1264" fill="none" stroke={RED} strokeWidth={6} strokeLinejoin="round" />
          </g>
        );
      })()}
      {/* the highlighter itself, sweeping along the finding */}
      {page > 0.99 && hl > 0 && hl < 1.4 && t < de + 34 ? (
        <g transform={`translate(${352 + 520 * hl} ${762 - 40}) rotate(28)`} opacity={1 - ramp(t, de + 20, 12)}>
          <rect x={-14} y={-150} width={44} height={170} rx={10} fill="#ffd21f" stroke="#5a4a10" strokeWidth={3} />
          <path d="M -14 20 L 30 20 L 16 46 L 0 46 Z" fill="#5a4a10" />
        </g>
      ) : null}
      {/* on "margin" the snapped end rings red: the part that had no margin */}
      {t >= mg ? <Ring x={668} y={306} r={64} k={ramp(t, mg, 8)} color={RED} width={7} hit={mg} /> : null}
      {/* INDUSTRIAL GRADE slams down right on the part */}
      {t >= pt && (() => {
        const k = sm((t - pt) / 6);
        return (
          <g transform={`translate(430 236) rotate(-6) scale(${1.8 - 0.8 * k + 0.06 * punch(t, pt + 6)})`} opacity={k}>
            <rect x={-260} y={-52} width={520} height={96} fill="rgba(8,12,18,0.85)" stroke={RED} strokeWidth={7} />
            <text x={0} y={22} fontFamily={ANTON} fontSize={66} fill={RED} textAnchor="middle" letterSpacing={4}>INDUSTRIAL GRADE</text>
          </g>
        );
      })()}
      {flash > 0 ? <rect x={-200} y={200} width={1480} height={1400} fill={RED} opacity={0.12 * flash} /> : null}
      </ClockCtx.Provider>
    </Grid>
  );
};
export default Report;
