// Loop: "So wipe Europe clean, and try three colours again." The whole of Europe in the code's four colours; a big
// sponge sweeps it from east to west and the colours vanish behind it; the camera glides down to Iberia and three
// crayons drop onto the sign, the first touching Portugal: the hook's own picture.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { type Fill } from "../../flat/map";
import { Board, COLS, EUROPE, EUROPE_WIDE, EuroMap, FULL, IBERIA, MID, MapCrayon, On, ORDER, RUN, SEA, mixF } from "./props";

const Sponge: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${-8 + Math.sin(t / 4) * 5}) scale(1.3)`}>
    <rect x={-150 + 12} y={-90 + 14} width={300} height={180} rx={36} fill={INK} opacity={0.25} />
    <rect x={-150} y={-90} width={300} height={180} rx={36} fill="#f4d35e" stroke={INK} strokeWidth={STROKE} />
    <rect x={-150} y={40} width={300} height={50} rx={20} fill="#3bb273" stroke={INK} strokeWidth={STROKE * 0.8} />
    {[[-90, -40], [-20, -55], [60, -30], [100, 0], [-60, 5], [20, -5]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={10 + (i % 3) * 4} fill="#d9b43a" />)}
  </g>
);

/** A loose trail of soap foam left behind the sponge (frame pixels), fading as it dries. */
const Foam: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => (k <= 0 ? null : (
  <g opacity={0.8 * k} data-probe="skip">
    {Array.from({ length: 14 }, (_, i) => {
      const dx = 120 + i * 46, dy = Math.sin(i * 1.9) * 120 + Math.sin(t / 6 + i) * 8;
      return <circle key={i} cx={x + dx} cy={y + dy} r={(22 + (i % 4) * 10) * (1 - i / 20)} fill="#ffffff" stroke="#1d1a2b" strokeWidth={3} opacity={1 - i / 16} />;
    })}
  </g>
));

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wi = m.at("wipe", 4), eu = m.at("europe", 14), cl = m.at("clean", 34), th = m.at("three", 50), co = m.at("colour", 60);
  const sweep = m.lerp([wi - 6, cl + 8], [0, 1], (x) => x);
  const lonCut = 62 - sweep * 80; // the sponge's longitude, east to west
  const f = mixF(EUROPE_WIDE, IBERIA, m.lerp([cl - 4, m.end], [0, 1]));
  const colors: Record<string, Fill> = {};
  ORDER.forEach((n, i) => {
    const lon = MID[n]?.[0] ?? (-8 + (i / ORDER.length) * 50);
    const left = Math.max(0, Math.min(1, (lonCut - lon) / 4));   // a soft edge: colour fades under the sponge
    if (left > 0 && FULL[n] !== undefined && EUROPE.includes(n)) colors[n] = { fill: COLS[FULL[n]!]!, k: left };
  });
  const pc = RUN.colours.Portugal!;
  if (m.t >= co) colors.Portugal = { fill: COLS[pc]!, k: 1, paint: m.lerp([co - 4, m.end], [0.1, 0.45]), from: [-8.4, 41.6] };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EuroMap f={f} colors={colors}>
          {sweep > 0 && sweep < 1 ? <On at={[lonCut, 50]} draw={(x, y) => (
            <g>
              <Foam x={x} y={y} k={1} t={m.t} />
              <Sponge x={x} y={y + Math.sin(m.t / 3) * 60} t={m.t} />
            </g>
          )} /> : null}
          {m.t >= th - 4 ? <MapCrayon at={[-8.1, 39.7]} col={COLS[pc]!} t={m.t} k={m.pop(th - 4)} scribble={m.t >= co ? 1.2 : 0.3} /> : null}
        </EuroMap>
      </View>
      <Board t={m.t} n={m.t < th ? 0 : m.lerp([th, th + 14], [0, 3])} empty={0} hit={th} k={m.lerp([th - 10, th], [0, 1])} active={m.t >= co ? pc : -1} activeK={m.lerp([co, co + 8], [0, 1])} />
    </Stage>
  );
};
export default Loop;
