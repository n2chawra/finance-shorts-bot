// Radar (flat, night grid): the freighter's radar scope. The sweep turns, the channel's buoys and the bridge's line glow
// ("radar"); close on the channel, CHANNEL types on ("channel"); rain clutter floods the scope and the buoys go
// ("vanished"); the pilot's hand moves to the throttle beside it ("pilot"); the ship's blip keeps moving toward the
// bridge line and AHEAD stamps on ("going").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, Grid, INK, moments, RED, sm, StampHtml, TypeText } from "./ui";

const CX = 540, CY = 820, R = 400;
const hash = (i: number, s: number) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
const GREEN = "#7dffb0";

const Radar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (at: number, len = 12) => sm((t - at) / len);
  const on = r(Math.min(e("radar"), 3), 10);
  const clutter = r(e("vanished"), 20);
  const hand = r(e("pilot"), 12);
  const go = r(e("going"), 30);
  const sweep = (t * 6) % 360;
  const blipY = CY + 260 - 120 * Math.min(1, t / Math.max(30, m.end)) - 60 * go;
  const zoom = 1 + 0.22 * r(e("channel"), 14) - 0.22 * r(e("pilot"), 14);
  const cx = CX, cy = CY - 60 * r(e("channel"), 14) + 260 * r(e("pilot"), 14);
  const buoys = Array.from({ length: 8 }, (_, i) => ({ x: CX + (i % 2 ? 70 : -70), y: CY + 300 - i * 80 }));
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} tag="as reported"
      html={t >= e("going") ? <StampHtml t={t} at={e("going")} text="KEPT GOING" x={300} y={1180} size={76} color={AMBER} /> : null}>
      <rect x={-200} y={0} width={1480} height={1920} fill="#0d1218" />
      {/* the console round the scope */}
      <rect x={CX - R - 60} y={CY - R - 60} width={2 * R + 120} height={2 * R + 120} rx={40} fill="#1d252f" stroke={INK} strokeWidth={5} />
      <clipPath id="ss-scope"><circle cx={CX} cy={CY} r={R} /></clipPath>
      <circle cx={CX} cy={CY} r={R} fill="#06120c" stroke={GREEN} strokeWidth={4} opacity={on} />
      <g clipPath="url(#ss-scope)" opacity={on}>
        {[0.33, 0.66].map((k) => <circle key={k} cx={CX} cy={CY} r={R * k} fill="none" stroke={GREEN} strokeWidth={2} opacity={0.3} />)}
        {/* the bridge's line across the top and the channel's buoys */}
        <line x1={CX - R} y1={CY - 230} x2={CX + R} y2={CY - 230} stroke={GREEN} strokeWidth={8} opacity={0.85 * (1 - 0.8 * clutter)} />
        {buoys.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={10} fill={GREEN} opacity={(1 - clutter) * (0.6 + 0.4 * Math.sin(t / 6 + i))} />)}
        {/* rain clutter: speckle that floods in */}
        {Array.from({ length: 260 }, (_, i) => {
          const a = hash(i, 1) * Math.PI * 2, d = Math.sqrt(hash(i, 2)) * R;
          const show = hash(i, 3) < clutter;
          return show ? <circle key={i} cx={CX + Math.cos(a) * d} cy={CY + Math.sin(a) * d} r={4 + 6 * hash(i, 4)} fill={GREEN} opacity={0.35 + 0.3 * Math.sin(t / 4 + i)} /> : null;
        })}
        {/* the ship's own blip, moving on toward the bridge */}
        <Alive x={CX} y={blipY} hit={e("going")}>
          <circle cx={CX} cy={blipY} r={16} fill={AMBER} />
        </Alive>
        {/* the sweep */}
        <path d={`M ${CX} ${CY} L ${CX + Math.cos((sweep * Math.PI) / 180) * R} ${CY + Math.sin((sweep * Math.PI) / 180) * R} A ${R} ${R} 0 0 0 ${CX + Math.cos(((sweep - 25) * Math.PI) / 180) * R} ${CY + Math.sin(((sweep - 25) * Math.PI) / 180) * R} Z`} fill={GREEN} opacity={0.22} />
      </g>
      <TypeText x={CX + 110} y={CY + 60} t={t} at={e("channel")} text="CHANNEL" size={50} color={GREEN} />
      <TypeText x={CX} y={CY - 260} t={t} at={Math.min(e("radar"), 3) + 6} text="BRIDGE" size={48} color={INK} anchor="middle" />
      {/* the throttle and the pilot's hand */}
      <rect x={CX - 60} y={CY + R + 110} width={120} height={200} rx={14} fill="#2b3440" stroke={INK} strokeWidth={4} />
      <line x1={CX} y1={CY + R + 300} x2={CX + 40 * go} y2={CY + R + 150 - 20 * go} stroke="#c9ced6" strokeWidth={18} strokeLinecap="round" />
      <g transform={`translate(${CX + 260 - 230 * hand} ${CY + R + 170})`} opacity={hand}>
        <rect x={0} y={-30} width={170} height={60} rx={30} fill="#c98652" stroke={INK} strokeWidth={4} />
        <rect x={150} y={-34} width={120} height={68} fill="#e8e2d6" stroke={INK} strokeWidth={4} />
      </g>
      {clutter > 0.6 && <TypeText x={CX} y={CY - R - 90} t={t} at={e("vanished") + 10} text="NO CHANNEL" size={48} color={RED} anchor="middle" />}
    </Grid>
  );
};
export default Radar;
