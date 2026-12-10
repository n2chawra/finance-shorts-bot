// Turn: "The last A? Bosnia and Herzegovina, upside down."
// The last letter's spot is an empty dashed A with a question mark, blinking on "last"; Bosnia and Herzegovina drops in
// point-down with its tag on "Bosnia", turns half round on "Herzegovina" and lands point-up in the A, which lights, on "down".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Ghost, LETTERS, NIGHT, NightMap, Piece, Tag } from "./props";

const LastA: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const la = m.at("last", 4), bo = m.at("bosnia", 24), fl = m.at("herzegovina", 40), dn = m.at("down", 60);
  const A2 = LETTERS[6]!;
  const zoom = m.lerp([bo - 2, bo + 16], [1.05, 1.3]);
  const cx = m.lerp([bo - 2, bo + 16], [540, 700]);
  const cy = m.lerp([bo - 2, bo + 16], [880, 1130]);
  const blink = m.t >= la && m.t < bo ? 0.5 + 0.5 * Math.sin((m.t - la) / 2.5) : 0;
  return (
    <Stage p={p} bg={NIGHT}>
      <View zoom={zoom + m.wave(80, 0.01)} cx={cx} cy={cy}>
        <NightMap />
        {LETTERS.map((l, i) => <Ghost key={i} l={l} k={i === 6 ? 1 : 1} lit={i < 6 ? 1 : m.lerp([dn, dn + 10], [blink * 0.6, 1])} q={i === 6 && m.t < bo} />)}
        {LETTERS.map((l, i) => i === 6 ? null : <Piece key={`p${i}`} l={l} />)}
        <Piece l={A2} k={m.lerp([bo, bo + 14], [0, 1])} from={[A2.x, 200]} rot={m.lerp([fl, dn + 6], [0, A2.rot])} hit={dn + 6} glow={m.lerp([dn, dn + 10], [0, 1])} />
        <Tag l={A2} k={m.pop(bo + 6)} hit={dn} />
      </View>
    </Stage>
  );
};
export default LastA;
