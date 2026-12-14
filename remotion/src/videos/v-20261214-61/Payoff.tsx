// "पर संधि के {fact2} साल अब पूरे हो गए, और आगे का करार, दोनों देशों की रज़ामंदी से ही।" The old scroll on the bank at
// dusk, its years counting up on "साल"; it rolls shut on "पूरे"; a blank new page slides in on "आगे", both flags plant
// beside it on "दोनों", two empty signature lines draw on under them on "रज़ामंदी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, STROKE, Stage, Ticker, Txt, View, countText, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Alive, Ring } from "../../flat/life";
import { BD_C, Barrage, F, FARAKKA, FEEDER, GANGA, IN_C, MapView, OnMap, PADMA, River, Scroll } from "./props";

type Params = { fig?: { years?: string } };

const FlagPole: React.FC<{ x: number; y: number; k: number; name: string; t: number }> = ({ x, y, k, name, t }) => {
  if (k <= 0) return null;
  const rise = (1 - Math.min(1, k)) * 300;
  return (
    <g transform={`translate(${x} ${y + rise})`} opacity={Math.min(1, k * 2)}>
      <rect x={-6} y={-330} width={12} height={330} fill="#6b6f76" stroke={INK} strokeWidth={3} />
      <g transform={`translate(6 -330) skewY(${Math.sin(t / 7) * 3})`}><FlagArt name={name} x={0} y={0} w={180} h={120} /></g>
    </g>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const years = (p.beat.params as Params).fig?.years ?? "";
  const sa = m.at("sandhi", 4), sl = m.at("saal", 16), po = m.at("poore", 30), ag = m.at("aage", 50), dn = m.at("dono", 64), rz = m.at("razamandi", 78);
  const page = m.lerp([ag, ag + 14], [0, 1]);
  return (
    <Stage p={p} bg="#2a2440" vignette={0.36}>
      <g opacity={0.78}>
        <View zoom={1.04 + 0.04 * m.lerp([ag - 4, ag + 30], [0, 1]) + m.wave(90, 0.008)}>
          <MapView frame={F.close} flagK={0.6} dim={0.6}>
            <River via={GANGA} w={18} t={m.t} />
            <River via={FEEDER} w={16 + 6 * m.pulse(dn + 6, 12)} color={IN_C} t={m.t} />
            <River via={PADMA} w={16 + 6 * m.pulse(dn + 11, 12)} color={BD_C} t={m.t} />
            <OnMap at={FARAKKA}>{(x, y) => <Barrage x={x} y={y} t={m.t} />}</OnMap>
          </MapView>
        </View>
      </g>
      <View zoom={m.lerp([ag - 4, ag + 16], [1.1, 1.0])} cx={540} cy={700}>
        <g transform={`translate(${-1100 * page} ${-60 * page}) rotate(${-8 * page} 540 600)`}>
          <Alive x={540} y={500} hit={sa}>
            <Scroll x={540} y={250} k={1} open={1} shut={m.lerp([po, po + 14], [0, 1])} title="गंगा जल संधि" s={0.95} />
          </Alive>
          <Ring x={540} y={915} r={250} ry={120} k={m.lerp([po, po + 12], [0, 1])} hit={po + 12} color="#ffd84a" />
          <Ticker x={340} y={830} w={400} h={170} label="साल" value={countText(years, m.lerp([sa, sl + 6], [0, 1]))} k={m.pop(sa - 4, 10)} hit={po} color="#ffd84a" />
        </g>
        <g transform={`translate(${900 * (1 - page)} 0) rotate(${6 * (1 - page)} 540 600)`} opacity={Math.min(1, page * 2)}>
          <Alive x={540} y={920} hit={rz} idle={0.6} seed="page">
            <Block x={300} y={300} w={480} h={620} r={10} fill="#fbf5e6" sw={STROKE} />
            <Txt x={540} y={390} size={60} fill={INK} weight={900}>नया करार?</Txt>
            {[0, 1, 2].map((i) => <rect key={i} x={350} y={470 + i * 60} width={380 - (i % 2) * 90} height={12} rx={6} fill="#ddd0b0" opacity={m.lerp([ag + 10 + i * 4, ag + 18 + i * 4], [0, 1])} data-probe="skip" />)}
          </Alive>
          {[0, 1].map((i) => (
            <line key={i} x1={i ? 560 : 340} x2={i ? 740 : 520} y1={830} y2={830} stroke={i ? BD_C : IN_C} strokeWidth={10} strokeLinecap="round"
              pathLength={1} strokeDasharray={`${m.lerp([rz + i * 10, rz + i * 10 + 16], [0, 1])} 1`} />
          ))}
          {[0, 1].map((i) => {
            const u = m.lerp([rz + i * 10, rz + i * 10 + 16], [0, 1]);
            if (u <= 0 || u >= 1) return null;
            const px = (i ? 560 : 340) + 180 * u;
            return <path key={`pen${i}`} d={`M ${px} ${822 + 6 * Math.sin(m.t)} l 18 -70 l 14 6 l -22 66 Z`} fill={i ? BD_C : IN_C} stroke={INK} strokeWidth={4} />;
          })}
          <FlagPole x={95} y={980} k={m.pop(dn, 10)} name="India" t={m.t} />
          <FlagPole x={800} y={980} k={m.pop(dn + 5, 10)} name="Bangladesh" t={m.t + 9} />
        </g>
      </View>
    </Stage>
  );
};

export default Payoff;
