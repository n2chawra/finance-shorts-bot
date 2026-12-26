// Flood: "so fast they flood the curved pipe behind the bowl, on a trip under your whole street."
// The whole toilet: "fast" the rim jets roar and the bowl swells; "flood" the swell pours into the curved pipe and
// chevrons race through it; "curved" close on the bend as it fills to its crest and over, a CURVED PIPE tag on it;
// "trip" the camera drops below the floor, which is cut open: the drain leaves the outlet and runs off along its slope;
// "street" a TO THE STREET sign points the way it goes.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, Stage, Tag, View, motion } from "../../flat/kit";
import { Pipe, ToiletCut } from "../../flat/house";
import { Bathroom, Chevrons, RimJets, TS, TX, TY, bigToilet, cam } from "./props";

const FLOOR = 1330;

const Flood: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fast = m.at("fast", 8), flood = m.at("flood", 25), curved = m.at("curved", 41), behind = m.at("behind", 58), trip = m.at("trip", 100), street = m.at("street", 133);
  const c = cam(m, [{ f: 0, z: 1.02, cx: 550, cy: 880 }, { f: curved - 8, z: 1.22, cx: 500, cy: 960 }, { f: behind + 6, z: 1.0, cx: 570, cy: 1150 }], 56);
  const [ox, oy] = bigToilet.outlet;
    const trap = 0.47 + 0.53 * m.lerp([flood, behind + 14], [0, 1]);
  const bowl = 0.62 + 0.24 * m.lerp([fast, flood + 6], [0, 1]) - 0.2 * m.lerp([behind, m.end], [0, 1]);
  const cut = m.lerp([trip - 30, trip + 4], [0, 1], (x) => x);
  const DR: [number, number][] = [[ox, oy], [ox, FLOOR + 110], [1500, FLOOR + 190]];
  const run = m.lerp([trip - 4, street], [0, 1]);
  return (
    <Stage p={p} bg="#cfe3f2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom deco t={f} />
        {/* the floor cut open under the toilet: subfloor, joists, the drain */}
        <defs><clipPath id="fl91cut"><rect x={-400} y={FLOOR} width={1880 * cut} height={700} /></clipPath></defs>
        <g clipPath="url(#fl91cut)">
          <rect x={-400} y={FLOOR + 16} width={1880} height={600} fill="#3b3346" />
          <rect x={-400} y={FLOOR + 16} width={1880} height={30} fill="#c9a27a" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 9 }, (_, i) => <Block key={i} x={-380 + i * 220} y={FLOOR + 46} w={44} h={120} fill="#c9a27a" shadow="right" sw={4} />)}
        </g>
        {cut > 0 ? <Pipe points={DR} w={60} k={run} t={f} flow={2.4} round={40} opacity={Math.min(1, cut * 3)} /> : null}
        {cut > 0 ? <Chevrons pts={DR} k={run} t={f} speed={0.6} n={5} size={34} o={cut} /> : null}
        <ToiletCut x={TX} y={TY} s={TS} t={f} tank={0.25} flap={1} bowl={bowl} trap={trap} flow={1.4} 
          glowBend={m.lerp([curved, curved + 8], [0, 1])} />
        <RimJets bowl={bowl} k={m.lerp([fast - 4, fast + 6], [0.4, 1]) * (1 - 0.6 * m.lerp([behind, behind + 20], [0, 1]))} t={f} />
        <Chevrons pts={bigToilet.trap} k={trap} t={f} speed={1.2} n={6} size={44} o={m.lerp([flood - 2, flood + 6], [0, 1])} />
        {/* speed lines down from the rim */}
        {f >= fast && f < behind + 20 ? Array.from({ length: 4 }, (_, i) => {
          const q = ((f - fast) * 4 + i * 25) % 100;
          return <line key={i} x1={TX - 20 + i * 80} y1={TY - 480 + q} x2={TX - 20 + i * 80} y2={TY - 420 + q} stroke="#ffffff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />;
        }) : null}
        <Tag x={520} y={680} w={330} h={86} text="CURVED PIPE" rot={-4} k={m.pop(curved)} hit={behind} out={trip - 10} bg="#ffd84a" />
        <Tag x={620} y={FLOOR + 175} w={380} h={86} text="TO THE STREET" rot={3} k={m.pop(street - 8)} bg="#ffffff" />
      </View>
    </Stage>
  );
};
export default Flood;
