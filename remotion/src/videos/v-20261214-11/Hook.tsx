// "One word split the Caspian: is it a sea, or a lake?"
// The whole Caspian from above, its water already cut into five coloured slices (one per shore country): the seams
// crack on "word", the slices slide toward their shores on "split", CASPIAN writes on on "Caspian", a SEA? sign drops
// over the north on "sea" and a LAKE? sign over the south on "lake".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { CaspianMap, Lines, SEA, SHORES, Slices } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wo = m.at("word", 4), sp = m.at("split", 10), ca = m.at("caspian", 18), se = m.at("sea", 34), la = m.at("lake", 44);
  // the slices already sit apart a little on frame 0; on "word" the seams flash, on "split" each slice slides toward its
  // shore with an overshoot and settles, then they breathe on the water
  // camera: medium on the slices (drifting in from frame 0), eases out to the whole sea on "Caspian", back in to medium on "lake", and holds
  const zoom = m.lerp([0, ca - 4], [1.3, 1.24]) + m.lerp([ca - 4, ca + 16], [0, -0.22]) + m.lerp([la - 2, la + 18], [0, 0.12]);
  const cy = m.lerp([ca - 4, ca + 16], [800, 760]) + m.lerp([la - 2, la + 18], [0, 30]);
  const seam = m.pulse(wo + 3, 8);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={zoom} cx={540} cy={cy}>
        <CaspianMap w={p.tl.width} h={p.tl.height} tint={0.28}>
          {/* each slice drifts on its own: the crack runs north to south a few frames apart, then they bob out of step */}
          {SHORES.map((n, i) => (
            <Slices key={n} only={[n]} o={0.92} hit={wo + i * 2}
              gap={0.35 + 0.9 * m.pop(sp - 1 + i * 2, 9, 140) + 0.07 * Math.sin(m.t / 8 + i * 1.3)} />
          ))}
          <Lines t={m.t} k={m.lerp([wo - 4, wo + 6], [0.5, 1])} width={8 + 10 * seam} color={seam > 0.2 ? "#ffffff" : "#fff6dc"} />
          <MapLabel at={[50.9, 43.3]} text="CASPIAN" size={84} k={m.pop(ca)} type={m.lerp([ca, ca + 14], [0, 1])} hit={la} />
        </CaspianMap>
      </View>
      <Sign x={300} y={520} text="SEA?" size={70} w={260} pole={150} k={m.pop(se)} hit={se + 10} color="#fff6dc" />
      <Sign x={760} y={1300} text="LAKE?" size={70} w={280} pole={150} k={m.pop(la)} hit={la + 10} color="#fff6dc" />
    </Stage>
  );
};
export default Hook;
