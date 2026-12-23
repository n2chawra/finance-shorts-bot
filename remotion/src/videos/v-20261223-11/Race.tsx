// Race (beat 2, "act"): "Portugal, Spain, France: each takes the next free crayon, racing east." On the hook's own map the
// run starts: on each name the next free crayon lifts out of the sign (glowing) and the crayon in hand turns that colour,
// Spain paints in from the Portuguese border, France from the Pyrenees with its border tracing round while the camera
// comes in close on it; Andorra and Monaco pop in their colours; on "racing" the crayon speeds off east with streaks
// behind it and the camera pans after it toward the Alps.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlowArrow, Ring } from "../../flat/life";
import { ALPS, Board, COLS, Crayon, EuroMap, IBERIA, MID, MapCrayon, On, RUN, SEA, Trail, WEST, crayonAt, mixF, solid, PinFlag, type Frame } from "./props";

const FR_CLOSE: Frame = { center: [1.9, 45.9], scale: 3800 };

/** On a name, the next free crayon lifts out of its slot on the sign and drops to the crayon on the map. */
const Taken: React.FC<{ f0: number; ci: number; t: number; at: [number, number] }> = ({ f0, ci, t, at }) => {
  const q = (t - f0 + 2) / 9;
  if (q <= 0 || q >= 1) return null;
  return (
    <On at={at} draw={(x, y) => {
      const sx = 540 + (ci - 1) * 160, sy = 300;
      const e = q * q * (3 - 2 * q);
      const cx = sx + (x - sx) * e, cy = sy + (y - 120 - sy) * e - Math.sin(Math.PI * e) * 80;
      return <Crayon x={cx} y={cy} col={COLS[ci]!} s={0.45} tilt={10 + 25 * e} />;
    }} />
  );
};

const Race: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const po = m.at("portugal", 2), sp = m.at("spain", 16), fr = m.at("france", 30), cr = m.at("map", 50), ra = m.at("race", 62), ea = m.at("east", 74);
  const start = mixF(IBERIA, WEST, 0.55);   // where the hook left the camera
  const f = m.t < ra - 12 ? mixF(start, FR_CLOSE, m.lerp([po, fr + 22], [0, 1])) : mixF(FR_CLOSE, ALPS, m.lerp([ra - 12, m.end], [0, 1]));
  const pos = crayonAt(m.t, [[po, MID.Portugal!], [sp - 2, [-5.2, 40.4]], [fr - 4, [0.8, 44.2]], [fr + 10, MID.France!], [cr + 4, [5.2, 45.4]], [ea + 4, [8.2, 46.4]]]);
  const who = m.t < sp ? "Portugal" : m.t < fr ? "Spain" : "France";
  const ci = RUN.colours[who] ?? 0;
  const fast = m.lerp([ra, ra + 6], [0, 1]);
  const colors = solid(["Portugal"], RUN.colours, {
    Spain: { fill: COLS[RUN.colours.Spain!]!, k: 1, paint: m.lerp([sp, sp + 12], [0, 1]), from: [-7.0, 40.2], lift: 0.3 * m.pulse(sp + 12, 8) },
    Andorra: { fill: COLS[RUN.colours.Andorra ?? 0]!, k: 1, paint: m.lerp([cr, cr + 6], [0, 1]) },
    France: { fill: COLS[RUN.colours.France!]!, k: 1, paint: m.lerp([fr, fr + 16], [0, 1]), from: [0.5, 42.9], trace: m.lerp([fr + 2, fr + 24], [0, 1]), lift: 0.3 * m.pulse(fr + 16, 8) },
    Monaco: { fill: COLS[RUN.colours.Monaco ?? 0]!, k: 1, paint: m.lerp([cr + 6, cr + 12], [0, 1]) },
  });
  colors.Portugal = { ...colors.Portugal!, lift: 0.35 * m.pulse(po + 4, 8) };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <EuroMap f={f} colors={colors}>
          {/* the crayon's trail, each stretch in the colour it was drawn with */}
          <Trail via={[MID.Portugal!, [-5.2, 40.4]]} k={m.lerp([po, sp - 2], [0.05, 1])} color="#ffffff" />
          <Trail via={[[-5.2, 40.4], [0.8, 44.2]]} k={m.lerp([sp - 2, fr - 4], [0, 1])} color="#ffffff" />
          <Trail via={[[0.8, 44.2], MID.France!, [5.2, 45.4], [8.2, 46.4]]} k={m.lerp([fr - 4, ea + 4], [0, 1])} color="#ffffff" />
          <MapLabel at={[-8.4, 37.6]} text="PORTUGAL" size={50} hit={po} out={fr + 6} />
          <MapLabel at={[-3.6, 39.6]} text="SPAIN" size={66} k={m.pop(sp - 2)} hit={sp} out={ra} />
          <MapLabel at={[2.4, 46.2]} text="FRANCE" size={70} k={m.pop(fr - 2)} hit={fr} />
          <On at={[1.55, 42.55]} draw={(x, y) => <Ring x={x} y={y} r={44} k={m.lerp([cr - 2, cr + 10], [0, 1])} out={ea} color="#ffffff" width={7} seed="andorra" />} />
          <On at={[7.42, 43.74]} draw={(x, y) => <Ring x={x} y={y} r={40} k={m.lerp([cr + 4, cr + 16], [0, 1])} out={ea + 6} color="#ffffff" width={7} seed="monaco" />} />
          {/* speed streaks behind the racing crayon */}
          {fast > 0 ? <On at={pos} draw={(x, y) => (
            <g opacity={0.85 * fast} data-probe="skip">
              {[-70, 0, 70].map((dy, i) => {
                const len = 170 + 70 * Math.sin(m.t / 2 + i * 2);
                return (
                  <g key={i}>
                    <line x1={x - 40 - len} y1={y + dy + 10} x2={x - 40} y2={y + dy + 10} stroke="#1d1a2b" strokeWidth={24} strokeLinecap="round" opacity={0.35} />
                    <line x1={x - 40 - len} y1={y + dy + 10} x2={x - 40} y2={y + dy + 10} stroke="#ffffff" strokeWidth={16} strokeLinecap="round" opacity={0.9 - i * 0.15} />
                  </g>
                );
              })}
            </g>
          )} /> : null}
          {[[po, "Portugal"], [sp, "Spain"], [fr, "France"]].map(([f0, n]) => <Taken key={n as string} f0={f0 as number} ci={RUN.colours[n as string] ?? 0} t={m.t} at={pos} />)}
          <MapCrayon at={pos} col={COLS[ci]!} t={m.t} scribble={m.t > ra ? 0.4 : 1} hit={ra} />
          <PinFlag at={[-8.2, 38.4]} flag="Portugal" k={m.pop(po) * (1 - m.lerp([fr, fr + 8], [0, 1]))} t={m.t} />
          <PinFlag at={[-3.6, 39.6]} flag="Spain" k={m.pop(sp) * (1 - m.lerp([ra - 4, ra + 4], [0, 1]))} t={m.t} />
          <PinFlag at={[2.4, 46.2]} flag="France" k={m.pop(fr)} t={m.t} />
        </EuroMap>
      </View>
      <FlowArrow from={[640, 1180]} to={[1000, 1100]} k={m.pop(ea)} width={46} color="#ffffff" speed={2} />
      <Board t={m.t} n={3} hit={m.t < fr ? sp : fr} active={ci} activeK={1 - m.lerp([ra, ra + 8], [0, 0.5])} />
    </Stage>
  );
};
export default Race;
