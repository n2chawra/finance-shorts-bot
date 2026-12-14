// "Sea or lake: which would you call it? Because one word still splits the Caspian."
// The whole Caspian again: the SEA? sign swings in on "Sea", the LAKE? sign on "lake", a big question mark bobs in
// the middle on "call"; the coloured slices slide back together into one sea on "word", crack apart again on
// "splits", and CASPIAN writes on across the middle on "Caspian": the first frame again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { CaspianMap, Lines, SEA, SHORES, Slices } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const se = m.at("sea", 2), la = m.at("lake", 12), ca = m.at("call", 24), wo = m.at("word", 46), sp = m.at("splits", 56), cs = m.at("caspian", 66);
  // the slices start apart, slide back together into one sea on "word" (seams fading), then crack again north to south
  // on "splits", landing where the first frame has them (gap 0.35), so the end loops into frame 0
  const together = m.lerp([wo - 4, wo + 12], [1, 0]);
  const seam = m.pulse(sp + 3, 8);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={m.lerp([0, wo], [1.1, 1.2]) + m.lerp([sp, m.end], [0, 0.1])} cx={540} cy={m.lerp([0, m.end], [740, 800])}>
        <CaspianMap w={p.tl.width} h={p.tl.height} tint={0.28}>
          {SHORES.map((n, i) => (
            <Slices key={n} only={[n]} o={0.92} hit={sp + i * 2}
              gap={0.9 * together + 0.35 * m.pop(sp - 1 + i * 2, 9, 140) + 0.06 * Math.sin(m.t / 8 + i * 1.3)} />
          ))}
          <Lines t={m.t} k={m.t < sp - 2 ? 1 - 0.6 * m.lerp([wo, wo + 10], [0, 1]) : m.lerp([sp - 2, sp + 6], [0.4, 1])} width={8 + 10 * seam} color={seam > 0.2 ? "#ffffff" : "#fff6dc"} />
          <MapLabel at={[50.9, 43.3]} text="CASPIAN" size={84} k={m.pop(cs)} type={m.lerp([cs, cs + 14], [0, 1])} />
        </CaspianMap>
      </View>
      <Sign x={300} y={520} text="SEA?" size={70} w={260} pole={150} k={m.pop(se)} hit={se + 8} color="#fff6dc" />
      <Sign x={760} y={1300} text="LAKE?" size={70} w={280} pole={150} k={m.pop(la)} hit={la + 8} color="#fff6dc" />
      <Alive x={560} y={860} k={m.pop(ca)} hit={ca + 8} out={wo} idle={1} seed="qm">
        <text x={560} y={860} fontFamily="Poppins" fontWeight={900} fontSize={280} textAnchor="middle" dominantBaseline="central" fill="#ffd84a" stroke={INK} strokeWidth={14} paintOrder="stroke">?</text>
      </Alive>
    </Stage>
  );
};
export default Loop;
