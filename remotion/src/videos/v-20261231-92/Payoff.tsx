// Payoff: "and the newest go first, their loose soil not yet packed down."
// Two neighbours' back yards side by side in the rain, the ground cut open under both: "newest" the camera comes to the
// right yard, new sod, its tank in pale fresh fill; "first" that tank breaks up through its lawn, sod tearing, and the
// man beside it steps back; "soil" its loose pale fill slumps and swirls in under it as it slides up; "packed" across the
// fence the old tank, with a woman under an umbrella standing on its lawn, stays gripped in dark packed earth.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, Txt, View, motion, shade } from "../../flat/kit";
import { Rain } from "../../flat/nature";
import { Actor, actorHand } from "../../flat/home/acting";
import { Clods, Gush, SepticSection } from "../../flat/home/septic";
import { cam } from "./props";

const GY = 720, OLD = { x: 275, w: 480 }, NEW = { x: 805, w: 480 };
const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ne = m.at("newest", 8), fi = m.at("first", 25), so = m.at("soil", 52), pa = m.at("packed", 73);
  const lift = m.lerp([ne + 4, fi], [0, 18]) + m.lerp([fi, fi + 22], [0, 110], (x) => 1 - Math.pow(1 - x, 2)) + m.lerp([fi + 22, m.end], [0, 40]) + 3 * Math.sin(f / 5);
  const fling = m.lerp([fi, fi + 26], [0, 1], (x) => x);
  const tear = m.lerp([fi - 2, fi + 10], [0, 1]);
  const back = m.lerp([fi, fi + 22], [0, 1]);
  const slump = m.lerp([so - 4, so + 10], [0.2, 1]);
  const grip = m.pulse(pa + 4, 8);
  const c = cam(m, [{ f: 0, z: 1.12, cx: 540, cy: 860 }, { f: fi - 6, z: 1.24, cx: 720, cy: 840 }, { f: pa, z: 1.12, cx: 540, cy: 860 }], 30);
  const woman = { x: 180, y: GY, s: 100, pose: "reach" as const, p: 0.62, t: f, face: "neutral" as const, top: "#b65c6a", pants: "#3d4a6b", hair: "long" as const };
  const [ux, uy] = actorHand(woman);
  return (
    <Stage p={p} bg="#5a3e2a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        {/* the rainy sky, the two houses' backs, the fence between the yards */}
        <rect x={-300} y={-400} width={1680} height={GY + 400} fill="#8d98a8" />
        <rect x={-300} y={180} width={520} height={GY - 180} fill="#d9c9b0" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-300} y1={210 + i * 40} x2={220} y2={210 + i * 40} stroke={shade("#d9c9b0", -0.16)} strokeWidth={3.5} />)}
        <rect x={60} y={300} width={120} height={140} fill="#9fd3ef" stroke={INK} strokeWidth={5} />
        <rect x={880} y={200} width={520} height={GY - 200} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 11 }, (_, i) => <line key={i} x1={880} y1={230 + i * 40} x2={1400} y2={230 + i * 40} stroke={shade("#f4f1ea", -0.12)} strokeWidth={3.5} />)}
        <rect x={960} y={300} width={110} height={140} fill="#9fd3ef" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${470 + i * 36},${GY} L${470 + i * 36},${GY - 200} l18,-16 l18,16 L${506 + i * 36},${GY}`} fill="#c79a63" stroke={INK} strokeWidth={4} />)}
        {/* old yard, old tree; new yard, a staked sapling and the builder's sign */}
        <rect x={20} y={GY - 330} width={34} height={330} fill="#6a4a3a" stroke={INK} strokeWidth={5} />
        {[[37, GY - 380, 110], [-40, GY - 320, 80], [110, GY - 320, 80]].map(([x, y, r], i) => <circle key={i} cx={x! + 4 * Math.sin(f / 14 + i)} cy={y!} r={r!} fill={i ? "#4f8a44" : "#5f9f4b"} stroke={INK} strokeWidth={5} />)}
        <line x1={1000} y1={GY} x2={1000} y2={GY - 120} stroke="#6a4a3a" strokeWidth={8} />
        <line x1={1020} y1={GY} x2={1016} y2={GY - 110} stroke="#c79a63" strokeWidth={6} />
        {[[994, GY - 128], [1012, GY - 140], [1004, GY - 112]].map(([x, y], i) => <ellipse key={i} cx={x! + 3 * Math.sin(f / 9 + i)} cy={y!} rx={18} ry={10} fill="#6cb455" stroke={INK} strokeWidth={3} />)}
        {/* the ground under both: old packed earth on the left, new loose fill on the right */}
        <SepticSection x={OLD.x} y={GY} w={OLD.w} t={f} box={{ x: -300, y: GY, w: 840, h: 1500 }} table={130} level={0} fill="packed" seed="old" lift={grip * 2} />
        <SepticSection x={NEW.x} y={GY} w={NEW.w} t={f} box={{ x: 540, y: GY, w: 840, h: 1500 }} table={130} level={0} fill="loose" slump={slump} lift={lift} squeeze={1} press={0.6} seed="new" />
        {/* the builder's sign in the new lawn, knocked over as the tank shoulders up */}
        <g transform={`rotate(${-24 * tear} 600 ${GY})`}>
          <rect x={596} y={GY - 120} width={8} height={120} fill="#7a7a7a" stroke={INK} strokeWidth={3} />
          <rect x={518} y={GY - 196} width={164} height={84} rx={6} fill="#fbfaf2" stroke={INK} strokeWidth={5} />
          <Txt x={600} y={GY - 154} size={44} fill="#c8433a" weight={800}>NEW</Txt>
        </g>
        <line x1={540} y1={GY} x2={540} y2={2200} stroke={INK} strokeWidth={8} />
        {/* the new lawn tearing round the rising risers */}
        {tear > 0.01 ? [-1, 1].map((s) => [0, 1, 2].map((i) => (
          <rect key={`${s}${i}`} x={NEW.x + s * (NEW.w / 2 + 10 + i * 34) - 18} y={GY - 22 - 14 * tear * (3 - i)} width={36} height={16} rx={4}
            fill={i % 2 ? "#4a3424" : "#6cb455"} stroke={INK} strokeWidth={3} transform={`rotate(${s * 30 * tear * (i + 1)} ${NEW.x + s * (NEW.w / 2 + 10 + i * 34)} ${GY - 14})`} />
        ))) : null}
        {/* "first": the new tank's top bursts the lawn, clods thrown up, muddy water gushing out round it */}
        <Clods x={NEW.x} y={GY - 20} p={fling} n={10} spread={220} height={240} seed="pay-clods" lawn="#6cb455" />
        {[-1, 1].map((s) => <Gush key={s} x={NEW.x + s * (NEW.w / 2 + 20)} y={GY - 6} k={m.lerp([fi, fi + 8], [0, 0.8]) * m.lerp([pa, pa + 30], [1, 0.4])} t={f + s * 5} spread={50} drop={10} up={50} jets={3} />)}
        {/* the woman under her umbrella on the old lawn */}
        <Actor {...woman} />
        <line x1={ux} y1={uy} x2={ux} y2={uy - 150} stroke={INK} strokeWidth={6} />
        <path d={`M${ux - 110},${uy - 130} Q${ux},${uy - 240} ${ux + 110},${uy - 130} Q${ux + 55},${uy - 150} ${ux},${uy - 130} Q${ux - 55},${uy - 150} ${ux - 110},${uy - 130} Z`} fill="#d23a2e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* the man beside the new tank stepping back as it comes up */}
        <Alive x={1080} y={GY - 140} hit={fi}>
          <Actor x={1070 + 60 * back} y={GY} s={100} pose={back > 0 && back < 1 ? "walk" : "stand"} t={f} dir={-1} face="worried" top="#4a6a8a" pants="#3b3f52" hair="cap" />
        </Alive>
        <Rain x={-300} y={-400} w={1680} h={GY + 400} t={f} k={0.7} seed={17} />
      </View>
    </Stage>
  );
};
export default Payoff;
