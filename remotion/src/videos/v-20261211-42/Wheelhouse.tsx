// Wheelhouse (flat, night grid): the freighter's wheelhouse in the squall, seen from behind the pilot. One wide windscreen
// in three panes fills the top half; through it the Skyway climbs across the bay, its truss in silhouette with its lights
// ("miss": the whole bridge is plainly there, the wipers sweeping). The pilot, big, hands on the wheel, leans to the glass
// ("wheelhouse"); a sheet of rain slams the glass ("rain"); the bridge's lights and truss fade into grey and BRIDGE AHEAD
// types on the glass where it was ("hid"); the panes go blank grey, the wipers beating at nothing ("completely").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { AMBER, Chip, Grid, INK, moments, sm, TypeText } from "./ui";

const WIN = [{ x: 30, w: 330 }, { x: 375, w: 330 }, { x: 720, w: 330 }];
const WY = 400, WH = 600;
const HORIZ = 840; // the bay's horizon through the glass
const hash = (i: number, s: number) => { const x = Math.sin(i * 91.7 + s * 47.3) * 43758.5453; return x - Math.floor(x); };
/** The bridge's deck line through the glass: low at the ends, rising to the main span in the middle. */
const deckY = (x: number) => 760 - 150 * Math.exp(-(((x - 600) / 260) ** 2));

