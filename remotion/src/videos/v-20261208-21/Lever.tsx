// Build: "The fix: a lever at the foot of each leg lets it extend about {fact3} inches as the nose comes up."
// A cutaway of one main leg beside its wheels (medium): "fix": the leg turns to glass; "lever" (close): the lever at
// its foot lights amber; "leg": the piston lights; "extend": it slides out; "about": a bracket shows the extra length
// with its figure; "nose" (medium): the body above tips up, riding higher.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bracket3D, Camera3D, direct, FigLabel3D, JET, Label3D, MaxJet, mountY, Runway, Stage3D } from "../../three/index";
import { FOG, k01, Over, UNDER } from "./props";

type Params = { fig?: { extra?: string } };

const Lever: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const fix = m.at("fix", 4);
  const lever = m.at("lever", 14);
  const leg = m.at("leg", 30);
  const extend = m.at("extend", 40);
  const about = m.at("about", 52);
  const nose = m.at("nose", 80);
  const ext = k01(f, extend, 24);
  const pitch = 0.04 * k01(f, nose, 20);
  const z = JET.track;
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.05, 0.42, z], dir: [0.3, 0.12, 1], from: 2.2, to: 2.0, dur: 20, fov: 40 },
    { at: lever, move: "push", look: [-0.08, 0.2, z], dir: [0.3, 0.1, 1], from: 2.0, to: 1.25, dur: 18 },
    { at: nose, move: "pullback", look: [-0.1, 0.5, z], dir: [0.3, 0.14, 1], from: 1.25, to: 2.6, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={UNDER} floor={false} bloom={1} dof={0} blur={1} shadowBox={4} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0821-lever" />
        <Runway shift={0} lit={0.4} />
        <MaxJet bellyOnly pitch={pitch} extend={ext} leverLit={k01(f, lever, 6)} pistonLit={k01(f, leg, 6)} ghost={k01(f, fix, 10) * 0.7}
          f={f} hit={[lever, m.at("foot", 22), extend, m.at("inches", 66), m.at("as", 74), nose]} />
        <Label3D at={[JET.lever[0], 0.2, z + 0.05]} offset={[-0.35, -0.25, 0.3]} text="lever" start={lever} end={nose + 6} px={56} color={JET.amber} />
        <Bracket3D from={[0.18, mountY(0), z + 0.1]} to={[0.18, mountY(ext), z + 0.1]} side={[1, 0, 0]} start={about} color={JET.cyan} />
        {fig.extra && <FigLabel3D fig={fig.extra} caption="inches taller" at={[-0.42, 0.45, z + 0.25]} start={about} count={12} px={66} color={JET.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Lever;
