// Spanish: "Then Spanish, the language of {fact1} people, fuses Mexico to Argentina and Spain: one country with the Panama
// Canal." Close on Mexico: on "Spanish" Mexico paints orange and traces round with its flag; on "language" a sign on Mexico
// City drops with the speakers figure (params.fig) and on "people" a crowd pours out around it; on "fuses" the camera
// eases wide and the orange runs south country by country from "Mexico" down to "Argentina"; on "Spain" Spain lights
// orange across the ocean with a dotted line back; on "Panama" the camera pushes in on the isthmus, the canal cut drawn
// across it, and on "Canal" a ship steaming through raises the orange flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Sign } from "../../flat/life";
import { BLOCK_COL, Crowd, Map, On, PT, SEA, block, mixF, spread, type Frame, type LL } from "./props";

const O = BLOCK_COL.spanish!;
const ORDER = ["Guatemala", "El Salvador", "Honduras", "Nicaragua", "Costa Rica", "Panama", "Cuba", "Dominican Rep.", "Colombia", "Venezuela", "Ecuador",
  "Peru", "Bolivia", "Paraguay", "Chile", "Uruguay", "Argentina"];
const MEX: Frame = { center: [-101, 22], scale: 1500 };
const MEX2: Frame = { center: [-100, 20.5], scale: 1650 };
const AMER: Frame = { center: [-62, 2], scale: 430 };
const PAN: Frame = { center: [-80, 8.9], scale: 2000 };
const CANAL: LL[] = [[-79.92, 9.36], [-79.86, 9.2], [-79.72, 9.06], [-79.56, 8.94]];

const Spanish: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { speakers?: string } }).fig?.speakers ?? "";
  const sp = m.at("spanish", 14), la = m.at("language", 35), pe = m.at("people", 108), fu = m.at("fuses", 118), mx = m.at("mexico", 129), ar = m.at("argentina", 150), es = m.at("spain", 171), pa = m.at("panama", 223), ca = m.at("canal", 234);
  const f = mixF(mixF(mixF(MEX, MEX2, m.lerp([sp, pe], [0, 1])), AMER, m.lerp([fu - 4, ar + 2], [0, 1])), PAN, m.lerp([es + 6, pa + 14], [0, 1]));
  const colors = {
    ...block(PT, BLOCK_COL.portuguese!, m.t),
    ...block(ORDER, O, m.t, spread(ORDER, mx, ar), false),
    Mexico: { fill: O, k: 1, paint: m.lerp([sp, sp + 12], [0, 1]), trace: m.lerp([sp, sp + 14], [0, 1]), traceColor: "#ffffff", flag: "Mexico", lift: 0.3 * m.pulse(mx + 4, 10) },
    Spain: { fill: O, k: 1, flag: "Spain", paint: m.lerp([es, es + 10], [0, 1]), trace: m.lerp([es, es + 12], [0, 1]), traceColor: "#ffffff", lift: 0.4 * m.pulse(es + 6, 10) },
    Argentina: { fill: O, k: 1, flag: "Argentina", paint: m.lerp([ar - 4, ar + 8], [0, 1]), trace: m.lerp([ar, ar + 12], [0, 1]), traceColor: "#ffffff" },
    "Eq. Guinea": { fill: O, k: 1, paint: m.lerp([es + 4, es + 12], [0, 1]) },
  };
  const signK = m.lerp([la - 2, la + 6], [0, 1]) * (1 - m.lerp([fu + 2, fu + 10], [0, 1]));
  const shipK = m.lerp([pa + 2, m.end + 10], [0, 1], (x) => x);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <Map f={f} colors={colors} political={m.lerp([fu, fu + 20], [0.2, 0.08])}>
          <MapLabel at={[-107, 30.5]} text="MEXICO" size={66} hit={sp} k={1 - m.lerp([es + 10, es + 18], [0, 1])} />
          <MapLabel at={[-64, -38]} text="ARGENTINA" size={58} hit={ar} k={m.lerp([ar - 4, ar + 4], [0, 1]) * (1 - m.lerp([es + 10, es + 18], [0, 1]))} />
          <MapLabel at={[-4, 44.5]} text="SPAIN" size={58} hit={es} k={m.lerp([es - 2, es + 6], [0, 1]) * (1 - m.lerp([es + 12, es + 18], [0, 1]))} />
          <MapRoute via={[[-3.7, 40.4], [-40, 28], [-90, 20]]} k={m.lerp([es, es + 14], [0, 1]) * (1 - m.lerp([es + 14, es + 20], [0, 1]))} color={O} width={8} />
          <On at={[-110, 22]} draw={(x, y) => <Crowd x={x} y={y - 40} w={560} h={190} n={90} k={m.lerp([la + 8, pe + 8], [0, 1]) * (1 - m.lerp([fu + 6, fu + 14], [0, 1]))} color={O} t={m.t} />} />
          <On at={[-99.1, 19.4]} draw={(x, y) => (
            <Sign x={x + 120} y={y + 10} text={fig} w={380} h={130} size={84} pole={170} k={signK} hit={la + 4} seed="spk" />
          )} />
          {m.t >= pa - 6 ? <MapRoute via={CANAL} k={m.lerp([pa - 6, pa + 4], [0, 1])} color="#9fd6ff" width={10} dash={false}
            mover={(x, y) => {
              const q = Math.min(1, shipK);
              const at = [CANAL[0]![0] + (CANAL[3]![0] - CANAL[0]![0]) * q, CANAL[0]![1] + (CANAL[3]![1] - CANAL[0]![1]) * q] as LL;
              void x; void y;
              return <On at={at} draw={(sx, sy) => {
                const fl = m.lerp([ca, ca + 8], [0.15, 1]);
                return (
                  <g transform={`translate(${sx} ${sy - 10 + Math.sin(m.t / 5) * 3}) scale(1.4)`}>
                    <path d="M-60,0 L60,0 L44,26 L-44,26 Z" fill="#6b4a2a" stroke={INK} strokeWidth={4} />
                    <rect x={-40} y={-26} width={60} height={26} fill="#e9e3d4" stroke={INK} strokeWidth={3} />
                    <line x1={10} y1={-26} x2={10} y2={-26 - 70 * fl} stroke={INK} strokeWidth={5} />
                    <path d={`M12,${-26 - 70 * fl} l${50 + Math.sin(m.t / 3) * 5},12 l-${50 + Math.sin(m.t / 3) * 5},12z`} fill={O} stroke={INK} strokeWidth={3} />
                  </g>
                );
              }} />;
            }} /> : null}
          <MapLabel at={[-79.6, 9.75]} text="PANAMA CANAL" size={54} k={m.lerp([pa, pa + 6], [0, 1])} hit={ca} />
        </Map>
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Spanish;
