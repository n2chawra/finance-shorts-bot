// "By land, the map shuts both of them out. That leaves the sea."
// Latin America from above: three dashed land routes run south from Mexico toward Brazil ("land"), each snaps at the
// Darién with a red X as a barrier gate swings shut across the isthmus ("shuts"), and the sea brightens with waves
// rolling across the Caribbean and the Atlantic as the camera pulls back ("sea").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { RouteBreak } from "../../flat/momentsMore";
import { DARIEN, LatMap, LL, useXY } from "./props";

const ROUTES: LL[][] = [
  [[-99.1, 19.4], [-90.5, 14.6], [-84, 10], [-77.7, 8.2], [-74, 4.7], [-60, -3]],
  [[-99.1, 19.4], [-88, 15.5], [-82, 9.5], [-77.5, 7.6], [-70, 2], [-55, -10]],
];
/** Brazil's side: land routes north from Brasília toward Mexico, cut at the same jungle (index 3). */
const NORTH: LL[][] = [
  [[-47.9, -15.8], [-60, -3], [-72, 3], [-77.3, 8.0], [-80, 8.8], [-90.5, 14.6]],
  [[-47.9, -15.8], [-55, -8], [-70, 1.5], [-77.6, 7.7], [-82, 9.5], [-88, 15.5]],
];

const Gate: React.FC<{ k: number }> = ({ k }) => {
  const d = useXY(DARIEN);
  // k is a spring: the arm swings down past level, bounces and settles shut
  const a = -90 + 90 * k;
  if (k <= 0) return null;
  return (
    <g transform={`translate(${d[0] - 60} ${d[1] - 20}) scale(1.7)`}>
      <rect x={-10} y={-90} width={20} height={110} fill="#6b4a2a" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${a})`}>
        <rect x={0} y={-60} width={170} height={28} fill="#ffffff" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((i) => <rect key={i} x={20 + i * 50} y={-60} width={25} height={28} fill="#d9483b" />)}
      </g>
    </g>
  );
};

const Waves: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const pts: LL[] = [[-80, 15], [-72, 14], [-64, 15], [-76, 18], [-68, 17], [-84, 20], [-45, 8], [-38, 2], [-50, 12], [-40, 12], [-30, 6], [-34, -4], [-28, -10]];
  return (
    <g>
      {pts.map((ll, i) => <g key={i} opacity={Math.max(0, Math.min(1, k * 2.2 - i * 0.09))}><WaveAt ll={ll} t={t + i * 7} /></g>)}
    </g>
  );
};
const WaveAt: React.FC<{ ll: LL; t: number }> = ({ ll, t }) => {
  const [x, y] = useXY(ll);
  const dx = Math.sin(t / 14) * 16, dy = Math.cos(t / 11) * 5;
  return <path d={`M ${x - 70 + dx} ${y + dy} q 35 -28 70 0 q 35 28 70 0`} fill="none" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" />;
};

const Sea: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const la = m.at("land", 4), sh = m.at("shuts", 30), se = m.at("sea", 60), lv = m.at("leaves", 48);
  const k = m.lerp([la, sh], [0, 0.7]) + m.lerp([sh, sh + 8], [0, 0.1]);
  const bright = m.lerp([se, se + 14], [0, 1]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={(m.lerp([sh, sh + 12], [1.0, 1.14]) - m.lerp([se, se + 14], [0, 0.14])) + m.wave(97, 0.025)} cx={(m.lerp([sh, sh + 12], [540, 600])) + m.wave(64, 22)} cy={(m.lerp([sh, sh + 12], [960, 900])) + m.wave(81, 18, 1)}>
        <LatMap center={[-72, 6]} scale={760} colors={{ Mexico: { fill: "#3f9a5a", flag: "Mexico" }, Brazil: { fill: "#2f9a48", flag: "Brazil" } }}>
          <rect x={-500} y={-500} width={2100} height={2900} fill="#2aa3e0" opacity={0.0} />
          {ROUTES.map((r, i) => <g key={i} opacity={1 - m.lerp([lv + i * 4, lv + i * 4 + 8], [0, 0.85])}><RouteBreak key={i} via={r} gapAt={3} k={k - i * 0.04} hit={sh + i * 3} t={m.t} width={10} color="#ffffff" rest={0.3} /></g>)}
          {NORTH.map((r, i) => <g key={`n${i}`} opacity={1 - m.lerp([lv + i * 4, lv + i * 4 + 8], [0, 0.85])}><RouteBreak via={r} gapAt={3} k={k - (i + 1) * 0.04} hit={sh + 2 + i * 3} t={m.t} width={10} color="#ffe27a" rest={0.3} /></g>)}
          <Gate k={m.pop(sh, 7, 150)} />
          <Waves k={bright} t={m.t} />
        </LatMap>
        {bright > 0 ? <rect x={-400} y={-400} width={1900} height={2700} fill="#39b6f0" opacity={0.12 * bright} style={{ mixBlendMode: "multiply" }} /> : null}
      </View>
    </Stage>
  );
};
export default Sea;
