// "Chile, long and thin, is the I. Djibouti's bay curls into the C."
// Close on the second row: Chile grows to full size with its tag on "Chile", a ruler slides down its length on
// "long", the I lights on "thin"; the camera slides to Djibouti with its tag on "Djibouti's", its bay floods blue on
// "bay" and the C lights on "curls".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion, INK } from "../../flat/kit";
import { Ghost, LETTERS, NIGHT, NightMap, Piece, Tag } from "./props";

const LettersIC: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ch = m.at("chile", 0), lo = m.at("long", 8), th = m.at("thin", 20), dj = m.at("djiboutis", 44), ba = m.at("bay", 54), cu = m.at("curls", 62);
  const I = LETTERS[4]!, C = LETTERS[5]!;
  const cx = m.lerp([dj - 4, dj + 16], [330, 560]);
  const ruler = m.lerp([lo, lo + 16], [0, 1]);
  const bay = m.lerp([ba, ba + 12], [0, 1]);
  return (
    <Stage p={p} bg={NIGHT}>
      <View zoom={1.3 + m.wave(80, 0.01)} cx={cx} cy={1150}>
        <NightMap />
        {LETTERS.map((l, i) => <Ghost key={i} l={l} k={1} lit={i < 4 ? 1 : i === 4 ? m.lerp([th, th + 10], [0, 1]) : i === 5 ? m.lerp([cu, cu + 10], [0, 1]) : 0} />)}
        {LETTERS.map((l, i) => i === 4 ? null : <Piece key={`p${i}`} l={l} hit={i === 5 ? cu : undefined} glow={i === 5 ? m.lerp([cu, cu + 10], [0, 1]) : 0} />)}
        <g transform={`translate(${I.x} ${I.y}) scale(${m.lerp([ch, ch + 14], [0.75, 1])}) translate(${-I.x} ${-I.y})`}>
          <Piece l={I} hit={ch} glow={m.lerp([th, th + 10], [0, 1])} />
        </g>
        {ruler > 0 ? (
          <g opacity={Math.min(1, ruler * 3)}>
            <rect x={I.x - 110} y={I.y - 170} width={34} height={340 * ruler} rx={6} fill="#f2c14e" stroke={INK} strokeWidth={5} />
            {Array.from({ length: 11 }, (_, i) => i / 10 <= ruler ? <line key={i} x1={I.x - 110} x2={I.x - 92} y1={I.y - 170 + i * 34} y2={I.y - 170 + i * 34} stroke={INK} strokeWidth={4} /> : null)}
          </g>
        ) : null}
        {bay > 0 ? <ellipse cx={C.x + 40} cy={C.y + 10} rx={46 * bay} ry={22 * bay} fill="#3fa3e0" stroke="#ffffff" strokeWidth={4} opacity={0.85} /> : null}
        <Tag l={I} k={m.pop(ch)} />
        <Tag l={C} k={m.pop(dj)} hit={cu} />
      </View>
    </Stage>
  );
};
export default LettersIC;
