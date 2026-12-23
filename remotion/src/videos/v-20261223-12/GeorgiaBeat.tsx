// Georgia (the turn): "But Georgia stays put: the US state is named after a British king, not the country." The US state
// traces and starts to rise; a big gold crown drops onto it and pins it down; a STATE OF GEORGIA label writes on; a king's
// portrait frame pops up; far off on an inset, the country of Georgia with its flag is crossed off the arc.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Char } from "../../flat/cast";
import { Alive, ImpactRing } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { SlideRing } from "../../flat/slidering";
import { Debris, GEORGIA_US, On, SEA, World, mixF } from "./props";

const Crown: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-90,0 L-100,-80 L-50,-40 L0,-100 L50,-40 L100,-80 L90,0 Z" fill="#f2c230" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-92} y={-4} width={184} height={30} rx={6} fill="#d9a520" stroke={INK} strokeWidth={6} />
    {[-50, 0, 50].map((dx) => <circle key={dx} cx={dx} cy={11} r={9} fill="#c8102e" stroke={INK} strokeWidth={3} />)}
  </g>
);

const GeorgiaBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ge = m.at("georgia", 2), st = m.at("stays", 14), sta = m.at("state", 30), na = m.at("named", 42), br = m.at("british", 50), ki = m.at("king", 58), co = m.at("country", 80);
  // camera: eases in on the state while it strains to lift, lands on "stays" and holds; one gentle pull back on "king"
  const f0 = mixF({ center: [-83.5, 32.4], scale: 3600 }, { center: [-83.5, 32.6], scale: 5200 }, m.lerp([0, st + 4], [0, 1]));
  const f = mixF(f0, { center: [-83.5, 31.6], scale: 4300 }, m.lerp([br - 2, ki + 14], [0, 1]));
  // the state straining to fly like the others (rocking harder and harder), slammed back down by the crown on "stays"
  const strain = m.lerp([ge, st], [0, 1]);
  const rise = m.t < st ? 0.4 + 1.6 * strain + 0.35 * strain * Math.sin(m.t / 1.4) : 2.0 * Math.exp(-(m.t - st) / 3) * Math.cos((m.t - st) / 2.2);
  const rock = m.t < st ? Math.sin(m.t / 1.8) * 3.5 * strain : 0;
  const crown = m.pop(st - 4, 14, 220);
  const land = m.lerp([st, st + 18], [0, 1], (q) => q);
  const frame = m.pop(br - 2);
  const card = m.pop(co - 6);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.04 * m.pulse(st + 2, 6)}>
        <World f={f} colors={{ "United States of America": { fill: "#e9dcc1", k: 1 } }}>
          <On at={[-83.5, 32.7]} draw={(x, y) => (
            <g transform={`rotate(${rock} ${x} ${y})`}>
              <SlideRing ring={GEORGIA_US} to={[-83.5, 32.7]} k={0} lift={Math.max(0, rise)} fill="#d07a3a" label="GEORGIA" labelSize={60 + 12 * m.pulse(na + 2, 8)} />
            </g>
          )} />
          <On at={[-83.4, 33.2]} draw={(x, y) => (
            <g>
              <ImpactRing x={x} y={y + 40} r={220} p={land} color="#ffffff" flat={0.5} width={9} />
              <Debris x={x} y={y + 30} p={land} n={14} spread={320} seed={5} />
              {crown > 0 ? <Crown x={x} y={y - 120 + (1 - Math.min(1, crown)) * -700 + 6 * Math.sin(m.t / 9)} s={1.55 * (1 + 0.08 * m.pulse(ki + 2, 8))} /> : null}
            </g>
          )} />
          <MapLabel at={[-83.5, 30.6]} text="STATE OF GEORGIA" size={52} hit={sta} enter={sta - 2} />
        </World>
      </View>
      {/* the king the state is named after: a big portrait swinging down on its cord, his crown gleaming on "king" */}
      {frame > 0 ? (
        <Alive x={800} y={430} k={frame} hit={ki} idle={0.7} seed="king">
          <g transform={`translate(800 ${430 + (1 - Math.min(1, frame)) * -500}) rotate(${Math.sin(m.t / 10) * 2.5}) scale(1.35)`}>
            <line x1={-60} y1={-170} x2={0} y2={-230} stroke={INK} strokeWidth={5} /><line x1={60} y1={-170} x2={0} y2={-230} stroke={INK} strokeWidth={5} />
            <rect x={-130} y={-170} width={260} height={330} rx={8} fill="#b8862b" stroke={INK} strokeWidth={STROKE} />
            <rect x={-105} y={-145} width={210} height={250} fill="#3a4f6a" />
            <Char x={0} y={215} s={190} outfit="suit" top="#8b1e2d" hair="long" hairColor="#ece6d8" face="smirk" blink talk={m.t > ki && m.t < ki + 20 ? 0.4 : 0} />
            <g transform="translate(0 -120) scale(0.42)"><Crown x={0} y={0} s={1} /></g>
            <rect x={-110} y={112} width={220} height={40} rx={6} fill="#f4ecd8" stroke={INK} strokeWidth={4} />
            <Txt x={0} y={142} size={34} fill={INK}>BRITISH KING</Txt>
          </g>
        </Alive>
      ) : null}
      {/* the country of Georgia: its flag card slides in from the left on "country" and is struck through */}
      {card > 0 ? (
        <Alive x={270} y={470} k={card} hit={co + 4} idle={0.5} seed="country">
          <g transform={`translate(${270 + (1 - Math.min(1, card)) * -520} 470) rotate(-4) scale(1.2)`}>
            <rect x={-160} y={-120} width={320} height={230} rx={16} fill="#f4ecd8" stroke={INK} strokeWidth={STROKE} />
            <FlagArt name="Georgia" x={-90} y={-95} w={180} h={120} />
            <Txt x={0} y={80} size={44} fill={INK}>COUNTRY</Txt>
            <path d="M-130,-100 L130,90 M130,-100 L-130,90" stroke="#e5383b" strokeWidth={20} strokeLinecap="round" pathLength={1} strokeDasharray={`${m.lerp([co, co + 10], [0, 1])} 1`} />
          </g>
        </Alive>
      ) : null}
    </Stage>
  );
};
export default GeorgiaBeat;
