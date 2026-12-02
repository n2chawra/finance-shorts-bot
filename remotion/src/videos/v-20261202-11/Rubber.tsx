// "Why build a city here at all? Rubber. In the eighteen-eighties, a boom sent fortunes down this river, and the river was
// all the road it needed." The map turns sepia and the city shrinks to a small tiled port; a tapper cuts a rubber tree on
// the bank and white latex drips into a cup; a RUBBER BOOM banner drops in; rubber balls roll onto a steamer, which sails
// off down the Amazon toward the Atlantic; the river glows as the only road; the steamer puffs smoke.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Block, INK, Limb, Stage, Txt, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { MapLabel, MapPin } from "../../flat/map";
import { AMAZON, City, IQUITOS, Map, NANAY, On, River, Steamer, along, mix, on, useXY, type LL } from "./props";

const NEAR = on(IQUITOS, 30000, 200);
const FAR = on([-72.6, -3.75], 9000, 160);
const DOWN: LL[] = AMAZON.slice(10);

const RubberTree: React.FC<{ x: number; y: number; s: number; cut: number; drip: number; t: number }> = ({ x, y, s, cut, drip, t }) => (
  <g>
    <Block x={x - s * 0.12} y={y - s * 1.3} w={s * 0.24} h={s * 1.3} fill="#8a6a48" sw={4} />
    {[0, 1, 2].map((i) => cut > i / 3 ? <Limb key={i} a={[x - s * 0.12, y - s * (0.95 - i * 0.14)]} b={[x + s * 0.12, y - s * (0.85 - i * 0.14)]} w={5} color="#f4f1e6" sw={0} /> : null)}
    <Ball x={x - s * 0.35} y={y - s * 1.45} r={s * 0.42} fill="#3f8f3a" sw={4} shadow={false} />
    <Ball x={x + s * 0.35} y={y - s * 1.45} r={s * 0.4} fill="#2f7a31" sw={4} shadow={false} />
    <Ball x={x} y={y - s * 1.8} r={s * 0.5} fill="#4fa547" sw={4} shadow={false} />
    <path d={`M${x + s * 0.12},${y - s * 0.62} l${s * 0.18},0 l${-s * 0.03},${s * 0.16} l${-s * 0.12},0 Z`} fill="#c8955a" stroke={INK} strokeWidth={3} />
    {drip > 0 ? <Ball x={x + s * 0.2} y={y - s * 0.84 + (((t * 1.3) % 20) / 20) * s * 0.2} r={s * 0.04} fill="#ffffff" sw={1.5} shadow={false} /> : null}
    {drip > 0 ? <rect x={x + s * 0.15} y={y - s * 0.6} width={s * 0.12} height={s * 0.04 + s * 0.06 * Math.min(1, drip)} fill="#ffffff" /> : null}
  </g>
);

const SteamerOnRiver: React.FC<{ k: number; t: number; smoke: number; load: number }> = ({ k, t, smoke, load }) => {
  const xy = useXY(DOWN);
  if (xy.length < 2) return null;
  const [x, y] = along(xy, 0.02 + 0.6 * k);
  return <Steamer x={x} y={y + 6} s={150} t={t} smoke={smoke} load={load} />;
};

