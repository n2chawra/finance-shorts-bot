// "And yet the ocean is so deep, {fact1} metres on average, that most of its water would still be there." The camera
// turns to the open Pacific; a long measuring tape drops into the ocean from a buoy, far past the gauge's kilometre
// mark; its sign shows the average on "average", the drained kilometre shows as a thin orange band at the top of the
// tape on "most", the deep water below shimmers and waves keep rolling.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, Stage, Txt, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Map, Waves, mix } from "./props";

type Params = { fig?: { avg?: string } };

const Tape: React.FC<{ k: number; band: number; t: number; shimmer: number; tick: number; sliver: number; still: number; flash: number }> = ({ k, band, t, shimmer, tick, sliver, still, flash }) => {
  const x = 540, top = 330, full = 720;
  const h = full * Math.min(1, k);
  const kmH = full * 0.27 * (1 - 0.55 * sliver);
  return (
    <g>
      <rect x={x - 70} y={top} width={140} height={h} rx={10} fill="#2f6f8a" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => (i * full) / 12 < h ? <line key={i} x1={x - 70} x2={x - 30} y1={top + (i * full) / 12} y2={top + (i * full) / 12} stroke={tick > 0.3 ? "#ffc43d" : "#ffffff"} strokeWidth={5 + 4 * tick} /> : null)}
      {band > 0 ? <rect x={x - 70} y={top} width={140} height={Math.min(h, kmH)} rx={10} fill={flash > 0.3 ? "#ffd27a" : "#f2a03d"} stroke={INK} strokeWidth={6 + 6 * flash} opacity={Math.min(1, band)} /> : null}
      {band > 0 ? <Txt x={x + 250} y={top + kmH / 2} size={46 + 6 * flash} fill="#ffffff" stroke={INK}>DRAINED</Txt> : null}
      {shimmer > 0 ? [0, 1, 2].map((i) => <path key={i} d={`M${x - 50},${top + kmH + 120 + i * 160 + 10 * Math.sin(t / 8 + i)} q25,-14 50,0 q25,14 50,0`} fill="none" stroke="#bfe6f0" strokeWidth={6} opacity={shimmer} />) : null}
      {still > 0 ? <Txt x={x + 250} y={top + kmH + 300} size={46} fill="#ffffff" stroke={INK}>STILL THERE</Txt> : null}
      <circle cx={x} cy={top - 10} r={34} fill="#e8453c" stroke={INK} strokeWidth={6} />
    </g>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const avg = (p.beat.params as Params).fig?.avg ?? "";
  const ye = m.at("yet", 2), oc = m.at("ocean", 12), de = m.at("deep", 30), av = m.at("average", 56), mo = m.at("most", 76), wa = m.at("water", 90), th = m.at("there", 106), mt = m.at("metres", 44), st = m.at("still", 98), cv = m.at("cover", 130), dn = m.at("drain", 112), km = m.at("kilometre", 120), no = m.at("planet", 150);
  const s = mix(1100, 1300, m.lerp([ye, av + 10], [0, 1])) - 300 * m.lerp([cv - 4, cv + 30], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={[-160, 14]} scale={s} lon0={180}>
          <Waves t={m.t} at={[[-160, 20], [-140, 0], [-170, -10], [-130, 15], [-150, -20], [-175, 25]]} k={0.6 + 0.4 * Math.max(m.pulse(th + 6, 14), m.pulse(no + 6, 14))} />
          <MapLabel at={[-176, 30]} text="PACIFIC" size={56} k={m.lerp([ye, ye + 10], [0, 1])} />
        </Map>
        <Tape k={m.lerp([oc, de + 30], [0.05, 1])} band={m.lerp([mo, mo + 12], [0, 1])} tick={m.pulse(mt + 6, 10)} sliver={0} flash={m.pulse(dn + 4, 8) + m.pulse(km + 4, 8)} still={m.lerp([st, st + 8], [0, 1])} t={m.t} shimmer={m.lerp([wa, wa + 10], [0, 1])} />
      </View>
      <g opacity={m.lerp([av - 4, av + 8], [0, 1])}>
        <Block x={140} y={1100} w={800} h={190} fill="#f4e6c4" r={16} />
        <Txt x={540} y={1150} size={46} fill="#6b4a2a">AVERAGE OCEAN DEPTH</Txt>
        <Txt x={540} y={1230} size={80} fill={INK}>{`${avg} M`}</Txt>
      </g>
    </Stage>
  );
};
export default Payoff;
