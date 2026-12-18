// Turn: "But the Great Wall has failed as a border before: a Ming general opened its gate at Shanhaiguan, and the Manchus
// from beyond it ruled China until its last emperor." At the coast where the wall meets the sea: the red line cracks,
// a Ming general in red stands at the gate, the doors swing open, the name writes on, riders with Manchu banners come in
// from the north-east and pass through, the camera pulls back as China fills gold and a crown drops on Beijing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { Debris } from "../../flat/nature";
import { BEIJING, Crown, Gate, Line, Map, On, Rider, SEA, SHANHAIGUAN, WALL, WallOn, flagged, mix, type Frame } from "./props";

const GATE_F: Frame = { center: [119.6, 40.15], scale: 14000 };
const MID: Frame = { center: [119.3, 40.3], scale: 9000 };
const WIDE: Frame = { center: [112.5, 37.0], scale: 1700 };

/** Where the Manchu banners plant as their rule spreads across China (cities, north-east to south-west). */
const MANCHU: [number, number][] = [[123.4, 41.8], [117.2, 39.1], [113.6, 34.8], [118.8, 32.1], [108.9, 34.3], [114.3, 30.6], [104.1, 30.7], [113.3, 23.1], [102.7, 25.0], [87.6, 43.8]];

/** A yellow Manchu banner on a pole, planted on (x, y): it drops in, thuds and flutters. */
const Banner: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1.08, k), w = Math.sin(t / 4) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${q})`}>
      <ellipse cx={0} cy={3} rx={16} ry={5} fill="#1d1a2b" opacity={0.3} />
      <line x1={0} y1={0} x2={0} y2={-90} stroke="#1d1a2b" strokeWidth={6} />
      <path d={`M0,-90 L${48 + w},${-80 + w / 2} L${40 + w},-62 L0,-56 Z`} fill="#ffd84a" stroke="#1d1a2b" strokeWidth={4} strokeLinejoin="round" />
      <path d={`M0,-90 L${48 + w},${-80 + w / 2}`} stroke="#c0392b" strokeWidth={5} />
    </g>
  );
};

const Twist: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const op = m.at("opened", 30), fa = m.at("failed", 6), mi = m.at("ming", 22), ga = m.at("gate", 34), sh = m.at("shanhaiguan", 44), ma = m.at("manchus", 66), bey = m.at("beyond", 80), ru = m.at("ruled", 96), em = m.at("emperor", 120);
  const f = mix(mix(MID, GATE_F, m.lerp([mi - 4, ga + 6], [0, 1])), WIDE, m.lerp([ru - 4, ru + 24], [0, 1]));
  const close = f.scale > 6000;
  const crack = m.lerp([fa, fa + 10], [0, 1]);
  const ride = m.lerp([ma - 4, ru], [0, 1]);
  const gold = m.lerp([ru, ru + 22], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.01)}>
        <Map f={f} colors={flagged("China", gold > 0 ? "#e8b923" : "#de2910", { k: 0.85, flag: gold > 0.5 ? undefined : "China", trace: gold })}>
          {close ? (
            <WallOn via={WALL.slice(21)} sc={0.95} amp={70} k={1} lit={1} red={1} redColor={Math.floor(m.t / 3) % 2 && m.t > fa && m.t < fa + 18 ? "#6b2a24" : "#e8453c"}
              redGlow={m.pulse(fa + 4, 8)} crack={crack} t={m.t} seed="twist" towerEvery={8} />
          ) : <Line via={WALL} k={1} width={12} o={0.9} />}
          {close ? (
            <On at={SHANHAIGUAN} draw={(x, y) => (
              <g>
                <path d={`M${x - 430},${y - 150} l26,40 l-22,34 l30,42 l-18,40 l24,46`} fill="none" stroke="#1d1a2b" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round"
                  pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crack} />
                <Debris x={x - 420} y={y - 60} drop={160} k={m.lerp([fa + 2, fa + 22], [0, 1])} n={6} s={30} color="#c9a77a" seed={7} />
                <Alive x={x} y={y} hit={ga} seed="gate"><Gate x={x} y={y + 80} s={1.15} open={m.lerp([ga, ga + 16], [0, 1])} /></Alive>
                <Char x={x - 230} y={y + 110} s={150} top="#c0392b" pants="#7a2a20" hair="cap" hat="#7a2a20" face={m.t > op ? "smirk" : "neutral"} moustache look={[1, 0]} armR={[20 + 130 * m.lerp([op - 4, op + 8], [0, 1]), -30 + 40 * m.lerp([op - 4, op + 8], [0, 1])]} armL={[200, -70]} />
                {ride > 0 ? [0, 1, 2].map((i) => (
                  <Rider key={i} x={x + 700 - 760 * Math.min(1, ride * 1.15 - i * 0.14)} y={y + 120 + i * 60} s={1.45} t={m.t + i * 7} dir={-1} coat="#e8b923" banner={["#e8b923", "#ffffff", "#c0392b"][i]} />
                )) : null}
              </g>
            )} />
          ) : null}
          <MapLabel at={[119.6, 40.55]} text="SHANHAIGUAN" size={56} type={m.lerp([sh, sh + 16], [0, 1])} k={close ? 1 : 0} hit={bey} />
          {!close ? MANCHU.map((c, i) => <On key={i} at={c} draw={(x, y) => <Banner x={x} y={y} k={m.pop(ru + 2 + i * 3)} t={m.t + i * 5} />} />) : null}
          <On at={BEIJING} draw={(x, y) => <Crown x={x} y={y - 40} s={1.2} k={m.pop(em - 4)} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Twist;
