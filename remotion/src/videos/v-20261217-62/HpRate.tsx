// "और हिमाचल में? हर {hp_years} लोगों पर एक जवान!" Himachal's hills: snowy peaks, pine ridges and a path winding up to
// a hill village. On "हिमाचल" the camera settles on the hills and Himachal's tag pops. On "हर" a short line of
// villagers walks up the path (the line ends soon: the empty path runs on to the village). On "लोगों" the board drops
// with its counter rolling to the figure. On "जवान!" a helmet drops onto the man in the middle of the line, he salutes,
// a gold ring loops round him, the villagers behind him look at him and smile, and the camera eases in a little
// (the whole short line stays in frame).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { Board, GREEN, Hills2, Jawan, Person, Tag, rollIN } from "./props";

type Params = { fig?: { hp?: string } };

/** The path: u = 0 at the bottom of the frame, 1 at the village on the ridge; [x, y, scale]. */
const path = (u: number): [number, number, number] => {
  const e = Math.pow(u, 0.75);
  return [230 + 640 * u + 70 * Math.sin(u * 7) * (1 - u), 1750 - 920 * e, 1 - 0.82 * e];
};

const LINE = 5, JAWAN = 0;

const HpRate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig?.hp ?? "";
  const hi = m.at("himachal", 4), ha = m.at("har", 24), lo = m.at("logon", 44), ja = m.at("jawan", 70);
  const push = m.lerp([ja - 2, ja + 18], [0, 1]);
  const walkU = (m.t - ha) * 0.0005;
  return (
    <Stage p={p} bg="#bfe3f5" vignette={0.25}>
      <View zoom={1.06 - 0.06 * m.lerp([0, hi + 14], [0, 1]) + 0.08 * push + m.wave(90, 0.006)} cx={540 + 20 * push} cy={960 + 200 * push}>
        <Hills2 t={m.t} path={path}>
          {Array.from({ length: LINE }, (_, j) => {
            const i = LINE - 1 - j;   // the far ones first
            const u = 0.2 + i * 0.16 + Math.max(0, walkU);
            const [x, y, sc] = path(u);
            const k = m.pop(ha + i * 3, 10, 170);
            const s = 150 * sc;
            return i === JAWAN
              ? <Jawan key={i} x={x} y={y} s={s} k={k} t={m.t} seed={7} march={1 - push} hk={m.pop(ja, 8)} salute={m.lerp([ja + 8, ja + 16], [0, 1])} face={m.t > ja ? "grin" : "neutral"} look={[-0.3, 0]} />
              : <Person key={i} x={x} y={y} s={s} k={k} t={m.t} seed={i * 2 + 1} walk={1} look={[-0.6, m.t > ja ? 0.3 : -0.2]} face={m.t > ja + 6 ? "happy" : "neutral"} />;
          })}
          {(() => {
            const [x, y, sc] = path(0.2 + JAWAN * 0.16 + Math.max(0, walkU));
            return <Ring x={x} y={y - 150 * sc * 1.4} r={230 * sc} ry={290 * sc} k={m.lerp([ja + 4, ja + 16], [0, 1])} color="#ffd84a" width={8} />;
          })()}
        </Hills2>
      </View>
      <Alive x={260} y={330} k={m.pop(hi, 9)} idle={0.6}><Tag x={260} y={330} k={1} text="हिमाचल" bg={GREEN} fg="#ffffff" /></Alive>
      <Alive x={620} y={560} hit={ja}><Board x={620} y={560} k={m.pop(lo, 10)} value={rollIN(fig, m.lerp([lo + 2, lo + 22], [0, 1]))} caption="लोगों पर एक जवान" fill="#9be3b8" /></Alive>
    </Stage>
  );
};

export default HpRate;
