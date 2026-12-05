// "चिली, उत्तर से दक्षिण, पूरा {fact1} किलोमीटर लंबा है।" Close on Chile beside India: it lifts on "चिली", tags pop at its
// top on "उत्तर" and its tip on "दक्षिण", a ruler draws down it on "पूरा", the length board drops on "किलोमीटर" and bumps on "लंबा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Board, CL_RED, Chile, F, IndiaView, OnMap, Ruler, SAFFRON, STATES, Tag, lerpFrame } from "./props";

type Params = { fig?: { len?: string } };
const TOP: [number, number] = [63.6, 43.6], TIP: [number, number] = [63.0, 4.6];

const ChileLen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const len = (p.beat.params as Params).fig?.len ?? "";
  const ch = m.at("chile", 2), ut = m.at("uttar", 12), dk = m.at("dakshin", 24), po = m.at("poora", 36), km = m.at("km", 60), la = m.at("lamba", 72);
  const frame = lerpFrame(F.hook, F.chile, m.lerp([0, 18], [0, 1]));
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.012) + 0.08 * m.lerp([po, po + 20], [0, 1])} cy={m.lerp([dk, dk + 20], [900, 980])}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} k={0.7} lift={0.2} />
          <Chile k={0} bob={8 * m.lerp([ch, ch + 10], [0, 1]) + 4 * Math.sin(m.t / 14)} />
          <Ruler a={TOP} b={TIP} k={m.lerp([po, po + 24], [0, 1])} glow={m.pulse(la + 4, 12)} />
          <OnMap at={TOP}>{(x, y) => <Tag x={x + 170} y={y + 10} k={m.pop(ut, 10)} text="उत्तर" bg="#ffffff" />}</OnMap>
          <OnMap at={TIP}>{(x, y) => <Tag x={x + 190} y={y - 30} k={m.pop(dk, 10)} text="दक्षिण" bg="#ffffff" />}</OnMap>
        </IndiaView>
      </View>
      <Board x={680} y={760} w={560} k={m.pop(km, 12)} label="चिली · किमी" value={m.t >= km + 40 ? len : countText(len, m.lerp([km + 4, km + 40], [0, 1]))} bg={CL_RED} hit={la} />
      <SourceLine p={p} />
    </Stage>
  );
};

export default ChileLen;
