// Join (beat 2, act): "and Brazil owns a piece of Africa: Angola and Mozambique melt into it, Portugal sails in from the
// north," The hook's picture, the paint river already landed on Angola: Brazil pulses on its name, a wave of green rolls
// along the river on "owns", and on "Africa" the green floods Angola from the shore it hit; Angola traces round on its
// name; the camera glides east and Mozambique on the far side of Africa paints green on its name; on "melt" their ink
// borders dissolve into the green and the three lift together as one; on "Portugal" the camera pulls wide north, Portugal
// paints green with its flag, and on "sails" a ship flying its green sails the route down to Brazil; on "north" the last
// small members turn green: one green country wrapped round the South Atlantic.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { ImpactRing, Sign } from "../../flat/life";
import { mixHex } from "../../flat/momentsGeo";
import { HOOK_B, Stream, TO } from "./Hook";
import { BLOCK_COL, CrownSign, Map, On, SEA, mixF, type Frame, type LL } from "./props";

const G = BLOCK_COL.portuguese!;
const ANG: Frame = { center: [12, -12], scale: 1000 };
const EAST: Frame = { center: [24, -15], scale: 1000 };
const NORTH: Frame = { center: [-14, 10], scale: 430 };
const ROUTE: LL[] = [[-9.3, 38.6], [-19, 22], [-30, 4], [-34.9, -8.0]];

const Ship: React.FC<{ x: number; y: number; angle: number; t: number }> = ({ x, y, angle, t }) => {
  const flip = Math.cos((angle * Math.PI) / 180) < 0 ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 5) * 4}) rotate(${Math.sin(t / 7) * 4}) scale(${1.25 * flip} 1.25)`}>
      <path d="M-58,0 Q-40,-6 0,-4 Q40,-6 60,0 L42,28 L-42,28 Z" fill="#8b5a2b" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <line x1={0} y1={0} x2={0} y2={-90} stroke={INK} strokeWidth={5} />
      <path d={`M3,-86 Q${40 + Math.sin(t / 4) * 6},-60 3,-20 Z`} fill="#f4ead0" stroke={INK} strokeWidth={4} />
      <path d={`M0,-90 l${34 + Math.sin(t / 3) * 4},8 l-34,10 z`} fill={G} stroke={INK} strokeWidth={3} />
      <path d="M-70,30 q14,8 28,0 q14,8 28,0" fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.6} transform={`translate(${-((t * 2) % 28)} 0)`} />
    </g>
  );
};

const Join: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const brz = m.at("brazil", 10), ow = m.at("owns", 21), af = m.at("africa", 63), an = m.at("angola", 73), mo = m.at("mozambique", 94),
    me = m.at("melt", 104), po = m.at("portugal", 136), sa = m.at("sails", 146), no = m.at("north", 188);
  const f = mixF(mixF(mixF(HOOK_B, ANG, m.lerp([ow + 10, af + 12], [0, 1])), EAST, m.lerp([an + 6, mo + 6], [0, 1])), NORTH, m.lerp([me + 16, sa + 14], [0, 1]));
  const melt = m.lerp([me, me + 14], [0, 1]);
  const ink = mixHex(INK, G, melt * 0.85);
  const one = 0.35 * m.pulse(me + 10, 12);   // the three lift together once their borders are gone
  const colors = {
    Brazil: { fill: G, k: 1, flag: "Brazil", outline: ink, lift: 0.3 * m.pulse(brz + 4, 10) + one },
    Angola: { fill: G, k: m.lerp([af - 4, af + 12], [0.35, 1]), outline: ink, trace: m.lerp([an, an + 14], [0, 1]) * (1 - melt), traceColor: "#ffffff", lift: 0.35 * m.pulse(an + 6, 10) + one },
    Mozambique: { fill: G, k: m.lerp([mo - 2, mo + 12], [0, 1]), outline: ink, trace: m.lerp([mo, mo + 14], [0, 1]) * (1 - melt), traceColor: "#ffffff", lift: 0.35 * m.pulse(mo + 8, 10) + one },
    Portugal: { fill: G, k: 1, flag: "Portugal", paint: m.lerp([po, po + 10], [0, 1]), trace: m.lerp([po, po + 12], [0, 1]), traceColor: "#ffffff", lift: 0.5 * m.pulse(po + 6, 10) },
    "Guinea-Bissau": { fill: G, k: 1, paint: m.lerp([no - 6, no + 6], [0, 1]) },
    "Cabo Verde": { fill: G, k: 1, paint: m.lerp([no - 4, no + 6], [0, 1]) },
    "São Tomé and Principe": { fill: G, k: 1, paint: m.lerp([no - 2, no + 6], [0, 1]) },
  };
  // a swell of green rolls along the river on "owns" and slams into Angola on "Africa"
  const swell = m.lerp([ow, af], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <Map f={f} colors={colors} political={0.24 * (1 - melt) + 0.08}>
          <Stream k={1} t={m.t} />
          {swell > 0 && swell < 1 ? (
            <On at={[-35.5 + (12.6 + 35.5) * swell, -7.5 - 3.3 * swell - Math.sin(swell * Math.PI) * 9]} draw={(x, y) => (
              <ellipse cx={x} cy={y} rx={56} ry={38} fill={G} stroke={INK} strokeWidth={4} />
            )} />
          ) : null}
          <On at={TO} draw={(x, y) => <ImpactRing x={x} y={y} r={150} p={m.lerp([af, af + 18], [0, 1])} color="#ffffff" />} />
          {m.t >= sa - 2 ? <MapRoute via={ROUTE} k={m.lerp([sa - 2, no + 8], [0, 1])} color={G} width={12}
            mover={(x, y, a) => <Ship x={x} y={y} angle={a} t={m.t} />} /> : null}
          <MapLabel at={[-50, -17]} text="BRAZIL" size={68} hit={brz} />
          <MapLabel at={[4, -13]} text="ANGOLA" size={60} hit={an} k={1 - m.lerp([po - 8, po], [0, 1])} />
          <MapLabel at={[45, -23]} text="MOZAMBIQUE" size={54} hit={mo} k={m.lerp([mo - 4, mo + 4], [0, 1]) * (1 - m.lerp([po - 8, po], [0, 1]))} />
          <MapLabel at={[-8, 43]} text="PORTUGAL" size={56} hit={po} k={m.lerp([po - 2, po + 6], [0, 1])} />
        </Map>
      </View>
      <CrownSign t={m.t} hit={no} />
      <Sign x={540} y={1400} text="SAME LANGUAGE = ONE COUNTRY" w={880} h={120} size={54} pole={120} k={1} out={14} seed="rule" />
    </Stage>
  );
};
export default Join;
