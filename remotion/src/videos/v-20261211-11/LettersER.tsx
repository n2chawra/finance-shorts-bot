// "Greece's ragged coast is the E. Jordan kicks out the R."
// Close on the E and the R: Greece turns onto its side and its tag pops on "Greece's", the E's outline lights round its
// peninsulas on "ragged"; the camera slides to Jordan, which spins round into place with its tag on "Jordan", and the R
// lights as it hops on "kicks".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Ghost, LETTERS, NIGHT, NightMap, Piece, Tag } from "./props";

const LettersER: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gr = m.at("greeces", 0), ra = m.at("ragged", 12), jo = m.at("jordan", 40), ki = m.at("kicks", 52);
  const E = LETTERS[2]!, R = LETTERS[3]!;
  const cx = m.lerp([jo - 4, jo + 16], [600, 760]);
  const zoom = m.lerp([ra - 2, ra + 14], [1.12, 1.3]);
  return (
    <Stage p={p} bg={NIGHT}>
      <View zoom={zoom + m.wave(80, 0.01)} cx={cx} cy={640}>
        <NightMap />
        {LETTERS.map((l, i) => <Ghost key={i} l={l} k={1} lit={i < 2 ? 1 : i === 2 ? m.lerp([ra, ra + 10], [0, 1]) : i === 3 ? m.lerp([ki, ki + 10], [0, 1]) : 0} />)}
        {LETTERS.map((l, i) => i === 2 || i === 3 ? null : <Piece key={`p${i}`} l={l} />)}
        <Piece l={E} rot={m.lerp([gr, gr + 16], [0, E.rot])} hit={ra} glow={m.lerp([ra, ra + 10], [0, 1])} />
        <Piece l={R} rot={m.lerp([jo, jo + 18], [R.rot - 180, R.rot])} hit={ki} glow={m.lerp([ki, ki + 10], [0, 1])} />
        <Tag l={E} k={m.pop(gr)} />
        <Tag l={R} k={m.pop(jo)} hit={ki} />
      </View>
    </Stage>
  );
};
export default LettersER;
