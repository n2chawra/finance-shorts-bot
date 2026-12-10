// "Cameroon is the A. Croatia, tipped over, the M."
// Close on the first two letters: Cameroon's cut-out hops and its tag pops on "Cameroon", the A's outline lights on
// "A"; the camera slides to Croatia, standing level, its tag pops on "Croatia", it tips over into the M on "tipped"
// and the M's outline lights on "M".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Ghost, LETTERS, NIGHT, NightMap, Piece, Tag } from "./props";

const LettersAM: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("cameroon", 0), st = m.at("a", 14), cr = m.at("croatia", 40), ti = m.at("tipped", 52), mm = m.at("m", 70);
  const A = LETTERS[0]!, M = LETTERS[1]!;
  const cx = m.lerp([cr - 4, cr + 16], [300, 420]);
  const tip = m.lerp([ti, ti + 18], [-45, M.rot]);
  return (
    <Stage p={p} bg={NIGHT}>
      <View zoom={1.3 + m.wave(80, 0.01)} cx={cx} cy={640}>
        <NightMap />
        {LETTERS.map((l, i) => <Ghost key={i} l={l} k={1} lit={i === 0 ? m.lerp([st, st + 10], [0, 1]) : i === 1 ? m.lerp([mm, mm + 10], [0, 1]) : 0} />)}
        {LETTERS.map((l, i) => i === 1 ? null : <Piece key={`p${i}`} l={l} hit={i === 0 ? ca : undefined} glow={i === 0 ? m.lerp([st, st + 10], [0, 1]) : 0} />)}
        <Piece l={M} rot={tip} hit={cr} glow={m.lerp([mm, mm + 10], [0, 1])} />
        <Tag l={A} k={m.pop(ca)} />
        <Tag l={M} k={m.pop(cr)} hit={mm} />
      </View>
    </Stage>
  );
};
export default LettersAM;
