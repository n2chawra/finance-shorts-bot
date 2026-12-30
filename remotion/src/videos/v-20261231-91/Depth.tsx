// Depth: "at least a quarter of the way down, about {fact1} inch in a four-inch walk."
// The slab cut through at one groove, close: "quarter" the groove's notch bites into the top of the stone; "down" a
// folding ruler slides down into it; "inch" its mark and the tag on it show the depth from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, SourceLine, Stage, View, motion } from "../../flat/kit";
import { SlabSection } from "../../flat/home/street";
import { cam } from "./props";

type Params = { fig?: { depth?: string } };
const Depth: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const le = m.at("least", 2), wk = m.at("walk", 70), qu = m.at("quarter", 6), dn = m.at("down", 26), inch = m.at("inch", 50);
  const notch = m.lerp([qu - 2, qu + 14], [0.02, 0.25]);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 420, cy: 960 }, { f: le, z: 1.0, cx: 540, cy: 960 }, { f: inch - 8, z: 1.14, cx: 600, cy: 860 }, { f: wk, z: 1.08, cx: 560, cy: 1000 }], 26);
  return (
    <>
    <Stage p={p} bg="#e8e4dc">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        {/* the walk's top seen beyond, then the slab's cut face, four inches drawn big */}
        <rect x={-300} y={-300} width={1680} height={1000} fill="#cfe3f2" />
        <path d="M-300,700 L1380,700 L1380,760 L-300,760 Z" fill="#d9d4c8" />
        <rect x={-300} y={520} width={1680} height={180} fill="#6fae55" />
        <Alive x={540} y={900} hit={qu}>
          <SlabSection x={-60} y={760} w={1200} h={480} t={f} groove={notch} base={false} ruler={m.lerp([dn - 2, dn + 20], [0, 1])} rulerText={f >= inch ? depth : ""} seed="dp91" />
        </Alive>
        <rect x={-300} y={1240} width={1680} height={900} fill="#bdb7aa" />
        <rect x={-300} y={1240} width={1680} height={14} fill="#1d1a2b" opacity={0.3} />
        {/* "walk": a second ruler runs down the whole face, groove to bottom */}
        <rect x={400} y={760} width={22} height={480 * m.lerp([wk, wk + 16], [0, 1])} rx={4} fill="#f2c94c" stroke="#1d1a2b" strokeWidth={4} />
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Depth;
