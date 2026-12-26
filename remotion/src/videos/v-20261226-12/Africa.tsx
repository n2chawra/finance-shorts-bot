// Beat "Africa" of v-20261226-12 on the Pacific stage (Pacific.tsx: layers and camera from the beat's params). On the water:
// the sailor throws up his arms: surely it's full.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, Sign } from "../../flat/life";
import { Char } from "../../flat/cast";
import { PacificScene, Raft } from "./Pacific";

const Africa: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("full", 12);
  const lift = m.lerp([w - 2, w + 10], [0, 1]);
  const who = (
    <g>{((x: number, y: number) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="africa" shadow={0}>
        <Raft x={x} y={y + 40} t={m.t} />
        <Char x={x} y={y + m.wave(50, 4)} s={130} outfit="tee" face={m.t >= w ? "worried" : "neutral"} armR={[150 * (0.35 + 0.65 * lift), 120]} />
      </Alive>
    ))(200, 1330)}</g>
  );
  // on "Africa" a sign drops in naming the rain of countries
  const steps: [string, string][] = [["africa", "ALL OF AFRICA"]];
  const signs = <g>{steps.map(([wd, text], j) => {
    const at = m.at(wd, 10 + j * 25), next = j + 1 < steps.length ? m.at(steps[j + 1]![0], 1e9) : 1e9;
    return <Sign key={wd} x={300} y={600} text={text} size={62} pole={230} k={m.lerp([at - 2, at + 8], [0, 1])} hit={at + 8} out={next - 4} seed={`st${j}`} />;
  })}</g>;
  return <PacificScene p={p} screen={<g>{signs}{who}</g>} />;
};
export default Africa;
