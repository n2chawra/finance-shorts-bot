// Build: "Why a line of latitude? Surveyors fix it from the stars, anywhere, with no river needed." The prairie at night
// on the map: stars come out, a surveyor walks onto the line with a telescope on a tripod, it tilts up to the North
// Star, a dotted sight line drops from the star to the line, boundary markers pop up along it to the west, and a river
// drawn in beside it is crossed out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, INK, Stage, View, motion, rng } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { MapLabel } from "../../flat/map";
import { Cross, LINE_49, Line, Map, On, River, SEA, pair, type Frame } from "./props";

const NIGHT: Frame = { center: [-106.2, 49.9], scale: 3000 };

const Marker: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <Alive x={x} y={y} k={k} seed={`mk${x}`} shadow={30}>
    <path d={`M${x - 16},${y} L${x - 10},${y - 80} L${x},${y - 96} L${x + 10},${y - 80} L${x + 16},${y} Z`} fill="#d9d4c7" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </Alive>
);

const Stars: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("why", 2), su = m.at("surveyors", 30), fi = m.at("fix", 40), st = m.at("stars", 52), an = m.at("anywhere", 66), ri = m.at("river", 92);
  const night = m.lerp([0, wh + 16], [0.5, 0.62]);
  const r = rng("stars-v20261210");
  const stars = Array.from({ length: 46 }, () => ({ x: r() * 1080, y: 120 + r() * 560, s: 2 + r() * 5, ph: r() * 6 }));
  const tilt = m.lerp([fi - 4, fi + 14], [-10, -52]);
  const zoom = 1 + 0.22 * m.lerp([su, su + 18], [0, 1]) - 0.22 * m.lerp([an - 2, an + 18], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.4}>
      <View zoom={zoom + m.wave(80, 0.008)} cx={540} cy={960 - 120 * m.lerp([su, su + 18], [0, 1]) + 120 * m.lerp([an - 2, an + 18], [0, 1])}>
        <Map f={NIGHT} colors={pair({ us: { k: 0.6 }, ca: { k: 0.6 } })}>
          <rect x={-400} y={-400} width={1880} height={2720} fill="#0d1530" opacity={night} />
          {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s * (0.8 + 0.3 * Math.sin(m.t / 7 + s.ph))} fill="#fff7d6" opacity={night * 1.4 * m.lerp([i * 0.4 - 8, i * 0.4], [0, 1])} />)}
          <MapLabel at={[-110.5, 51.4]} text="CANADA" size={54} />
          <MapLabel at={[-110.5, 47.4]} text="USA" size={54} />
          <Line via={LINE_49} k={1} width={12} glow={0.4 + 0.6 * m.pulse(st + 10, 16)} />
          <On at={[-105.2, 49]} draw={(x, y) => {
            const sx = 860, sy = 250;
            const tx = x + 60 + Math.cos((tilt * Math.PI) / 180) * 150, ty = y - 210 + Math.sin((tilt * Math.PI) / 180) * 150;
            const k = Math.max(0.88, m.pop(su - 4));
            return (
              <g>
                <Glow x={sx} y={sy} r={90 + 40 * m.pulse(st, 14)} color="#fff2b0" o={0.4 + 0.5 * m.lerp([st, st + 8], [0, 1])} />
                <path d={`M${sx},${sy - 34} L${sx + 9},${sy - 9} L${sx + 34},${sy} L${sx + 9},${sy + 9} L${sx},${sy + 34} L${sx - 9},${sy + 9} L${sx - 34},${sy} L${sx - 9},${sy - 9} Z`} fill="#fff7d6" stroke={INK} strokeWidth={3} opacity={night * 1.6} />
                {k > 0 ? (
                  <g opacity={Math.min(1, k * 2)} transform={`translate(${(1 - Math.min(1, k)) * 160} 0)`}>
                    <line x1={x + 60} y1={y - 210} x2={x + 20} y2={y} stroke={INK} strokeWidth={8} />
                    <line x1={x + 60} y1={y - 210} x2={x + 100} y2={y} stroke={INK} strokeWidth={8} />
                    <line x1={x + 60} y1={y - 210} x2={x + 60} y2={y} stroke={INK} strokeWidth={8} />
                    <line x1={x + 60} y1={y - 210} x2={tx} y2={ty} stroke={INK} strokeWidth={34} strokeLinecap="round" />
                    <line x1={x + 60} y1={y - 210} x2={tx} y2={ty} stroke="#b08a3e" strokeWidth={22} strokeLinecap="round" />
                    <Char x={x - 60} y={y + 10} s={160} hair="side" outfit="shirt" top="#5b7a3a" face="happy" look={[0.6, -0.6]} armR={[95, 20]} />
                  </g>
                ) : null}
                <line x1={tx} y1={ty} x2={sx} y2={sy} stroke="#fff2b0" strokeWidth={6} strokeDasharray="14 14" pathLength={1} opacity={m.lerp([st, st + 10], [0, 1])} />
              </g>
            );
          }} />
          {[-106.6, -107.8, -109.0, -110.2, -111.4, -112.6].map((lon, i) => (
            <On key={lon} at={[lon, 49]} draw={(x, y) => <Marker x={x} y={y + 4} k={m.pop(an + i * 3)} />} />
          ))}
          <On at={[-102.6, 47.6]} draw={(x0, y0) => <On at={[-102.0, 51.2]} draw={(x1, y1) => (
            <g>
              <River x0={x0} y0={y0} x1={x1} y1={y1} k={m.lerp([ri - 10, ri + 6], [0, 1])} />
              <Cross x={(x0 + x1) / 2} y={(y0 + y1) / 2} r={80} k={m.lerp([ri + 4, ri + 14], [0, 1])} />
            </g>
          )} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Stars;
