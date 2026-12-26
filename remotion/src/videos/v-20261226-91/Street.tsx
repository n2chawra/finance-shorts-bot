// Street: "In most towns it joins your neighbors' in the sewer, about {fact4} gallons a day nationwide."
// The street cut open under three houses: "towns" our house's pipe runs down under the lawn; "joins" it pours into
// the big sewer main; "neighbors'" the two other houses' pipes pour in too; "sewer" the main lights along its length;
// "about" a counter on the sidewalk sign rolls to the gallons a day; "nationwide" the camera pulls back, more mains
// joining under the town.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, Stage, Ticker, View, motion } from "../../flat/kit";
import { Pipe, Soil } from "../../flat/house";
import { Chevrons, cam } from "./props";

type Params = { fig?: { daily?: string } };
const SURF = 760, MAIN = 1140;
const HOUSES = [{ x: 40, c: "#e7c27a" }, { x: 400, c: "#8fb8d8" }, { x: 760, c: "#c58fa8" }];
const MORE = [{ x: -330, c: "#a8c98a" }, { x: 1120, c: "#e9a27a" }];

const Little: React.FC<{ x: number; c: string }> = ({ x, c }) => (
  <g>
    <polygon points={`${x - 20},${SURF - 200} ${x + 130},${SURF - 320} ${x + 280},${SURF - 200}`} fill="#6a4a3a" stroke={INK} strokeWidth={6} />
    <Block x={x} y={SURF - 205} w={260} h={190} fill={c} shadow="right" />
    <Block x={x + 40} y={SURF - 160} w={70} h={60} fill="#fff1c2" shadow={false} sw={5} />
    <Block x={x + 160} y={SURF - 120} w={60} h={105} fill="#7a5638" shadow="right" sw={5} />
  </g>
);

const Street: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const daily = (p.beat.params as Params).fig?.daily ?? "";
  const gallons = m.at("gallons", 80), towns = m.at("towns", 2), joins = m.at("joins", 16), nb = m.at("neighbors", 30), sewer = m.at("sewer", 44), about = m.at("about", 54), nat = m.at("nationwide", 100);
  const c = cam(m, [{ f: 0, z: 1.25, cx: 300, cy: 900 }, { f: joins - 8, z: 1.3, cx: 380, cy: 1000 }, { f: sewer - 22, z: 1.0, cx: 540, cy: 860 }, { f: nat - 30, z: 0.82, cx: 540, cy: 900 }], 44);
  const lat = (hx: number): [number, number][] => [[hx + 200, SURF - 10], [hx + 200, SURF + 120], [hx + 290, MAIN - 40]];
  const ours = m.lerp([towns, joins + 6], [0, 1]);
  const theirs = m.lerp([nb, nb + 20], [0, 1]);
  return (
    <Stage p={p} bg="#9fd3f0">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <rect x={-700} y={-300} width={2500} height={SURF + 300} fill="#9fd3f0" />
        <Soil x={-700} y={SURF} w={2500} h={1700} t={f} seed="st91" />
        {HOUSES.map((h, i) => <Little key={i} x={h.x} c={h.c} />)}
        {MORE.map((h, i) => <Little key={`m${i}`} x={h.x} c={h.c} />)}
        {MORE.map((h, i) => <Pipe key={`ml${i}`} points={lat(h.x)} w={40} k={m.lerp([sewer + i * 8, sewer + 24 + i * 8], [0, 1])} flow={2} t={f} round={30} />)}
        {/* more mains under the town, on the pull back */}
        {[[-700, 1480], [-700, 1760]].map(([x, y], i) => (
          <Pipe key={i} points={[[x!, y!], [x! + 2500, y! + 60]]} w={60} k={m.lerp([nat, nat + 24], [0, 1])} flow={1.5} t={f} opacity={m.lerp([nat - 4, nat + 10], [0, 1])} />
        ))}
        <Pipe points={[[-700, MAIN], [1800, MAIN + 40]]} w={110 + 30 * m.lerp([gallons, gallons + 10], [0, 1])} k={0.2 + 0.8 * m.lerp([joins, sewer + 10], [0, 1])} flow={1.4} t={f} glow={m.lerp([sewer, sewer + 8], [0, 1])} round={0} />
        <Chevrons pts={[[-700, MAIN], [1800, MAIN + 40]]} k0={0.25} k={0.25 + 0.75 * m.lerp([joins, sewer + 10], [0, 1])} t={f} speed={0.12} n={10} size={46} color="#ffffff" />
        <Pipe points={lat(HOUSES[0]!.x)} w={40} k={ours} flow={2} t={f} round={30} glow={1 - ours * 0.5} />
        <Pipe points={lat(HOUSES[1]!.x)} w={40} k={theirs} flow={2} t={f} round={30} />
        <Pipe points={lat(HOUSES[2]!.x)} w={40} k={m.lerp([nb + 6, nb + 26], [0, 1])} flow={2} t={f} round={30} />
        {/* the sidewalk sign with the day's gallons */}
        {[350, 710].map((px) => <rect key={px} x={px - 9} y={300} width={18} height={SURF - 300} fill="#6b7280" stroke={INK} strokeWidth={4} opacity={Math.min(1, m.pop(about - 8))} />)}
        <Ticker x={170} y={150} w={860} h={160} label="GALLONS A DAY" value={daily} from={daily.replace(/[0-9]/g, "0")} at={about + 6} roll={36} k={m.pop(about - 8)} hit={nat} color="#7fd0ff" />
      </View>
    </Stage>
  );
};
export default Street;
