// Weight: "Full, it's pinned down by its own water: about {fact1} gallons, at {fact2} pounds each."
// "full" water pours in from a hose and the shell fills; "pinned" down-arrows press inside the water; "water" the shell
// settles a hair deeper; "about" a counter on the pool wall rolls to the gallons; "pounds" a gallon jug on a bathroom
// scale by the pool reads the pounds; "each" the jug's needle punches.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Block, INK, SourceLine, Stage, Ticker, View, motion } from "../../flat/kit";
import { PY, WeightArrows, Yard, cam } from "./props";

type Params = { fig?: { gallons?: string; pounds?: string } };

const Weight: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const atw = m.at("at", 66), gallons = m.at("gallons", 62), full = m.at("full", 2), pinned = m.at("pinned", 14), water = m.at("water", 30), about = m.at("about", 40), pounds = m.at("pounds", 76), each = m.at("each", 84);
  const c = cam(m, [{ f: 0, z: 1.05, cx: 540, cy: 900 }, { f: about, z: 1.15, cx: 480, cy: 820 }, { f: pounds - 14, z: 1.22, cx: 700, cy: 720 }], 26);
  const fill = m.lerp([full, full + 30], [0.1, 1]);
  const sink = 6 * m.lerp([water, water + 10], [0, 1]);
  return (
    <>
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} pool={{ water: fill, lift: -sink }} />
        <WeightArrows k={m.lerp([pinned, pinned + 10], [0, 1])} glow={m.lerp([water, water + 8], [0, 0.8])} sink={sink} punch={m.pulse(water + 6, 8)} hit={water} />
        {/* the hose pouring in */}
        <path d={`M-100,${PY - 60} Q200,${PY - 120} 300,${PY - 30}`} fill="none" stroke={INK} strokeWidth={26} />
        <path d={`M-100,${PY - 60} Q200,${PY - 120} 300,${PY - 30}`} fill="none" stroke="#3aa35a" strokeWidth={16} />
        {f < gallons ? <path d={`M300,${PY - 30} q20,40 10,${200 - 120 * fill}`} fill="none" stroke="#3fa9f5" strokeWidth={18} strokeLinecap="round" /> : null}
        <Ticker x={150} y={260} w={420} h={160} label="GALLONS" value={fig.gallons ?? ""} at={about + 2} k={m.pop(about - 4)} hit={gallons} out={pounds - 14} color="#7fd0ff" />
        {/* the gallon jug on a scale by the deep end */}
        <g opacity={m.lerp([atw - 8, atw - 2], [0, 1])}>
          <g transform={`translate(720 ${PY - 20}) scale(1 ${1 - 0.12 * m.pulse(atw + 6, 5)}) translate(-720 ${-(PY - 20)})`}>
            <Block x={600} y={PY - 70} w={240} h={50} fill="#e0e4ea" r={10} shadow="bottom" sw={5} />
            <Ball x={720} y={PY - 45} r={10} fill="#e0352b" sw={3} />
          </g>
          <g transform={`translate(0 ${-360 * (1 - m.lerp([atw - 6, atw + 6], [0, 1], (x) => x * x)) + 6 * m.pulse(atw + 8, 5)})`}>
            <Block x={650} y={PY - 220} w={140} h={150} fill="#d6f0ff" r={22} shadow="right" sw={5} />
            <rect x={660} y={PY - 160} width={120} height={84} rx={14} fill="#3fa9f5" opacity={0.85} />
            <path d={`M660,${PY - 160 + Math.sin(f / 5) * 3} q30,-10 60,0 t60,0`} fill="none" stroke="#d6f0ff" strokeWidth={5} />
            <Block x={690} y={PY - 250} w={60} h={34} fill="#3e8fc4" r={8} shadow={false} sw={4} />
          </g>
        </g>
        <Ticker x={560} y={460} w={320} h={150} label="POUNDS" value={fig.pounds ?? ""} at={pounds} k={m.pop(pounds - 6)} hit={each} color="#ffd84a" />
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Weight;
