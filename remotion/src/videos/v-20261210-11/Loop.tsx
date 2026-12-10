// Loop: "Ruler line or river line: which would you rather live on? Look again at that map." North America: the ruler
// slides back onto the straight border, the Rio Grande's winding border lights up in the south, a sign with both
// choices swings in, a little house pops up on each line, then the camera glides back to the hook's framing on the
// prairie and the straight border glows gold again, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Alive, Sign } from "../../flat/life";
import { HOOK, LINE_49, Line, Map, On, RIO, Ruler, SEA, mix, pair, type Frame } from "./props";

const BOTH: Frame = { center: [-102, 40.5], scale: 820 };

const House: React.FC<{ x: number; y: number; k: number; color: string }> = ({ x, y, k, color }) => (
  <Alive x={x} y={y} k={k} seed={`house${x}`} shadow={40}>
    <rect x={x - 34} y={y - 52} width={68} height={52} fill={color} stroke={INK} strokeWidth={5} />
    <path d={`M${x - 46},${y - 50} L${x},${y - 92} L${x + 46},${y - 50} Z`} fill="#b5453a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={x - 10} y={y - 30} width={20} height={30} fill="#6b4a2a" stroke={INK} strokeWidth={3} />
  </Alive>
);

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ru = m.at("ruler", 2), ri = m.at("river", 16), wh = m.at("which", 30), li = m.at("live", 44), lo = m.at("look", 62), ma = m.at("map", 80);
  const f = mix(BOTH, HOOK, m.lerp([lo - 2, lo + 26], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={pair({ us: { k: 0.85 }, ca: { k: 0.85 } }, m.t > m.at("look", 62))}>
          <Line via={LINE_49} k={1} width={12} glow={0.5 + 0.5 * m.pulse(ma, 14)} />
          <Line via={RIO} k={m.lerp([ri - 4, ri + 16], [0, 1])} width={12} color="#4fa3d1" glow={0.4 * (1 - m.lerp([lo, lo + 10], [0, 1]))} head />
          <On at={[-125.5, 49]} draw={(x0, y) => <On at={[-93, 49]} draw={(x1) => <Ruler x0={x0} x1={x1} y={y - 6} k={m.pop(ru - 2)} hit={ma} h={f.scale > 1200 ? 64 : 44} />} />} />
          <On at={[-106, 49.2]} draw={(x, y) => <House x={x} y={y - 30} k={m.pop(li)} color="#f4e9cf" />} />
          <On at={[-101.3, 29.6]} draw={(x, y) => <House x={x} y={y - 10} k={m.pop(li + 6)} color="#f4e9cf" />} />
          <On at={[-100, 36]} draw={(x, y) => <Sign x={Math.min(Math.max(x, 330), 740)} y={Math.min(y, 1250)} text="RULER OR RIVER?" size={56} h={120} pole={170} k={m.pop(wh - 2)} hit={li} out={lo} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Loop;
