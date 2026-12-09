// Promise: "Their flags run blue, yellow and red, in the same order." The two flags hung big over the Sahara, one
// above the other; each colour's stripes light and get a tick on its word, a ruler runs across, an equals sign stamps.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Alive, Ring, Stamp } from "../../flat/life";
import { Map, Tick } from "./props";

const Stripes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fl = m.at("flags", 2), bl = m.at("blue", 10), ye = m.at("yellow", 18), re = m.at("red", 26), sa = m.at("same", 36), or = m.at("order", 46), da = m.at("darker", 60);
  const W = 660, H = 440, X = 210;
  const ys = [330, 860];
  const names = ["Chad", "Romania"];
  const lit = [bl, ye, re];
  const ru = m.lerp([sa, sa + 14], [0, 1]);
  return (
    <Stage p={p} bg="#2f6c8e" vignette={0.35}>
      <View zoom={1.04 + m.wave(80, 0.01)} cy={m.lerp([0, m.end], [900, 860])}>
        <g opacity={0.45}><Map w={p.tl.width} h={p.tl.height} center={[18, 20]} scale={1300} /></g>
        {names.map((n, i) => (
          <Alive key={n} x={X + W / 2} y={ys[i]! + H / 2} k={1} hit={i ? or : fl} seed={`fl${n}`} shadow={W * 0.8}>
            <rect x={X + 10} y={ys[i]! + 12} width={W} height={H} fill={INK} opacity={0.3} />
            <FlagArt name={n} x={X} y={ys[i]!} w={W} h={H} wave />
            <rect x={X} y={ys[i]!} width={W} height={H} fill="none" stroke={INK} strokeWidth={STROKE} />
            {lit.map((f, j) => (m.t > f ? <rect key={j} x={X + (j * W) / 3} y={ys[i]!} width={W / 3} height={H} fill="none" stroke="#ffffff" strokeWidth={10} opacity={Math.max(0.25, 1 - (m.t - f) / 20)} /> : null))}
          </Alive>
        ))}
        {lit.map((f, j) => <Tick key={j} x={X + (j + 0.5) * (W / 3)} y={(ys[0]! + H + ys[1]!) / 2} k={m.pop(f)} size={70} />)}
        {ru > 0 ? <line x1={X - 30} y1={ys[1]! + H + 50} x2={X - 30 + (W + 60) * ru} y2={ys[1]! + H + 50} stroke="#ffd84a" strokeWidth={14} strokeLinecap="round" /> : null}
        <Ring x={X + W / 6} y={ys[0]! + H / 2} r={140} ry={250} k={m.lerp([da, da + 14], [0, 1])} color="#ffd84a" />
        {m.t > da ? <rect x={X} y={ys[0]!} width={W / 3} height={H} fill="#001233" opacity={0.35 * Math.min(1, (m.t - da) / 10)} /> : null}
        <Stamp x={X + W + 70} y={(ys[0]! + H + ys[1]!) / 2} text="≈" size={110} k={m.pop(or - 2)} rot={-6} />
      </View>
    </Stage>
  );
};
export default Stripes;