const Rubber: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("why", 0), ru = m.at("rubber", 26), inn = m.at("in", 40), bo = m.at("boom", 50), se = m.at("sent", 56), fo = m.at("fortunes", 64), ri = m.at("river", 84), at = m.at("atlantic", 96), rd = m.at("road", 110), ci = m.at("city", 118), ne = m.at("needed", 124), gr = m.at("grow", 8), ba = m.at("barons", 104), ma = m.at("mansions", 112), he = m.at("here", 12), dn = m.at("down", 80), bk = m.at("bank", 118);
  const sep = m.lerp([wh, wh + 14], [0, 0.85]);
  const f = mix(NEAR, FAR, m.lerp([fo, ri + 20], [0, 1]));
  return (
    <Stage p={p} bg="#8f8a6a" vignette={0.42}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <g style={{ filter: `sepia(${sep})` }}>
          <Map f={f}>
            <River pts={AMAZON} t={m.t} width={44} glow={m.lerp([rd, rd + 10], [0, 1]) * (0.7 + 0.3 * m.wave(30, 1))} />
            <River pts={NANAY} t={m.t} width={20} />
            <On at={IQUITOS} draw={(x, y) => (
              <g>
                <City x={x} y={y} s={150} lights={0} t={m.t} old k={m.lerp([gr - 4, gr + 12], [0.6, 0.8]) + m.lerp([inn, inn + 10], [0, 0.2]) + 0.08 * m.pulse(ci + 4, 8)} />
                <RubberTree x={x - 250} y={y + 260} s={200} cut={m.lerp([ru, ru + 14], [0, 1])} drip={m.lerp([ru + 8, ru + 30], [0, 1])} t={m.t} />
                <g opacity={Math.min(1, m.pop(ma, 11) * 2)} transform={`translate(${x + 230} ${y + 40 - (1 - Math.min(1, m.pop(ma, 11))) * 120})`}>
                  <Block x={-110} y={-150} w={220} h={150} fill="#f0dcae" sw={4} />
                  <path d="M-130,-150 L0,-230 L130,-150 Z" fill="#b5452f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  {[-70, -10, 50].map((wx) => <rect key={wx} x={wx} y={-110} width={30} height={50} fill="#6d4a2a" stroke={INK} strokeWidth={2} />)}
                </g>
                {m.t >= ba ? <Char x={x + 120 + m.lerp([ba, ba + 16], [120, 0])} y={y + 210} s={120} outfit="suit" hat="#1d1a2b" face="smirk" moustache look={[-1, 0]} armR={[m.lerp([bk, bk + 8], [10, 150]), m.lerp([bk, bk + 8], [0, 40])]} /> : null}
                <Char x={x - 420} y={y + 270} s={110} outfit="shirt" hat="#c8a24a" face="neutral" armR={[70, m.lerp([ru - 4, ru + 6, ], [100, 60])]} look={[1, 0]} />
              </g>
            )} />
            <MapPin at={[IQUITOS[0], IQUITOS[1] + 0.012]} k={m.pop(he, 11) * (1 - m.lerp([ru, ru + 8], [0, 1]))} r={30} />
            <SteamerOnRiver k={m.lerp([fo + 10, m.end], [0, 1], (x) => x)} t={m.t} smoke={m.pulse(ne + 6, 14) + 0.2} load={m.lerp([fo, fo + 16], [0, 1])} />
            <On at={[-72.4, -3.5]} draw={(x, y) => m.t >= dn ? <path d={`M${x - 120},${y} L${x + 60 + 60 * m.lerp([dn, dn + 10], [0, 1])},${y} m-30,-30 l30,30 l-30,30`} fill="none" stroke="#f4efe0" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={1 - m.lerp([at, at + 10], [0, 0.6])} /> : null} />
            <MapLabel at={[-71.6, -4.35]} text="TO THE ATLANTIC" size={50} k={m.pop(at, 12)} type={m.lerp([at, at + 16], [0, 1])} />
            <On at={IQUITOS} draw={(x, y) => se > 0 && m.t >= se ? <Ball x={x - 180 + m.lerp([se, fo + 6], [0, 300])} y={y + 250 - m.lerp([se, fo + 6], [0, 120])} r={26} fill="#3b3326" sw={3} shadow={false} /> : null} />
          </Map>
        </g>
      </View>
      <g opacity={Math.min(1, m.pop(bo, 11) * 2)} transform={`translate(0 ${(1 - Math.min(1, m.pop(bo, 11))) * -160})`}>
        <Limb a={[260, 330]} b={[260, 470]} w={10} color="#6b4a2a" sw={3} />
        <Limb a={[820, 330]} b={[820, 470]} w={10} color="#6b4a2a" sw={3} />
        <Block x={210} y={330} w={660} h={130} fill="#f4e6c4" r={12} />
        <Txt x={540} y={418} size={76} fill="#5a2e14">RUBBER BOOM</Txt>
      </g>
    </Stage>
  );
};
export default Rubber;
