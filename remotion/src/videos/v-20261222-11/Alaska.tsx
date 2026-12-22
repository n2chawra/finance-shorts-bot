// "Why would it sell? America had just bought Alaska next door, and Britain feared the north was next."
// The ghosted north with a FOR SALE sign wobbling on it on "sell"; on "America" the camera pans west and an American
// flag is planted on Alaska, and Alaska fills in the flag on "Alaska"; on "Britain" a British flag pops up by the St
// Lawrence and shakes on "feared", a worried face beside it; on "next" a red arrow pushes from Alaska east over the north.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Sign, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { FlagFill } from "../../flat/studied2";
import { At, FlagPole, GrowMap, SEA, Track, U, camMix } from "./props";

const Alaska: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const se = m.at("sell", 4), am = m.at("america", 22), al = m.at("alaska", 34), br = m.at("britain", 56), fe = m.at("feared", 64), nx = m.at("next", 84);
  const cam = camMix(camMix({ center: [-100, 62], scale: 1300 }, { center: [-120, 63], scale: 1350 }, m.lerp([am - 4, am + 14], [0, 1])),
    { center: [-98, 57], scale: 1100 }, m.lerp([br - 14, br + 12], [0, 1]));
  const shake = m.t > fe ? 6 * Math.sin((m.t - fe) * 1.3) * Math.exp(-(m.t - fe) / 20) : 0;
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.04 + m.lerp([nx, m.end], [0, 0.1])}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{}}>
          <FlagFill name="Alaska" start={al} flag="United States of America" />
          <At at={[-100, 60]}>{(x, y) => <Sign x={x} y={y} text="FOR SALE" h={110} pole={170} k={1} hit={se} tilt={-6 + 3 * Math.sin(m.t / 6)} color="#ffd84a" seed="forsale" />}</At>
          <FlagPole at={[-150, 64]} flag="United States of America" to="United States of America" k={m.pop(am)} t={m.t} s={1.2} hit={al} />
          <At at={[-76, 46]}>{(x, y) => (
            <g transform={`translate(${shake} 0)`}>
              <FlagPole at={[-76, 46]} flag="United Kingdom" to="United Kingdom" k={m.pop(br)} t={m.t} s={1.2} hit={fe} />
              <Char x={x - 150} y={y + 30 + 30 * (1 - m.pop(br + 2))} s={120 * Math.min(1, m.pop(br + 2))} outfit="suit" top="#7a1020" hair="side" hairColor="#3a2a20" moustache
                face={m.t > fe ? "worried" : "neutral"} sweat={m.t > fe + 4} look={m.t > fe ? [-0.5, -0.2] : [0, 0]}
                armL={m.t > fe ? [30 + 8 * Math.sin(m.t / 3), 160] : [12, 8]} armR={m.t > fe ? [30 + 8 * Math.sin(m.t / 3 + 1), 160] : [12, 8]} />
            </g>
          )}</At>
          {/* "the north was next": a pale American flag creeps onto the north at the arrow's head, shivering */}
          <g opacity={0.55 * m.lerp([nx + 8, nx + 18], [0, 1])}><FlagPole at={[-106, 62]} flag="United States of America" to="United States of America" k={m.pop(nx + 8)} t={m.t} s={1.0} /></g>
          <At at={[-150, 64]}>{(ax, ay) => <At at={[-110, 62.5]}>{(bx, by) => <FlowArrow from={[ax + 60, ay]} to={[bx - 40, by]} k={m.lerp([nx - 2, nx + 14], [0, 1])} width={46} color="#e0352b" hit={nx + 14} />}</At>}</At>
        </GrowMap>
      </View>
      <Track u={U.conf} steps={[]} />
    </Stage>
  );
};
export default Alaska;
