// Report (flat, the cross-section look): a state inspector's clipboard on the hood of a truck beside the dam. Mode
// `inspect`: the clipboard slides onto the hood on "state"; STATE INSPECTION types on at the sheet's top on
// "inspection"; the pen ticks down the list on "listed"; it stops on one line on "lacked"; the highlighter sweeps
// LACK OF EMERGENCY SPILLWAY on "emergency"; a red ring is drawn round it on "spillway". The report's words, no figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, ClockCtx, Ring } from "../../flat/life";
import { Grid, k01, moments, MONO, RED, sm } from "./ui";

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

const PAPER = "#f6f2e6", INKD = "#1b1d21";
const ROWS = ["", "", "", "LACK OF EMERGENCY", "SPILLWAY"];
const ROW_Y = (i: number) => 700 + i * 120;

const Report: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const st = e("state"), li = e("listed"), la = e("lacked"), em = e("emergency"), sp = e("spillway");
  const cam = camAt(t, [
    { f: 0, z: 1.02, cx: 540, cy: 900 }, { f: li - 3, z: 1.02, cx: 540, cy: 900 },
    { f: li + 14, z: 1.22, cx: 540, cy: 960 }, { f: sp - 3, z: 1.22, cx: 540, cy: 1000 },
    { f: sp + 14, z: 1.1, cx: 540, cy: 980 }, { f: end + 10, z: 1.1, cx: 540, cy: 980 },
  ]);
  const pk = k01((t - Math.min(st, 2)) / 16);
  const board = pk < 1 ? sm(pk) + 0.06 * Math.sin(pk * Math.PI) : 1;
  // the pen: down the rows from "listed", stopping on the lacking row at "lacked"
  const penRow = t < li ? -0.6 : t < la ? 2.6 * k01((t - li) / Math.max(8, la - li)) : 3 + 0.0 * k01((t - la) / 10);
  const penY = ROW_Y(Math.max(0, penRow)) - 30 + 4 * Math.sin(t / 5);
  const ticks = Math.floor(Math.max(0, penRow) + 0.4);
  const hl = k01((t - em) / 14);
  const title = "STATE INSPECTION".slice(0, Math.max(0, Math.floor((t - e("inspection")) * 1.8)));
  return (
    <Grid t={t} zoom={cam.z} cx={cam.cx} cy={cam.cy} tag="reported">
      <ClockCtx.Provider value={{ t, fps: 30 }}>
        {/* the truck's hood: dark green paint, the windshield's base */}
        <path d="M -200 1500 L -200 560 Q 540 470 1280 560 L 1280 1500 Z" fill="#2f4a3c" />
        <path d="M -200 560 Q 540 470 1280 560 L 1280 520 Q 540 430 -200 520 Z" fill="#9fb6c2" opacity={0.6} />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M -200 ${700 + i * 160} Q 540 ${640 + i * 160} 1280 ${700 + i * 160}`} stroke="rgba(255,255,255,0.08)" strokeWidth={4} fill="none" />)}
        {/* raindrops beading on the hood */}
        {Array.from({ length: 40 }, (_, i) => <circle key={`d${i}`} cx={(i * 197) % 1280 - 100} cy={600 + ((i * 331) % 880)} r={4 + (i % 3) * 2} fill="rgba(255,255,255,0.25)" />)}
        {/* the clipboard */}
        <g opacity={Math.min(1, board * 1.5)} transform={`translate(${(1 - board) * -700} ${(1 - board) * 40}) rotate(${-2 + 2 * board} 540 940)`}>
          <rect x={150} y={480} width={780} height={1020} rx={18} fill="#8a6a45" stroke={INKD} strokeWidth={4} />
          <rect x={190} y={540} width={700} height={930} fill={PAPER} stroke="#b9b2a2" strokeWidth={3} />
          <rect x={430} y={460} width={220} height={70} rx={10} fill="#a7adb3" stroke={INKD} strokeWidth={4} />
          <text x={225} y={620} fontFamily={MONO} fontWeight={700} fontSize={52} fill={INKD}>{title}</text>
          <rect x={225} y={640} width={620} height={5} fill={INKD} />
          {ROWS.map((r, i) => (
            <g key={i}>
              <rect x={225} y={ROW_Y(i) - 32} width={40} height={40} fill="none" stroke={INKD} strokeWidth={3} />
              {i < Math.min(3, ticks) ? <path d={`M ${231} ${ROW_Y(i) - 12} l 12 14 l 22 -30`} stroke={INKD} strokeWidth={6} fill="none" /> : null}
              {i >= 3 && hl > 0 ? <rect x={285} y={ROW_Y(i) - 44} width={560 * k01(hl * 2 - (i - 3))} height={58} fill="#ffe14d" opacity={0.8} /> : null}
              {r ? <text x={290} y={ROW_Y(i)} fontFamily={MONO} fontWeight={700} fontSize={46} fill={RED}>{r}</text> : <rect x={290} y={ROW_Y(i) - 26} width={420 + (i % 2) * 110} height={20} rx={5} fill="#b4ad9e" />}
            </g>
          ))}
          {/* the red ring round the lacking line */}
          {t >= sp ? <Ring x={540} y={ROW_Y(3) + 40} r={380} ry={130} k={k01((t - sp) / 14)} hit={sp} color={RED} /> : null}
        </g>
        {/* the inspector's pen */}
        {t >= li - 6 ? (
          <Alive x={830} y={penY} hit={la} idle={0.2}>
            <g transform={`translate(830 ${penY}) rotate(35)`}>
              <rect x={-12} y={-220} width={24} height={200} rx={8} fill="#1e3f8a" stroke={INKD} strokeWidth={3} />
              <path d="M -12 -20 L 12 -20 L 0 12 Z" fill="#c9c9c9" stroke={INKD} strokeWidth={3} />
            </g>
          </Alive>
        ) : null}
      </ClockCtx.Provider>
    </Grid>
  );
};
export default Report;
