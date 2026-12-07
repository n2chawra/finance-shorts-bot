// "Then Peru built its longest bridge, {fact2} kilometres across the Nanay, for a road north to Colombia." Over the Nanay
// just north of Iquitos: the map brightens, bridge pillars rise out of the river one by one, the deck lays across and its
// length sign drops in, a worker walks the deck; a dashed planned road draws north from the bridge; the camera pulls back
// as it runs north, and Colombia's border traces and its flag fills it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { MapLabel, useAt } from "../../flat/map";
import { AMAZON, BRIDGE, City, IQUITOS, ITAYA, Map, NANAY, NORTH_ROAD, On, PlanRoad, River, Signpost, Trees, mix, on } from "./props";
import { Span } from "./Span";

export const BR = on([-73.44, -3.66], 70000, 220);
const NORTH = on([-72.95, -3.05], 6800, 120);
type Params = { fig?: { len?: string } };

const Walker: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const at = useAt();
  const a = at(BRIDGE[0]), b = at(BRIDGE[1]);
  if (!a || !b || k <= 0) return null;
  const q = Math.min(1, k);
  return <Char x={a[0] + (b[0] - a[0]) * (0.15 + 0.5 * q)} y={a[1] + (b[1] - a[1]) * (0.15 + 0.5 * q) - 8 + Math.abs(Math.sin(t / 5)) * -4} s={55} outfit="tee" hat="#f2b134" face="happy" armL={[20 + 15 * Math.sin(t / 5), 10]} armR={[-20 - 15 * Math.sin(t / 5), 10]} />;
};

const Bridge: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const th = m.at("then", 0), ch = m.at("built", 6), lo = m.at("longest", 12), br = m.at("bridge", 22), ac = m.at("across", 40), rd = m.at("road", 62), no = m.at("north", 72), co = m.at("colombia", 84);
  const f = mix(BR, NORTH, m.lerp([no - 4, co + 4], [0, 1]));
  const close = 1 - m.lerp([no - 4, no + 8], [0, 1]);
  const rv = m.at("river", 50);
  return (
    <>
    <Stage p={p} bg="#5f9fae" vignette={0.32}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Colombia: { fill: "#fcd116", k: 0.35 * m.lerp([co, co + 16], [0, 1]), trace: m.lerp([co, co + 26], [0, 1]), flag: m.t >= co ? "Colombia" : undefined } }}>
          <Trees box={[[-73.62, -3.62], [-73.36, -3.52]]} n={40} s={56} t={m.t} seed="bridge" avoid={(x, y) => y > 1330 || Math.abs(x - 470) < 90} />
          <River pts={AMAZON} t={m.t} width={44} />
          <River pts={NANAY} t={m.t} width={36} glow={m.pulse(rv + 6, 12)} />
          <River pts={ITAYA} t={m.t} width={18} />
          <On at={IQUITOS} draw={(x, y) => <City x={x} y={y} s={120} lights={1} t={m.t} />} />
          <Span pillars={m.lerp([lo - 2, br], [0, 1])} deck={m.lerp([br - 2, br + 14], [0, 1])} t={m.t} />
          <Walker k={m.lerp([ac - 4, rd + 10], [0, 1], (x) => x) * close} t={m.t} />
          <PlanRoad pts={NORTH_ROAD} k={m.lerp([rd - 2, co], [0, 1])} width={14} glow={m.pulse(co + 6, 14)} />
          <MapLabel at={[-73.63, -3.66]} text="NANAY" size={56} k={close} />
          <MapLabel at={[-72.55, -2.15]} text="COLOMBIA" size={60} k={m.pop(co, 12)} type={m.lerp([co, co + 14], [0, 1])} />
        </Map>
      </View>
      <Signpost x={540} y={730} w={440} label="LONGEST BRIDGE" text={`${fig.len ?? ""} KM`} size={66} k={m.pop(br, 11) * close} />
      <Flash k={m.pulse(th, 6) * 0.5} />
      {m.t >= ch ? (
        <g opacity={close} transform={`rotate(${m.lerp([ch, ch + 16], [-30, 0])} 160 920) translate(0 300)`}>
          <rect x={130} y={620} width={60} height={300} fill="#f2b134" stroke="#1d1a2b" strokeWidth={5} />
          <rect x={130} y={600} width={380} height={44} fill="#f2b134" stroke="#1d1a2b" strokeWidth={5} />
          <line x1={480} y1={644} x2={480} y2={760 + 20 * Math.sin(m.t / 8)} stroke="#1d1a2b" strokeWidth={5} />
          <rect x={455} y={760 + 20 * Math.sin(m.t / 8)} width={50} height={30} fill="#9aa0ad" stroke="#1d1a2b" strokeWidth={4} />
        </g>
      ) : null}
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Bridge;
