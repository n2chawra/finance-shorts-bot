// The Netherlands' highest point, which isn't in Europe (L-20261221-11: "It's a volcano on Saba, in the Caribbean",
// "Mount Scenery rises ... out of the sea"). The beat opens on the flat Dutch polder (a windmill turning, a straight
// canal, cows), then the camera swings out to sea and over to a steep green volcano island in the Caribbean with
// white houses and red roofs. On the words: the polder slides away ("away"), the island pushes up out of the sea
// ("rise"), cloud wraps its top ("cloud"), the Dutch flag goes up on the summit ("flag"), a sign with the height from
// params.fig swings in ("sign") or the table's own text on a plate ("plate"), a sailing boat passes and the sea swells all beat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import type { TableData } from "../../flat/choropleth";
import { Cloud, Palm, Peak, PoleFlag, Swell, acts, ease, type Any } from "./props";

const SEA = 820;

const Windmill: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -50 0 L -32 -220 L 32 -220 L 50 0 Z" fill="#b8864a" stroke={INK} strokeWidth={5} />
    <path d="M -40 -220 L 0 -270 L 40 -220 Z" fill="#6b4a2a" stroke={INK} strokeWidth={5} />
    <g transform={`translate(0 -230) rotate(${t * 2.2})`}>
      {[0, 90, 180, 270].map((a) => <rect key={a} x={-12} y={-190} width={24} height={180} fill="#fff6e6" stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />)}
      <circle r={14} fill={INK} />
    </g>
  </g>
);

const Saba: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const fig = P.fig ?? {};
  const when = acts(p, m.at);
  const pl = when("plate");
  const data = P.data as TableData | undefined;
  const away = when("away"), rise = when("rise", 0), cl = when("cloud"), fl = when("flag"), sg = when("sign");
  const slide = m.lerp([away, away + 40], [0, 1]);
  const up = m.lerp([rise, rise + 36], [0, 1]);
  const polder = P.polder !== false && away < 100000;
  // camera: on the polder first, then out over the sea to the island
  const cx = polder ? 400 + 600 * ease(slide) : 1000;
  return (
    <Stage p={p} bg="#8fd0ec">
      <View zoom={(polder ? 1.1 : 1.0) + 0.1 * ease(up) + m.wave(140, 0.008)} cx={cx + m.wave(160, 10)} cy={560 + m.wave(120, 6)}>
        <rect x={-600} y={-400} width={3200} height={SEA + 400} fill="#9fd8f0" />
        {[0, 1, 2].map((i) => <Cloud key={i} x={-100 + i * 700} y={180 + (i % 2) * 80} s={1.2} t={m.t} speed={0.3} />)}
        <rect x={-600} y={SEA} width={3200} height={600} fill="#2f9ec4" />
        <Swell t={m.t} y0={SEA + 30} y1={1200} n={34} />
        {/* the flat polder on the left, sliding off as we leave Europe */}
        {polder ? (
          <g transform={`translate(${-1400 * ease(slide)} 0)`} opacity={1 - ease(slide) * 0.6}>
            <rect x={-600} y={SEA - 40} width={1500} height={140} fill="#7fc06a" stroke={INK} strokeWidth={5} />
            <rect x={-600} y={SEA + 20} width={1500} height={18} fill="#3f8fc4" />
            <Windmill x={160} y={SEA - 40} t={m.t} />
            <Windmill x={560} y={SEA - 40} t={m.t + 20} />
          </g>
        ) : null}
        {/* Saba: a steep green volcano straight out of the sea */}
        <g transform={`translate(0 ${(1 - ease(up)) * 520})`}>
          <Peak x={1300} y={SEA + 20} w={980} h={560} rock="#4f8f4a" snow={0} seed="saba" />
          {[[1120, 640], [1190, 600], [1420, 610], [1480, 660], [1260, 700]].map(([hx, hy], i) => (
            <g key={i} transform={`translate(${hx} ${hy})`}>
              <rect x={-26} y={-30} width={52} height={36} fill="#ffffff" stroke={INK} strokeWidth={3} />
              <path d="M -32 -28 L 0 -54 L 32 -28 Z" fill="#d8323c" stroke={INK} strokeWidth={3} />
            </g>
          ))}
          <Palm x={900} y={SEA + 10} h={170} t={m.t} />
          <Palm x={1720} y={SEA + 10} h={150} t={m.t} seed={2} />
          <PoleFlag name="Netherlands" x={1342} y={SEA + 20 - 560} k={m.lerp([fl, fl + 14], [0, 1])} s={0.9} />
        </g>
        {cl < 100000 ? <Cloud x={1180 + m.wave(90, 30)} y={SEA - 520} s={1.3 * ease(m.lerp([cl, cl + 20], [0, 1]))} t={0} o={0.85} /> : null}
        {/* a sailing boat crossing */}
        <g transform={`translate(${-200 + m.t * 3} ${SEA + 60 + m.wave(30, 6)})`}>
          <path d="M -70 0 L 70 0 L 50 30 L -50 30 Z" fill="#ffffff" stroke={INK} strokeWidth={4} />
          <line x1={0} y1={0} x2={0} y2={-120} stroke={INK} strokeWidth={4} />
          <path d="M 4 -116 L 64 -10 L 4 -10 Z" fill="#fff6e6" stroke={INK} strokeWidth={3} />
        </g>
        {pl < 100000 && data?.text?.Netherlands ? (
          <g transform={`translate(380 ${SEA - 470}) scale(${0.9 + 0.1 * Math.min(1, m.pop(pl))})`} opacity={Math.min(1, m.pop(pl) * 2)}>
            <rect x={6} y={6} width={430} height={76} rx={14} fill={INK} opacity={0.3} />
            <rect x={0} y={0} width={430} height={76} rx={14} fill="#fff6e6" stroke={INK} strokeWidth={5} />
            <g transform="translate(14 14)"><FlagArt name="Netherlands" w={70} h={48} /></g>
            <text x={100} y={54} fontFamily="Poppins" fontWeight={800} fontSize={40} fill={INK}>{`SABA  ${data.text.Netherlands}`.toUpperCase()}</text>
          </g>
        ) : null}
        {sg < 100000 && fig.h ? <Sign x={1700} y={SEA - 330} text={fig.h} h={110} pole={150} k={m.pop(sg)} hit={sg + 8} seed="sabasign" /> : null}
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Saba;
