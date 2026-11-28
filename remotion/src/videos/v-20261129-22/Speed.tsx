// Speed: "On the first Face ID iPhone, it could run up to {fact2} operations a second."
// Close on the neural engine's cores; "first": a tag writes on the chip, iPhone X, the first with Face ID;
// "face": the cores light row by row; "iphone": the rows start to race; "run" (extreme): the counter on the die
// starts climbing; "operations": the cores blur with speed; "second" (close): the counter lands, 'a second' lights.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, Label3D, Stage3D, TECH, type V3 } from "../../three/index";
import { BACK, Chip, k01 } from "./Parts";

type Params = { fig?: { ops?: string } };
const NE: V3 = [0.32, 0.2, 0.32];

const Speed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const first = m.at("first", 4);
  const face = m.at("face", 14);
  const iphone = m.at("iphone", 20);
  const run = m.at("run", 34);
  const second = m.at("second", 70);
  const end = Math.max(m.end, second + 20);
  const keys = direct({}, [
    { at: 0, move: "push", look: [NE[0], NE[1], NE[2]], dir: [0.08, 0.99, 0.12], from: 1.3, to: 1.1, dur: Math.max(10, run), fov: 40 },
    { at: run, move: "push", look: [NE[0], NE[1] + 0.25, NE[2]], dir: [0.35, 0.75, 0.56], to: 1.4, dur: Math.max(10, second - run) },
    { at: second, move: "pullback", look: [NE[0], NE[1] + 0.3, NE[2]], dir: [0.3, 0.7, 0.65], to: 1.9, dur: Math.max(10, end - second) },
  ]);
  const ne = f < face ? 0.3 : 0.4 + 0.6 * k01(f, face, 10);
  const race = f < iphone ? f * 0.3 : f * (0.3 + 2.0 * k01(f, iphone, 20));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1.3} shadowBox={4} fog={{ color: "#04060a", near: 4, far: 16 }}>
        <Camera3D keys={keys} seed="v2922-speed" />
        <Chip ne={ne} race={race} lit={0.25} />
        <Label3D at={[NE[0] - 0.2, NE[1], NE[2] - 0.3]} offset={[0, 0.1, -0.35]} text="iPhone X" sub="the first with Face ID" start={first + 2} end={run + 6} px={56} color={TECH.white} align="center" />
        {f >= run - 2 && <FigLabel3D fig={fig.ops ?? ""} caption="operations a second" at={[NE[0], NE[1] + 0.45, NE[2]]} start={run} count={Math.max(14, second - run)} px={110} />}
      </Stage3D>
    </Freeze>
  );
};
export default Speed;
