// "Newfoundland waited until {fact7}, and joined on a close vote."
// The camera whips east onto Newfoundland and Labrador, still ghosted, its outline tracing gold on "Newfoundland"; on
// "waited" the knob runs far right and the year rolls on; on "joined" a ballot box on the island fills with ballots;
// its gauge's needle wobbles near the middle on "close" and tips over on "vote" as the island and Labrador fill in red.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, FlowArrow, INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Realm } from "../../flat/history";
import { At, CA, FlagPole, GLOW, GrowMap, RING, SEA, Track, U, camMix } from "./props";

type Params = { fig?: { year?: string } };

const Ballot: React.FC<{ x: number; y: number; fill: number; needle: number; k: number; hit?: number; t: number }> = ({ x, y, fill, needle, k, hit, t }) => (
  <Alive x={x} y={y} k={k} hit={hit} idle={0.3} seed="ballot" shadow={80}>
    <g transform={`translate(${x} ${y})`}>
      {/* the gauge above the box: a half dial, the needle at `needle` (-1 left .. 1 right) */}
      <path d="M-120,-210 A120,120 0 0 1 120,-210 Z" fill="#fff6dc" stroke={INK} strokeWidth={6} />
      <path d="M-120,-210 A120,120 0 0 1 0,-330 L0,-210 Z" fill="#cfd8e3" />
      <path d="M0,-330 A120,120 0 0 1 120,-210 L0,-210 Z" fill="#f6c2c2" />
      <line x1={0} y1={-210} x2={110 * Math.sin(needle * 1.2)} y2={-210 - 110 * Math.cos(needle * 1.2)} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <circle cx={0} cy={-210} r={12} fill={INK} />
      {/* the box with ballots dropping into its slot */}
      <rect x={-110} y={-150} width={220} height={150} rx={10} fill="#3c5a9a" stroke={INK} strokeWidth={6} />
      <rect x={-60} y={-156} width={120} height={14} rx={6} fill={INK} />
      {[0, 1, 2, 3].map((i) => {
        const u = Math.max(0, Math.min(1, fill * 4 - i));
        return u > 0 && u < 1 ? <rect key={i} x={-34 + 6 * Math.sin(t / 5 + i)} y={-260 + 110 * u} width={68} height={44} fill="#ffffff" stroke={INK} strokeWidth={4} transform={`rotate(${-8 + 4 * i})`} /> : null;
      })}
      <text x={0} y={-50} fontFamily="Poppins" fontWeight={900} fontSize={48} textAnchor="middle" fill="#ffffff">VOTE</text>
    </g>
  </Alive>
);

const Newfoundland: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const nf = m.at("newfoundland", 2), wa = m.at("waited", 16), jo = m.at("joined", 40), cl = m.at("close", 54), vo = m.at("vote", 62);
  const cam = camMix({ center: [-75, 60], scale: 1600 }, { center: [-59, 51.0], scale: 2400 }, m.lerp([0, nf + 16], [0, 1]));
  const tip = m.lerp([vo, vo + 12], [0, 1]);
  const needle = m.t < cl ? 0 : 0.15 * Math.sin((m.t - cl) * 0.9) * (1 - tip) + 0.55 * tip;
  // the island lights gold from its middle on its name and breathes while it waits; it goes on the vote
  const lit = m.lerp([nf - 2, nf + 14], [0, 1]) * (1 - m.lerp([vo + 4, vo + 16], [0, 1]));
  // the islander: arms crossed, tapping a foot while the years roll; on "joined" he turns and drops his ballot in
  const tap = m.t > wa && m.t < jo ? Math.max(0, Math.sin((m.t - wa) / 3)) : 0;
  const drop = m.pop(jo - 2);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.04 + m.lerp([jo - 6, jo + 20], [0, 0.08])} cy={m.lerp([jo - 6, jo + 20], [960, 1000])}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{ rupert: 1, bc: 1, pei: 1, arctic: 1, nfld: m.lerp([vo, vo + 18], [0, 1]) }}
          glow={{ nfld: m.pulse(vo + 16, 10) }}>
          {lit > 0 ? <Realm names={[CA]} within={RING.nfld} fill={GLOW} opacity={(0.55 + 0.15 * m.wave(30)) * lit} k={m.lerp([nf - 2, nf + 14], [0, 1])} from={[-58, 50]} edge="#b86a00" hit={wa} /> : null}
          <At at={[-71, 48.5]}>{(ax, ay) => <At at={[-58.5, 49.6]}>{(bx, by) => (
            <FlowArrow from={[ax, ay]} to={[bx - 40, by + 20]} k={m.lerp([wa - 2, wa + 14], [0, 1]) * (1 - m.lerp([jo - 4, jo + 6], [0, 1]))} width={44} color="#d80621" hit={wa + 30} />
          )}</At>}</At>
          <At at={[-56.2, 48.7]}>{(x, y) => (
            <g>
              <Char x={x - 170} y={y + 60 + m.wave(40, 2)} s={95} outfit="tee" top="#2e6b4f" hair="side" hairColor="#5a3b22"
                face={m.t < jo ? "worried" : m.t > vo ? "happy" : "neutral"} look={m.t < jo ? [0.35 * Math.sin((m.t - wa) / 5), 0] : [0.4, 0]} blink={Math.floor(m.t) % 50 < 3}
                armL={m.t < jo ? [-30, -110] : [20, 30]} armR={m.t < jo ? [-30, -110] : [70 + 60 * drop, 60 * drop]} tilt={m.t > wa && m.t < jo ? 6 * Math.sin((m.t - wa) / 5) + 2 * tap : 0} />
              <Ballot x={x + 90} y={y + 60} fill={m.lerp([jo, jo + 26], [0, 1])} needle={needle} k={m.pop(jo - 6)} hit={vo} t={m.t} />
            </g>
          )}</At>
          <FlagPole at={[-62, 54]} flag="Canada" k={m.pop(vo + 6)} t={m.t} s={1.1} />
        </GrowMap>
      </View>
      <Track u={m.lerp([wa, jo], [U.arctic, U.nfld])} steps={[{ at: wa, value: year }]} hit={jo} />
    </Stage>
  );
};
export default Newfoundland;
