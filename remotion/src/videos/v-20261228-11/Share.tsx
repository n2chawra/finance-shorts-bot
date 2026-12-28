// Share: "Anyone sure France ends at the Pyrenees should see Brazil's border." Two places. First France from above: on
// "Anyone" a small traveller stands on the Pyrenees with a map; on "France" France traces round; on "Pyrenees" the
// Pyrenees line flashes red with a "THE END?" sign. Cut on "see" to the river border between French Guiana and Brazil: the
// border traces, a border post with the French and Brazilian flags pops up on "border", the traveller crossing it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Alive, Sign } from "../../flat/life";
import { Map, On, RED, SEA, col, mixF, solid, type Frame, type LL } from "./props";

/** The Oyapock border a little high in the frame, so the walker has Brazil below it. */
const BORDER: Frame = { center: [-53.0, 1.6], scale: 4200 };
const PYRENEES: Frame = { center: [0.5, 44.8], scale: 3200 };
/** Lands on the Pyrenees on "Pyrenees": France's southern edge big, the sign on it. */
const PYR_CLOSE: Frame = { center: [0.6, 44.0], scale: 3900 };
const PYR_LINE: LL[] = [[-1.8, 43.35], [-0.8, 42.9], [0.6, 42.7], [1.7, 42.5], [3.1, 42.45]];

const Post: React.FC<{ x: number; y: number; k: number; t: number; hit?: number }> = ({ x, y, k, t, hit }) => {
  if (k <= 0) return null;
  const rise = (1 - Math.min(1, k)) * 120;
  return (
    <Alive x={x} y={y} k={1} hit={hit} seed="post" shadow={0}>
      <g transform={`translate(0 ${rise})`} opacity={Math.min(1, k * 2)}>
        {[-1, 1].map((sd) => (
          <g key={sd}>
            <line x1={x + sd * 150} y1={y} x2={x + sd * 150} y2={y - 300} stroke={INK} strokeWidth={10} />
            <g transform={`rotate(${Math.sin(t / 8 + sd) * 4} ${x + sd * 150} ${y - 300})`}>
              <FlagArt name={sd < 0 ? "France" : "Brazil"} x={x + sd * 150} y={y - 300} w={170} h={113} />
            </g>
          </g>
        ))}
        <rect x={x - 150} y={y - 70} width={300} height={22} rx={8} fill="#f4ead0" stroke={INK} strokeWidth={5} />
        <rect x={x - 150} y={y - 70} width={60} height={22} fill={RED} />
        <rect x={x + 30} y={y - 70} width={60} height={22} fill={RED} />
      </g>
    </Alive>
  );
};

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const an = m.at("anyone", 2), fr = m.at("france", 10), py = m.at("pyrenees", 22), se = m.at("see", 40), bo = m.at("border", 54);
  if (m.t < se) {
    return (
      <Stage p={p} bg={SEA} vignette={0.3}>
        <View zoom={1.04 + m.wave(80, 0.01)}>
          <Map f={mixF(PYRENEES, PYR_CLOSE, m.lerp([fr, py + 8], [0, 1]))} colors={solid(["Spain", "Andorra"], { France: { fill: col("France"), k: 1, trace: m.lerp([fr, fr + 14], [0, 1]), traceColor: "#ffffff", flag: "France" } })}>
            <MapLabel at={[3.6, 47.6]} text="FRANCE" size={64} hit={fr} />
            {PYR_LINE.slice(1).map((b, i) => {
              const a = PYR_LINE[i]!;
              return <On key={i} at={a} draw={(x1, y1) => <On at={b} draw={(x2, y2) => (
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={m.lerp([py + i * 2, py + i * 2 + 4], [0, 1])} />
              )} />} />;
            })}
            <On at={[0.4, 43.2]} draw={(x, y) => (
              <g>
                <Char x={x - 120} y={y + 20 + m.wave(50, 3)} s={300} outfit="tee" face={m.t >= py ? "smirk" : "neutral"} armR={[30, m.lerp([an, an + 10], [-20, -130])]} look={[1, -0.3]} />
                <Sign x={x + 170} y={y - 40} text="THE END?" w={300} h={100} size={52} pole={160} k={m.lerp([py, py + 8], [0, 1])} hit={py + 6} seed="end" />
              </g>
            )} />
          </Map>
        </View>
        <Flash k={m.pulse(se - 2, 3) * 0.7} />
      </Stage>
    );
  }
  const walk = m.lerp([se, m.end], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + m.wave(80, 0.01)}>
        <Map f={BORDER} colors={solid(["Suriname"], {
          "French Guiana": { fill: col("France"), k: 1, trace: 1, traceColor: "#ffffff", flag: "France" },
          Brazil: { fill: col("Brazil"), k: 1, trace: m.lerp([se, se + 16], [0, 1]), traceColor: "#ffd84a" },
        })}>
          <MapLabel at={[-54.6, 5.4]} text="FRENCH GUIANA" size={54} />
          <MapLabel at={[-55.2, -0.4]} text="BRAZIL" size={64} enter={bo - 4} k={m.lerp([bo - 4, bo + 4], [0, 1])} hit={bo} />
          <On at={[-51.75, 3.85]} draw={(x, y) => (
            <g>
              <Post x={x} y={y} k={m.lerp([bo - 2, bo + 8], [0, 1])} t={m.t} hit={bo} />
              <Char x={x - 300 + walk * 450} y={y + 620 + Math.abs(Math.sin(m.t / 4)) * -10} s={200} outfit="tee" face="grin" armL={[-20 + Math.sin(m.t / 4) * 25, 10]} armR={[20 - Math.sin(m.t / 4) * 25, 10]} />
            </g>
          )} />
        </Map>
      </View>
    </Stage>
  );
};
export default Share;
