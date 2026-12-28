// Share: "That friend learning Spanish because it's spoken everywhere? India alone outnumbers every country that speaks
// it." A café table seen close from above the cups: a big paper world map on it with the Spanish block painted orange. On
// "friend" the friend on the left lifts a Spanish phrasebook; on "Spanish" its cover glows orange; on "everywhere" the
// orange countries on the paper map swell and pulse; on "India" the other friend reaches in and India's own shape slides
// across the paper (Lift, true scale) onto the orange Americas; on "outnumbers" a crowd of little people pours out of it
// over the orange; on "speaks" the orange fades under the crowd and the first friend's face drops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { Lift, WorldMap } from "../../flat/map";
import { BLOCK_COL, Crowd, INDIA, On, SP } from "./props";

const MW = 860, MH = 580, MX = 110, MY = 330;

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fr = m.at("friend", 15), sp = m.at("spanish", 34), ev = m.at("everywhere", 70), ind = m.at("india", 97), ou = m.at("outnumbers", 124), sk = m.at("speaks", 165);
  const orange = 1 - 0.65 * m.lerp([sk - 4, sk + 12], [0, 1]);
  const colors = Object.fromEntries(SP.map((n, i) => [n, { fill: BLOCK_COL.spanish!, k: orange, lift: 0.5 * m.pulse(ev + 4 + (i % 5) * 2, 10) }]));
  const slide = m.lerp([ind - 2, ind + 18], [0, 1]);
  const zoom = 1 + m.lerp([ind - 4, ind + 14], [0, 0.12]) * (1 - m.lerp([sk - 4, sk + 10], [0, 0.6])) + m.wave(80, 0.008);
  return (
    <Stage p={p} bg="#2b3a4a" vignette={0.35}>
      <View zoom={zoom}>
        {/* the café: a warm wall with a window and a hanging lamp, the lamp's glow on the table */}
        <rect x={-100} y={0} width={1280} height={300} fill="#6d4c41" />
        <rect x={110} y={40} width={300} height={200} rx={16} fill="#9ec9e8" stroke={INK} strokeWidth={STROKE} />
        <line x1={260} y1={40} x2={260} y2={240} stroke={INK} strokeWidth={STROKE} />
        <line x1={800} y1={0} x2={800} y2={90} stroke={INK} strokeWidth={5} />
        <path d={`M720,90 h160 l-30,50 h-100 z`} fill="#ffd84a" stroke={INK} strokeWidth={STROKE} transform={`rotate(${m.wave(90, 2)} 800 90)`} />
        <rect x={-100} y={260} width={1280} height={1700} fill="#8d6e63" />
        <rect x={-100} y={260} width={1280} height={24} fill={INK} opacity={0.3} />
        {/* the paper map */}
        <g transform={`rotate(-2 540 620)`}>
          <rect x={MX + 10} y={MY + 14} width={MW} height={MH} fill={INK} opacity={0.3} />
          <rect x={MX - 6} y={MY - 6} width={MW + 12} height={MH + 12} fill="#f4ead0" stroke={INK} strokeWidth={6} />
          <defs><clipPath id="sharepaper"><rect x={MX} y={MY} width={MW} height={MH} /></clipPath></defs>
          <g clipPath="url(#sharepaper)">
            <g transform={`translate(${MX} ${MY})`}>
              <WorldMap w={MW} h={MH} center={[5, 8]} scale={175} kind="world" look="vintage" sea="#7fb2c9" colors={{ ...colors, India: { fill: INDIA, k: m.lerp([ind - 4, ind + 4], [0, 1]) } }}>
                {slide > 0 ? <Lift name="India" to={[-62, -8]} k={slide} fill={INDIA} flag="India" flagK={m.lerp([ind + 6, ind + 14], [0, 1])} /> : null}
                <On at={[-70, 0]} draw={(x, y) => <Crowd x={x - 170} y={y - 150} w={340} h={330} n={120} k={m.lerp([ou - 2, ou + 22], [0, 1])} color={INDIA} t={m.t} />} />
              </WorldMap>
            </g>
          </g>
        </g>
        {/* the two friends at the table's near edge */}
        <Char x={200} y={1800 + m.wave(60, 3)} s={360} outfit="shirt" top="#d9534f" skin="#e8b48a" hairColor="#5a3a22" blink talk={m.t < ev ? 0.4 : 0}
          face={m.t >= sk ? "shock" : m.t >= ev ? "grin" : "happy"} look={m.t >= ind ? [0.7, -0.2] : [0.3, 0.3]}
          armR={[40, m.lerp([fr - 2, fr + 10], [-20, -110])]} holdR={(h) => (
            <Alive x={h[0]} y={h[1]} k={1} hit={sp} seed="book" shadow={0}><g transform={`translate(${h[0]} ${h[1]}) rotate(-8)`}>
              <rect x={-70} y={-96} width={140} height={180} rx={10} fill={m.t >= sp ? BLOCK_COL.spanish! : "#d7ccc8"} stroke={INK} strokeWidth={5} />
              <rect x={-52} y={-70} width={104} height={20} fill="#ffffff" opacity={0.7} />
              <rect x={-52} y={-38} width={70} height={14} fill="#ffffff" opacity={0.5} />
              {m.t >= sp ? <circle cx={0} cy={30} r={30 + m.pulse(sp + 4, 8) * 14} fill="#ffd84a" stroke={INK} strokeWidth={4} /> : null}
            </g></Alive>
          )} />
        <Char x={890} y={1800 + m.wave(55, 3)} s={360} outfit="tee" top="#3a7bd5" blink face={m.t >= ou ? "smirk" : "neutral"} look={[-0.6, 0.2]}
          armL={[-40, m.lerp([ind - 6, ind + 10], [-20, -120]) + m.lerp([ind + 14, ind + 26], [0, 50])]} />
      </View>
    </Stage>
  );
};
export default Share;
