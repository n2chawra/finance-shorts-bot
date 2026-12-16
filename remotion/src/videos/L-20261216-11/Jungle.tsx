// "In the Amazon and on Brazil's huge farms, a dirt strip is often the fastest way in." The rainforest canopy with a
// red dirt strip cut into it beside a wide brown river, a soybean field on the far side. A combine rolls through the
// soy ("combine"), a farm truck drives up to the strip ("truck"), a bush plane drops over the trees ("approach") and
// lands on the red dirt throwing up dust ("land"); a riverboat chugs past, slower ("boat").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Plane, Bush, Dust, Cloud, StripSide, landing, acts } from "./props";

const Combine: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-90} y={-70} width={150} height={60} rx={8} fill="#2f9a48" stroke={INK} strokeWidth={5} />
    <rect x={20} y={-120} width={60} height={56} fill="#9fd3ea" stroke={INK} strokeWidth={4} />
    <rect x={60} y={-40} width={60} height={30} fill="#f2c230" stroke={INK} strokeWidth={4} />
    {[-50, 30].map((wx) => <g key={wx} transform={`translate(${wx} -6) rotate(${t * 8})`}><circle r={24} fill="#2b2b2b" stroke={INK} strokeWidth={3} /><line x1={-16} y1={0} x2={16} y2={0} stroke="#888" strokeWidth={4} /></g>)}
    {[0, 1, 2].map((i) => <circle key={i} cx={-100 - ((t * 2 + i * 20) % 60)} cy={-60 - ((t * 2 + i * 20) % 60) / 2} r={8} fill="#e8d48a" opacity={0.7} />)}
  </g>
);

const Truck: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-80} y={-60} width={110} height={56} rx={6} fill="#f4f1ea" stroke={INK} strokeWidth={5} />
    <path d="M 30 -46 L 64 -46 L 84 -20 L 84 -4 L 30 -4 Z" fill="#2a6fdb" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[-50, 54].map((wx) => <g key={wx} transform={`translate(${wx} 0) rotate(${t * 10})`}><circle r={16} fill="#2b2b2b" stroke={INK} strokeWidth={3} /><line x1={-10} y1={0} x2={10} y2={0} stroke="#888" strokeWidth={3} /></g>)}
  </g>
);

const Jungle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const cb = when("combine", 0), tr = when("truck", 100000), ap = when("approach", 20), ld = when("land", ap + 40), bt = when("boat", 0);
  const fly = landing(m.t, ap, ld, ld + 60, [-250, 260], [560, 760], 1180);
  const r = rng("amazon");
  const canopy = Array.from({ length: 40 }, (_, i) => ({ x: -400 + i * 75 + r() * 30, y: 640 + r() * 40, h: 170 + r() * 90 }));
  const front = Array.from({ length: 18 }, (_, i) => ({ x: -400 + i * 160 + r() * 40, y: 1060 + r() * 30, h: 110 + r() * 50 })).filter((t) => t.x < 200 || t.x > 1700);
  const zoom = 1.0 + m.lerp([ap, ap + 20], [0, 0.1]) + m.lerp([ld, ld + 16], [0, 0.12]);
  return (
    <Stage p={p} bg="#bfe6f4">
      <View zoom={zoom + m.wave(120, 0.008)} cx={960 + m.lerp([ld, ld + 30], [0, 200]) + m.wave(90, 10)} cy={600 + m.lerp([ld, ld + 16], [0, 60])}>
        <rect x={-500} y={-300} width={3000} height={900} fill="#cdeef8" />
        {[0, 1, 2].map((i) => <Cloud key={i} x={-200 + i * 800} y={180 + i * 30} s={1.1} t={m.t} speed={0.3} />)}
        {/* the soy field on the far side, a combine rolling through it */}
        <path d="M -500 600 L 2500 560 L 2500 660 L -500 680 Z" fill="#c9d86a" />
        {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-500 + i * 100} y1={585} x2={-460 + i * 100} y2={670} stroke="#a9b84a" strokeWidth={4} />)}
        <Alive x={200 + m.lerp([cb, cb + 200], [0, 700])} y={640} hit={cb}><Combine x={200 + m.lerp([cb, cb + 200], [0, 700])} y={640} t={m.t} /></Alive>
        {/* the far canopy */}
        {canopy.map((t, i) => <Bush key={i} x={t.x} y={t.y} h={t.h} t={m.t} seed={i} color={i % 2 ? "#2f8a3a" : "#3f9a45"} />)}
        <rect x={-500} y={700} width={3000} height={500} fill="#4f8a3a" />
        {/* the red dirt strip and the river */}
        <StripSide x0={380} x1={1500} y={760} d={56} kind="dirt" />
        <path d="M -500 900 Q 400 870 1200 900 Q 1800 920 2500 890 L 2500 990 L -500 990 Z" fill="#a8845a" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${((i * 400 + m.t * 2) % 3000) - 500} 935 q 30 -8 60 0`} stroke="#d0b48a" strokeWidth={4} fill="none" />)}
        <Alive x={1900 - m.lerp([bt, bt + 300], [0, 600])} y={930} hit={bt}>
          <g transform={`translate(${1900 - m.lerp([bt, bt + 300], [0, 600])} 930)`}>
            <path d="M -110 -20 L 110 -20 L 90 14 L -90 14 Z" fill="#f4f1ea" stroke={INK} strokeWidth={5} />
            <rect x={-60} y={-70} width={110} height={50} fill="#2a6fdb" stroke={INK} strokeWidth={5} />
            <path d="M -70 -70 L 60 -70 L 50 -88 L -60 -88 Z" fill="#d8323c" stroke={INK} strokeWidth={4} />
          </g>
        </Alive>
        {tr < 100000 ? <Truck x={1900 - m.lerp([tr, tr + 50], [0, 360])} y={812} t={m.t} /> : null}
        <Dust x={fly.x - 90} y={810} t={m.t} at={ld} col="#c9774a" />
        {fly.seen ? <Plane x={fly.x} y={fly.y} s={1.15} pitch={fly.pitch} prop={m.t * 1.2} bump={fly.bump} body="#f2c230" stripe="#2f9a48" /> : null}
        {front.map((t, i) => <Bush key={`f${i}`} x={t.x} y={t.y} h={t.h} t={m.t} seed={i + 50} color="#2f7a3a" />)}
      </View>
    </Stage>
  );
};
export default Jungle;
