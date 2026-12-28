// Top: "Up top, on many lines, the wires carry about {fact1} volts, far too much for a lamp,"
// The pole at night: "top" the camera rises to the crossarm; "wires" the three top wires crackle with fast current;
// "volts" a sign on the pole counts up to the figure; "far" a small lamp hung by the wire flickers and trembles;
// "lamp" close on the can as the current dives down its lead into it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Display, Glow, INK, SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { LineWorld, PG, POLE, cam } from "./props";

type Params = { fig?: { volts?: string } };

const Top: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const many = m.at("many", 12), top = m.at("top", 2), wi = m.at("wires", 22), ca = m.at("carry", 32), vo = m.at("volts", 50), far = m.at("far", 66), la = m.at("lamp", 86);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 400, cy: 900 }, { f: top, z: 1.2, cx: 360, cy: PG.top + 300 }, { f: la, z: 1.3, cx: PG.can.x + 60, cy: PG.can.y + 60 }], 26);
  return (
    <>
    <Stage p={p} bg="#1b2340">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <LineWorld t={f} live={0.3 + 0.7 * m.lerp([wi, wi + 8], [0, 1])} hum={0.4 + 0.6 * m.lerp([la, la + 10], [0, 1])} />
        {f > wi ? PG.wires.map(([x, y], i) => <Glow key={i} x={x} y={y} r={60 + 20 * Math.sin(f / 2 + i)} color="#ffd23a" o={0.5} />) : null}
        {/* "many lines": more poles and their wires rise into view on the street behind, one after another, their wires lit */}
        {[{ x: 300, s2: 0.42 }, { x: -40, s2: 0.58 }, { x: -260, s2: 0.75 }].map(({ x, s2 }, i) => {
          const k = m.lerp([many + i * 5, many + i * 5 + 12], [0, 1]);
          if (k <= 0) return null;
          const top = 1300 - 900 * s2 * k, arm = top + 30 * s2;
          const lit = m.lerp([wi, wi + 8], [0, 1]);
          return (
            <g key={i} opacity={0.85}>
              <line x1={x} y1={1300} x2={x} y2={top} stroke="#6a4e36" strokeWidth={30 * s2} strokeLinecap="round" />
              <rect x={x - 140 * s2} y={arm} width={280 * s2} height={22 * s2} fill="#6a4e36" stroke={INK} strokeWidth={3} />
              {[-1, 0, 1].map((j) => <path key={j} d={`M${x + j * 110 * s2},${arm} Q${x + j * 110 * s2 + 220},${arm + 40} ${x + j * 110 * s2 + 440},${arm - 10}`} fill="none" stroke={lit > 0 ? "#ffd23a" : "#2b2b33"} strokeWidth={5} opacity={0.5 + 0.5 * lit} />)}
            </g>
          );
        })}
        {f > ca && f < ca + 24 ? PG.wires.map(([x, y], i) => { const u = (f - ca) / 24; return <Glow key={`s${i}`} x={x - 600 + 600 * u} y={y + 40 * (1 - u)} r={50} color="#fff6c0" o={0.9} />; }) : null}
        <Display x={POLE.x + 60} y={PG.top + 380} w={420} h={170} label="VOLTS UP TOP" value={countText(fig.volts ?? "", m.lerp([vo, vo + 20], [0, 1]))} k={m.pop(vo - 6)} hit={la} />
        <Alive x={520} y={PG.top + 140} k={m.pop(far - 10)} hit={far + 8}>
          <line x1={520} y1={PG.top + 60} x2={520} y2={PG.top + 110} stroke={INK} strokeWidth={4} />
          {f > far && f < far + 8 ? <Glow x={520} y={PG.top + 140} r={60 + 18 * (f - far)} color="#fff6c0" o={0.95} /> : null}
          <circle cx={520} cy={PG.top + 140} r={30} fill={f < far ? "#fff6c0" : f < far + 8 ? "#ffffff" : "#4a4f5a"} stroke={INK} strokeWidth={5} />
          {f >= far + 8 ? <path d={`M${505},${PG.top + 120} l12,14 l-8,10 l14,12`} fill="none" stroke="#e8e2d2" strokeWidth={4} /> : null}
          {f >= far + 8 && f < far + 22 ? Array.from({ length: 6 }, (_, i) => { const a2 = i * 1.05, d = (f - far - 8) * 5; return <circle key={i} cx={520 + Math.cos(a2) * d} cy={PG.top + 140 + Math.sin(a2) * d} r={5} fill="#ffd23a" />; }) : null}
        </Alive>
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Top;
