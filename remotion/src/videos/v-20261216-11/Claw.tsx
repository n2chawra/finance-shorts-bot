// "Its snout points at Haiti, and Haiti is a crab, its claw wide open."
// The hook's Caribbean, the crocodile still in place: on "snout" its head swings toward the south-east and its jaw
// gapes, a dashed pointer running from the snout down to Hispaniola; on "Haiti" its border traces and the outline lifts
// off and drops clear of the crocodile as the camera eases in on it; on "crab" eye stalks spring up and six legs pop out
// and it scuttles sideways, the way crabs walk; on "claw" its two western peninsulas snap shut twice and open wide, a
// ring marking the gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Cutout } from "../../flat/shapes";
import { Ring } from "../../flat/life";
import { CARIB, CROC, CROC_GREEN, CrocBack, CrocFront, DayMap, Eye, Parts, Tag, crocParts, ext, outlinePts } from "./props";

const HAITI = { x: 730, y: 1400, size: 440 };

const Claw: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sn = m.at("snout", 4), ha = m.at("haiti", 22), cb = m.at("crab", 50), cw = m.at("claw", 62);
  const jaw = m.lerp([sn, sn + 8], [0.35, 1]) - m.lerp([ha + 10, ha + 20], [0, 0.4]);
  const turn = m.lerp([sn - 2, sn + 12], [0, 3]);
  const lift = m.lerp([ha, ha + 20], [0, 1]);
  // the claw: two quick snaps, then wide open (a little past rest) and held
  const snaps = m.t > cw ? Math.max(0, Math.sin(((m.t - cw) / 6) * Math.PI)) * (m.t < cw + 12 ? 1 : 0) : 0;
  const open = m.lerp([cw + 12, cw + 20], [0, 1]);
  const pinch = 0.3 * snaps - 0.1 * open;
  // sideways scuttle on "crab": a few quick steps west and back, legs ticking
  const step = m.t > cb ? Math.sin(((m.t - cb) / 26) * Math.PI) : 0;
  const scuttle = m.t > cb && m.t < cb + 26 ? -70 * step : 0;
  const tick = m.t > cb ? Math.sin((m.t - cb) / 1.6) : 0;
  const lk = m.lerp([cb, cb + 8], [0, 1]);
  const pts = outlinePts("Haiti", HAITI.size);
  const top = ext(pts.filter((q) => q[0] > HAITI.size * 0.1), -90);
  const west = ext(pts, 180);
  const under = (fx: number): [number, number] => {
    const near = pts.filter((q) => Math.abs(q[0] - fx * HAITI.size) < HAITI.size * 0.05);
    return [fx * HAITI.size, near.length ? Math.max(...near.map((q) => q[1])) - 6 : 0];
  };
  const stalk = m.lerp([cb, cb + 10], [0, 1]);
  const c = crocParts(CROC.size);
  const snoutAt: [number, number] = [CROC.x + c.snout[0], CROC.y + c.snout[1]];
  const hx = HAITI.x + scuttle, hy = HAITI.y;
  // camera: medium on both → close on Haiti once it has lifted, then holds
  const zoom = 1.04 + m.lerp([ha, ha + 18], [0, 0.16]);
  const cx = 600 + m.lerp([ha, ha + 18], [0, 110]);
  const cy = 1000 + m.lerp([ha, ha + 18], [0, 240]);
  const point = m.lerp([sn + 6, ha], [0, 1]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={zoom} cx={cx} cy={cy}>
        <DayMap center={CARIB.center} scale={CARIB.scale} hide={["Cuba"]} colors={{ Haiti: { fill: "#e9a23b", trace: m.lerp([ha - 4, ha + 20], [0, 1]) } }}>
          <g transform={`rotate(${turn} ${CROC.x - 200} ${CROC.y})`}>
            <Parts x={CROC.x} y={CROC.y}><CrocBack size={CROC.size} paddle={m.t / 4} /></Parts>
            <Cutout name="Cuba" x={CROC.x} y={CROC.y} size={CROC.size} k={1} fill={CROC_GREEN} idle={0} />
            <Parts x={CROC.x} y={CROC.y}><CrocFront size={CROC.size} jaw={jaw} blink={m.pulse(cw, 4)} look={[0.6, 0.8]} /></Parts>
          </g>
          {point > 0 && m.t < ha + 24 ? (
            <line x1={snoutAt[0] + 20} y1={snoutAt[1] + 40} x2={snoutAt[0] + 20 + (hx + 60 - snoutAt[0] - 20) * point} y2={snoutAt[1] + 40 + (hy - 140 - snoutAt[1] - 40) * point}
              stroke="#ffffff" strokeWidth={12} strokeDasharray="4 26" strokeLinecap="round" opacity={1 - m.lerp([ha + 14, ha + 24], [0, 1])} />
          ) : null}
          <Parts x={hx} y={hy} o={lk}>
            {[-0.05, 0.12, 0.3].map((fx, i) => {
              const u = under(fx);
              return <path key={i} d={`M ${u[0]} ${u[1] - 10} l ${-18 + tick * (i % 2 ? 10 : -10)} 50 l 16 34`} fill="none" stroke="#b5651d" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />;
            })}
          </Parts>
          <g transform={`translate(${hx} ${hy}) scale(1 ${1 - pinch}) translate(${-hx} ${-hy})`}>
            <Cutout name="Haiti" x={hx} y={hy} size={HAITI.size} k={lift} fill="#e9a23b" idle={0} />
          </g>
          <Parts x={hx} y={hy} o={stalk}>
            {[-34, 34].map((dx, i) => {
              const ey = top[1] - 80 * stalk * (1 + 0.15 * m.pulse(cb + 8 + i * 2, 5)) + m.wave(30, 4, i);
              return (
                <g key={i}>
                  <line x1={top[0] + dx * 0.4} y1={top[1] + 30} x2={top[0] + dx} y2={ey} stroke={INK} strokeWidth={10} strokeLinecap="round" />
                  <Eye x={top[0] + dx} y={ey} r={26} look={[-1, -0.3]} blink={m.pulse(cw + 30, 4)} />
                </g>
              );
            })}
          </Parts>
          {m.t >= cw + 12 ? <Ring x={hx + west[0] + 40} y={hy + west[1] - 10} r={90} k={m.pop(cw + 12)} color="#ffffff" width={8} /> : null}
          <Tag x={hx - 60} y={hy + 230} text="HAITI" k={m.pop(ha + 8)} hit={cb} out={cw - 4} />
        </DayMap>
      </View>
    </Stage>
  );
};
export default Claw;
