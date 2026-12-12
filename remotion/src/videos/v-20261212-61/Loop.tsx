// "अब आप बताइए, रूस पर अगला कौन, गोवा या फिर से केरलम?" The wide top of the world: the Keralam tiles on Russia clear
// away on "बताइए" (Russia empty again), a dashed arrow climbs from India up to Russia on "अगला", the camera eases down
// to India's west coast, Goa paints orange with a ring and its tag on "गोवा", a "या" badge pops on "या", Keralam paints
// green with its ring on "केरलम" and lifts, then the camera eases back to the wide top of the world, Russia's flag
// back, the tags gone and Keralam starting north: the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { IndiaLift, StateTiles } from "../../flat/india";
import { Arctic, Arrow, Badge, F, FIRST, GOLD, GREEN, GREEN2, HOME, OnMap, RUS, SAFF, TILES, Tag, lerpFrame, KTILT } from "./props";

const GOA: [number, number] = [74.1, 15.35];
const COAST = { center: [75.6, 14.2] as [number, number], scale: 3300 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ab = m.at("ab", 0), bt = m.at("bataiye", 10), ag = m.at("agla", 26), go = m.at("goa", 40), ya = m.at("ya", 50), ke = m.at("keralam", 60);
  const back = m.lerp([ke + 2, ke + 27], [0, 1]);
  const frame = lerpFrame(lerpFrame(F.wide, COAST, m.lerp([ag - 6, go + 6], [0, 1])), F.wide, back);
  const pts = TILES();
  const flagK = m.lerp([ke + 10, ke + 26], [0, 1]);
  const tagsOut = ke + 10;
  const keFly = m.lerp([ke + 10, ke + 30], [0, 0.3]);
  return (
    <Stage p={p} bg="#2d5b80" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Arctic frame={frame} russia={flagK > 0 ? { fill: RUS, flag: "Russia", k: flagK } : { fill: RUS }} india={{ ...(m.t >= go ? { Goa: SAFF } : {}), ...(m.t >= ke - 2 ? { Kerala: GREEN } : {}) }}>
          {/* Russia clears for the next one: the tiles fade away from west to east */}
          <StateTiles state="Kerala" tilt={KTILT} clip="Russia" at={pts} north fill={(i) => (i % 2 ? GREEN : GREEN2)} k={(i) => 1 - m.lerp([bt + (i % 17), bt + (i % 17) + 14], [0, 1])} />
          {/* "अगला": a dashed arrow from India up to Russia */}
          <MapArrow from={[78.5, 24]} to={[92, 58]} k={m.lerp([ag, ag + 14], [0, 1]) * (1 - m.lerp([go - 4, go + 4], [0, 1]))} />
          {m.t >= go ? <OnMap at={GOA}>{(x, y) => <Alive x={x} y={y} hit={go + 4} out={tagsOut}><IndiaLift state="Goa" to={GOA} k={0} fill={SAFF} /></Alive>}</OnMap> : null}
          <OnMap at={GOA}>{(x, y) => <Ring x={x} y={y} r={56} k={m.lerp([go, go + 12], [0, 1])} hit={ya + 2} out={tagsOut} color={SAFF} width={9} seed="goa" />}</OnMap>
          {m.t >= ke - 2 ? <g transform={`translate(0 ${-m.lerp([ke, ke + 14], [0, 24]) * (1 - back)})`}><IndiaLift state="Kerala" to={FIRST} k={keFly} fill={GREEN} /></g> : null}
          <OnMap at={HOME}>{(x, y) => <Ring x={x} y={y} r={70} ry={120} k={m.lerp([ke, ke + 12], [0, 1])} out={tagsOut} color={GREEN} width={9} seed="ke" />}</OnMap>
          <OnMap at={[73.0, 16.6]}>{(x, y) => <Alive x={x - 170} y={y - 60} hit={ya + 2} out={tagsOut}><Tag x={x - 170} y={y - 60} k={m.pop(go, 9)} text="गोवा" bg={SAFF} fg="#ffffff" size={66} /></Alive>}</OnMap>
          <OnMap at={[76.6, 11.8]}>{(x, y) => <Alive x={x + 190} y={y} out={tagsOut}><Tag x={x + 190} y={y} k={m.pop(ke, 9)} text="केरलम" bg={GREEN} fg="#ffffff" size={66} /></Alive>}</OnMap>
          <OnMap at={[76.4, 13.6]}>{(x, y) => <Alive x={x + 170} y={y - 40} hit={ke} out={tagsOut}><Badge x={x + 170} y={y - 40} k={m.pop(ya, 9)} t={m.t} mark="या" fill="#1d3557" r={80} /></Alive>}</OnMap>
        </Arctic>
      </View>
    </Stage>
  );
};

/** An arrow between two map points (screen pixels from the current projection). */
const MapArrow: React.FC<{ from: [number, number]; to: [number, number]; k: number }> = ({ from, to, k }) => (
  <OnMap at={from}>{(x1, y1) => <OnMap at={to}>{(x2, y2) => <Arrow x1={x1} y1={y1} x2={x2} y2={y2} k={k} color={GOLD} />}</OnMap>}</OnMap>
);

export default Loop;
