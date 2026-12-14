// Control (flat, the instrument-panel look): a launch control room at the Cape, seen from behind two controllers at
// their consoles, the big wall screen tracking the flight. Mode `dragon`: on the wall screen the Dragon capsule tumbles
// out of the white cloud on "Dragon", DRAGON types on its track on "capsule", a green INTACT box locks round it on
// "intact", the cargo plate on the console lands on its figure (from params.fig), telemetry keeps scrolling and the
// SIGNAL light blinks on "talking", the antenna icon and the controllers' headset lights pulse on "ground".
import React from "react";
import { random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, ClockCtx } from "../../flat/life";
import { AMBER, Chip, Grid, GREEN, ICE, INK, k01, moments, MONO, punch, ramp, sm, TypeText } from "./ui";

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

// the wall screen
const SX = 110, SY = 330, SW = 860, SH = 520;

/** a controller seen from behind: shoulders, head, headset with a light */
const Controller: React.FC<{ x: number; y: number; t: number; lean: number; light: number; seed: string }> = ({ x, y, t, lean, light, seed }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 40 + random(seed) * 6) * 3}) rotate(${lean} 0 60)`}>
    <path d="M -110 160 Q -100 40 0 40 Q 100 40 110 160 Z" fill="#1d2630" stroke="#38444f" strokeWidth={4} />
    <circle cx={0} cy={0} r={52} fill="#2a2420" />
    <path d="M -56 -6 Q 0 -78 56 -6" fill="none" stroke="#0f1215" strokeWidth={12} />
    <rect x={-66} y={-14} width={20} height={36} rx={8} fill="#0f1215" />
    <circle cx={-56} cy={30} r={8} fill={light > 0.5 ? GREEN : "#355f45"} />
  </g>
);

const Control: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const dr = e("Dragon"), cp = e("flew"), it = e("intact"), tk = e("talking"), gd = e("ground");
  // wide on the room → in on the wall screen as the capsule flies → down to the console as it keeps talking (slow, eased)
  const cam = camAt(t, [{ f: 0, z: 1, cx: 540, cy: 860 }, { f: cp - 4, z: 1, cx: 540, cy: 860 }, { f: cp + 20, z: 1.22, cx: 540, cy: 640 }, { f: tk - 6, z: 1.22, cx: 540, cy: 640 }, { f: tk + 30, z: 1.22, cx: 540, cy: 860 }, { f: end + 10, z: 1.23, cx: 540, cy: 862 }]);

  // on the screen: the cloud and the capsule leaving it, tumbling up and right
  const out = sm(k01((t - Math.min(dr, 4)) / 60)) * 0.85;
  const capX = SX + 360 + 300 * out, capY = SY + 330 - 210 * out - 70 * Math.sin(Math.PI * out / 0.85) * 0.5, spin = 30 + t * 2.2;
  const box = ramp(t, it, 8);
  const talk = t >= tk;
  const blink = talk && Math.floor((t - tk) / 7) % 2 === 0;
  const ping = punch(t, gd) + (t > gd ? 0.5 * punch(t, gd + 18) : 0);

  return (
    <Grid t={t} zoom={cam.z} cx={cam.cx} cy={cam.cy} tag="reconstruction"
      html={<Chip t={t} at={-60} text="CAPE CANAVERAL CONTROL" top={300} size={44} />}>
      <ClockCtx.Provider value={{ t, fps: 30 }}>
      {/* the room: back wall, the wall screen and its frame */}
      <rect x={-200} y={200} width={1480} height={1300} fill="#0b1014" />
      <rect x={SX - 16} y={SY - 16} width={SW + 32} height={SH + 32} rx={10} fill="#1a2128" stroke="#3a4651" strokeWidth={4} />
      <rect x={SX} y={SY} width={SW} height={SH} fill="#0d2a4a" />
      {/* the sky on the screen, the ocean at its foot, the falling pieces and the cloud */}
      <rect x={SX} y={SY + SH - 70} width={SW} height={70} fill="#103a5e" />
      {Array.from({ length: 14 }, (_, i) => {
        const a = random(`cl${i}`) * Math.PI * 2, d = 40 + random(`cd${i}`) * 90 + t * 0.15;
        return <circle key={i} cx={SX + 330 + Math.cos(a) * d} cy={SY + 360 + Math.sin(a) * d * 0.6} r={34 + random(`cr${i}`) * 30} fill="#eef2f5" opacity={0.85} />;
      })}
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={SX + 260 + random(`fx${i}`) * 160} y={SY + 380 + ((t * (0.8 + random(`fs${i}`)) + random(`fy${i}`) * 80) % 120)} width={10} height={6} fill="#9aa3ab" transform={`rotate(${t * 4 + i * 30} ${SX + 300} ${SY + 420})`} />
      ))}
      {/* the capsule's track and the capsule */}
      <path d={Array.from({ length: 13 }, (_, i) => { const o = (out * i) / 12; return `${i ? "L" : "M"} ${SX + 360 + 300 * o} ${SY + 330 - 210 * o - 35 * Math.sin(Math.PI * o / 0.85)}`; }).join(" ")} fill="none" stroke={AMBER} strokeWidth={5} strokeDasharray="14 10" opacity={out > 0.05 ? 1 : 0} />
      <Alive x={capX} y={capY} hit={it} idle={0.3}>
      <g transform={`translate(${capX} ${capY}) rotate(${spin}) scale(1.55)`}>
        <path d="M -34 26 L 34 26 L 18 -26 L -18 -26 Z" fill="#f1eee6" stroke="#20252b" strokeWidth={4} />
        <rect x={-18} y={-36} width={36} height={12} fill="#1a1b1e" />
        <rect x={-34} y={26} width={68} height={34} fill="#dfe2e0" stroke="#20252b" strokeWidth={3} />
      </g>
      </Alive>
      <TypeText x={capX - 110} y={capY + 14} t={t} at={cp} text="DRAGON" size={50} anchor="end" color={AMBER} />
      {box > 0 && (
        <g opacity={box} transform={`translate(${capX} ${capY}) scale(${1.4 - 0.4 * box})`}>
          <rect x={-100} y={-100} width={200} height={210} fill="none" stroke={GREEN} strokeWidth={6} />
          <text x={0} y={160} fontFamily={MONO} fontWeight={700} fontSize={46} fill={GREEN} textAnchor="middle" stroke="rgba(8,12,18,0.9)" strokeWidth={6} paintOrder="stroke">INTACT</text>
        </g>
      )}
      {/* the console desk, its screens, the telemetry and the signal light */}
      <rect x={-200} y={930} width={1480} height={600} fill="#151b21" />
      <rect x={-200} y={920} width={1480} height={18} fill="#2b343d" />
      {[90, 560].map((x, i) => (
        <g key={i}>
          <rect x={x} y={960} width={430} height={300} rx={8} fill="#071810" stroke="#2f4a3a" strokeWidth={4} />
          {Array.from({ length: 4 }, (_, j) => {
            const row = Math.floor((talk ? (t - tk) / 6 : 0) + j);
            const w = 120 + random(`tl${i}-${row}`) * 260;
            return <rect key={j} x={x + 22} y={1000 + j * 34} width={w} height={14} rx={3} fill={talk && j === 3 ? GREEN : "#2f8f5a"} opacity={0.85} />;
          })}
        </g>
      ))}
      <Alive x={460} y={1205} hit={tk} idle={0.3}><circle cx={460} cy={1205} r={22} fill={blink ? GREEN : "#1f3a2a"} stroke={INK} strokeWidth={3} /></Alive>
      <TypeText x={420} y={1222} t={t} at={tk} text="SIGNAL" size={44} anchor="end" color={GREEN} />
      {/* the antenna icon on the right console */}
      <g transform={`translate(540 880) scale(${1 + 0.25 * ping})`}>
        <path d="M 0 40 L 0 -10 M -24 -34 Q 0 -60 24 -34 M -40 -48 Q 0 -90 40 -48" stroke={ICE} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      <Controller x={300} y={1290} t={t} lean={-3 + 4 * ramp(t, dr, 12)} light={talk ? (blink ? 1 : 0) : 0} seed="c1" />
      <Controller x={780} y={1300} t={t} lean={4 - 5 * ramp(t, it, 12)} light={t >= gd ? 1 : 0} seed="c2" />
      </ClockCtx.Provider>
    </Grid>
  );
};
export default Control;