const Wheelhouse: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (at: number, len = 12) => sm((t - at) / len);
  const lean = r(e("wheelhouse"), 12);
  const sheet = r(e("rain"), 6);
  const fade = r(e("hid"), 20);
  const blank = r(e("completely"), 12);
  // camera: medium on the pilot and the glass, in close on the fading bridge on "hid", back to medium on "completely"
  const zoom = 1 + 0.22 * r(e("hid") - 4, 16) - 0.16 * r(e("completely"), 16);
  const cy = 980 - 230 * r(e("hid") - 4, 16) + 150 * r(e("completely"), 16);
  // the wiper's sweep: quick across, a pause at each end (a real wiper), faster once the rain hits
  const wip = (i: number) => {
    const per = 34 - 10 * sheet;
    const ph = ((t + i * 4) % per) / per;
    const s = ph < 0.5 ? sm(ph * 2.4) : 1 - sm((ph - 0.5) * 2.4);
    return -Math.PI / 2 + (s - 0.5) * 1.9;
  };
  const sway = Math.sin(t / 28) * 6; // the ship rolling a little in the swell
  const outside = 1 - fade;
  return (
    <Grid t={t} zoom={zoom} cx={540} cy={cy} tag="as reported"
      html={<Chip t={t} at={Math.min(e("wheelhouse"), 4)} text="FREIGHTER · WHEELHOUSE" top={300} size={46} />}>
      <rect x={-200} y={0} width={1480} height={1920} fill="#151b24" />
      {/* the windscreen */}
      {WIN.map((w, i) => (
        <g key={i}>
          <clipPath id={`ss-win${i}`}><rect x={w.x} y={WY} width={w.w} height={WH} rx={12} /></clipPath>
          <g clipPath={`url(#ss-win${i})`}>
            <rect x={w.x} y={WY} width={w.w} height={WH} fill="#26323f" />
            <g transform={`translate(0 ${sway})`}>
              {/* the bay and the bridge across it, in silhouette with its lights */}
              <rect x={w.x} y={HORIZ} width={w.w} height={400} fill="#1a2a36" />
              <g opacity={outside}>
                <path d={`M 0 ${deckY(0)} ${Array.from({ length: 25 }, (_, j) => `L ${j * 50} ${deckY(j * 50)}`).join(" ")}`} stroke="#0c1118" strokeWidth={14} fill="none" />
                {Array.from({ length: 24 }, (_, j) => {
                  const x0 = j * 50, x1 = x0 + 50;
                  return <path key={j} d={`M ${x0} ${deckY(x0)} L ${x0 + 25} ${deckY(x0 + 25) - 40} L ${x1} ${deckY(x1)}`} stroke="#0c1118" strokeWidth={5} fill="none" />;
                })}
                {[150, 360, 480, 720, 840, 1050].map((x) => <rect key={x} x={x - 9} y={deckY(x)} width={18} height={HORIZ - deckY(x)} fill="#0c1118" />)}
                {Array.from({ length: 22 }, (_, j) => {
                  const x = 20 + j * 50;
                  return <circle key={j} cx={x} cy={deckY(x) - 4} r={7} fill="#ffe7a0" opacity={0.6 + 0.4 * Math.sin(t / 5 + j)} />;
                })}
                {/* the aircraft-warning light on the top of the main span */}
                <circle cx={600} cy={deckY(600) - 60} r={10} fill="#ff5a4a" opacity={Math.floor(t / 15) % 2 ? 1 : 0.3} />
              </g>
            </g>
            {/* rain on the glass: streaks, then the sheet; the grey comes over everything */}
            {Array.from({ length: 46 }, (_, j) => {
              const x = w.x + hash(j, i) * w.w, y = WY + ((hash(j, i + 7) * WH + t * (12 + 20 * sheet)) % WH);
              return <line key={j} x1={x} y1={y} x2={x - 6 - 6 * sheet} y2={y + 28 + 30 * sheet} stroke="#cfe0ee" strokeWidth={3} opacity={0.45 + 0.25 * sheet} />;
            })}
            <rect x={w.x} y={WY} width={w.w} height={WH} fill="#8c97a3" opacity={0.18 * sheet + 0.5 * fade + 0.27 * blank} />
            <line x1={w.x + w.w / 2} y1={WY + WH} x2={w.x + w.w / 2 + Math.cos(wip(i)) * 330} y2={WY + WH + Math.sin(wip(i)) * 330} stroke="#0b0d10" strokeWidth={12} strokeLinecap="round" />
          </g>
          <rect x={w.x} y={WY} width={w.w} height={WH} rx={12} fill="none" stroke={INK} strokeWidth={7} />
        </g>
      ))}
      <TypeText x={540} y={deckY(540) + 10} t={t} at={e("hid")} text="BRIDGE AHEAD" size={60} color={AMBER} anchor="middle" />
      {/* the console: the wheel, the dials glowing */}
      <rect x={-200} y={1010} width={1480} height={300} fill="#2b3440" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={110 + i * 172} cy={1060} r={22} fill="#0b0c10" stroke={i === 2 ? AMBER : "#6b7a8a"} strokeWidth={5} opacity={0.85 + 0.15 * Math.sin(t / 6 + i)} />
      ))}
      <g transform={`rotate(${4 * Math.sin(t / 20)} 540 1170)`}>
        <circle cx={540} cy={1170} r={110} fill="none" stroke="#9a6a20" strokeWidth={18} />
        {[0, 60, 120].map((a) => <line key={a} x1={540 + Math.cos((a * Math.PI) / 180) * 110} y1={1170 + Math.sin((a * Math.PI) / 180) * 110} x2={540 - Math.cos((a * Math.PI) / 180) * 110} y2={1170 - Math.sin((a * Math.PI) / 180) * 110} stroke="#9a6a20" strokeWidth={10} />)}
      </g>
      {/* the pilot from behind, hands on the wheel, leaning to the glass on "wheelhouse" */}
      <Alive x={540} y={1620} hit={e("hid")}>
        <g transform={`translate(0 ${-50 * lean}) rotate(${-3 * lean + 2 * Math.sin(t / 30)} 540 1620)`}>
          <Char x={540} y={1620} s={240} back outfit="shirt" top="#e8e2d6" hat="#1d2a4f" face="neutral" armL={[50, 105]} armR={[50, 105]} />
        </g>
      </Alive>
    </Grid>
  );
};
export default Wheelhouse;
