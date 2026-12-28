// Rock: "They only rock in place, while the push runs down the wire at about {fact3} of light speed."
// The bedroom cable cut open in its wall, close: "rock" every electron swings back and forth harder on its spot; "place"
// a pin drops beside the ringed one, the spot it never leaves; "push" a bright wave front starts up the cable from the
// switch through the rocking dots; "runs" it picks up speed; "wire" it races up into the ceiling toward the lamp, which
// lights; "about"/"light" the speed gauge on the wall over the bed rises; "speed" it lands on its figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { LevelGauge } from "../../flat/house";
import { BSW, Bedroom, Pulse, cam } from "./props";

type Params = { fig?: { speed?: string } };

const Rock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const ro = m.at("rock", 4), pl = m.at("place", 16), pu = m.at("push", 34), wi = m.at("wire", 52), sp = m.at("speed", 90), lt = m.at("light", 84), rn = m.at("runs", 40), ab = m.at("about", 76);
  const prog = 0.3 * m.lerp([pu, rn], [0, 1]) + 0.7 * m.lerp([rn, wi + 14], [0, 1]);
  const wave = 1 - prog;   // the cable runs from the ceiling (0) down to the switch (1): the push climbs it
  const lit = m.lerp([wi + 10, wi + 18], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.25, cx: 470, cy: 760 }, { f: pu - 4, z: 1.0, cx: 580, cy: 820 }], 32);
  return (
    <Stage p={p} bg="#36416a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bedroom t={f} amp={5 + 9 * m.lerp([ro, ro + 8], [0, 1])} pin={m.lerp([pl, pl + 10], [0, 1])} wave={f >= pu && prog < 1 ? wave : -1} waveK={f >= pu && prog < 1 ? 1 : 0} lamp={lit} sw={1}>
          {f >= pu && prog < 0.08 ? <Pulse x={BSW[0]} y={BSW[1] - 80} /> : null}
          <Alive x={900} y={1060} k={m.pop(ab)} hit={sp}>
            <LevelGauge x={900} y={1060} k={0.25 * m.lerp([lt, lt + 8], [0, 1]) + 0.45 * m.lerp([sp, sp + 18], [0, 1])} t={f} h={380} label="SPEED OF LIGHT" figure={f > sp ? fig.speed : undefined} side="left" color="#ffd23a" />
          </Alive>
        </Bedroom>
      </View>
    </Stage>
  );
};
export default Rock;
