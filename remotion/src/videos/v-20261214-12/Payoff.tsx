// "So which jump was biggest? Louisiana: it doubled the country, for just {fact2}."
// The whole US: every piece flashes gold in turn, west to east, on "jump"; all but Louisiana dim on "biggest";
// Louisiana lifts off the map with a shadow and LOUISIANA lands on it on "Louisiana"; on "doubled" a pale copy of the
// treaty-year strip lifts and slides west onto Louisiana, the two about the same size; on "country" a price tag swings
// down onto Louisiana and on "just" its price rolls up to the full figure while coins drop into a pile under it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Coin, INK, Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Realm } from "../../flat/history";
import { GrowMap, MAIN, ORDER, RING, SEA, US } from "./props";

type Params = { fig?: { price?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const price = (p.beat.params as Params).fig?.price ?? "";
  const ju = m.at("jump", 20), bi = m.at("biggest", 31), lo = m.at("louisiana", 50), db = m.at("doubled", 78), co = m.at("country", 90), ju2 = m.at("just", 103);
  const flashes = Object.fromEntries(ORDER.slice(0, 6).map((k, i) => [k, 0.6 * m.pulse(ju - 2 + i * 2, 5) + 0.3 * m.lerp([ju - 4, ju + 4], [0, 1]) * (1 - m.lerp([bi, bi + 6], [0, 1]))]));
  const dim = m.lerp([bi, bi + 8], [0, 1]);
  const lift = m.lerp([lo, lo + 10], [0, 1]);
  const copy = m.lerp([db - 2, db + 16], [0, 1]);
  const roll = m.lerp([ju2 - 4, ju2 + 8], [0, 1]);
  const coins = 15;
  const push = m.lerp([lo - 4, lo + 16], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.04 + 0.1 * push + m.wave(90, 0.006)} cx={540 - 20 * push} cy={960 - 60 * push}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={MAIN} held={{ louisiana: 1, florida: 1, texas: 1, oregon: 1, southwest: 1, gadsden: 1, alaska: 1, hawaii: 1 }} glow={flashes}>
          <Realm names={[US]} within={[[-180, 15], [-60, 15], [-60, 72], [-180, 72]]} fill="#1d1a2b" opacity={0.45 * dim} />
          <Realm names={[US]} within={RING.louisiana} fill="#ffe066" opacity={Math.min(1, dim * 1.5)} lift={lift} hit={db + 16} edge={INK} />
          {copy > 0 ? (
            <Realm names={[US]} within={RING.east} fill="#ffffff" opacity={0.55 * Math.min(1, copy * 3)} lift={Math.min(1, copy * 2)} shift={[-275 * copy, -30 * copy]} edge="#ffffff" />
          ) : null}
          <MapLabel at={[-99.5, 37.6]} text="LOUISIANA" size={60} k={m.pop(lo + 4)} hit={db + 16} out={co - 2} />
        </GrowMap>
        {Array.from({ length: coins }, (_, i) => {
          const row = i < 6 ? 0 : i < 11 ? 1 : i < 14 ? 2 : 3;
          const idx = row === 0 ? i : row === 1 ? i - 6 : row === 2 ? i - 11 : 0;
          const per = [6, 5, 3, 1][row]!;
          const x = 505 + (idx - (per - 1) / 2) * 50;
          const yy = 1010 - row * 30;
          const k = m.pop(ju2 + i * 2, 10, 200);
          if (k <= 0) return null;
          return <Coin key={i} x={x} y={yy - (1 - Math.min(1, k)) * 260} r={30} />;
        })}
      </View>
      <Alive x={505} y={800} k={m.pop(co)} hit={ju2 + 8} idle={0.5} seed="tag" shadow={300}>
        <line x1={505} y1={700} x2={505} y2={745} stroke={INK} strokeWidth={6} />
        <rect x={335} y={745} width={340} height={110} rx={18} fill="#fff6dc" stroke={INK} strokeWidth={7} />
        <circle cx={505} cy={765} r={9} fill={INK} />
        <text x={505} y={808} fontFamily="Poppins" fontWeight={900} fontSize={70} textAnchor="middle" dominantBaseline="central" fill={INK}>{roll > 0 ? countText(price, roll) : "?"}</text>
      </Alive>
    </Stage>
  );
};
export default Payoff;
