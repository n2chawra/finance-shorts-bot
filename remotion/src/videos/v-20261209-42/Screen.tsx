// Screen (flat, the ship's office before sailing): a desk under a porthole window on the grey sound, the stability program
// on a monitor; a hand on the keyboard, the ballast table filling in row by row, the tank rows lighting, the program's
// little ship drawing appearing beside it; on "wrong" the ballast cells flash red and ENTERED WRONG stamps on.
// The table's values are drawn as bars (no typed figures).
import React from "react";
import { AbsoluteFill, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { HonestyTag, DisasterLookProvider, Texture } from "../../disaster/index";
import { AMBER, Chip, GREEN, INK, moments, ramp, RECIPE, RED, StampHtml, W, H } from "./ui";

const Screen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const rows = 6;
  const fillAt = (i: number) => e("typed") + i * 5;
  const lit = ramp(t, e("ballast"), 8);
  const ship = ramp(t, e("program"), 10);
  const wrong = t >= e("wrong");
  const blink = wrong && Math.floor((t - e("wrong")) / 5) % 2 === 0;
  const zin = ramp(t, e("typed"), 12) - ramp(t, e("wrong") + 4, 12);
  const zoom = 1 + 0.22 * zin;
  const cx = W / 2, cy = 820 - 60 * zin;
  const typing = t > e("chief") && t < e("wrong") + 10;
  const tap = typing ? Math.abs(Math.sin(t / 2.2)) : 0;
  return (
    <DisasterLookProvider value={RECIPE}>
      <AbsoluteFill style={{ background: "#2a3138" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${W / 2} ${H / 2}) scale(${zoom}) translate(${-cx} ${-cy})`}>
            {/* the office wall, the porthole on the sound, the desk */}
            <rect x={-200} y={0} width={W + 400} height={1300} fill="#56616b" />
            {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-200 + i * 180} y={0} width={6} height={1300} fill="#4b555e" />)}
            <circle cx={850} cy={330} r={150} fill="#9aa8b2" stroke="#c7ced4" strokeWidth={22} />
            <path d="M 704 360 A 148 148 0 0 0 996 360 Z" fill="#55707e" />
            <rect x={712} y={350} width={276} height={14} fill="#5d6b4a" />
            <rect x={760 + ((t * 0.6) % 140)} y={330} width={50} height={22} fill="#e9e7e1" />
            <rect x={-200} y={1130} width={W + 400} height={60} fill="#7a5a3c" />
            <rect x={-200} y={1190} width={W + 400} height={400} fill="#4a3a2a" />
            {/* the monitor */}
            <Alive x={480} y={1120} hit={e("wrong")} idle={0}>
              <rect x={90} y={520} width={780} height={560} rx={20} fill="#15191e" stroke="#0b0d10" strokeWidth={10} />
              <rect x={120} y={550} width={720} height={500} fill="#0f2430" />
              <rect x={440} y={1080} width={80} height={40} fill="#15191e" />
              <text x={150} y={610} fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={46} fill={INK}>BALLAST</text>
              {Array.from({ length: rows }, (_, i) => {
                const k = ramp(t, fillAt(i), 6);
                const y = 650 + i * 62;
                const wv = 120 + 180 * random(`b${i}`);
                const cellCol = wrong ? (blink ? RED : "#7a1e1a") : lit > 0.5 ? AMBER : "#3b8fe0";
                return (
                  <g key={i}>
                    <rect x={150} y={y} width={180} height={44} fill="#1d3a4a" stroke={lit > 0.5 ? AMBER : "#2c4c5e"} strokeWidth={3} />
                    <rect x={350} y={y} width={300} height={44} fill="#16303d" />
                    <rect x={350} y={y} width={wv * k} height={44} fill={cellCol} />
                  </g>
                );
              })}
              {/* the program's little ship drawing */}
              <g opacity={ship} transform={`translate(745 760)`}>
                <rect x={-60} y={-100} width={120} height={180} fill="#eef0ee" stroke="#2b333b" strokeWidth={4} />
                <rect x={-56} y={50} width={112} height={26} fill={wrong ? RED : "#3b8fe0"} />
                <line x1={-80} y1={20} x2={80} y2={20} stroke="#cfe3ef" strokeWidth={3} strokeDasharray="8 6" />
              </g>
              <text x={150} y={1035} fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={44} fill={wrong ? RED : GREEN}>{wrong ? "CHECK ✗" : "STABLE ✓"}</text>
            </Alive>
            {/* the keyboard and the hand typing */}
            <rect x={200} y={1140} width={560} height={46} rx={8} fill="#22272d" />
            {Array.from({ length: 14 }, (_, i) => <rect key={i} x={214 + i * 39} y={1148} width={32} height={14} rx={3} fill="#3a4149" />)}
            <g transform={`translate(${420 + 60 * Math.sin(t / 7)} ${1120 - 14 * tap})`}>
              <rect x={-20} y={-10} width={130} height={50} rx={24} fill="#d9a988" />
              <rect x={90} y={-6} width={180} height={52} rx={20} fill="#2c3e5a" />
            </g>
          </g>
        </svg>
        <Chip t={t} at={e("chief")} text="CHIEF OFFICER" top={300} size={52} color={INK} border={AMBER} />
        <Chip t={t} at={e("program")} text="STABILITY PROGRAM" top={395} size={46} color={AMBER} border={AMBER} />
        {wrong && <StampHtml t={t} at={e("wrong")} text="ENTERED WRONG" x={110} y={490} size={70} />}
        <Texture t={t} />
        <HonestyTag t={t} tag="reported" at={0} />
      </AbsoluteFill>
    </DisasterLookProvider>
  );
};
export default Screen;
