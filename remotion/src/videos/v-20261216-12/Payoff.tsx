// "So the map's answer isn't who's bigger. The jungle decides, and it favours whoever never has to cross it."
// Over the Darién from above: a balance scale swings in over the map with Brazil's and Mexico's flags on its pans
// ("answer"), a red line strikes through a BIGGER? card hanging from it ("bigger"), the Darién's trees swell across the
// frame as the camera pushes in ("jungle"), a green shield settles over the jungle ("favours"), and an arrow from the
// north tries to cross it and bounces back ("cross").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Alive, FlowArrow, Ring } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { DARIEN, Jungle, LatMap, useXY } from "./props";

const Scale: React.FC<{ k: number; tilt: number; strike: number }> = ({ k, tilt, strike }) => {
  if (k <= 0) return null;
  const x = 540, y = 470;
  return (
    <Alive x={x} y={y} k={k} idle={0.4} seed="scale">
      <rect x={x - 10} y={y - 40} width={20} height={260} fill="#8a6a3a" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${tilt} ${x} ${y - 30})`}>
        <rect x={x - 260} y={y - 42} width={520} height={20} rx={8} fill="#b08a4a" stroke={INK} strokeWidth={5} />
        {[-1, 1].map((s) => (
          <g key={s} transform={`rotate(${-tilt} ${x + s * 240} ${y - 30})`}>
            <line x1={x + s * 240} y1={y - 30} x2={x + s * 240} y2={y + 60} stroke={INK} strokeWidth={4} />
            <path d={`M ${x + s * 240 - 90} ${y + 60} Q ${x + s * 240} ${y + 120} ${x + s * 240 + 90} ${y + 60} Z`} fill="#d9b36a" stroke={INK} strokeWidth={5} />
            <FlagArt name={s < 0 ? "Brazil" : "Mexico"} x={x + s * 240 - 60} y={y - 20} w={120} h={80} />
          </g>
        ))}
      </g>
      <g transform={`translate(${x} ${y + 260})`}>
        <rect x={-150} y={-44} width={300} height={88} rx={14} fill="#fff6e0" stroke={INK} strokeWidth={6} />
        <text x={0} y={4} fontFamily="Poppins" fontWeight={900} fontSize={58} textAnchor="middle" dominantBaseline="central" fill={INK}>BIGGER?</text>
        {strike > 0 ? <line x1={-160} y1={30} x2={-160 + 320 * strike} y2={-30} stroke="#d9483b" strokeWidth={14} strokeLinecap="round" /> : null}
      </g>
    </Alive>
  );
};

const Inner: React.FC<{ m: ReturnType<typeof motion> }> = ({ m }) => {
  const ju = m.at("jungle", 50), fa = m.at("favours", 75), cr = m.at("cross", 100);
  const d = useXY(DARIEN);
  const shield = m.pop(fa);
  const tryK = m.t < cr ? 0 : m.t < cr + 14 ? (m.t - cr) / 14 : Math.max(0.35, 1 - (m.t - cr - 14) / 10);
  return (
    <g>
      <Jungle at={DARIEN} n={24} spread={420} h={80} from={-40} t={m.t} swell={1 + 0.35 * m.lerp([ju, ju + 14], [0, 1])} />
      {/* "favours": a bright wall rises round the jungle, breathing, so it reads as the thing that decides */}
      <Ring x={d[0]} y={d[1] - 40} r={250} ry={190} k={shield} hit={cr + 12} seed="wall" width={14} />
      {/* "cross": an arrow from the Panama side pushes into the trees, stalls at the wall and slides back */}
      <FlowArrow from={[d[0] - 340, d[1] - 50]} to={[d[0] - 340 + 150 * tryK, d[1] - 50 + 10 * tryK]} k={m.lerp([cr - 2, cr + 6], [0, 1])} width={64} color="#d9483b" hit={cr + 12} />
    </g>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const an = m.at("answer", 6), bi = m.at("bigger", 26), ju = m.at("jungle", 50), cr = m.at("cross", 100);
  const zoom = 1.0 + m.lerp([ju, ju + 14], [0, 0.22]) - m.lerp([cr - 4, cr + 10], [0, 0.12]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={(zoom) + m.wave(97, 0.025)} cx={(m.lerp([ju, ju + 14], [540, 600])) + m.wave(64, 22)} cy={(m.lerp([ju, ju + 14], [960, 1080])) + m.wave(81, 18, 1)}>
        <LatMap center={[-78.5, 9.5]} scale={2600} colors={{ Panama: { fill: "#d9483b", flag: "Panama" }, Colombia: { fill: "#f2c94c", flag: "Colombia" } }}>
          <Inner m={m} />
        </LatMap>
      </View>
      <Scale k={m.pop(an) * (1 - m.lerp([ju, ju + 10], [0, 1]))} tilt={m.wave(40, 6) + (m.t > bi ? 0 : -8)} strike={m.lerp([bi, bi + 10], [0, 1])} />
    </Stage>
  );
};
export default Payoff;
