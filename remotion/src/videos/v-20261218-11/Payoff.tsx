// Payoff: "And this time? The far side gets Bayan Obo, the biggest rare earth deposit on Earth, in the country that mines
// {china_pct} of the world's rare earths, the metals inside every smartphone." The red border glows, the far side lights
// amber, an open pit sinks in north of Baotou with its pin, ore piles up, the camera pulls back over China and the share
// drops on a sign beside a globe badge, ore chunks fly out of the pit into a phone that lights.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Sign } from "../../flat/life";
import { CN_RED, FarSide, Land, Map, MinePit, On, Phone, SEA, WALL, WallOn, mix, type Frame } from "./props";

const OBO: [number, number] = [109.97, 41.78];
const START: Frame = { center: [110.6, 40.8], scale: 6000 };
const PIT: Frame = { center: [110.0, 41.55], scale: 9000 };
const WIDE: Frame = { center: [106.5, 38.6], scale: 3000 };

const Globe: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1.08, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q})`}>
      <circle r={64} fill="#4f9fd1" stroke="#1b1b2a" strokeWidth={6} />
      <path d={`M${-40 + Math.sin(t / 20) * 6},-30 q20,-14 36,4 q10,22 -10,30 q-24,6 -30,-14 z`} fill="#7cbf6a" stroke="#1b1b2a" strokeWidth={4} />
      <path d={`M${14 + Math.sin(t / 20) * 6},18 q18,-8 30,6 q-4,20 -22,18 z`} fill="#7cbf6a" stroke="#1b1b2a" strokeWidth={4} />
    </g>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { china?: string } }).fig ?? {};
  const ti = m.at("time", 4), fa = m.at("far", 20), ba = m.at("bayan", 30), ob = m.at("obo", 38), de = m.at("deposit", 70), mi = m.at("mines", 100), wo = m.at("world's", 130), me = m.at("metals", 160), ph = m.at("smartphone", 180), bi = m.at("biggest", 54), cou = m.at("country", 92), ins = m.at("inside", 172);
  const f = mix(mix(START, PIT, m.lerp([ba - 4, ba + 18], [0, 1])), WIDE, m.lerp([mi - 6, mi + 20], [0, 1]));
  const fly = m.lerp([me, ins + 4], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ China: { fill: CN_RED, k: 0.85, trace: m.lerp([cou, cou + 24], [0, 1]) } }}>
          <FarSide k={1} o={0.35 + 0.35 * m.lerp([fa, fa + 12], [0, 1])} t={m.t} />
          <Land box={[100, 34, 120, 43]} step={f.scale > 4500 ? 1.0 : 2.0} sc={f.scale > 4500 ? 1 : 0.5} t={m.t} />
          <WallOn via={f.scale > 4500 ? WALL.slice(8, 22) : WALL} sc={f.scale > 4500 ? 0.75 : 0.4} amp={f.scale > 4500 ? 90 : 60} k={1} lit={1} red={1} redGlow={1.5 * m.pulse(ti + 2, 16) + 0.5 * m.pulse(cou + 8, 16)} t={m.t} seed="payoff" towerEvery={9} />
          <On at={OBO} draw={(x, y) => <MinePit x={x} y={y} r={(f.scale > 6500 ? 190 : 80) * (1 + 0.2 * m.lerp([bi, bi + 12], [0, 1]))} k={m.lerp([ba, ba + 16], [0, 1])} ore={m.lerp([de, de + 14], [0, 1])} t={m.t} />} />
          {f.scale > 6500 ? <On at={OBO} draw={(x, y) => [0, 1].map((i) => {
            const k = m.lerp([de + i * 6, de + 12 + i * 6], [0, 1]);
            if (k <= 0) return null;
            const a = m.t / 22 + i * Math.PI, R = 190 * 1.2;
            const tx = x + Math.cos(a) * R * 0.92, ty = y + Math.sin(a) * R * 0.46 + 6;
            const dir = Math.sin(a) > 0 ? -1 : 1;
            return (
              <g key={i} transform={`translate(${tx} ${ty}) scale(${dir * k} ${k})`}>
                <ellipse cx={0} cy={4} rx={44} ry={8} fill="#1d1a2b" opacity={0.25} />
                <rect x={-40} y={-40} width={52} height={30} fill="#e8a23c" stroke="#1d1a2b" strokeWidth={4} />
                <path d="M-40,-40 L-30,-54 L12,-54 L12,-40 Z" fill="#c9a77a" stroke="#1d1a2b" strokeWidth={3} />
                <rect x={12} y={-34} width={26} height={24} rx={4} fill="#e8a23c" stroke="#1d1a2b" strokeWidth={4} />
                <rect x={18} y={-30} width={14} height={10} fill="#9fd3e6" />
                {[-26, 0, 26].map((wx) => <circle key={wx} cx={wx} cy={-6} r={9} fill="#1d1a2b" />)}
              </g>
            );
          })} /> : null}
          <MapPin at={OBO} k={m.pop(ob - 2)} r={30} hit={de} />
          <MapLabel at={[109.97, 42.25]} text="BAYAN OBO" size={60} type={m.lerp([ob, ob + 14], [0, 1])} hit={de} />
          <On at={OBO} draw={(x0, y0) => (
            <g>
              {fly > 0 && fly < 1 ? [0, 1, 2, 3].map((i) => {
                const q = Math.max(0, Math.min(1, fly * 1.3 - i * 0.1));
                const tx = 800, ty = 1180;
                const x = x0 + (tx - x0) * q, y = y0 + (ty - y0) * q - Math.sin(q * Math.PI) * 220;
                return q > 0 && q < 1 ? <polygon key={i} points={`${x},${y - 18} ${x + 18},${y} ${x},${y + 14} ${x - 18},${y}`} fill={i % 2 ? "#7fd1c7" : "#b9a6e0"} stroke="#1b1b2a" strokeWidth={3} /> : null;
              }) : null}
            </g>
          )} />
        </Map>
      </View>
      <Sign x={330} y={1120} text={fig.china ?? ""} size={120} h={180} pole={200} k={m.pop(mi - 2)} hit={wo} />
      {m.t >= mi ? <g opacity={Math.min(1, (m.t - mi) / 8)}><rect x={60} y={950} width={560} height={120} rx={18} fill="#fff6e6" stroke="#1b1b2a" strokeWidth={6} /><text x={340} y={1003} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={44} fill="#1b1b2a">CHINA'S SHARE OF</text><text x={340} y={1052} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={44} fill="#c0392b">WORLD RARE EARTHS</text></g> : null}
      <g transform="translate(780 380) scale(1.5) translate(-780 -380)"><Globe x={780} y={380} k={m.pop(wo)} t={m.t} /></g>
      <Phone x={800} y={1180} s={1.35} k={m.pop(ph - 10)} lit={0.3 * m.lerp([ins, ins + 8], [0, 1]) + 0.7 * m.lerp([ph, ph + 10], [0, 1])} />
      {m.t >= ph ? (
        <g transform="translate(800 1180) scale(1.35)" opacity={m.lerp([ph, ph + 8], [0, 1])}>
          <rect x={-36} y={-36} width={72} height={72} rx={8} fill="#2c3550" stroke="#1d1a2b" strokeWidth={4} />
          {[-24, -8, 8, 24].map((v) => <g key={v}><line x1={v} y1={-36} x2={v} y2={-48} stroke="#ffd84a" strokeWidth={4} /><line x1={v} y1={36} x2={v} y2={48} stroke="#ffd84a" strokeWidth={4} /><line x1={-36} y1={v} x2={-48} y2={v} stroke="#ffd84a" strokeWidth={4} /><line x1={36} y1={v} x2={48} y2={v} stroke="#ffd84a" strokeWidth={4} /></g>)}
          <polygon points="0,-18 16,0 0,14 -16,0" fill="#b9a6e0" stroke="#1d1a2b" strokeWidth={3} />
          <circle cx={-5} cy={-5} r={3 + 2 * Math.abs(Math.sin(m.t / 5))} fill="#ffffff" />
        </g>
      ) : null}
      <SourceLine p={p} />
    </Stage>
  );
};
export default Payoff;
