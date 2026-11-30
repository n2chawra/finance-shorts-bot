// Washed: "Over the years, the river carried many of them away. Nobody put them back."
// A flat cross-section of the pier's foot in the creek: pier, slab, bed and the ring of stones draw on, a strip of
// seasons running along the top ("years"); flow arrows sweep past ("river"); upstream stones tumble off downstream one
// by one ("carried"); the gaps flash amber at the slab's edge ("many"); NOT REPLACED stamps in red ("Nobody").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, View } from "../../flat/kit";
import { MonoLabel } from "../../disaster/index";
import { rnd } from "../../three/index";
import { AMBER, CREAM, Flat, MUD, RED } from "./World";

const SEASONS = ["SPRING", "SUMMER", "FALL", "WINTER"];

const Washed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const years = m.at("years", 2), river = m.at("river", 25), carried = m.at("carried", 40), many = m.at("many", 55), nobody = m.at("nobody", 80);
  const draw = m.lerp([0, 10], [0.25, 1]);
  const wash = m.lerp([carried, nobody], [0, 1]);
  const bedY = 1060, waterY = 640, cx = 540;
  const slabW = 420, slabH = 70;
  // the ring of stones in section: left side (upstream, flow runs left → right) and right side
  const stones = Array.from({ length: 16 }, (_, i) => {
    const left = i < 8;
    const k = i % 8;
    const x = left ? cx - slabW / 2 - 30 - (k % 4) * 46 : cx + slabW / 2 + 30 + (k % 4) * 46;
    const y = bedY - 22 - Math.floor(k / 4) * 40;
    const order = left ? 0.1 + 0.8 * (1 - (k % 4) / 4) * 0.5 + rnd("ws", i) * 0.4 : 2; // right side stays
    return { x, y, order, i, left };
  });
  const flow = (t * 6) % 200;
  return (
    <Flat t={t} tag="as reported">
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <View zoom={1.02 + m.lerp([carried, nobody + 10], [0, 0.12])} cx={540} cy={m.lerp([carried, nobody + 10], [880, 960])}>
          <MonoLabel t={t} at={-40} x={540} y={400} text="PIER THREE, CUT ACROSS" size={50} color={CREAM} anchor="middle" />
          {/* the seasons strip: years passing */}
          {Array.from({ length: 8 }, (_, i) => {
            const on = m.lerp([i * 4, i * 4 + 6], [0, 1]) * (0.4 + 0.6 * m.lerp([years, years + 20], [0, 1]));
            return (
              <g key={i} opacity={on}>
                <rect x={100 + i * 112} y={440} width={100} height={52} rx={8} fill={i % 4 === 3 ? "#9fb3c4" : i % 4 === 0 ? "#6f8f5a" : i % 4 === 1 ? "#7f9a4a" : "#a9773e"} />
                <text x={150 + i * 112} y={474} textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize={20} fill="#10161b" data-probe="skip">{SEASONS[i % 4]}</text>
              </g>
            );
          })}
          {/* water */}
          <rect x={-200} y={waterY} width={1480} height={bedY - waterY} fill="#5b4630" opacity={0.75 * draw} />
          {Array.from({ length: 6 }, (_, i) => {
            const y = waterY + 60 + i * 60;
            const x = -200 + ((flow + i * 70) % 300) * 5;
            const on = m.lerp([river, river + 10], [0, 1]);
            return (
              <g key={i} opacity={0.8 * on}>
                <line x1={x} y1={y} x2={x + 150} y2={y} stroke={CREAM} strokeWidth={6} strokeLinecap="round" />
                <path d={`M ${x + 150},${y - 14} L ${x + 176},${y} L ${x + 150},${y + 14}`} fill="none" stroke={CREAM} strokeWidth={6} strokeLinejoin="round" />
              </g>
            );
          })}
          {/* bed */}
          <rect x={-200} y={bedY} width={1480} height={500} fill={MUD} opacity={draw} />
          {Array.from({ length: 50 }, (_, i) => (
            <circle key={i} cx={-150 + rnd("wb", i) * 1380} cy={bedY + 20 + rnd("wb", i + 99) * 440} r={5 + rnd("wb", i + 199) * 7} fill="#7a6a52" opacity={draw} />
          ))}
          {/* pier and slab */}
          <g opacity={draw}>
            <rect x={cx - 110} y={480} width={220} height={bedY - slabH - 480} fill="#a7a59c" stroke="#1a1d20" strokeWidth={6} />
            <rect x={cx - slabW / 2} y={bedY - slabH} width={slabW} height={slabH + 10} fill="#c0bdb3" stroke="#1a1d20" strokeWidth={6} />
          </g>
          {/* the stones */}
          {stones.map((s) => {
            const g = s.order <= 1 ? Math.max(0, Math.min(1, (wash - s.order * 0.7) * 2.4)) : 0;
            if (g >= 1) return null;
            const x = s.x + g * 900, y = s.y - Math.sin(g * Math.PI) * 120 + g * 20;
            return <polygon key={s.i} points={`${x - 24},${y + 18} ${x - 14},${y - 18} ${x + 18},${y - 20} ${x + 26},${y + 12} ${x + 4},${y + 22}`} fill="#8a8a82" stroke="#1a1d20" strokeWidth={4} opacity={draw} transform={`rotate(${g * 260} ${x} ${y})`} />;
          })}
          {/* the bare edge flashes */}
          {t >= many ? <rect x={cx - slabW / 2 - 210} y={bedY - 64} width={200} height={60} rx={10} fill="none" stroke={AMBER} strokeWidth={8} opacity={0.5 + 0.5 * Math.abs(Math.sin((t - many) * 0.2))} /> : null}
          <MonoLabel t={t} at={many} x={cx - slabW / 2 - 110} y={bedY - 110} text="BARE" size={48} color={AMBER} anchor="middle" box />
          {t >= nobody ? (
            <g transform={`translate(540 ${bedY + 190}) rotate(-8) scale(${1 + 0.5 * (1 - m.pop(nobody))})`} opacity={m.pop(nobody)}>
              <rect x={-290} y={-62} width={580} height={124} rx={10} fill="none" stroke={RED} strokeWidth={10} />
              <text x={0} y={22} textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={64} fill={RED}>NOT REPLACED</text>
            </g>
          ) : null}
        </View>
      </svg>
    </Flat>
  );
};
export default Washed;
