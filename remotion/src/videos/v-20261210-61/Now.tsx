// "और आज भारत की ज़मीन पर, अमेरिका से {now_ratio} ज़्यादा घनी भीड़ है।" Two equal plots of land side by side on a paper
// table: India's drops in packed with people on "आज", both borders draw on "ज़मीन", America's drops in with a few people
// on "अमेरिका", the ratio sign stamps on "घनी". Dot counts picture the ratio (77 : 6).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, countText, motion, rng } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { BLUE, F, GOLD, SAFF, Sign, World, usa } from "./props";

type Params = { fig?: { ratio?: string } };
const S = 400;
const spots = (n: number, seed: string) => { const r = rng(seed); return Array.from({ length: n }, () => [20 + r() * (S - 40), 20 + r() * (S - 40)] as [number, number]); };
const IN = spots(100, "plot-in"), US = spots(6, "plot-us");

const Plot: React.FC<{ x: number; y: number; k: number; fill?: number; draw: number; flag: string; label: string; pts: [number, number][]; color: string; t: number; land: string }> = ({ x, y, k, fill = 1, draw, flag, label, pts, color, t, land }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260;
  return (
    <g transform={`translate(${x - S / 2} ${y - S / 2 + drop})`}>
      <rect x={10} y={14} width={S} height={S} rx={18} fill={INK} opacity={0.35} />
      <rect x={0} y={0} width={S} height={S} rx={18} fill={land} stroke={INK} strokeWidth={STROKE} />
      <rect x={0} y={0} width={S} height={S} rx={18} fill="none" stroke={GOLD} strokeWidth={9} pathLength={1} strokeDasharray={`${draw} 1`} />
      {pts.map(([px, py], i) => {
        const s = Math.max(0, Math.min(1, fill * 1.6 - (i / pts.length) * 0.6));
        return s > 0 ? (
          <g key={i} transform={`translate(${px} ${py + Math.sin(t / 8 + i) * 1.5}) scale(${s})`}>
            <circle cx={1.5} cy={2} r={10} fill={INK} opacity={0.3} />
            <circle r={10} fill={color} stroke={INK} strokeWidth={3} />
          </g>
        ) : null;
      })}
      {fill > 0 ? <g transform={`translate(${S / 2 - 75} ${-150 - (1 - Math.min(1, fill * 3)) * 120})`}><FlagArt name={flag} w={150} h={100} wave /></g> : null}
      <Txt x={S / 2} y={S + 70} size={60} fill="#ffffff" weight={900}>{label}</Txt>
    </g>
  );
};

const Now: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const aj = m.at("aaj", 3), zm = m.at("zameen", 12), am = m.at("america", 22), se = m.at("se", 28), po = m.at("poore", 32), zy = m.at("zyada", 44), gh = m.at("ghani", 52);
  const mid = Math.round(3.7 * 30);
  const inFill = m.lerp([aj - 4, aj + 16], [0.25, 0.6]) + m.lerp([mid, mid + 12], [0, 0.25]) + m.lerp([zy, zy + 10], [0, 0.15]);
  const jost = m.pulse(gh + 4, 16);
  return (
    <Stage p={p} bg="#2a3346" vignette={0.32}>
      <View zoom={m.lerp([gh - 4, gh + 18], [1.0, 1.08]) + m.wave(70, 0.012)} cx={m.lerp([gh - 4, gh + 18], [540, 440])} cy={900}>
        <g opacity={0.9}><World frame={F.hook} colors={usa()} /></g>
        <rect x={-30} y={440} width={1040} height={980} rx={40} fill="#e9dcc1" stroke={INK} strokeWidth={STROKE} opacity={0.95} />
        <Alive x={265} y={920} hit={gh}><g transform={`translate(${jost * 5 * Math.sin(m.t * 1.3)} 0)`}><Plot x={265} y={920} k={1} fill={inFill} draw={m.lerp([zm, zm + 20], [0, 1])} flag="India" label="भारत" pts={IN} color={SAFF} t={m.t} land="#c9b48a" /></g></Alive>
        <Alive x={715} y={920} hit={am + 6}><Plot x={715} y={920} k={1} fill={m.lerp([am - 2, am + 14], [0, 1])} draw={Math.min(1, m.lerp([zm, zm + 20], [0, 1])) * (1 - 0.7 * m.pulse(se + 6, 12))} flag="United States of America" label="अमेरिका" pts={US} color={BLUE} t={m.t} land="#c9b48a" /></Alive>
      </View>
      <Alive x={470} y={330} hit={zy + 4}><Sign x={470} y={330} k={m.pop(po, 10)} value={countText(fg?.ratio ?? "", m.lerp([po, zy], [0, 1]))} unit="घनी" /></Alive>
    </Stage>
  );
};

export default Now;
